"""Turns a raw 3D shape and its front and back pictures into a small, coloured game model.
mesh.py <name> [faces] [texture]   reads /tmp/m3/<name>.glb, _f.png, _b.png   writes /tmp/m3/<name>.npz and _t.png"""
import sys,numpy as np,trimesh,pymeshlab,xatlas
from PIL import Image
from scipy import ndimage as nd
from scipy.spatial import cKDTree
n=sys.argv[1];F=int(sys.argv[2]) if len(sys.argv)>2 else 7000;TS=int(sys.argv[3]) if len(sys.argv)>3 else 1024;D='/tmp/m3/'
m=trimesh.load(D+n+'.glb',force='mesh');lo,hi=m.bounds
import json,os
OWN=json.load(open(os.path.dirname(os.path.abspath(__file__))+'/joints.json')).get(n,{});cut=OWN.get('cut');F=OWN.get('faces',F)
if cut: # strings and other scraps the shape should not have: [x from the middle, from height, to height], parts of the height
    h=hi[1]-lo[1];c=(m.triangles_center-[(lo[0]+hi[0])/2,lo[1],0])/h;m.update_faces(~((abs(c[:,0])>cut[0])&(c[:,1]>cut[1])&(c[:,1]<cut[2])));m.remove_unreferenced_vertices()
s=pymeshlab.MeshSet();s.add_mesh(pymeshlab.Mesh(m.vertices,m.faces))
s.meshing_merge_close_vertices();s.meshing_remove_connected_component_by_face_number(mincomponentsize=OWN.get('comp',600))
if OWN.get('wrap'): # a shape in many scraps: lay one closed skin over it
    s.compute_normal_per_vertex();s.generate_surface_reconstruction_screened_poisson(depth=8,samplespernode=1.2,pointweight=8,preclean=True,threads=1);k=s.current_mesh();r=cKDTree(m.vertices).query(k.vertex_matrix())[0]
    s.compute_scalar_by_function_per_vertex(q='0');q=k.vertex_matrix();bad=r>.02*(hi[1]-lo[1]);f=k.face_matrix();f=f[~bad[f].any(1)];s.clear();s.add_mesh(pymeshlab.Mesh(q,f));s.meshing_remove_unreferenced_vertices();s.meshing_remove_connected_component_by_face_number(mincomponentsize=300)
_v=s.current_mesh().vertex_matrix();lo,hi=(lo,hi) if OWN.get('raw') else (_v.min(0),_v.max(0));hi=hi+[0,OWN.get('top',0)*(hi[1]-lo[1]),0] # stray specks must not shift the colours
s.apply_coord_taubin_smoothing(stepsmoothnum=12);s.compute_normal_per_vertex()
h=s.current_mesh();HV,HN=h.vertex_matrix().copy(),h.vertex_normal_matrix().copy();HN/=np.linalg.norm(HN,axis=1,keepdims=1)+1e-9
s.meshing_decimation_quadric_edge_collapse(targetfacenum=F,preservenormal=True,preservetopology=True,qualitythr=.4,planarquadric=True)
c=s.current_mesh();V,T=c.vertex_matrix().astype(np.float32),c.face_matrix().astype(np.uint32)
vm,T,UV=xatlas.parametrize(V,T);V=V[vm];T=T.astype(np.int64)
tree=cKDTree(HV);_,i=tree.query(V,k=6);N=HN[i].mean(1);N/=np.linalg.norm(N,axis=1,keepdims=1)+1e-9
# colours: the pictures lie on the bounds of the raw shape
def clean(f):
    a=np.asarray(Image.open(D+n+f).convert('RGBA')).astype(np.float32);wh=a[...,:3].min(2)>226;l,k=nd.label(wh);z=nd.sum(wh,l,range(k+1));sm=nd.binary_dilation((z<900)[l]&wh,iterations=2) if not n.startswith(('w_','helm')) else wh&False;ok=nd.binary_erosion((a[...,3]>250)&~sm,iterations=3);j=nd.distance_transform_edt(~ok,return_distances=False,return_indices=True);return a[...,:3][j[0],j[1]]
IF,IB=clean('_f.png'),clean('_b.png')
def depth(side,R=512):
    """nearest surface toward the camera, as a picture"""
    z=np.full((R,R),-9.,np.float32);p=HV*[1,1,side];u=((p[:,0]-lo[0])/(hi[0]-lo[0])*(R-1)).astype(int).clip(0,R-1);v=((hi[1]-p[:,1])/(hi[1]-lo[1])*(R-1)).astype(int).clip(0,R-1);np.maximum.at(z,(v,u),p[:,2]);return nd.grey_closing(z,3)
ZF,ZB=depth(1),depth(-1)
# every texel of the new skin: where on the body, which way it looks
P=np.zeros((TS,TS,3),np.float32);Q=np.zeros((TS,TS,3),np.float32);M=np.zeros((TS,TS),bool)
px=UV*[TS,TS]-.5
for t in T:
    a,b,e=px[t];x0,y0=np.floor(px[t].min(0)).astype(int);x1,y1=np.ceil(px[t].max(0)).astype(int);x,y=np.meshgrid(np.arange(max(0,x0),min(TS,x1+1)),np.arange(max(0,y0),min(TS,y1+1)))
    d=(b[1]-e[1])*(a[0]-e[0])+(e[0]-b[0])*(a[1]-e[1])
    if abs(d)<1e-9:continue
    w0=((b[1]-e[1])*(x-e[0])+(e[0]-b[0])*(y-e[1]))/d;w1=((e[1]-a[1])*(x-e[0])+(a[0]-e[0])*(y-e[1]))/d;w2=1-w0-w1;k=(w0>-.02)&(w1>-.02)&(w2>-.02)
    if k.any():
        w=np.stack([w0[k],w1[k],w2[k]],1);P[y[k],x[k]]=w@V[t];Q[y[k],x[k]]=w@N[t];M[y[k],x[k]]=1
p=P[M];_,i=tree.query(p,k=4);q=HN[i].mean(1);q/=np.linalg.norm(q,axis=1,keepdims=1)+1e-9
def look(I,Z,side):
    H,W=I.shape[:2];x=(p[:,0]-lo[0])/(hi[0]-lo[0]);y=(hi[1]-p[:,1])/(hi[1]-lo[1]);x_=x if side>0 else 1-x
    C=np.stack([nd.map_coordinates(I[...,c],[y*(H-1),x_*(W-1)],order=1,mode='nearest') for c in range(3)],1)
    z=nd.map_coordinates(Z,[y*511,x*511],order=1,mode='nearest');return C,np.clip(q[:,2]*side-.12,0,1)**1.5*(p[:,2]*side>z-.035)
CF,wf=look(IF,ZF,1);CB,wb=look(IB,ZB,-1);w=wf+wb;C=(CF*wf[:,None]+CB*wb[:,None])/np.maximum(w,1e-6)[:,None];ok=w>.06
# sides and hidden places take the colour of the nearest seen skin that looks the same way
f=np.concatenate([p,q*.09],1);tk=cKDTree(f[ok]);dd,j=tk.query(f[~ok],k=10);g=1/(dd+1e-3)**2;C[~ok]=(C[ok][j]*g[...,None]).sum(1)/g.sum(1)[:,None]
# a helmet has one picture: it lies straight through, so the back stays whole
if n.startswith('helm'):C=np.where((np.abs(q[:,0])>.75)[:,None],C*.35+CF*.65,CF)*(1-.18*(q[:,2]<0))[:,None]
tex=np.zeros((TS,TS,3),np.float32);tex[M]=C;j=nd.distance_transform_edt(~M,return_distances=False,return_indices=True);tex=tex[j[0],j[1]]
Image.fromarray(tex.clip(0,255).astype(np.uint8)).save(D+n+'_t.png')
np.savez(D+n+'.npz',V=V,T=T,N=N,UV=UV);print(n,len(V),'points',len(T),'faces, seen',round(float(ok.mean()),2))

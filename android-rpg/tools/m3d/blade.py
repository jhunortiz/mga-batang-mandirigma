"""Makes a solid thing out of a flat drawing: thick in the middle, thin at the edge.
blade.py <in.webp> <out name> <depth, part of the width> [length]   writes <out>.m3 and <out>.webp; the grip end is at the bottom"""
import sys,json,struct,numpy as np,os,pymeshlab
from PIL import Image
from scipy import ndimage as nd
f,out,dep=sys.argv[1],sys.argv[2],float(sys.argv[3])
im=Image.open(f).convert('RGBA');im=im.crop(im.getchannel('A').point(lambda v:255*(v>90)).getbbox());W,H=im.size;HH=int(os.environ.get("HH",230));k=HH/H;w,h=max(8,round(W*k)),HH
a=np.asarray(im.resize((w,h),Image.LANCZOS)).astype(float);m=np.pad(a[...,3]>110,3);m=nd.binary_closing(m);d=nd.distance_transform_edt(m);D=nd.gaussian_filter(np.sqrt(np.minimum(d,d.max()*.8)),.9);D[~m]=0;D=D/D.max()*w*dep
Y,X=np.where(m);z=int(np.ceil(D.max()))+2;V=np.zeros((m.shape[0],m.shape[1],2*z+1),np.float32)
for i in range(2*z+1):V[...,i]=np.where(m,D+.6-abs(i-z),-1-nd.distance_transform_edt(~m)*.0-abs(i-z)*.2)
from skimage import measure
v,t,_,_=measure.marching_cubes(nd.gaussian_filter(V,.6),0);s=pymeshlab.MeshSet();s.add_mesh(pymeshlab.Mesh(v,t));s.apply_coord_taubin_smoothing(stepsmoothnum=6);s.meshing_decimation_quadric_edge_collapse(targetfacenum=int(os.environ.get("NF",900)),preservenormal=True);s.meshing_re_orient_faces_coherently();s.compute_normal_per_vertex();c=s.current_mesh();v,t,n=c.vertex_matrix(),c.face_matrix(),c.vertex_normal_matrix();n/=np.linalg.norm(n,axis=1,keepdims=1)+1e-9
P=np.stack([(v[:,1]-3-w/2)/h,1-(v[:,0]-3)/h,(v[:,2]-z)/h],1);N=np.stack([n[:,1],-n[:,0],n[:,2]],1)
e1=P[t[:,1]]-P[t[:,0]];e2=P[t[:,2]]-P[t[:,0]];fn=np.cross(e1,e2)
if (np.einsum('ij,ij->i',fn,N[t].mean(1))).mean()<0:t=t[:,::-1]
if (N*(P-P.mean(0))).sum(1).mean()<0:N=-N;t=t[:,::-1]
uv=np.stack([(v[:,1]-2.5)/w,(v[:,0]-2.5)/h],1).clip(.004,.996)
hd=json.dumps({'n':len(P),'t':len(t),'s':1},separators=(',',':')).encode();hd+=b' '*((4-len(hd)%4)%4)
pos=np.zeros((len(P),4),np.int16);pos[:,:3]=np.round(P.clip(-1,1)*32767);nr=np.zeros((len(P),4),np.int8);nr[:,:3]=np.round(N*127)
open(out+'.m3','wb').write(struct.pack('<I',len(hd))+hd+pos.tobytes()+nr.tobytes()+np.round(uv*65535).astype(np.uint16).tobytes()+np.zeros((len(P),4),np.uint8).tobytes()*2+t.astype(np.uint16).tobytes())
q=nd.distance_transform_edt(np.asarray(im)[...,3]<200,return_distances=False,return_indices=True);r=np.asarray(im)[...,:3][q[0],q[1]];r=Image.fromarray(r);z=int(os.environ.get('TX',360))/r.height;r=r.resize((max(8,round(r.width*z)),round(r.height*z)),Image.LANCZOS) if z<1 else r;r.save(out+'.webp',quality=88);print(os.path.basename(out),len(P),len(t))

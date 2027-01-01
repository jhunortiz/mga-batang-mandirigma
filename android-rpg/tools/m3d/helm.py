"""Builds a helmet from its front and back drawing: a round shell that fits the head, open at the face, with horns or wings of real thickness.
helm.py <name> <out dir>   reads /tmp/m3/<name>_f.png and _b.png. One unit of width is the whole helmet without horns."""
import sys,json,struct,numpy as np
from PIL import Image
from scipy import ndimage as nd
n,out=sys.argv[1:3];D='/tmp/m3/'+n
# half of the shell's width in the front and the back drawing (part of the picture's width), how deep it is, height of the widest place
SET={'helm0':(.47,.47,1.08),'helm1':(.485,.485,1.06),'helm2':(.27,.31,1.1),'helm3':(.30,.31,1.1)}[n]
def load(f):
    a=np.asarray(Image.open(D+f).convert('RGBA')).astype(np.float32);al=a[...,3]/255;ok=nd.binary_erosion(al>.98,iterations=max(3,a.shape[1]//70));j=nd.distance_transform_edt(~ok,return_distances=False,return_indices=True);h,w=al.shape;x=np.arange(w)-w/2;on=al>.5;l,k=nd.label(~on);q=l[int(h*.8),w//2]  # the opening for the face stays open, everything around the drawing is closed
    full=on.copy()
    for y in range(h):
        i=np.nonzero(on[y])[0]
        if y<h*.45:full[y]|=~((l[y]==q)&(abs(x)<(abs(x[i]).max() if len(i) else 0)))
        elif len(i):full[y]|=abs(x)>=abs(x[i]).max()-2
    return a[...,:3][j[0],j[1]],nd.gaussian_filter(full.astype(np.float32),1.4),nd.gaussian_filter(al,1.4)
F,FA,FR=load('_f.png');B,BA,BR=load('_b.png');S=512;tex=Image.new('RGB',(S*2,S))
for k,I in enumerate((F,B)):tex.paste(Image.fromarray(I.clip(0,255).astype(np.uint8)).resize((S,S),Image.LANCZOS),(k*S,0))
def smp(I,x,y):h,w=I.shape;return nd.map_coordinates(I,[np.clip(y,0,1)*(h-1),np.clip(x,0,1)*(w-1)],order=1,mode='nearest')
asp=F.shape[0]/F.shape[1]
P=[];T=[];UV=[];N=[];cnt=0
def add(p,t,uv,nr):
    global cnt;P.append(p);T.append(t+cnt);UV.append(uv);N.append(nr);cnt+=len(p)
def clip(p,uv,nr,f,t):
    """keeps the part where f>0, with a clean edge; gives back the points, the triangles and the edge"""
    p,uv,nr=list(p),list(uv),list(nr);f=list(f);new={};o=[];rim=[]
    def cut(a,b):
        k=(min(a,b),max(a,b))
        if k not in new:
            s=f[a]/(f[a]-f[b]);new[k]=len(p);p.append(p[a]+(p[b]-p[a])*s);uv.append(uv[a]+(uv[b]-uv[a])*s);nr.append(nr[a]+(nr[b]-nr[a])*s);f.append(0)
        return new[k]
    for a,b,c in t:
        q=[f[a]>0,f[b]>0,f[c]>0];m=sum(q)
        if m==3:o.append((a,b,c))
        elif m==1:
            while not f[a]>0:a,b,c=b,c,a
            x,y=cut(a,b),cut(a,c);o.append((a,x,y));rim.append((x,y))
        elif m==2:
            while f[a]>0:a,b,c=b,c,a
            x,y=cut(a,b),cut(a,c);o+=[(x,b,c),(x,c,y)];rim.append((y,x))
    return np.array(p),np.array(uv),np.array(nr),np.array(o,int).reshape(-1,3),rim
def normals(p,t):
    m=np.zeros_like(p);c=np.cross(p[t[:,1]]-p[t[:,0]],p[t[:,2]]-p[t[:,0]])
    for i in range(3):np.add.at(m,t[:,i],c)
    return m/(np.linalg.norm(m,axis=1,keepdims=1)+1e-9)
def grid(a,b):i=np.arange((a-1)*(b-1));r=i//(b-1)*b+i%(b-1);return np.concatenate([np.stack([r,r+b,r+1],1),np.stack([r+1,r+b,r+b+1],1)])
# the outline of the shell in both drawings, row by row
R=46;ys=np.linspace(0,1,R)
def prof(A,hw):
    h,w=A.shape;v=[]
    for y in ys:
        r=A[int(y*(h-1))];x=np.nonzero(r>.5)[0]/(w-1);v.append(min(hw,max([0]+[abs(i-.5) for i in x])))
    return np.array(v)
def dome(A,hw):
    # the crown, where the middle column begins, down to the widest place is a half ball; below it follows the drawing
    h,w=A.shape;A=FR if A is FA else BR;c=np.nonzero(A[:,int(w*.5)]>.5)[0];return (c[0] if len(c) else 0)/(h-1)
TF=None
for side,A,hw in ((1,FA,SET[0]),(-1,BA,SET[1])):
    top=dome(A,hw);TF=top if TF is None else TF;mid=.46;C=34;w=[]
    for y in ys:
        q=(y-top)/(mid-top);w.append(hw*np.sqrt(max(0,1-(1-np.clip(q,0,1))**2.3)) if y<mid else hw)
    w=np.maximum(np.array(w),.002);pr=prof(FR if side>0 else BR,hw);low=ys>.6;w[low]=np.minimum(w[low],np.maximum(pr[low],hw*.86));w=nd.gaussian_filter1d(w,.8);yy=np.maximum(ys,top);k_=np.clip(prof(FR if side>0 else BR,hw)/w,.3,1)*.95;k_=nd.gaussian_filter1d(k_,1)
    th=np.linspace(-1,1,C);p=[];uv=[];f=[];w[ys<=top]=0
    for i,y in enumerate(yy):
        a=th*np.pi/2;xi=(.45*np.sin(a)+.55*th)*w[i];X=np.sin(a)*w[i];Z=np.cos(a)*w[i]*SET[2]
        al=smp(A,.5+xi*k_[i],np.full(C,y));L=smp((F if side>0 else B).mean(2),.5+xi*k_[i],np.full(C,y))/255
        Y_=TF+(y-top)*(mid-TF)/(mid-top) if y<mid else y  # front and back meet at the same height
        p.append(np.stack([X,np.full(C,(1-Y_)*asp),Z],1));uv.append(np.stack([.5+xi*k_[i],np.full(C,y)],1));f.append(al-.5)
    p=np.concatenate(p)/[2*hw,2*SET[0],2*hw];uv=np.concatenate(uv);f=np.concatenate(f);t=grid(R,C)
    # the drawn parts stand out a little: bright rims and rivets rise, dark lines sink
    lum=nd.gaussian_filter((F if side>0 else B).mean(2),F.shape[1]/110)/255;m=normals(p,t);s=np.sign((m*(p-[0,.45,0])).sum(1).mean());m*=s;e_=((1-np.abs(np.tile(th,R))**8)*np.clip((np.repeat(ys,C)-top)/.08,0,1));p=p+m*((smp(lum,uv[:,0],uv[:,1])-.45)*.055*e_)[:,None]
    m=normals(p,t)*s;p*=[1,1,side];m*=[1,1,side]
    if side<0:uv0=uv.copy();uv0[:,0]=1-uv0[:,0];  # seen from behind the drawing is mirrored
    U=uv.copy() if side>0 else np.stack([1-uv[:,0],uv[:,1]],1)
    f=np.where(np.repeat(ys,C)<top+.05,.5,f);q,U,m,t2,rim=clip(p,U,m,f,t);U=np.stack([U[:,0]*.5+(0 if side>0 else .5),U[:,1]],1);m/=np.linalg.norm(m,axis=1,keepdims=1)+1e-9
    add(q,t2,U,m)
    # inside: dark lining, and a rim that shows how thick it is
    inn=q-m*.055;dark=np.tile([[.25 if side>0 else .75,.02]],(len(q),1));k=np.argmin((F if side>0 else B).mean(2)+(A<.9)*999);h_,w_=A.shape;dark[:]=[(k%w_)/w_*.5+(0 if side>0 else .5),(k//w_)/h_];add(inn,t2[:,::-1],dark,-m)
    if rim:
        e=np.array(rim);v=np.unique(e);ix={a:i for i,a in enumerate(v)};K=len(v);E=np.array([[ix[a],ix[b]] for a,b in e]);add(np.concatenate([q[v],inn[v]]),np.concatenate([np.stack([E[:,0],E[:,1],E[:,0]+K],1),np.stack([E[:,1],E[:,1]+K,E[:,0]+K],1)]),np.concatenate([U[v]]*2),np.concatenate([m[v]*.3+[0,-.3,side*.6]]*2))
# horns and wings: what the drawing has beyond the shell, blown up to a round body
if n in('helm2','helm3'):
    hw=SET[0]
    for sx in(-1,1):
        G=40;h,w=FA.shape;x=np.linspace(0,1,G);y=np.linspace(0,.62,G);X,Y=np.meshgrid(x,y);xi=.5+sx*(.62*hw+X*(.5-.62*hw));al=smp(FR,xi,Y)
        # only outside of the round shell
        top=dome(FA,hw);q=np.clip((Y-top)/(.46-top),0,1);ww=hw*np.sqrt(np.maximum(0,1-(1-q)**2.3));f=np.minimum(al-.5,((abs(xi-.5)-ww*.9)*w/6));
        ms=(FR>.5)&(abs((np.arange(w)/(w-1)-.5))[None]>np.interp(np.arange(h)/(h-1),y,ww[:,0])[:,None]*.6);d=nd.gaussian_filter(nd.distance_transform_edt(ms),w/160)/w;dd=smp(d.astype(np.float32),xi,Y);c=.045 if n=='helm2' else .07;tk=np.sqrt(np.clip(dd,0,c)*c)*1.25
        for sd in(1,-1):
            X0=(xi-.5);p=np.stack([X0,(1-Y)*asp,sd*tk-(np.maximum(0,abs(X0)-hw*.8))*.55],-1).reshape(-1,3)/(2*hw);t=grid(G,G);m=normals(p,t);m*=np.sign((m[:,2]*sd).mean());uv=np.stack([xi.ravel()*.5,Y.ravel()],1);q2,U,m,t2,_=clip(p,uv,m,f.ravel(),t);keep=np.unique(t2);mp=np.zeros(len(q2),int);mp[keep]=np.arange(len(keep));add(q2[keep],mp[t2],U[keep],m[keep])
P=np.concatenate(P);T=np.concatenate(T);UV=np.concatenate(UV);N=np.concatenate(N);N/=np.linalg.norm(N,axis=1,keepdims=1)+1e-9
import pymeshlab
P=P-[0,.5*asp/(2*SET[0]),0];P/=2 # middle of the picture is the middle of the helmet; half size, so that horns stay inside the number range
print(n,len(P),len(T),P.min(0),P.max(0))
hd=json.dumps({'n':len(P),'t':len(T),'s':1,'box':[round(float(v),3) for v in P.max(0)-P.min(0)]},separators=(',',':')).encode();hd+=b' '*((4-len(hd)%4)%4)
pos=np.zeros((len(P),4),np.int16);pos[:,:3]=np.round(P*32767);nr=np.zeros((len(P),4),np.int8);nr[:,:3]=np.round(N*127)
open(f'{out}/{n}.m3','wb').write(struct.pack('<I',len(hd))+hd+pos.tobytes()+nr.tobytes()+np.round(UV.clip(0,1)*65535).astype(np.uint16).tobytes()+np.zeros((len(P),4),np.uint8).tobytes()*2+T.astype(np.uint16).tobytes())
tex.save(f'{out}/{n}.webp',quality=86)

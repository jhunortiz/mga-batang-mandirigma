"""Cuts the objects out of a white sheet: the paper, the soft shadow and the coloured haze around them go.
cut(path, rows) -> list of (rgb, alpha) in reading order; rows = how many objects stand in each row, e.g. (3, 3) or (3, 2)."""
import numpy as np
from PIL import Image
from scipy import ndimage as nd
def cut(path,rows=(3,3)):
    a=np.array(Image.open(path).convert('RGB'));i=a.astype(np.int16);lo=i.min(2);ch=i.max(2)-lo;H,W=lo.shape
    g=nd.gaussian_filter(i.astype(np.float32),(1.2,1.2,0));gy=np.abs(nd.sobel(g,0)).max(2)/8;gx=np.abs(nd.sobel(g,1)).max(2)/8;e=np.hypot(gx,gy)
    paper=lo>241
    soft=(e<3.2)&(((ch<13)&(lo>88))|((lo>150)&(ch<95))) # shadow and haze change slowly, things have texture and edges
    bg=paper|soft|((lo>214)&(ch<16));l,_=nd.label(bg);q=np.unique(np.concatenate([l[0],l[-1],l[:,0],l[:,-1]]));out=np.isin(l,q[q>0])
    hole=(((lo>232)&(ch<14))|((lo>224)&(ch<34)&(e<5)))&~out;h,k=nd.label(hole)
    if k:R=range(1,k+1);z=nd.sum(hole,h,R);t=nd.mean(lo,h,R);out|=np.isin(h,[j+1 for j in range(k) if z[j]>12 and t[j]>(240 if z[j]>90 else 242)])
    for _ in range(3):out|=nd.binary_dilation(out)&(lo>196)&(ch<40) # pale fringe
    for _ in range(40):out|=nd.binary_dilation(out)&(((ch<11)&(lo>112)&(e<13))|((lo>205)&(ch<30)&(e<12))) # the darker part of the shadow, close to the feet
    for _ in range(14):out|=nd.binary_dilation(out)&(lo>165)&(ch<80)&(e<5) # haze of glowing things
    m=nd.binary_opening(~out,iterations=1);l,k=nd.label(nd.binary_dilation(m,iterations=3));R=range(1,k+1);z=nd.sum(m,l,R);n=sum(rows);top=np.argsort(z)[::-1][:n];B=nd.find_objects(l)
    box=lambda j:(B[j][1].start,B[j][0].start,B[j][1].stop,B[j][0].stop);own={j:[j] for j in top}
    for j in range(k):
        if j in own or z[j]<60:continue
        x0,y0,x1,y1=box(j);d=[(max(0,box(t)[0]-x1,x0-box(t)[2])**2+max(0,box(t)[1]-y1,y0-box(t)[3])**2,t) for t in top];v,t=min(d)
        if v<(W*.012)**2:own[t].append(j)
    al=nd.gaussian_filter(nd.binary_erosion(m,iterations=1).astype(np.float32),.9);res=[]
    cy=sorted(top,key=lambda j:(box(j)[1]+box(j)[3])/2);p=0
    for r in rows:
        for j in sorted(cy[p:p+r],key=lambda j:(box(j)[0]+box(j)[2])/2):
            s=np.isin(l,[t+1 for t in own[j]]);ys,xs=np.where(s&m);y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1;c=a[y0:y1,x0:x1].astype(np.float32)/255;A=(al*s)[y0:y1,x0:x1]
            ins=nd.binary_erosion((s&m)[y0:y1,x0:x1],iterations=3)
            if ins.any():ix=nd.distance_transform_edt(~ins,return_distances=False,return_indices=True);near=nd.distance_transform_edt(~ins)<9;c=np.where((~ins&near)[...,None],c[ix[0],ix[1]],c);c=np.where((A<.02)[...,None],c[ix[0],ix[1]],c)
            res.append((c,A))
        p+=r
    return res
def grade(c,g=1.2,k=1.22,b=1.): # deeper tones: the game brings its own light
    x=np.clip(c,0,1)**g;m=(x@np.array([.30,.58,.12],np.float32))[...,None];return np.clip(m+(x-m)*k,0,1)*b
def normals(c,A,round_=30.,tex=7.,edge=34.):
    d=nd.distance_transform_edt(A>.5);h=nd.gaussian_filter(np.sqrt(np.clip(1-(1-np.clip(d/edge,0,1))**2,0,1))*round_,2)+nd.gaussian_filter(c.mean(2),1.6)*tex*(A>.5)
    gy,gx=np.gradient(nd.gaussian_filter(h,1));v=np.dstack([-gx,gy,np.ones_like(gx)]);v/=np.linalg.norm(v,axis=2,keepdims=True);return v*.5+.5
def fit(c,A,w,h):
    f=lambda x:np.array(Image.fromarray(x.astype(np.float32)).resize((w,h),Image.LANCZOS));p=np.dstack([f(c[...,k]*A) for k in range(3)]);a=f(A).clip(0,1);q=np.dstack([f(c[...,k]) for k in range(3)]);return np.where((a>.05)[...,None],p/np.maximum(a,.05)[...,None],q).clip(0,1),a

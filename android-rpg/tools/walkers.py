"""Sheets of the friends who walk with the hero: 2 rows (seen from the front, seen from behind) x 3 poses (standing, left step, right step).
usage: walkers.py <www/art/m> p16 p15 ...   reads raw4/w_<name>.png, writes w_<name>.webp, _n.webp, .json"""
import sys,json
import numpy as np,cv2
from scipy import ndimage as nd
from PIL import Image
sys.path.insert(0,__file__.rsplit('/',1)[0])
from cutout import cut,grade,normals,fit
D=sys.argv[1]
def ground(c,a): # soft grey shadow on the paper, also between the legs
    lo,ch=c.min(2),c.max(2)-c.min(2);h=a.shape[0];p=(lo>.42)&(ch<.075)&(a>.15);p[:int(h*.62)]=False;l,k=nd.label(p)
    if k:
        z=nd.sum(p,l,range(1,k+1));w=np.isin(l,[j+1 for j in range(k) if z[j]>24]);w=nd.binary_dilation(w,iterations=2)&(lo>.3)&(ch<.12);a=a*(1-nd.gaussian_filter(w.astype(np.float32),.7));a[w]=0
    m=a>.4;l,k=nd.label(m);z=nd.sum(m,l,range(1,k+1));return a*np.isin(l,[j+1 for j in range(k) if z[j]>z.max()*.01]+[0])
for name in sys.argv[2:]:
    f=cut(f'raw4/w_{name}.png',(3,3));S,F,B=(440,24,330) if name in('p16','p25') else (400,20,345);sh=np.zeros((S*2,S*3,4),np.float32);no=np.zeros((S,S*3//2,3),np.float32);no[:]=(.5,.5,1);k0=None
    for i,(c,a) in enumerate(f):
        c,a=c.copy(),a.copy()
        if name in('p16','p21','p5','p25','p15'):a=ground(c,a)
        if (name,i)==('p2',5):c,a=c[:,::-1],a[:,::-1] # drawn the other way round
        ys,xs=np.where(a>.4);c,a=c[ys.min():ys.max()+1,xs.min():xs.max()+1],a[ys.min():ys.max()+1,xs.min():xs.max()+1];h,w=a.shape
        if i%3==0:k0=B/h
        k=min(k0,(S-6)/w,(S-F-2)/h);W,H=round(w*k),round(h*k);c=grade(c,1.16,1.18);n=normals(c,a,30*h/480,7,34*h/480);p,al=fit(c,a,W,H);bl=cv2.GaussianBlur(p,(0,0),1.1);p=np.clip(p+(p-bl)*.6,0,1);n,_=fit(n,np.ones(a.shape),W,H)
        # the body, not the feet, stays over the same spot
        up=xs[(ys>ys.min()+h*.12)&(ys<ys.min()+h*.6)]-xs.min();ax=np.median(up)*k;x=int(np.clip(round(S/2-ax),2,S-W-2));y=S-F-H;X,Y=i%3*S,i//3*S
        sh[Y+y:Y+y+H,X+x:X+x+W]=np.dstack([p,al]);full=np.zeros((S,S,3),np.float32);full[:]=(.5,.5,1);full[y:y+H,x:x+W]=np.where(al[...,None]>.05,n,(.5,.5,1));no[Y//2:Y//2+S//2,X//2:X//2+S//2]=cv2.resize(full,(S//2,S//2),interpolation=cv2.INTER_AREA)
    Image.fromarray((sh.clip(0,1)*255).astype(np.uint8),'RGBA').save(f'{D}/w_{name}.webp',quality=86,method=4);Image.fromarray((no.clip(0,1)*255).astype(np.uint8)).save(f'{D}/w_{name}_n.webp',quality=78)
    json.dump(dict(w=S,h=S,r=2,c=3,idle=B,foot=F),open(f'{D}/w_{name}.json','w'));print(name,'ok')

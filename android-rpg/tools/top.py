"""Monster atlas from drawings made at the game's own camera angle (from above).
usage: top.py name [bodyHeight]   reads raw4/<name>_f.png (front, 2 rows x 3 poses), _b.png (back), optional _w.png (passing step: front, back)
writes www/art/m/<name>.webp, _n.webp, .json; rows front, side (front again), back; poses idle, step, step, wind-up, strike, dead"""
import sys,os,json,numpy as np
from PIL import Image,ImageFilter
from scipy import ndimage as nd
n=sys.argv[1];B=int(sys.argv[2]) if len(sys.argv)>2 else 253;S=400;F=S-28;D='www/art/m'
def cut(p,count):
    a=np.array(Image.open(p).convert('RGB'));i=a.astype(np.int16);lo=i.min(2);ch=i.max(2)-lo
    bg=(lo>236)|((lo>200)&(ch<9));l,_=nd.label(bg);e=np.unique(np.concatenate([l[0],l[-1],l[:,0],l[:,-1]]));out=np.isin(l,e[e>0])
    # paper seen through hair, bent arms and torn cloth
    dark=nd.minimum_filter(nd.gaussian_filter(lo.astype(np.float32),1.2),9)
    hole=(lo>205)&(ch<14)&~out;h,k=nd.label(hole)
    if k:
        R=range(1,k+1);z=nd.sum(hole,h,R);t=nd.mean(lo,h,R);q=nd.median(dark,h,R);out|=np.isin(h,[j+1 for j in range(k) if (t[j]>243 and z[j]>14) or (q[j]<105 and t[j]>222 and z[j]>3)])
    out|=nd.binary_dilation(out,iterations=2)&(lo>170)&(ch<16)&(dark<120)
    m=nd.binary_opening(~out,iterations=1);l,k=nd.label(nd.binary_dilation(m,iterations=2));z=nd.sum(m,l,range(1,k+1));top=np.argsort(z)[::-1][:count];o=[]
    for j in top:
        s=nd.find_objects(l)[j];o.append((a[s],m[s]&(l[s]==j+1),s[1].start,s[0].start))
    mid=a.shape[0]/2;return sorted(o,key=lambda f:((f[3]+f[0].shape[0]/2>mid) if count>3 else 0,f[2]))
f=cut(f'raw4/{n}_f.png',6);b=cut(f'raw4/{n}_b.png',6)
# deeper tones and colours: the light of the game is added on top
G,K=dict(m_bangkay=(1.6,1.75),m_whitelady=(1.12,1.1),m_sigbin=(1.75,1.35),m_busaw=(1.4,1.3),m_centaur=(1.35,1.2),m_tiyanak=(1.35,1.3)).get(n,(1.22,1.25))
def grade(a):
    x=(a.astype(np.float32)/255)**G;g=x.mean(2,keepdims=True);return (np.clip(g+(x-g)*K,0,1)*255).astype(np.uint8)
if n=='m_bakunawa':
    for l in(f,b):l[1]=(l[1][0][:,::-1],l[1][1][:,::-1],0,0) # the second drawing looks the other way
sf=B/f[0][1].any(1).sum();sb=B/b[0][1].any(1).sum()
A=[(x,sf) for x in f];C=[(x,sb) for x in b]
if os.path.exists(f'raw4/{n}_w.png'):
    w=cut(f'raw4/{n}_w.png',2);A[2]=(w[0],B*1.03/w[0][1].any(1).sum());C[2]=(w[1],B*1.03/w[1][1].any(1).sum())
sh=np.zeros((S*3,S*6,4),np.uint8);hg=np.zeros((S*3,S*6),np.float32)
for r,row in enumerate((A,A,C)):
    for c,((rgb,m,_,_),s) in enumerate(row):
        h,w=m.shape;s=min(s,(S-8)/w,(F-4)/h);ix=nd.distance_transform_edt(~nd.binary_erosion(m,iterations=2),return_distances=False,return_indices=True);z=grade(rgb[ix[0],ix[1]])
        W,H=max(1,round(w*s)),max(1,round(h*s));im=Image.fromarray(z).resize((W,H),Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.2,70,2));al=np.array(Image.fromarray((nd.binary_erosion(m)*255).astype(np.uint8)).resize((W,H),Image.LANCZOS))
        ys,xs=np.where(m);lowx=xs[ys>h*.6];ax=(np.percentile(lowx,4)+np.percentile(lowx,96))/2*s if c in(0,1,2,3) else W/2
        x=int(np.clip(round(S/2-ax),3,S-W-3));y=F-H if c<5 else F-H+10
        sh[r*S+y:r*S+y+H,c*S+x:c*S+x+W]=np.dstack([np.array(im),al])
        q=np.zeros((S,S),np.float32);q[y:y+H,x:x+W]=al/255.;d=nd.distance_transform_edt(q>.5)
        g=np.zeros((S,S),np.float32);g[y:y+H,x:x+W]=np.array(im).mean(2)/255.
        hg[r*S:r*S+S,c*S:c*S+S]=nd.gaussian_filter(np.sqrt(np.clip(1-(1-np.clip(d/34,0,1))**2,0,1))*30,2)+nd.gaussian_filter(g,1.6)*7*(q>.5)
gy,gx=np.gradient(nd.gaussian_filter(hg,1));v=np.dstack([-gx,gy,np.ones_like(gx)]);v/=np.linalg.norm(v,axis=2,keepdims=True)
Image.fromarray(sh,'RGBA').save(f'{D}/{n}.webp',quality=90,method=4);Image.fromarray(((v*.5+.5)*255).astype(np.uint8)).resize((S*3,S*3//2),Image.BILINEAR).save(f'{D}/{n}_n.webp',quality=80)
json.dump(dict(w=S,h=S,r=3,c=6,idle=B,foot=28),open(f'{D}/{n}.json','w'));print(n,'ok')

"""Puts the models of tools/blender/props.py into the scenery atlas, in place of the drawings with the same name.
usage: sprites.py <dir of the renders> <old www/art with the drawn atlases> <www/art>
json: name -> [u, v, w, h, aspect, foot]; foot = how far above the lower edge the middle of the object stands (0 for a drawing)."""
import sys,os,json,glob
import numpy as np,cv2,OpenEXR
bl,old,out=sys.argv[1:4];PITCH=.80
PX=46 # pixels for one unit of the world: the sharpest setting shows about 42
SIZE=json.load(open(os.path.dirname(os.path.abspath(__file__))+'/sizes.json')) # height of the drawings in the game
K=1.22 # models are built a little smaller than the drawings were
BIT={'b0':'g_short','b1':'g_short','b2':'g_fern','b3':'g_fern','b4':'g_flower','b5':'g_flower','b6':'g_dry','b7':'g_leaves','b8':'g_stone','b12':'g_stone'}
blur=lambda a,s:cv2.GaussianBlur(a,(0,0),s)
def bleed(c,a): # colours carried outwards under the edge, so no dark or light line appears around the picture
    x=c*a[...,None];w=a.copy();o=x.copy()
    for s in(1.5,4,10):
        W=blur(w,s);X=blur(x,s);m=(a<.02);o=np.where(m[...,None]&(o.sum(2,keepdims=True)<1e-4),X/np.maximum(W,1e-4)[...,None]*(W>1e-4)[...,None],o)
    return np.where((a>=.02)[...,None],c,o)
def normals(f):
    ch=OpenEXR.File(f).channels();v=[np.array(ch[k].pixels,np.float32) for k in sorted(ch)] if len(ch)>1 else None;q=next(iter(ch.values())).pixels if v is None else np.dstack([v[[k.split('.')[-1] for k in sorted(ch)].index(a)] for a in 'XYZ']);return np.array(q,np.float32)[...,:3]
def model(n):
    im=cv2.imread(f'{bl}/{n}.png',-1).astype(np.float32)/255;N=normals(glob.glob(f'{bl}/nn_{n}_*.exr')[0]);j=json.load(open(f'{bl}/{n}.json'));a=im[...,3];c=im[...,:3]/np.maximum(a,1e-3)[...,None];c=np.clip(c,0,1)
    # deeper and richer than plain daylight: the game brings its own light
    m=c@np.array([.12,.58,.30],np.float32);c=np.clip(m[...,None]+(c-m[...,None])*1.22,0,1)**1.22*.95
    # world directions -> right, up and towards the eye, as the drawn normals have them
    s,k=np.sin(PITCH),np.cos(PITCH);x,y,z=N[...,0],N[...,1],N[...,2];M=np.dstack([x,y*s+z*k,-y*k+z*s]);M/=np.maximum(np.linalg.norm(M,axis=2,keepdims=True),1e-3);M[a<.3]=(0,0,1);M=blur(M,.7);M/=np.linalg.norm(M,axis=2,keepdims=True)
    return np.dstack([bleed(c,a),a]),M[...,::-1]*.5+.5,j['h'],j['foot']
def drawn(at,im,nm,k):
    u,v,w,h=at[k][:4];H,W=im.shape[:2];b=lambda q:(q[round((1-v-h)*q.shape[0]):round((1-v)*q.shape[0]),round(u*q.shape[1]):round((u+w)*q.shape[1])]);c=b(im).astype(np.float32)/255;x=c[...,:3];m=x@np.array([.12,.58,.30],np.float32)
    c[...,:3]=np.clip(m[...,None]+(x-m[...,None])*.86,0,1)*.94;return c,b(nm).astype(np.float32)[...,:3]/255 # the last drawings step back a little beside the models
S={}
for f in('props','props2'):
    at=json.load(open(f'{old}/{f}.json'));im=cv2.imread(f'{old}/{f}.webp',-1);nm=cv2.imread(f'{old}/{f}_n.webp',-1)
    for k in at:
        r=BIT.get(k,k)
        if os.path.exists(f'{bl}/{r}.png'):
            c,n,h,ft=model(r);h*=K if k[0]!='b' or not k[1:].isdigit() else 1.
        else:c,n=drawn(at,im,nm,k);h=SIZE.get(k,1.5)*(1.35 if k=='rock' else 1);ft=0
        H=round(min(420,h*PX)) if not k[1:].isdigit() else 88;W=max(2,round(H*c.shape[1]/c.shape[0]));H,W=H+(-H)%2,W+(-W)%2;p=c.copy();p[...,:3]*=p[...,3:];p=cv2.resize(p,(W,H),interpolation=cv2.INTER_AREA if c.shape[0]>H else cv2.INTER_CUBIC).clip(0,1);p[...,:3]/=np.maximum(p[...,3:],1e-3);p[...,:3]=bleed(p[...,:3].clip(0,1),p[...,3]);S[k]=(p,cv2.resize(n,(W//2,H//2),interpolation=cv2.INTER_AREA),h,ft)
W=2048;G=6;x=y=row=0;at={};pos={}
for k in sorted(S,key=lambda k:-S[k][0].shape[0]):
    h,w=S[k][0].shape[:2]
    if x+w+G>W:x=0;y+=row+G;row=0
    pos[k]=(x,y);x+=w+G;row=max(row,h)
H=(y+row+G+255)//256*256;C=np.zeros((H,W,4),np.float32);N=np.zeros((H//2,W//2,3),np.float32);N[:]=(1,.5,.5);C[...,:3]=.2
for k,(c,n,h,ft) in S.items():
    x,y=pos[k];a,b=c.shape[:2];C[y:y+a,x:x+b]=c;N[y//2:y//2+a//2,x//2:x//2+b//2]=n;at[k]=[x/W,1-(y+a)/H,b/W,a/H,b/a*1.,round(ft,4),round(h,3)]
cv2.imwrite(f'{out}/props.webp',(C.clip(0,1)*255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,92]);cv2.imwrite(f'{out}/props_n.webp',(N.clip(0,1)*255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,88]);json.dump(at,open(f'{out}/props.json','w'));print(W,H,len(at),'pictures',sum(os.path.exists(f'{bl}/{k}.png') for k in at),'models')

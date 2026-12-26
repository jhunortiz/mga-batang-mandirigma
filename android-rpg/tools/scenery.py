"""Builds the scenery atlas from the sheets drawn at the camera angle (raw4/s_*.png). What has no new drawing keeps its picture from the old atlas.
usage: scenery.py <old www/art> <www/art>
json: name -> [u, v, w, h, aspect, foot, height]; foot = how far above the lower edge the middle of the object stands."""
import sys,json
import numpy as np,cv2
from scipy import ndimage as nd
sys.path.insert(0,__file__.rsplit('/',1)[0])
from cutout import cut,grade,normals,fit
old,out=sys.argv[1:3];PX=46
# sheet -> name, foot, size against the old picture
N={'s_T1':[('balete',.12,1.06),('mangrove',.14,1),('etree',.12,1.06),('acacia',.06,1.02),('palm',.04,1),('bamboo',.09,1)],
 's_T2':[('dead',.12,1),('burnt',.12,1),('cpalm',.05,1),('bush',.24,.95),('reeds',.14,1),('rice',.14,1)],
 's_B1':[('hut',.33,1.04),('shack',.33,1.04),('nipa',.33,1.04),('bale',.26,1.04),('chapel',.31,1.06),('tomb',.32,1.04)],
 's_B2':[('beacon',.14,1),('wreck',.27,1.05),('spire',.16,1),('rootarch',.2,1),('arch',.2,1.1),('wtent',.3,1.05)],
 's_B3':[('stall',.27,1),('well',.24,1),('cart',.32,1),('crates',.3,1.05),('log',.36,1),('fence',.26,1)],
 's_B4':[('portal',.18,1.02),('eidol',.2,1.02),('idol',.2,1.02),('pillar',.12,1),('broken',.35,1),('skullpole',.08,1)],
 's_B5':[('graves',.3,1),('angel',.14,1),('ribs',.34,1.05),('scare',.1,1),('boat',.28,1.05),('wall',.3,1)],
 's_B6':[('punso',.2,1.04),('toad',.2,1),('shroom',.2,1),('crystal',.2,1.05),('obsidian',.2,1.05),('coffin',.35,1.05)],
 's_B7':[('rock',.36,.92),('rock2',.3,1.05),('torch',.08,1.),('brazier',.18,1),('jars',.28,1),('altar',.34,1.1)],
 's_B8':[('stakes',.3,1),('skulls',.36,1),('lotus',.4,1),('anchor',.25,1),('coral',.28,1),('bloom',.26,1)],
 's_B9':[('vent',.36,1.25),('banana',.1,1),('fern',.2,1),('flower',.22,1),('gate',.2,1),None]}
H0=dict(rock2=4.2,banana=6.2,fern=2.5,flower=2.4,gate=7,trophy=3,doll=3.6,stone=4.6,seed=4.4,loom=3.8,anvil=3.4,head=5.2,banner=5.4,fire=3.,shell=3.4,bell=5.2)
UNDER={'cart','stall','hut','nipa','shack','bale','well','crates','wtent','rootarch','log','torch','fence','brazier','stakes','balete','mangrove','etree','acacia','bamboo','dead','burnt','cpalm','palm','banana'}
def under(c,a): # paper that shows between wheels, posts, legs and branches
    lo,ch=c.min(2),c.max(2)-c.min(2);p=(lo>.42)&(ch<.075)&(a>.3);p[:int(a.shape[0]*(.0 if a.shape[0]<0 else .45))]=False;g=cv2.GaussianBlur(lo,(0,0),2);p&=np.abs(lo-g)<.10
    l,k=nd.label(p);z=nd.sum(p,l,range(1,k+1)) if k else [];w=np.isin(l,[j+1 for j in range(k) if z[j]>45]);w=nd.binary_dilation(w,iterations=2);return a*(1-nd.gaussian_filter(w.astype(np.float32),.8))
at=json.load(open(f'{old}/props.json'));im=cv2.cvtColor(cv2.imread(f'{old}/props.webp',-1),cv2.COLOR_BGRA2RGBA);nm=cv2.cvtColor(cv2.imread(f'{old}/props_n.webp',-1)[...,:3],cv2.COLOR_BGR2RGB);S={}
G={'etree':(1.1,1.12),'shroom':(1.1,1.1),'rice':(1.15,1.15)}
for sh,L in N.items():
    for q,n in zip(cut(f'raw4/{sh}.png'),L):
        if not n:continue
        k,ft,s=n;c,a=q;a=under(c,a) if k in UNDER else a;r=c.shape[1]/c.shape[0]
        if k in at:o=at[k];h=np.sqrt(o[6]*o[6]*o[4]/r) if k not in('torch','brazier') else o[6]*1.1;h=min(max(h,o[6]*.84),o[6]*1.16)*s
        else:h=H0[k]
        H=round(min(420,h*PX));W=max(2,round(H*r));H,W=H+(-H)%2,W+(-W)%2;g=grade(c,*G.get(k,(1.2,1.2)));nn=normals(g,a,30*c.shape[0]/480,7,34*c.shape[0]/480);p,al=fit(g,a,W,H)
        bl=cv2.GaussianBlur(p,(0,0),1.1);p=np.clip(p+(p-bl)*.55,0,1);v,_=fit(nn,np.ones(a.shape),W//2,H//2);S[k]=(np.dstack([p,al]),v,h,ft)
for k,o in at.items():
    if k in S:continue
    u,v,w,h=o[:4];b=lambda q:q[round((1-v-h)*q.shape[0]):round((1-v)*q.shape[0]),round(u*q.shape[1]):round((u+w)*q.shape[1])]
    p=b(im).astype(np.float32)/255;H,W=p.shape[0]//2*2,p.shape[1]//2*2;S[k]=(p[:H,:W],cv2.resize(b(nm),(W//2,H//2)).astype(np.float32)/255,o[6],o[5])
    if not k[1:].isdigit():print('old picture:',k)
W=2048;G=6;x=y=row=0;pos={};js={}
for k in sorted(S,key=lambda k:-S[k][0].shape[0]):
    h,w=S[k][0].shape[:2]
    if x+w+G>W:x=0;y+=row+G;row=0
    pos[k]=(x,y);x+=w+G;row=max(row,h)
H=(y+row+G+255)//256*256;C=np.zeros((H,W,4),np.float32);C[...,:3]=.15;M=np.zeros((H//2,W//2,3),np.float32);M[:]=(.5,.5,1)
for k,(c,n,h,ft) in S.items():x,y=pos[k];a,b=c.shape[:2];C[y:y+a,x:x+b]=c;M[y//2:y//2+a//2,x//2:x//2+b//2]=n;js[k]=[x/W,1-(y+a)/H,b/W,a/H,b/a,ft,round(float(h),3)]
cv2.imwrite(f'{out}/props.webp',cv2.cvtColor((C.clip(0,1)*255).astype(np.uint8),cv2.COLOR_RGBA2BGRA),[cv2.IMWRITE_WEBP_QUALITY,92]);cv2.imwrite(f'{out}/props_n.webp',cv2.cvtColor((M.clip(0,1)*255).astype(np.uint8),cv2.COLOR_RGB2BGR),[cv2.IMWRITE_WEBP_QUALITY,86]);json.dump(js,open(f'{out}/props.json','w'));print(W,H,len(js))

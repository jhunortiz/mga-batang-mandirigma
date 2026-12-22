"""Cut HUD frames (green centre becomes a hole) and skill pictures: ui.py raw2 www/art"""
import sys,os,json,numpy as np
from PIL import Image
from scipy import ndimage as nd
raw,out=sys.argv[1:3];os.makedirs(out+'/u',exist_ok=True);os.makedirs(out+'/s',exist_ok=True)
a=np.array(Image.open(raw+'/u_hud.png').convert('RGB')).astype(int);H,W=a.shape[:2]
green=(a[...,1]>140)&(a[...,1]-a[...,0]>70)&(a[...,1]-a[...,2]>70);wh=a.min(2)>232;L,n=nd.label(wh);sz=nd.sum(wh,L,range(1,n+1));paper=np.isin(L,[i+1 for i in range(n) if sz[i]>70]);fg=nd.binary_opening(~paper,iterations=2)
names=['life','mana','attack','skill','base','knob','slot','pot'];hole={}
from collections import defaultdict
LB,k=nd.label(fg);ob=nd.find_objects(LB);A=nd.sum(fg,LB,range(1,k+1))
big=sorted([i for i in range(k) if A[i]>8000],key=lambda i:-A[i]);print(len(big),'frames')
def save(nm,m,y0,x0):
    ys,xs=np.where(m);gm=green&m
    if gm.sum()>900: # square crop centred on the hole, so the frame fits around a round or square button
        gy,gx=np.where(nd.binary_opening(gm,iterations=3));cy,cx=(gy.min()+gy.max())/2,(gx.min()+gx.max())/2;hr=(gy.max()-gy.min()+gx.max()-gx.min())/4
    else:cy,cx=(ys.min()+ys.max())/2,(xs.min()+xs.max())/2;hr=0
    R=max(cy-ys.min(),ys.max()-cy,cx-xs.min(),xs.max()-cx)+3;gr=nd.binary_dilation(gm,iterations=2)&(a[...,1]>a[...,0]+18)&(a[...,1]>a[...,2]+18)|gm
    al=(nd.binary_erosion(m)&~gr).astype(np.float32);inn=al>0;ix=nd.distance_transform_edt(~inn,return_distances=False,return_indices=True);rgb=a[ix[0],ix[1]].astype(np.uint8);al=(nd.gaussian_filter(al,.6)*255).astype(np.uint8)
    im=Image.fromarray(np.dstack([rgb,al]));im=im.crop((round(cx-R),round(cy-R),round(cx+R),round(cy+R))).resize((300,300),Image.LANCZOS);im.save(f'{out}/u/{nm}.webp',quality=88);hole[nm]=round((1-hr/R)/2,3)
C=[(163,213),(456,203),(751,207),(1045,207),(163,584),(456,588),(732,576),(1037,576)]
yy,xx=np.mgrid[:H,:W];near=np.argmin([np.hypot(yy-c[1],xx-c[0]) for c in C],0)
for i,nm in enumerate(names):
    m=fg&(near==i);l,q=nd.label(m);s=nd.sum(m,l,range(1,q+1));m=nd.binary_fill_holes(l==int(np.argmax(s))+1);save(nm,m,0,0)
print('hole inset',hole)
for f,hs in (('u_s1','yohann sophia zaina rayleigh'),('u_s2','angelica chloe henzo amirah')):
    p=f'{raw}/{f}.png'
    if not os.path.exists(p):print('missing',f);continue
    a=np.array(Image.open(p).convert('RGB'));m=nd.binary_opening(a.min(2)<225,iterations=2);m=nd.binary_closing(m,iterations=3);l,k=nd.label(nd.binary_fill_holes(m));ob=[o for o in nd.find_objects(l) if o[0].stop-o[0].start>90 and o[1].stop-o[1].start>90];assert len(ob)==16,(f,len(ob));ob.sort(key=lambda o:o[0].start);ob=[o for r in range(4) for o in sorted(ob[r*4:r*4+4],key=lambda o:o[1].start)]
    for i,o in enumerate(ob):
        y0,y1,x0,x1=o[0].start+7,o[0].stop-7,o[1].start+7,o[1].stop-7;s=min(y1-y0,x1-x0);cx,cy=(x0+x1)//2,(y0+y1)//2;Image.fromarray(a[cy-s//2:cy+s//2,cx-s//2:cx+s//2]).resize((176,176),Image.LANCZOS).save(f'{out}/s/{hs.split()[i//4]}{i%4}.webp',quality=88)
    print(f,'ok')

"""Cut a white-background pose sheet (rows x cols) into a sprite atlas.
usage: cut.py src.png out.webp rows cols [cellHeight]
Each output cell shares one scale; feet are aligned per row. Writes out.json with cell size and anchor."""
import sys,json
from PIL import Image,ImageFilter
import numpy as np
from scipy import ndimage as nd
src,out,R,C=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]);CH=int(sys.argv[5]) if len(sys.argv)>5 else 320
im=np.array(Image.open(src).convert('RGB')).astype(np.int16);H,W=im.shape[:2]
# erase the browser's pointer if it was captured
mn=im.min(2);mx=im.max(2)
white=(mn>236)&((mx-mn)<14)
lab,n=nd.label(white);edge=np.unique(np.concatenate([lab[0],lab[-1],lab[:,0],lab[:,-1]]));edge=edge[edge>0]
bg=np.isin(lab,edge)
# enclosed pure-white holes (between legs, inside a slingshot): big and almost exactly white
sz=nd.sum(white,lab,range(1,n+1))
for i in range(1,n+1):
    if i in edge or sz[i-1]<60: continue
    m=lab==i
    if mn[m].mean()>251.5: bg|=m
fg=nd.binary_opening(~bg,iterations=1)
L,m=nd.label(nd.binary_dilation(fg,iterations=2));L=L*fg
ob=nd.find_objects(L);a=nd.sum(fg,L,range(1,m+1))
big=sorted(range(m),key=lambda i:-a[i])[:R*C]
cy=lambda i:(ob[i][0].start+ob[i][0].stop)/2
cx=lambda i:(ob[i][1].start+ob[i][1].stop)/2
big.sort(key=cy);rows=[sorted(big[r*C:(r+1)*C],key=cx) for r in range(R)];order=[i for r in rows for i in r]
grp={i:[i] for i in order}
for i in range(m):
    if i in grp or a[i]<12: continue
    if abs(cx(i)-960)<30 and abs(cy(i)-412)<30 and a[i]<900: continue   # pointer
    def d(j):
        s=ob[j];dx=max(s[1].start-cx(i),0,cx(i)-s[1].stop);dy=max(s[0].start-cy(i),0,cy(i)-s[0].stop);return dx+dy
    j=min(order,key=d)
    if d(j)<26: grp[j].append(i)
# alpha with slightly pulled-in edge so no white fringe stays
cuts=[]
for k,i in enumerate(order):
    msk=np.isin(L,[g+1 for g in grp[i]]);ys,xs=np.where(msk);y0,y1,x0,x1=max(ys.min()-3,0),min(ys.max()+4,H),max(xs.min()-3,0),min(xs.max()+4,W)
    m2=msk[y0:y1,x0:x1];core=nd.binary_erosion(m2,iterations=1)
    al=np.array(Image.fromarray((core*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(.6))).astype(np.int16)
    rgb=im[y0:y1,x0:x1].copy()
    # bleed inner colour outward to kill the white fringe
    inner=nd.binary_erosion(m2,iterations=2);idx=nd.distance_transform_edt(~inner,return_distances=False,return_indices=True)
    fr=~inner;rgb[fr]=rgb[idx[0][fr],idx[1][fr]]
    cuts.append((np.dstack([rgb,al]).clip(0,255).astype(np.uint8),x0,y0))
base=[max(c[2]+c[0].shape[0] for c in cuts[r*C:(r+1)*C]) for r in range(R)]
# horizontal anchor = middle of the lower body (feet); fall back to box centre
items=[]
for k,(p,x0,y0) in enumerate(cuts):
    al=p[...,3]>120;h=p.shape[0];low=al[int(h*.55):];xs=np.where(low.any(0))[0];ax=(xs.min()+xs.max())/2 if len(xs) else p.shape[1]/2
    items.append((p,ax,base[k//C]-y0))
up=max(i[2] for i in items);half=max(max(i[1],i[0].shape[1]-i[1]) for i in items)
s=CH/(up+4);cw=int(np.ceil(half*2*s))+4;sheet=Image.new('RGBA',(cw*C,CH*R))
for k,(p,ax,u) in enumerate(items):
    q=Image.fromarray(p,'RGBA');q=q.resize((max(1,round(q.width*s)),max(1,round(q.height*s))),Image.LANCZOS)
    sheet.alpha_composite(q,(max(0,int(k%C*cw+cw/2-ax*s)),max(0,int((k//C+1)*CH-2-u*s))))
sheet.save(out,quality=90,method=4)
json.dump(dict(w=cw,h=CH,r=R,c=C,idle=round(items[0][2]*s)),open(out.rsplit('.',1)[0]+'.json','w'))
print(out,sheet.size,'cell',cw,CH,'cells',len(order),'min area',int(min(a[i] for i in order)))

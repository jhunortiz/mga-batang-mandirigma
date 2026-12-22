"""Cut item sheets into single pictures. usage: items.py raw2 outArt
w1,w2 -> w/<hero><tier>.webp, hm -> w/helm<tier>.webp (5 turned views) + helm.json, gr/ar1/ar2 -> i/*.webp icons"""
import sys,json,os
from PIL import Image
import numpy as np
from scipy import ndimage as nd
src,out=sys.argv[1:3];os.makedirs(out+'/w',exist_ok=True);os.makedirs(out+'/i',exist_ok=True)
def cut(path,R,C):
    a=np.array(Image.open(path).convert('RGB'));H,W=a.shape[:2];i=a.astype(int);mn,mx=i.min(2),i.max(2);white=(mn>228)&(mx-mn<20);lab,n=nd.label(white)
    e=np.unique(np.concatenate([lab[0],lab[-1],lab[:,0],lab[:,-1]]));sz=nd.sum(white,lab,range(n+1));me=nd.mean(mn,lab,range(n+1));bg=np.isin(lab,e[e>0])
    for k in range(1,n+1):
        if sz[k]>H*W/(R*C)*.004 and me[k]>247:bg|=lab==k
    fg=nd.binary_opening(~bg);cells=[[None]*C for _ in range(R)];L,m=nd.label(nd.binary_dilation(fg,iterations=1));L*=fg;own={}
    for k,o in enumerate(nd.find_objects(L)):
        if o is None:continue
        cy=(o[0].start+o[0].stop)/2;cx=(o[1].start+o[1].stop)/2;own.setdefault((min(R-1,int(cy*R/H)),min(C-1,int(cx*C/W))),[]).append(k+1)
    ar=nd.sum(fg,L,range(m+1))
    for (r,c),ks in own.items():
        ks=[k for k in ks if ar[k]>20];M=np.isin(L,ks)
        if not M.any():continue
        ys,xs=np.where(M);y0,y1,x0,x1=max(0,ys.min()-2),ys.max()+3,max(0,xs.min()-2),xs.max()+3;q=a[y0:y1,x0:x1].copy();mm=M[y0:y1,x0:x1];inn=nd.binary_erosion(mm,iterations=1);ix=nd.distance_transform_edt(~inn,return_distances=False,return_indices=True);q[~inn]=q[ix[0][~inn],ix[1][~inn]]
        al=nd.gaussian_filter(nd.binary_erosion(mm).astype(np.float32),.6);cells[r][c]=Image.fromarray(np.dstack([q,(al*255).astype(np.uint8)]),'RGBA')
    return cells
HE=['yohann','sophia','zaina','rayleigh','angelica','chloe','henzo','amirah'];ex=lambda n:os.path.exists(f'{src}/i_{n}.png')
def icon(im,p,S=176):
    im=im.crop(im.getchannel('A').point(lambda v:255*(v>20)).getbbox())
    k=(S-8)/max(im.size);im=im.resize((max(1,round(im.width*k)),max(1,round(im.height*k))),Image.LANCZOS);c=Image.new('RGBA',(S,S));c.alpha_composite(im,((S-im.width)//2,(S-im.height)//2));c.save(p,quality=88)
for n,b in (('w1',0),('w2',2)):
    if ex(n):
        for r,row in enumerate(cut(f'{src}/i_{n}.png',2,8)):
            for c,im in enumerate(row):
                im.save(f'{out}/w/{HE[c]}{b+r}.webp',quality=90);icon(im.rotate(-45,expand=True,resample=Image.BICUBIC) if c!=4 else im,f'{out}/i/{HE[c]}{b+r}.webp')
def opened(im,side=False):
    """Take the dark lining out of the face opening, so the real face shows."""
    a=np.array(im);al=a[...,3]>120;l=a[...,:3].astype(int).max(2);d=al&(l<72);d=nd.binary_opening(d,iterations=4);L,n=nd.label(d)
    if not n:return im,None
    ar=nd.sum(d,L,range(1,n+1));k=int(np.argmax(ar))+1
    if ar[k-1]<al.sum()*.03:return im,None
    if side and np.where(L==k)[1].mean()<a.shape[1]*.6:return im,None  # shade at the back of the helmet, not the face
    m=nd.binary_dilation(L==k,iterations=5)&al&(l<96);a[m,3]=0;ys=np.where(m)[0];return Image.fromarray(a,'RGBA'),int(np.percentile(ys,3))
if ex('hm'):
    br=[]
    for r,row in enumerate(cut(f'{src}/i_hm.png',4,5)):
        icon(row[1],f'{out}/i/helm{r}.webp');op=[opened(i,c==2) if c<3 else (i,None) for c,i in enumerate(row)];w=max(i.width for i in row);h=max(i.height for i in row);s=Image.new('RGBA',(w*5,h));b=[]
        for c,(i,y) in enumerate(op):s.alpha_composite(i,(c*w+(w-i.width)//2,h-i.height));b.append(None if y is None else (h-i.height+y)/h)
        f=[x for x in b if x is not None] or [.5];b=[round(x if x is not None else float(np.mean(f)),3) for x in b];s.save(f'{out}/w/helm{r}.webp',quality=90);br.append(b)
    json.dump(dict(brow=br),open(out+'/w/helm.json','w'));print('brow',br)
if ex('gr'):
    for r,row in enumerate(cut(f'{src}/i_gr.png',4,4)):
        for c,i in enumerate(row):icon(i,f'{out}/i/{["gloves","boots","amulet","ring"][c]}{r}.webp')
for n,hs in (('ar1',HE[:4]),('ar2',HE[4:])):
    if ex(n):
        for r,row in enumerate(cut(f'{src}/i_{n}.png',4,4)):
            for c,i in enumerate(row):icon(i,f'{out}/i/armor_{hs[c]}{r}.webp')

# Puts back the white shine that was cut out together with the white paper (sword, flasks, winged helmet). Run after items.py.
import numpy as np
from PIL import Image
from scipy import ndimage as nd
A='www/art/'
def load(f):return np.array(Image.open(A+f+'.webp').convert('RGBA'))
def fill(a,g):
    g=nd.binary_dilation(g,iterations=2)&(a[...,3]<250)|g;a[g]=(226,233,243,255);b=nd.gaussian_filter(a[...,:3].astype(float),(1,1,0));r=nd.binary_dilation(g);a[r&(a[...,3]>250),:3]=b[r&(a[...,3]>250)].astype(np.uint8);return a
def holes(a,lo,hi=1e9,rows=None):
    s=a[...,3]>120;l,n=nd.label(nd.binary_fill_holes(s)&~s);z=np.bincount(l.ravel());k=np.isin(l,[i for i in range(1,n+1) if lo<z[i]<hi])
    if rows:k[int(a.shape[0]*rows):]=False
    return k
for k in range(4):
    for d in 'wis':a=load(f'{d}/angelica{k}');Image.fromarray(fill(a,holes(a,60))).save(f'{A}{d}/angelica{k}.webp',quality=92)
a=load('w/helm2');Image.fromarray(fill(a,holes(a,60,rows=.45))).save(A+'w/helm2.webp',quality=92)
a=load('i/helm2');Image.fromarray(fill(a,holes(a,60,rows=.45))).save(A+'i/helm2.webp',quality=92)
a=load('w/yohann1');s=a[...,3]>120;blade=int(a.shape[0]*.56);p=np.pad(s,40);r=15;y,x=np.ogrid[-r:r+1,-r:r+1];g=nd.binary_closing(p,x*x+y*y<=r*r)[40:-40,40:-40]&~s
# the left half of the blade mirrors the right half
ax=int(np.median([np.where(q)[0].max()+np.where(q)[0].min() for q in s[int(a.shape[0]*.72):int(a.shape[0]*.85)]])/2);m=np.zeros_like(s);w=s.shape[1]
for i in range(blade):
    for j in range(ax+1):
        c=2*ax-j
        if c<w and s[i,c]:m[i,j]=True
g=(g|m)&~s;g[blade:]=False;a=fill(a,g);im=Image.fromarray(a);im.save(A+'w/yohann1.webp',quality=92)
old=Image.open(A+'i/yohann1.webp').convert('RGBA');q=im.rotate(-45,expand=True,resample=Image.BICUBIC);q=q.crop(q.getbbox());b=old.getbbox();f=max(b[2]-b[0],b[3]-b[1])/max(q.size);q=q.resize((int(q.width*f),int(q.height*f)),Image.LANCZOS);o=Image.new('RGBA',old.size);o.alpha_composite(q,((o.width-q.width)//2,(o.height-q.height)//2));o.save(A+'i/yohann1.webp',quality=92)
# the mana globe came with white paper between the dragon's wings
from scipy import ndimage as nd
f='www/art/u/mana.webp';a=np.array(Image.open(f).convert('RGBA'));b=a.astype(int);w=(b[...,:3].min(2)>236)&(b[...,3]>120);l,n=nd.label(w)
if n:
    z=nd.sum(w,l,range(1,n+1));g=np.isin(l,[i+1 for i in range(n) if z[i]>30]);a[nd.binary_dilation(g,iterations=3)&(b[...,:3].min(2)>150),3]=0;Image.fromarray(a).save(f,quality=92)

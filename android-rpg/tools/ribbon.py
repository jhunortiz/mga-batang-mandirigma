"""Angelica's long ribbon ends were left in the marker blue: give them the same key as her headband. Run last: ribbon.py www/art/h"""
import sys,numpy as np
from PIL import Image
from scipy import ndimage as nd
O=sys.argv[1];S=448
src=open(__file__.rsplit('/',1)[0]+'/hero.py').read();ns={};exec(src.split('def seam')[0],ns)
for t in range(4):
    a=np.array(Image.open(f'{O}/h_angelica{t}.webp').convert('RGBA'));p=f'{O}/h_angelica{t}_k.png';k=np.array(Image.open(p).convert('RGB'));h,s,v=ns['hsv'](a[...,:3]);y=np.arange(a.shape[0])[:,None]%S
    old=k[...,0]>200;ID=int(np.median(k[...,0][old]));mx=a[...,:3].max(2);r=np.median(k[...,1][old]/np.maximum(mx[old],1))
    m=(a[...,3]>60)&(y<S*.56)&(h>200)&(h<262)&(s>.45)&(v>.16)&(k[...,0]<40);m=nd.binary_opening(m)|(m&nd.binary_dilation(old,iterations=3))
    k[...,0][m]=ID;k[...,1][m]=np.round((mx[m]*r).clip(0,255)/10)*10;print(t,ID,round(float(r),2),old.sum(),m.sum());q=Image.fromarray(k);q.save(p,optimize=True);q.save(p[:-3]+'webp',lossless=True,quality=100,method=4,exact=True)

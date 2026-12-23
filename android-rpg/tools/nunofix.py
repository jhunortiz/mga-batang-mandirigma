"""Take the pale green glow off the nuno's staff and breath: nunofix.py raw2 raw3 (the game draws its own light)"""
import sys,numpy as np
from PIL import Image
from scipy import ndimage as nd
for d,k in((sys.argv[1],1),(sys.argv[2],3)):
    p=d+'/m_nuno.png';a=np.array(Image.open(p).convert('RGB'));i=a.astype(int);H,W=a.shape[:2]
    pale=(i.min(2)>118)&(i[...,1]-i[...,0]>8);paper=i.min(2)>238;z=np.zeros((H,W),bool);z[:,round(W*3.05/6):]=1
    ok=(pale|paper)&z;l,n=nd.label(ok);big=np.bincount(l.ravel())>4000*k*k;big[0]=False;g=nd.binary_dilation(big[l],iterations=k)&((i.min(2)>105)&(i[...,1]-i[...,0]>5)|paper)
    l2,_=nd.label(~(g|paper)&z);s=np.bincount(l2.ravel());dust=s<260*k*k;dust[0]=False;g|=dust[l2]
    a[g]=255;Image.fromarray(a).save(p)

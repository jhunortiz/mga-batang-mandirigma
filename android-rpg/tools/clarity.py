"""Clearer light and shade inside the hero sheets: folds, hair and faces read better at the far game camera.
Only brightness changes, colours and outlines stay. usage: clarity.py <source folder> <www/art/h>   (always start from the untouched sheets)"""
import sys,glob,os
from concurrent.futures import ProcessPoolExecutor
import numpy as np,cv2
from PIL import Image
src,dst=sys.argv[1:3]
def soft(l,a,s):
    k=max(1,int(s//3));h,w=l.shape;d=(w//k,h//k)
    x=cv2.resize(l*a,d,interpolation=cv2.INTER_AREA);m=cv2.resize(a,d,interpolation=cv2.INTER_AREA)
    x=cv2.GaussianBlur(x,(0,0),s/k);m=cv2.GaussianBlur(m,(0,0),s/k);return cv2.resize(x/np.maximum(m,.02),(w,h),interpolation=cv2.INTER_LINEAR)
def one(f):
    i=np.asarray(Image.open(f).convert('RGBA'));a=i[...,3].astype(np.float32)/255;l=cv2.cvtColor(i[...,:3],cv2.COLOR_RGB2GRAY).astype(np.float32)/255
    wide,near=soft(l,a,16),soft(l,a,3);d=.32*(l-wide)+.7*(l-near)
    # strong lines are strong enough already: small differences grow most
    d=np.tanh(d*5)/5;n=np.clip(l+d*(1-.45*np.abs(2*l-1)),0,1);g=(n+.02)/(l+.02);g=1+(np.clip(g,.62,1.5)-1)*np.clip(a*1.6-.6,0,1)
    o=np.clip(i[...,:3]*g[...,None],0,255).astype(np.uint8);Image.fromarray(np.dstack([o,i[...,3]])).save(f'{dst}/{os.path.basename(f)}','WEBP',quality=94,method=4,exact=False);return os.path.basename(f)
if __name__=='__main__':
    fs=[f for f in glob.glob(src+'/h_*.webp') if not f.endswith(('_n.webp','_k.webp'))]
    with ProcessPoolExecutor(3) as p:print(len(list(p.map(one,fs))),'sheets')

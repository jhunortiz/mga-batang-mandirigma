"""Splits the key maps of the hero sheets: _k keeps only WHERE gloves, boots and headband are (hard edges, lossless, tiny), _s keeps how
light they are (soft, half size, lossy). Saves about 3 MB in the APK. usage: shade.py <folder with the full _k.png files> <www/art/h>"""
import sys,glob,os
from concurrent.futures import ProcessPoolExecutor
import numpy as np,cv2
from PIL import Image
src,dst=sys.argv[1:3]
def one(f):
    a=np.asarray(Image.open(f).convert('RGB')).copy();n=os.path.basename(f)[:-6];g=a[...,1].astype(np.float32);w=(a[...,0]>0).astype(np.float32);h,W=g.shape
    s=cv2.GaussianBlur(g*w,(0,0),.8)/np.maximum(cv2.GaussianBlur(w,(0,0),.8),.01);s=np.where(w>0,s,0)
    # around the parts the value goes on outwards, so that the small picture has no dark edge
    m=cv2.GaussianBlur(w,(0,0),6);o=np.where(m>.004,cv2.GaussianBlur(s*w,(0,0),6)/np.maximum(m,.004),110);s=np.where(w>0,s,o)
    Image.fromarray(np.clip(cv2.resize(s,(W//2,h//2),interpolation=cv2.INTER_AREA),0,255).astype(np.uint8)).save(f'{dst}/{n}_s.webp','WEBP',quality=50,method=6)
    a[...,1]=0;a[...,2]=0;Image.fromarray(a).save(f'{dst}/{n}_k.png');Image.fromarray(a).save(f'{dst}/{n}_k.webp','WEBP',lossless=True,quality=100,method=4,exact=True);return os.path.getsize(f'{dst}/{n}_s.webp')
if __name__=='__main__':
    with ProcessPoolExecutor(4) as p:print('shade',sum(p.map(one,glob.glob(src+'/h_*_k.png'))))

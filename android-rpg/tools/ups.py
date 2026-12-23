"""Enlarge whole drawing sheets three times (Real-ESRGAN, AVX512-BF16/AMX): BF=1 python ups.py raw2 raw3 name ..."""
import sys,os,time,runpy,numpy as np
from PIL import Image
A=[os.path.abspath(x) for x in sys.argv[1:3]];N=sys.argv[3:];run=runpy.run_path(os.path.dirname(os.path.abspath(__file__))+'/upp.py')['run']
for n in N:
    s=time.time();a=np.array(Image.open(f'{A[0]}/{n}.png').convert('RGB')).astype(np.float32)/255;H,W=a.shape[:2];o=np.full((H*3,W*3,3),255,np.uint8);B,P=256,12
    for y in range(0,H,B):
        for x in range(0,W,B):
            y0,x0,y1,x1=max(0,y-P),max(0,x-P),min(H,y+B+P),min(W,x+B+P);z=a[y0:y1,x0:x1]
            if z.min()>.97:continue
            q=run(z)*255+.5;q=np.array(Image.fromarray(q.clip(0,255).astype(np.uint8)).resize(((x1-x0)*3,(y1-y0)*3),Image.LANCZOS));h,w=min(B,H-y),min(B,W-x);o[y*3:(y+h)*3,x*3:(x+w)*3]=q[(y-y0)*3:(y-y0+h)*3,(x-x0)*3:(x-x0+w)*3]
    Image.fromarray(o).save(f'{A[1]}/{n}.png',compress_level=1);print(n,round(time.time()-s,1),flush=True)

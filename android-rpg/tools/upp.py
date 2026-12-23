# packs the drawn parts of a sheet tightly, enlarges them, puts them back
import sys,os,time,runpy,numpy as np,torch
from PIL import Image
sys.argv=['up.py','/tmp/none'];sys.path.insert(0,'/home/user/ext/esr');os.chdir('/home/user/ext/esr');g=runpy.run_path('up.py');n=g['n'].to(memory_format=torch.channels_last)
BF=os.environ.get('BF')=='1'
def run(x):
    t=torch.from_numpy(x.transpose(2,0,1).copy())[None].to(memory_format=torch.channels_last)
    with torch.inference_mode(),torch.autocast('cpu',dtype=torch.bfloat16,enabled=BF):return n(t)[0].float().clamp(0,1).numpy().transpose(1,2,0)
def sheet(f,q,only=None):
    a=np.array(Image.open(f).convert('RGB')).astype(np.float32)/255;H,W=a.shape[:2];out=np.full((H*3,W*3,3),255,np.uint8);P=8
    for r in range(H//320):
        for c in range(W//320):
            if only and (r,c)!=only:continue
            z=a[r*320:r*320+320,c*320:c*320+320];m=z.min(2)<.97
            if not m.any():continue
            y=np.where(m.any(1))[0];x=np.where(m.any(0))[0];y0,y1,x0,x1=max(0,y[0]-P),min(320,y[-1]+P+1),max(0,x[0]-P),min(320,x[-1]+P+1)
            o=Image.fromarray((run(z[y0:y1,x0:x1])*255+.5).astype(np.uint8)).resize(((x1-x0)*3,(y1-y0)*3),Image.LANCZOS);out[(r*320+y0)*3:(r*320+y1)*3,(c*320+x0)*3:(c*320+x1)*3]=np.array(o)
    if q:Image.fromarray(out).save(q+'.tmp.png',compress_level=1);os.replace(q+'.tmp.png',q)
    return out
if __name__=='__main__':
    for h in 'yohann sophia zaina rayleigh angelica chloe henzo amirah'.split():
        for t in range(4):
            q=f'/home/user/ext/hout/h_{h}{t}.png'
            if os.path.exists(q):continue
            s=time.time();sheet(f'/tmp/hin/h_{h}{t}.png',q);print(h,t,round(time.time()-s,1),flush=True)

# Real-ESRGAN anime 6B (BSD-3) on the CPU, in tiles. usage: up.py out_dir file...
import sys,os,time,torch,numpy as np
from torch import nn
import torch.nn.functional as F
from PIL import Image
torch.set_num_threads(int(os.environ.get('TH','4')))
class D(nn.Module):
    def __init__(s,n=64,g=32):
        super().__init__()
        for i in range(5):setattr(s,f'conv{i+1}',nn.Conv2d(n+g*i,n if i==4 else g,3,1,1))
    def forward(s,x):
        L=[x]
        for i in range(4):L.append(F.leaky_relu(getattr(s,f'conv{i+1}')(torch.cat(L,1)),.2,True))
        return s.conv5(torch.cat(L,1))*.2+x
class R(nn.Module):
    def __init__(s):super().__init__();s.rdb1,s.rdb2,s.rdb3=D(),D(),D()
    def forward(s,x):return s.rdb3(s.rdb2(s.rdb1(x)))*.2+x
class N(nn.Module):
    def __init__(s):
        super().__init__();c=lambda a,b:nn.Conv2d(a,b,3,1,1);s.conv_first=c(3,64);s.body=nn.Sequential(*[R() for _ in range(6)]);s.conv_body=c(64,64);s.conv_up1=c(64,64);s.conv_up2=c(64,64);s.conv_hr=c(64,64);s.conv_last=c(64,3)
    def forward(s,x):
        f=s.conv_first(x);f=f+s.conv_body(s.body(f));l=lambda t:F.leaky_relu(t,.2,True);u=lambda t:F.interpolate(t,scale_factor=2,mode='nearest');f=l(s.conv_up1(u(f)));f=l(s.conv_up2(u(f)));return s.conv_last(l(s.conv_hr(f)))
n=N();w=torch.load(os.path.dirname(os.path.abspath(__file__))+'/m.pth',weights_only=True);n.load_state_dict(w.get('params_ema',w));n.eval()
o=sys.argv[1];os.makedirs(o,exist_ok=True)
for f in sys.argv[2:]:
    q=f'{o}/{os.path.basename(f)}'
    if os.path.exists(q):continue
    t=time.time();a=np.array(Image.open(f).convert('RGB')).astype(np.float32)/255;H,W=a.shape[:2];P=12;S=200;out=np.zeros((H*4,W*4,3),np.float32);b=np.pad(a,((P,P),(P,P),(0,0)),mode='reflect')
    with torch.inference_mode():
        for y in range(0,H,S):
            for x in range(0,W,S):
                h,v=min(S,H-y),min(S,W-x);c=b[y:y+h+2*P,x:x+v+2*P]
                if c.min()>.985:out[y*4:(y+h)*4,x*4:(x+v)*4]=1;continue
                r=n(torch.from_numpy(c.transpose(2,0,1))[None])[0].clamp(0,1).numpy().transpose(1,2,0);out[y*4:(y+h)*4,x*4:(x+v)*4]=r[P*4:(P+h)*4,P*4:(P+v)*4]
    Image.fromarray((out*255+.5).astype(np.uint8)).resize((W*3,H*3),Image.LANCZOS).save(q);print(os.path.basename(f),round(time.time()-t,1),'s',flush=True)

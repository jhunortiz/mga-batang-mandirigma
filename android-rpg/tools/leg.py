"""One clean leg for the run seen from the side: the boot that stands in the passing pose (cell 2), with the trouser leg of the standing pose above it.
leg.py base320 www/art/h  -> rig[2].leg in every json (320 px numbers). Run after rig.py and sharp.py."""
import json,glob,os,sys,numpy as np
from PIL import Image
from scipy import ndimage as nd
B,O=sys.argv[1:3]
for f in sorted(glob.glob(B+'/h_*?.json')):
    A=np.array(Image.open(f[:-5]+'.webp').convert('RGBA'))[...,3];K=np.array(Image.open(f[:-5]+'_k.png').convert('RGB'))[...,0]
    def boots(c):
        a=A[640:960,c*320:c*320+320]>90;k=K[640:960,c*320:c*320+320];b=(k>=140)&(k<200)&a;L,m=nd.label(nd.binary_opening(b,iterations=2));sz=nd.sum(b,L,range(1,m+1));return a,b,L,[i+1 for i in range(m) if sz[i]>150]
    a,b,L,big=boots(2);i=max(big,key=lambda i:np.where(L==i)[0].max());m=nd.binary_dilation(L==i,iterations=1);ys=np.where(m.any(1))[0]
    # keep the outline, not what is drawn beside it
    o=nd.binary_dilation(m,iterations=3)&a;o[:ys[0]]=False;sp=[[int(y),int(np.where(o[y])[0][0]),int(np.where(o[y])[0][-1])+1] for y in range(ys[0],min(320,ys[-1]+4)) if o[y].any()]
    t=sp[3:9];sx=np.mean([(q[1]+q[2])/2 for q in t]);sw=np.mean([q[2]-q[1] for q in t])
    a0,b0,L0,big0=boots(0);y0=np.where(b0.any(1))[0][0]+4;r=np.where(b0[y0:y0+6].any(0))[0];x0=int(r[0])-2;top=int(y0-5);hem=json.load(open(f))['rig'][2]['hem']
    h=min(max(6,top-hem),26);w=min(sw,r[-1]-r[0]+4)
    leg=dict(s=sp,x=round(float(sx),1),w=round(float(sw),1),src=[x0,round(float(top-h),1),round(float(w),1),round(float(h),1)])
    for p in (f,f'{O}/{os.path.basename(f)}'):j=json.load(open(p));j['rig'][2]['leg']=leg;json.dump(j,open(p,'w'),separators=(',',':'))
    print(os.path.basename(f)[2:-5],leg['x'],leg['w'],leg['src'],end='; ')

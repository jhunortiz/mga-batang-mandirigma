# takes the white paper out of hair and cloth edges: light grey points that touch the outside, up to N deep, then the edge colour is pulled in
import sys,glob,os,numpy as np
from PIL import Image
from scipy import ndimage as nd
os.makedirs('/tmp/m3/raw_fb',exist_ok=True)
for f in sys.argv[1:]:
    n=os.path.basename(f);r='/tmp/m3/raw_fb/'+n
    if not os.path.exists(r):os.system(f'cp -p {f} {r}')
    a=np.asarray(Image.open(r).convert('RGBA')).astype(float);c=a[...,:3];al=a[...,3]>128;al=np.pad(al,2);c=np.pad(c,((2,2),(2,2),(0,0)),constant_values=255)
    mn=c.min(2);sp=c.max(2)-mn;k=np.ones((3,3));k0=n[0]!='m' or any(s in n for s in ('whitelady','needle','mangkukulam'))
    lim=(228,12,10) if k0 else (188,22,14);lt=(mn>lim[0])&(sp<lim[1]);m0=al.sum()
    for i in range(lim[2]):
        o=nd.binary_dilation(~al,k);x=al&o&lt
        if not x.any():break
        al&=~x
    # white gaps enclosed in hair
    l,q=nd.label((mn>(222 if any(s in n for s in ('kalansay','kapitan','batibat','bungis')) else 236))&(sp<9)&al);sz=nd.sum(np.ones_like(l),l,range(q+1))
    al&=~np.isin(l,[i for i in range(1,q+1) if sz[i]>(45 if n[0]=='m' else 1e9)])
    if not k0:
        y=np.nonzero(al.any(1))[0];top=y[0]+(y[-1]-y[0])*.3;w=np.isin(l,[i for i in range(1,q+1) if sz[i]>14]);w[int(top):]=False
        eyes=nd.binary_dilation(np.zeros_like(w));al&=~w
    al=nd.binary_erosion(al,iterations=1)
    l,q=nd.label(al);sz=nd.sum(al,l,range(q+1));al=np.isin(l,[i for i in range(1,q+1) if sz[i]>200])
    inn=nd.binary_erosion(al,iterations=2);_,(iy,ix)=nd.distance_transform_edt(~inn,return_indices=True);ring=al&~inn;c[ring]=c[iy,ix][ring]
    s=nd.gaussian_filter(al.astype(float),.6)*255;out=np.dstack([c[iy,ix]*(~al)[...,None]+c*al[...,None],s]);out=out[2:-2,2:-2].clip(0,255).astype(np.uint8);im=Image.fromarray(out);im.save('/tmp/t.png');os.utime('/tmp/t.png',(os.path.getmtime(r),)*2);os.system(f'cp -p /tmp/t.png {f}')
    print(n,round(1-al.sum()/m0,3),end='; ')

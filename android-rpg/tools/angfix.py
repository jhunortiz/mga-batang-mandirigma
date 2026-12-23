"""Last clean-up of Angelica's sheets: green coat cloth is not glove, missed glove pixels are, and paper left between the curls goes. Run after ribbon.py: angfix.py www/art/h"""
import sys,json,numpy as np
from PIL import Image
from scipy import ndimage as nd
O=sys.argv[1];S=448;K=1.4
src=open(__file__.rsplit('/',1)[0]+'/hero.py').read();ns={};exec(src.split('def seam')[0],ns)
yy,xx=np.mgrid[:S,:S]
for t in range(4):
    p=f'{O}/h_angelica{t}';a=np.array(Image.open(p+'.webp').convert('RGBA'));k=np.array(Image.open(p+'_k.png').convert('RGB'));J=json.load(open(p+'.json'));n=[0,0,0]
    gid=k[...,0];g0=(gid>=40)&(gid<120);ID=int(np.median(gid[g0]));R=float(np.median(k[...,1][g0]/np.maximum(a[...,:3].max(2)[g0],1)))
    for i,f in enumerate(J['f']):
        x=i%6*S;y=i//6*S;c=a[y:y+S,x:x+S];q=k[y:y+S,x:x+S];h,s,v=ns['hsv'](c[...,:3]);al=c[...,3]>60;H=[u*K for u in f['h'][:3]]
        face=(abs(xx-H[0])<H[2]*.36)&(yy>H[1])&(yy<H[1]+H[2]*.6)&(i<18)
        gl=(q[...,0]>=40)&(q[...,0]<120);br=al&(h>85)&(h<140)&(s>.7)&(v>.55)&~face
        L,m=nd.label(gl|br);core=nd.binary_opening(br,np.ones((3,3)),iterations=1);ok=np.zeros(m+1,bool);cs=nd.sum(core,L,range(m+1));ok[:]=cs>20;ok[0]=False
        near=nd.binary_dilation(core&ok[L],iterations=14)
        bad=gl&~near;q[bad]=0;n[0]+=int(bad.sum())
        add=br&near&~gl;q[...,0][add]=ID;q[...,1][add]=np.round((c[...,:3].max(2)[add]*R).clip(0,255)/10)*10;n[1]+=int(add.sum())
        face=(abs(xx-H[0])<H[2]*.27)&(yy>H[1]+4)&(yy<H[1]+H[2]*.48)&(i<18)
        w=al&(c[...,:3].min(2)>180)&(s<.2)&(q[...,0]<40)&(yy<S*.62)
        if t<2:w&=False # cream shirt and light steel
        L,m=nd.label(nd.binary_dilation(w,iterations=1)&al);ar=nd.sum(w,L,range(m+1))
        z=[u for u in range(1,m+1) if ar[u]>=4 and (not (L==u)[face].any() if i<18 else True)]
        e=nd.binary_dilation(np.isin(L,z)&w,iterations=2)&al&(c[...,:3].min(2)>105)&(s<.4);c[e]=0;q[e]=0;n[2]+=int(e.sum())
    print(t,ID,round(R,2),n);Image.fromarray(a).save(p+'.webp',quality=90,method=4);o=Image.fromarray(k);o.save(p+'_k.png',optimize=True);o.save(p+'_k.webp',lossless=True,quality=100,method=4,exact=True)

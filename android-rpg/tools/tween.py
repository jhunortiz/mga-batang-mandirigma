"""In-between drawings for the monsters: tween.py <in folder> <out folder> [names]
in: sheets of tools/top.py (3 rows x 6; the middle row repeats the first). out: 2 rows (front, behind) x 10:
0 stand, 1 step, 2 step, 3 wind-up, 4 strike, 5 dead, 6 between 0 and 1, 7 between 0 and 2, 8 between 1 and 2, 9 between 3 and 4"""
import sys,cv2,json,glob,os,numpy as np
from PIL import Image
from scipy import ndimage as nd
S=400;I,O=sys.argv[1:3];names=sys.argv[3:] or sorted(os.path.basename(f)[2:-5] for f in glob.glob(I+'/m_*.json'))
D=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM);D.setFinestScale(0);D.setVariationalRefinementIterations(10)
gy,gx=np.mgrid[0:S,0:S].astype(np.float32)
def grey(a):b=a[...,:3]+(1-a[...,3:])*.5;return (np.clip(b.mean(2)*.6+a[...,3]*.4,0,1)*255).astype(np.uint8)
def warp(a,f,t):return cv2.remap(a,gx-f[...,0]*t,gy-f[...,1]*t,cv2.INTER_LANCZOS4 if a.shape[2]==4 else cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT if a.shape[2]==4 else cv2.BORDER_REPLICATE)
def mid(a,b,na,nb,t=.5):
    f=cv2.GaussianBlur(D.calc(grey(a),grey(b),None),(0,0),4);g=cv2.GaussianBlur(D.calc(grey(b),grey(a),None),(0,0),4);A,B=warp(a,f,t).clip(0,1),warp(b,g,1-t).clip(0,1)
    # where the two do not agree one of them is used, not a ghost of both
    w=cv2.GaussianBlur(np.where(np.abs(A-B).sum(2)<.35,.5,1.).astype(np.float32),(0,0),2)[...,None];o=(A*w+B*(1-w)).clip(0,1);al=o[...,3]
    # threads and flecks that belong to no body
    k,l,st,_=cv2.connectedComponentsWithStats((cv2.erode((al>.4).astype(np.uint8),np.ones((3,3),np.uint8))),connectivity=8);big=np.isin(l,[j for j in range(1,k) if st[j,4]>60]).astype(np.uint8);keep=cv2.GaussianBlur(cv2.dilate(big,np.ones((7,7),np.uint8)).astype(np.float32),(0,0),1);o*=keep[...,None]
    n=warp(na,f,t)*w+warp(nb,g,1-t)*(1-w);return o,n
for n in names:
    a=np.array(Image.open(f'{I}/m_{n}.webp').convert('RGBA')).astype(np.float32)/255;a[...,:3]*=a[...,3:];N=np.array(Image.open(f'{I}/m_{n}_n.webp').convert('RGB').resize((S*6,S*3),Image.BILINEAR)).astype(np.float32)/255
    if n in('suneater','tiyanak','bakunawa','hunger','sigbin','nuno'): # white paper that was left inside bent bodies
        u=a[...,:3]/np.maximum(a[...,3:],.01);lo,ch=u.min(2),u.max(2)-u.min(2);p=(lo>.55)&(ch<.13)&(a[...,3]>.2)
        if n=='nuno':p[:S*2]=False
        l,k=nd.label(p);z=nd.sum(p,l,range(1,k+1));p=nd.binary_dilation(np.isin(l,[j+1 for j in range(k) if z[j]>14]),iterations=2);a[p]=0
    o=np.zeros((S*2,S*10,4),np.float32);q=np.zeros((S*2,S*10,3),np.float32)
    for r,R in enumerate((0,2)):
        c=[a[R*S:R*S+S,i*S:i*S+S] for i in range(6)];m=[N[R*S:R*S+S,i*S:i*S+S] for i in range(6)];cells=list(zip(c,m))+[mid(c[i],c[j],m[i],m[j]) for i,j in((0,1),(0,2),(1,2),(3,4))]
        for i,(u,v) in enumerate(cells):o[r*S:r*S+S,i*S:i*S+S]=u;q[r*S:r*S+S,i*S:i*S+S]=v
    al=o[...,3:];rgb=np.where(al>.004,o[...,:3]/np.maximum(al,.004),0).clip(0,1);Image.fromarray((np.dstack([rgb,al])*255).round().astype(np.uint8),'RGBA').save(f'{O}/m_{n}.webp',quality=86,method=4)
    Image.fromarray((q.clip(0,1)*255).astype(np.uint8)).resize((S*5,S),Image.BILINEAR).save(f'{O}/m_{n}_n.webp',quality=76);j=json.load(open(f'{I}/m_{n}.json'));j.update(r=2,c=10);json.dump(j,open(f'{O}/m_{n}.json','w'));print(n,end=' ',flush=True)

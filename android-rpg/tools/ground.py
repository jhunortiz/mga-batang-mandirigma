"""Make the painted ground pictures repeat without seams: ground.py raw2 www/art/g [names]"""
import sys,os,numpy as np
from PIL import Image
from scipy import ndimage as nd
raw,out=sys.argv[1:3];only=sys.argv[3:];os.makedirs(out,exist_ok=True)
for n in 'village forest grave crypt temple swamp ember path cliff rice shore grove barrio plains mound'.split():
    if only and n not in only:continue
    p=f'{raw}/g_{n}.png'
    if not os.path.exists(p):print('missing',n);continue
    a=np.array(Image.open(p).convert('RGB').crop((3,3,788,788)).resize((768,768),Image.LANCZOS)).astype(np.float32);S=768;B=80
    low=np.dstack([nd.gaussian_filter(a[...,c],110,mode='wrap') for c in range(3)]);a=a-low*.75+a.mean((0,1))*.75   # even out big light and dark patches
    def seam(a):   # carry the picture past its right edge onto the left, cut along the least visible line
        e=a[:,:B];q=a[:,-B:];b=a[:,:S].copy();d=((e-q)**2).sum(2);C=d.copy()
        for y in range(1,S):
            z=np.pad(C[y-1],1,constant_values=1e12);C[y]+=np.minimum(np.minimum(z[:-2],z[1:-1]),z[2:])
        x=int(C[-1].argmin());m=np.zeros((S,B),np.float32)
        for y in range(S-1,-1,-1):
            m[y,x:]=1
            if y:lo=max(0,x-1);x=lo+int(C[y-1,lo:x+2].argmin())
        m=nd.gaussian_filter(m,2)[...,None];r=a[:,:S-B].copy();r[:,:B]=q*(1-m)+e*m;return r
    a=seam(a);a=np.array(Image.fromarray(a.clip(0,255).astype(np.uint8)).resize((S,S),Image.LANCZOS)).astype(np.float32);a=seam(a.transpose(1,0,2)).transpose(1,0,2)
    Image.fromarray(a.clip(0,255).astype(np.uint8)).resize((S,S),Image.LANCZOS).save(f'{out}/{n}.webp',quality=82,method=4);print(n,end=' ')

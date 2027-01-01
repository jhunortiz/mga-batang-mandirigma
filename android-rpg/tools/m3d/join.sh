# join.sh name h0 h1 h2 h3  -> /tmp/m3/name_f.png name_b.png
python3 - "$@" <<'P'
import sys,glob
from PIL import Image
import numpy as np
from scipy import ndimage as nd
n,*h=sys.argv[1:];D='/tmp/claude-tool-results/*/*-'
q=[Image.open(glob.glob(D+x+'.png')[0]).convert('RGB') for x in h];w,H=q[0].size
o=Image.new('RGB',(w*2,H*2));[o.paste(a,((i%2)*w,(i//2)*H)) for i,a in enumerate(q)]
a=np.asarray(o).astype(int);bg=(a.min(2)>226)&(a.max(2)-a.min(2)<9)
Y=np.arange(a.shape[0])[:,None]>a.shape[0]*.72;bg|=Y&(a.min(2)>178)&(a.max(2)-a.min(2)<14)
l,c=nd.label(bg);e=set(np.unique(np.r_[l[0],l[-1],l[:,0],l[:,-1]]))-{0};sz=nd.sum(bg,l,range(c+1));m=~np.isin(l,[i for i in range(1,c+1) if i in e or sz[i]>500])
m=nd.binary_opening(m,iterations=1);l,c=nd.label(m);sz=nd.sum(m,l,range(c+1));m=np.isin(l,[i for i in range(1,c+1) if sz[i]>400])
col=m.sum(0);mid=w-120+int(np.argmin(nd.uniform_filter1d(col[w-120:w+120].astype(float),5)))
for k,s in (('f',slice(0,mid)),('b',slice(mid,None))):
    r=np.dstack([a[:,s],(nd.gaussian_filter(nd.binary_erosion(m[:,s]).astype(float),.6)*255)]).astype(np.uint8);im=Image.fromarray(r);im=im.crop(im.getbbox());im.save(f'/tmp/m3/{n}_{k}.png');print(n,k,im.size,end=' ')
print(mid)
P

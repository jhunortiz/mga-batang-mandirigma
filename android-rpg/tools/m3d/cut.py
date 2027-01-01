"""Cuts the figures of one sheet apart. cut.py <h0,h1,h2,h3> <name> <name>...   the four quarters of the sheet, then one name per figure from left to right; writes /tmp/m3/<name>.png
SOFT=<brightness> for things with a dark edge and a glow (weapons)"""
import sys,glob,os,numpy as np
from PIL import Image
from scipy import ndimage as nd
h=sys.argv[1].split(',');N=sys.argv[2:];q=[Image.open(glob.glob('/tmp/claude-tool-results/*/*-'+x+'.png')[0]).convert('RGB') for x in h];w,H=q[0].size
o=Image.new('RGB',(w*2,H*2));[o.paste(a,((i%2)*w,(i//2)*H)) for i,a in enumerate(q)]
a=np.asarray(o).astype(int);bg=(a.min(2)>236)&(a.max(2)-a.min(2)<9);Y=np.arange(a.shape[0])[:,None]>a.shape[0]*float(os.environ.get('YS',.9));bg|=Y&(a.min(2)>178)&(a.max(2)-a.min(2)<12)
if os.environ.get('SOFT'): # a painted thing with a dark edge: only what leads in from outside is paper or glow, and inner holes must be truly white
    lo=nd.binary_opening(a.min(2)>float(os.environ['SOFT']),iterations=2);l,c=nd.label(lo);out=np.isin(l,list(set(np.unique(np.r_[l[0],l[-1],l[:,0],l[:,-1]]))-{0}));w=(a.min(2)>240)&(a.max(2)-a.min(2)<9)&~out;l,c=nd.label(w);sz=nd.sum(w,l,range(c+1));pure=nd.mean(a.min(2)>=251,l,range(c+1));hole=np.isin(l,[i for i in range(1,c+1) if sz[i]>float(os.environ.get('HOLE',120)) and pure[i]>.5]);hole=nd.binary_dilation(hole,iterations=int(os.environ.get('GROW','16,210').split(',')[0]),mask=a.min(2)>int(os.environ.get('GROW','16,210').split(',')[1]));m=~(out|nd.binary_dilation(hole,iterations=2))
else:
    l,c=nd.label(bg);e=set(np.unique(np.r_[l[0],l[-1],l[:,0],l[:,-1]]))-{0};sz=nd.sum(bg,l,range(c+1));m=~np.isin(l,[i for i in range(1,c+1) if i in e or sz[i]>300])
m=nd.binary_opening(m,iterations=1);l,c=nd.label(m);sz=nd.sum(m,l,range(c+1));top=[i for i in np.argsort(sz)[::-1] if sz[i]>300];n=len(N)
cen={i:np.nonzero(l==i)[1].mean() for i in top};main=sorted(top[:n],key=lambda i:cen[i]);cx=[cen[i] for i in main];out=[np.zeros_like(m) for _ in N]
for i in top:out[main.index(i) if i in main else int(np.argmin([abs(cen[i]-x) for x in cx]))]|=l==i
for k,x in enumerate(N):
    r=np.dstack([a,nd.gaussian_filter(nd.binary_erosion(out[k]).astype(float),.6)*255]).astype(np.uint8);im=Image.fromarray(r);im=im.crop(im.getchannel('A').getbbox());im.save('/tmp/m3/'+x+'.png');print(x,im.size,end='  ')
print()

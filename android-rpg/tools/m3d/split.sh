# split.sh nameA nameB h0 h1 h2 h3 -> /tmp/m3/<name>_f.png, _b.png  (four figures in one sheet)
python3 - "$@" <<'P'
import sys,glob,os;YS=float(os.environ.get('YS',.72));HI=int(os.environ.get('HI',236));LO=int(os.environ.get('LO',178))
from PIL import Image
import numpy as np
from scipy import ndimage as nd
A,B,*h=sys.argv[1:];D='/tmp/claude-tool-results/*/*-'
q=[Image.open(glob.glob(D+x+'.png')[0]).convert('RGB') for x in h];w,H=q[0].size
o=Image.new('RGB',(w*2,H*2));[o.paste(a,((i%2)*w,(i//2)*H)) for i,a in enumerate(q)]
a=np.asarray(o).astype(int);bg=(a.min(2)>HI)&(a.max(2)-a.min(2)<9)
Y=np.arange(a.shape[0])[:,None]>a.shape[0]*YS;bg|=Y&(a.min(2)>LO)&(a.max(2)-a.min(2)<12)
l,c=nd.label(bg);e=set(np.unique(np.r_[l[0],l[-1],l[:,0],l[:,-1]]))-{0};sz=nd.sum(bg,l,range(c+1));m=~np.isin(l,[i for i in range(1,c+1) if i in e or sz[i]>300])
m=nd.binary_opening(m,iterations=1);l,c=nd.label(m);sz=nd.sum(m,l,range(c+1));top=[i for i in np.argsort(sz)[::-1] if sz[i]>400]
big=sorted(top[:4],key=lambda i:np.nonzero(l==i)[1].mean());cx=[np.nonzero(l==i)[1].mean() for i in big]
out={k:np.zeros_like(m) for k in range(4)}
for i in top:
    k=big.index(i) if i in big else int(np.argmin([abs(np.nonzero(l==i)[1].mean()-x) for x in cx]));out[k]|=l==i
T=[]
for k,n in enumerate((A+'_f',A+'_b',B+'_f',B+'_b')):
    r=np.dstack([a,nd.gaussian_filter(nd.binary_erosion(out[k]).astype(float),.6)*255]).astype(np.uint8);im=Image.fromarray(r);im=im.crop(im.getchannel('A').getbbox());im.save(f'/tmp/m3/{n}.png');print(n,im.size,end=' ');T.append(im)
s=Image.new('RGB',(1400,760),(90,120,90));x=5
for t in T:s.paste(t,(x,10),t);x+=t.width+12
s.resize((700,380)).save(f'/tmp/folk/{A}.jpg');print()
P

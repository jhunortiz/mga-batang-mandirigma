"""Bigger, sharper hero sheets. The poses are measured on the 320 px sheets in base320 (fit.py, rig.py); this writes the 1.4x picture and key map for the game.
usage: sharp.py <dir with upscaled sheets from up.py, 3x> [name...]   Make the input with: sharp.py --in <dir>"""
import sys,glob,os,json,shutil,numpy as np
from PIL import Image
from scipy import ndimage as nd
B='base320/';O='www/art/h/';K=1.4
names=sorted(os.path.basename(f)[:-5] for f in glob.glob(B+'h_*?.json'))
if sys.argv[1]=='--in':
    for n in names:a=Image.open(B+n+'.webp').convert('RGBA');o=Image.new('RGB',a.size,'white');o.paste(a,(0,0),a);o.save(f'{sys.argv[2]}/{n}.png')
    sys.exit()
for n in sys.argv[2:] or names:
    f=f'{sys.argv[1]}/{n}.png'
    if not os.path.exists(f):print('missing',n);continue
    a=Image.open(B+n+'.webp').convert('RGBA');w,h=a.size;W,H=round(w*K),round(h*K);al=np.array(a.getchannel('A'))
    hi=np.array(Image.open(f).resize((W,H),Image.LANCZOS));A=np.array(Image.fromarray(al).resize((W,H),Image.BICUBIC)).astype(np.float32)
    core=(A>250)&nd.binary_erosion(A>128,iterations=2);ix=nd.distance_transform_edt(~core,return_distances=False,return_indices=True);z=hi[ix[0],ix[1]];keep=hi.min(2)<120;z=np.where((core|keep)[...,None],hi,z)
    Image.fromarray(np.dstack([z,np.clip((A-110)*3.2,0,255)]).astype(np.uint8),'RGBA').save(O+n+'.webp',quality=88,method=4)
    k=np.array(Image.open(B+n+'_k.png').convert('RGB'));I=k[...,0]>=40;ix=nd.distance_transform_edt(~I,return_distances=False,return_indices=True);G=k[...,1][ix[0],ix[1]]
    up=lambda q:np.array(Image.fromarray(q.astype(np.uint8)).resize((W,H),Image.BICUBIC)).astype(np.float32)
    lo=np.array(a.convert('RGB')).max(2);d=z.max(2)-up(lo);G2=np.clip(up(G)+d*.9,0,255)
    # keep the borders of the coloured parts round instead of stepped
    best=np.zeros((H,W),np.float32);R=np.zeros((H,W),np.uint8)
    for v in np.unique(k[...,0]):
        m=up((k[...,0]==v)*255);t=m>best;best[t]=m[t];R[t]=v
    o=(R<40)|(A<90);R[o]=0;G2=np.where(o,0,np.round(G2/10)*10).clip(0,255);b2=G2*0;Image.fromarray(np.dstack([R,G2,b2]).astype(np.uint8)).save(O+n+'_k.png',optimize=True)
    j=json.load(open(B+n+'.json'));j['k']=K;json.dump(j,open(O+n+'.json','w'),separators=(',',':'));shutil.copy(B+n+'_n.webp',O+n+'_n.webp');print(n,end=' ',flush=True)

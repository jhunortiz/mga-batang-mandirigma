"""Builds the sheets of villagers (npc), rescued people and friends (res) and mission objects (obj) from raw4/s_*.png.
usage: people.py <www/art/m>"""
import sys,json
import numpy as np,cv2
from scipy import ndimage as nd
from PIL import Image
sys.path.insert(0,__file__.rsplit('/',1)[0])
from cutout import cut,grade,normals,fit
D=sys.argv[1];C={}
def get(sh,i,rows=(3,3)):
    if sh not in C:C[sh]=cut(f'raw4/{sh}.png',rows)
    return C[sh][i]
def feet(c,a): # paper that stayed between the legs
    lo,ch=c.min(2),c.max(2)-c.min(2);h=a.shape[0];p=(lo>.50)&(ch<.085)&(a>.3);p[:int(h*.70)]=False;l,k=nd.label(p)
    if k:
        z=nd.sum(p,l,range(1,k+1));w=np.isin(l,[j+1 for j in range(k) if z[j]>26]);w=nd.binary_dilation(w,iterations=2);a=a*(1-nd.gaussian_filter(w.astype(np.float32),.8));a[w]=0
    m=a>.4;l,k=nd.label(m)
    if k>1:z=nd.sum(m,l,range(1,k+1));a=a*np.isin(l,[j+1 for j in range(k) if z[j]>z.max()*.004]+[0])
    return a
def sheet(name,cells,cols,S,F,B,wide=.97,fl=(),q=90,g=(1.16,1.18),same=0):
    """cells: list of (sheet, index); F foot margin, B height of a standing body, same = second half drawn in the scale of the first"""
    R=-(-len(cells)//cols);sh=np.zeros((S*R,S*cols,4),np.float32);no=np.zeros((S*R//2,S*cols//2,3),np.float32);no[:]=(.5,.5,1);hs=[];mem={}
    for i,(s,j,*o) in enumerate(cells):
        c,a=get(s,j,(3,2) if s[2]=='N' else (3,3));c,a=c.copy(),a.copy()
        if name!='obj' and not 'dress' in o:a=feet(c,a)
        ys,xs=np.where(a>.4);c,a=c[ys.min():ys.max()+1,xs.min():xs.max()+1],a[ys.min():ys.max()+1,xs.min():xs.max()+1];h,w=a.shape
        k=min(B/h,S*wide/w)
        if same and i>=same:k=mem[i-same]
        mem[i]=k;W,H=max(2,round(w*k)),max(2,round(h*k));H=min(H,S-F-1);c=grade(c,*g);n=normals(c,a,30*h/480,7,34*h/480);p,al=fit(c,a,W,H);bl=cv2.GaussianBlur(p,(0,0),1.1);p=np.clip(p+(p-bl)*.6,0,1);n,_=fit(n,np.ones(a.shape),W,H)
        low=xs[ys>ys.min()+h*.84]-xs.min();ax=(np.percentile(low,3)+np.percentile(low,97))/2*k if name!='obj' else W/2
        if 'staff' in o:ax=W*float(o[1])
        x=int(np.clip(round(S/2-ax),1,S-W-1));y=S-F-H;X,Y=i%cols*S,i//cols*S;sh[Y+y:Y+y+H,X+x:X+x+W]=np.dstack([p,al]);full=np.zeros((S,S,3),np.float32);full[:]=(.5,.5,1);full[y:y+H,x:x+W]=np.where(al[...,None]>.05,n,(.5,.5,1));no[Y//2:Y//2+S//2,X//2:X//2+S//2]=cv2.resize(full,(S//2,S//2),interpolation=cv2.INTER_AREA);hs.append(H)
    Image.fromarray((sh.clip(0,1)*255).astype(np.uint8),'RGBA').save(f'{D}/{name}.webp',quality=q,method=4);Image.fromarray((no.clip(0,1)*255).astype(np.uint8)).save(f'{D}/{name}_n.webp',quality=82)
    json.dump(dict(w=S,h=S,r=R,c=cols,idle=B,foot=F,hs=hs),open(f'{D}/{name}.json','w'));print(name,sh.shape,hs)
sheet('npc',[('s_N1',i) for i in range(5)]+[('s_N2',i) for i in range(5)],5,440,28,386,same=5)
# 0 to 12 the thirteen people of the first story, then the friends of the later books
sheet('res',[('s_R1',0),('s_R1',1),('s_R1',2,'dress'),('s_R1',3),('s_R1',4),('s_R1',5),('s_R2',0),('s_R2',1),('s_R2',2,'dress'),('s_R2',3,'dress'),('s_R2',4,'dress'),('s_R2',5),('s_R3',0),
 ('s_R3',1,'dress'),('s_R3',2),('s_R3',3),('s_Q1',1,'staff',.5),('s_R3',5,'dress'),('s_R4',0),('s_Q1',0,'dress'),('s_Q1',2),('s_R4',3),('s_R4',4),('s_R4',5,'dress'),('s_Q1',3),('s_Q1',4),('s_Q1',5)],5,360,22,330)
sheet('obj',[('s_O1',i) for i in range(6)]+[('s_O2',i) for i in range(6)]+[('s_O3',0),('s_O3',1),('s_O3',2),('s_O3',3),('s_O3',4),('s_O3',5),('s_O4',0),('s_O4',1),('s_O4',2),('s_O4',3),('s_O4',4),('s_O4',5),('s_B9',5)],5,330,18,304)

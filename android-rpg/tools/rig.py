"""Find the joints in the standing pose of every view, so the game can bend the drawing: rig.py www/art/h  -> adds 'rig' to each json.
rig row: hem = height of the hem (legs move below it), cut = line between the legs [x at hem, x at sole], a = ankles [[x,y,halfwidth]...] left to right on screen, one = legs overlap (side view)"""
import sys,json,glob,numpy as np
from PIL import Image
from scipy import ndimage as nd
d=sys.argv[1]
for p in sorted(glob.glob(d+'/h_*.json')):
    j=json.load(open(p));w,h=j['w'],j['h'];A=np.array(Image.open(p[:-5]+'.webp').convert('RGBA'))[...,3];K=np.array(Image.open(p[:-5]+'_k.png').convert('RGB'))[...,0];out=[];ground=h-j['foot']
    if A.shape[0]!=h*j['r']:raise SystemExit('size '+p)
    gaps=[]
    for r in range(j['r']):
        a=A[r*h:r*h+h,:w]>90;k=K[r*h:r*h+h,:w];b=(k>=140)&(k<200)&a
        L,n=nd.label(nd.binary_opening(b,iterations=2));sz=nd.sum(b,L,range(1,n+1));big=[i+1 for i in np.argsort(-sz)[:2] if n and sz[i]>max(sz)*.3] if n else []
        ys,xs=np.where(b);by=ys.max() if len(ys) else ground
        C=sorted([(xs2.mean(),ys2.min(),ys2.max(),xs2.min(),xs2.max()) for ys2,xs2 in (np.where(L==i) for i in big)])
        g=None
        if len(C)==2:
            # climb the empty gap between the boots up to where the legs meet
            y=int(min(C[0][2],C[1][2]))-6;x=int((C[0][4]+C[1][3])/2);x=min(max(x,1),w-2);col=[]
            row=~a[y];run=[q for q in range(int(C[0][0]),int(C[1][0])) if row[q]]
            if run:
                x=int(np.median(run))
                while y>ground-110:
                    lo=hi=x
                    if a[y,x]:
                        near=[q for q in range(x-7,x+8) if not a[y,q]]
                        if not near:break
                        x=near[len(near)//2];lo=hi=x
                    while not a[y,lo-1] and lo>x-60:lo-=1
                    while not a[y,hi+1] and hi<x+60:hi+=1
                    if hi-lo>100:break
                    x=(lo+hi)//2;col.append((y,x));y-=1
            if len(col)>12:g=(col[-1][0],col[-1][1],col[0][1]);gaps.append(ground-g[0])
        out.append([C,g,int(by)])
    hem=float(np.median(gaps)) if gaps else 62.;R=[]
    for r,(C,g,by) in enumerate(out):
        hm=(ground-g[0]) if g and abs(ground-g[0]-hem)<22 else hem
        if len(C)==2:a=[[round(c[0],1),round(c[2]-14.,1),round((c[4]-c[3])/2,1)] for c in C];cut=[g[1],g[2]] if g else [round((C[0][4]+C[1][3])/2,1)]*2
        elif C:c=C[0];a=[[round(c[0],1),round(c[2]-14.,1),round((c[4]-c[3])/2,1)]]*2;cut=[round(c[0],1)]*2
        else:a=[[w/2-22,by-14,18],[w/2+22,by-14,18]];cut=[w/2,w/2]
        R.append(dict(hem=round(h-j['foot']-hm,1),cut=cut,a=a,n=len(C),g=1 if g else 0))
    j['rig']=R;json.dump(j,open(p,'w'),separators=(',',':'));print(p.split('/')[-1],round(hem),[(x['n'],x['g'],round(x['hem'])) for x in R])

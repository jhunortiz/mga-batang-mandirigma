"""Give a drawn sheet the volume of a painted figurine: the ink outline and the hatching go, the forms get light,
shade and depth. Depth comes from MiDaS 2.1 (MIT, github.com/isl-org/MiDaS).
usage: volume.py model.onnx in.webp out_dir name [ink 0..1]
in.json tells what it is: a grid of cells (r, c, w), an atlas (name: [u, v, w, h, aspect]) or nothing: one picture, without normals."""
import sys,json,os
import numpy as np,cv2,onnxruntime as ort
model,src,out,name=sys.argv[1:5];INK=float(sys.argv[5]) if len(sys.argv)>5 else 1.
jf=src.rsplit('.',1)[0]+'.json';M=json.load(open(jf)) if os.path.exists(jf) else None
im=cv2.imread(src,cv2.IMREAD_UNCHANGED);so=ort.SessionOptions();so.intra_op_num_threads=2;net=ort.InferenceSession(model,so,providers=['CPUExecutionProvider']);inp=net.get_inputs()[0].name
el=lambda n:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(n,n))
blur=lambda a,s:cv2.GaussianBlur(a,(0,0),s)
unit=lambda v:np.array(v,np.float32)/np.linalg.norm(v)
def depth(rgb,a):
    x=rgb*a[...,None]+.55*(1-a[...,None]);x=cv2.resize(x,(384,384),interpolation=cv2.INTER_AREA)[...,::-1];x=(x-[.485,.456,.406])/[.229,.224,.225]
    d=np.squeeze(net.run(None,{inp:x.transpose(2,0,1)[None].astype(np.float32)})[0]);d=cv2.resize(d,(a.shape[1],a.shape[0]),interpolation=cv2.INTER_CUBIC);v=d[a>.5]
    if v.size<50:return a*0
    lo,hi=np.percentile(v,[3,97]);return np.clip((d-lo)/(hi-lo+1e-6),0,1)
def fill(c,a):
    # colours of the body carried outwards, so the edge never shows ink or paper
    w=a.astype(np.float32);x=c*w[...,None];o=c.copy()
    for s in (2,5,12):
        W=blur(w,s);X=blur(x,s);m=(w<.99);t=X/np.maximum(W,1e-3)[...,None];k=np.clip(W*30,0,1)[...,None];o=np.where(m[...,None],o*(1-k)+t*k,o) if s==2 else np.where((w<.5)[...,None]&(blur(w,s/2.5)<.05)[...,None],t,o)
    return o
def volume(cell,K,Z,glow=False):
    """cell: picture 0..1 with alpha, K: how much larger to work, Z: the size that counts as the whole body"""
    H,W=cell.shape[:2];big=cv2.resize(cell,(W*K,H*K),interpolation=cv2.INTER_CUBIC).clip(0,1) if K>1 else cell;rgb,a=big[...,:3],big[...,3]
    body=(a>.5).astype(np.uint8);L=rgb.max(2)
    # 1. the outer ink line: dark pixels reached from the outside, no deeper than a few pixels
    rim=cv2.distanceTransform(body,cv2.DIST_L2,5);dark=(L<.27)&(body>0);near=body&~cv2.erode(body,el(9));cut=near.astype(bool)&dark&(rim<4.2*INK);b2=(body.astype(bool)&~cut).astype(np.uint8)
    n,l,st,_=cv2.connectedComponentsWithStats(b2,connectivity=4);small=st[:,4]<60;small[0]=False;b2[small[l]]=0
    b2=cv2.morphologyEx(b2,cv2.MORPH_CLOSE,el(3))
    # 2. inner hatching: thin dark strokes are closed, then the colour is smoothed inside its own borders
    col=fill(rgb,b2);cl=cv2.morphologyEx(col,cv2.MORPH_CLOSE,el(7));thin=np.clip((cl.max(2)-col.max(2))*2.2,0,1)[...,None]*.72*INK;x=col*(1-thin)+cl*thin
    u=(x.clip(0,1)*255).astype(np.uint8)
    for _ in range(3 if INK>.8 else 2):u=cv2.bilateralFilter(u,9,34,5)
    x=u.astype(np.float32)/255;fine=col-blur(col,2.2);x=x+fine*(.22 if INK>.8 else .45)
    # 3. the shape: network depth for the big forms, a rounded edge, and the drawing itself for muscles and folds
    A=blur(b2.astype(np.float32),1.);d=depth(col,A);dt=cv2.distanceTransform(b2,cv2.DIST_L2,5);T=Z*.075;edge=np.sqrt(np.clip(1-(1-np.clip(dt/T,0,1))**2,0,1))
    lum=blur(x.mean(2),2.4);h=blur(d,3)*Z*.10+blur(edge*T*.95,2.2)+lum*Z*.028
    gy,gx=np.gradient(blur(h,1.3));N=np.dstack([-gx,gy,np.ones_like(gx)*.85]);N/=np.linalg.norm(N,axis=2,keepdims=True);N=N.astype(np.float32)
    # 4. baked light: soft key from above left, sky from above, shade where the form falls back, a cool edge from behind
    key=np.clip((N@unit([-.5,.62,.6]))*.62+.38,0,1);ao=np.clip(1-(blur(h,11)-h)/(Z*.045),.42,1.12);sp=np.clip(N@unit([-.32,.45,.85]),0,1)**22
    yy=np.linspace(1.08,.8,H*K,dtype=np.float32)[:,None];sh=(.40+.92*key)*ao*yy;x=np.clip(x,0,1);q=x**1.12*sh[...,None];warm=np.array([.93,1.,1.06],np.float32);cool=np.array([1.12,1.,.92],np.float32);t=np.clip((sh-.45)/.8,0,1)[...,None];q=q*(cool*(1-t)+warm*t)
    back=np.clip(1-N[...,2],0,1)**1.6*np.clip(N@unit([.8,.35,.1]),0,1);q=q+back[...,None]*np.array([.46,.36,.32],np.float32)*(.7 if INK>.8 else .35)+sp[...,None]*(.10+.22*x)*(1 if INK>.8 else .5)
    m=q.mean(2,keepdims=True);q=np.clip((m+(q-m)*1.16)*1.06,0,1)
    if glow: # fire, crystals and lamps shine by themselves: no shade on them
        s=rgb.max(2)-rgb.min(2);g=blur((np.clip((rgb.max(2)-.72)*5,0,1)*np.clip((s-.38)*5,0,1)).astype(np.float32),1.5)[...,None];q=q*(1-g)+np.maximum(q,col)*g
    o=np.dstack([fill(q,b2),A]).astype(np.float32);return (cv2.resize(o,(W,H),interpolation=cv2.INTER_AREA) if K>1 else o).clip(0,1),N[...,::-1]*.5+.5
f=im.astype(np.float32)/255
if M is None:
    p=8;f=np.pad(f,((p,p),(p,p),(0,0)));o,_=volume(f,3,max(f.shape[:2])*3*.8,True);o=o[p:-p,p:-p];cv2.imwrite(f'{out}/{name}.webp',(o*255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,90])
else:
    H,W=f.shape[:2];sheet=im.copy();norm=np.full((H//2,W//2,3),(255,128,128),np.uint8)
    if 'r' in M:
        S=M['w'];jobs=[(c*S,r*S,S,S,2,S*2) for r in range(M['r']) for c in range(M['c'])]
    else:
        # the numbers in the atlas count from the bottom, like the graphics chip does
        jobs=[]
        for k,(u,v,w,h,*_) in M.items():
            x0,y0,x1,y1=round(u*W)&~1,round((1-v-h)*H)&~1,round((u+w)*W),round((1-v)*H);jobs.append((x0,y0,(x1-x0)&~1,(y1-y0)&~1,1,max(x1-x0,y1-y0)))
    for x,y,w,h,K,Z in jobs:
        o,N=volume(f[y:y+h,x:x+w],K,Z,'r' not in M);sheet[y:y+h,x:x+w]=(o*255).astype(np.uint8);norm[y//2:(y+h)//2,x//2:(x+w)//2]=(cv2.resize(N.astype(np.float32),(w//2,h//2),interpolation=cv2.INTER_AREA)*255).clip(0,255).astype(np.uint8)
    if 'r' in M and name not in('pets','npc'):  # the game adds its own light: keep the figures deep and rich in colour
        x=sheet[...,:3].astype(np.float32)/255;x=np.clip(x,0,1)**1.28*.93;m=x@np.array([.12,.58,.30],np.float32);sheet[...,:3]=(np.clip(m[...,None]+(x-m[...,None])*1.42,0,1)*255).astype(np.uint8)
    cv2.imwrite(f'{out}/{name}.webp',sheet,[cv2.IMWRITE_WEBP_QUALITY,90]);cv2.imwrite(f'{out}/{name}_n.webp',norm,[cv2.IMWRITE_WEBP_QUALITY,82]);json.dump(M,open(f'{out}/{name}.json','w'))
print(name,'ok')

"""Cut a monster or pet sheet (rows = 3/4 front, side, 3/4 back) into an atlas with normals.
usage: mon.py <name> raw out rows cols bodyHeight cell"""
import sys,json,re
src=open(__file__.rsplit('/',1)[0]+'/hero.py').read().replace("main(*sys.argv[1:6])","");exec(src)
name,raw,out,R,C,B,S=sys.argv[1:8];R,C,B,S=int(R),int(C),int(B),int(S)
f,q=figures(raw,R,C)
# sharp copy of the sheet (tools/up.py, Real-ESRGAN), three times as large; the plain sheet still decides the outline
import os
hi=raw.replace('raw2','raw3');K=3 if os.path.exists(hi) else 1;HI=np.array(Image.open(hi).convert('RGB')) if K==3 else None;KEEP=dict(m_whitelady=9999,m_bakunawa=60,npc=60,pets=60,m_kalansay=40)
def crumbs(rgb,m):
    # paper seen through hair, wings and bent arms
    a=rgb.astype(np.int16);HARD=name in('m_centaur','m_tiktik','m_pugot','m_busaw');w=(a.min(2)>(212 if HARD else 232))&(a.max(2)-a.min(2)<(24 if HARD else 16))&m;l,n=nd.label(w);out=m.copy()
    if n:
        z=nd.sum(w,l,range(1,n+1));t=nd.mean(a.min(2)>249,l,range(1,n+1));g=nd.binary_dilation(np.isin(l,[i+1 for i in range(n) if z[i]>(9 if HARD else KEEP.get(name,16)) and (HARD or t[i]>.2 or z[i]>4*KEEP.get(name,16))]));out&=~g
    return nd.binary_opening(out)|(out&nd.binary_erosion(m,iterations=3))
f=[(a,crumbs(a,m),x,y) for a,m,x,y in f]
assert len(f)==R*C,(name,len(f))
hs=[f[r*C][1].any(1).nonzero()[0] for r in range(R)];s=B/np.median([h.max()-h.min() for h in hs]);need=max(max(x[1].shape) for x in f)*s
if need>S-6:s*=(S-6)/need
B2=round(float(np.median([h.max()-h.min() for h in hs])*s));F=S-round(S*.07);sheet=np.zeros((S*R,S*C,4),np.uint8)
for r in range(R):
    g=np.median([f[r*C+c][3]+np.where(f[r*C+c][1])[0].max() for c in range(C-1)])
    for c in range(C):
        rgb,m,x0,y0=f[r*C+c];h,w=m.shape;ys,xs=np.where(m);low=np.where(m[int(ys.min()+(ys.max()-ys.min())*.5):])[1];ax=(np.percentile(low,3)+np.percentile(low,97))/2;b=ys.max();gy=g-y0
        if abs(gy-b)>h*.16 or c==C-1:gy=b
        
        if K==3:
            big=HI[y0*3:(y0+h)*3,x0*3:(x0+w)*3];mm=nd.zoom(nd.gaussian_filter(m.astype(np.float32),.7),3,order=1)[:big.shape[0],:big.shape[1]]>.5;b2=big.astype(np.int16);mm&=~((b2.min(2)>214)&(b2.max(2)-b2.min(2)<26)&~nd.binary_erosion(mm,iterations=5));rgb,m=big,mm
        inn=nd.binary_erosion(m,iterations=1);ix=nd.distance_transform_edt(~inn,return_distances=False,return_indices=True);z=rgb.copy();z[~inn]=rgb[ix[0][~inn],ix[1][~inn]];al=nd.gaussian_filter(nd.binary_erosion(m).astype(np.float32),.6)
        ox=S/2;xsw=xs*s-ax*s+S/2
        if xsw.min()<2:ox+=2-xsw.min()
        if xsw.max()>S-3:ox-=xsw.max()-(S-3)
        fy=F;top=(ys.min()-gy)*s+F
        if top<2:fy+=2-top
        fy=min(fy,S-2-(b-gy)*s)
        T=(K/s,0,(ax-ox/s)*K,0,K/s,(gy-fy/s)*K);im=Image.merge('RGBA',[*Image.fromarray(z).split(),Image.fromarray((al*255).astype(np.uint8))]).transform((S,S),Image.AFFINE,T,Image.BICUBIC,**({} if K==1 else {}));sheet[r*S:r*S+S,c*S:c*S+S]=np.array(im.filter(ImageFilter.UnsharpMask(1.1,60,2)))
Image.fromarray(sheet,'RGBA').save(f'{out}/{name}.webp',quality=86,method=4)
A=sheet[...,3].astype(np.float32)/255;hg=np.zeros(A.shape,np.float32)
for r in range(R):
    for c in range(C):
        v=(slice(r*S,r*S+S),slice(c*S,c*S+S));a=A[v]>.5;d=nd.distance_transform_edt(a);hg[v]=nd.gaussian_filter(np.sqrt(np.clip(1-(1-np.clip(d/(S*.085),0,1))**2,0,1))*S*.08,1.6)+nd.gaussian_filter(sheet[v][...,:3].mean(2).astype(np.float32),1.2)/255*5*a
gy,gx=np.gradient(nd.gaussian_filter(hg,.8));n=np.dstack([-gx,gy,np.ones_like(gx)*.9]);n/=np.linalg.norm(n,axis=2,keepdims=True);Image.fromarray(((n*.5+.5)*255).astype(np.uint8)).resize((S*C//2,S*R//2),Image.BILINEAR).save(f'{out}/{name}_n.webp',quality=78)
json.dump(dict(w=S,h=S,r=R,c=C,idle=B2,foot=S-F),open(f'{out}/{name}.json','w'));print(name,'ok',B2,round(q,2))

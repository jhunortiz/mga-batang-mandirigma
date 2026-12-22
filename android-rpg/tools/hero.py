"""Turn the two colour-keyed pose sheets of one hero outfit into game data.
usage: hero.py <id+look> <weaponClass> rawA rawB outDir
Writes <name>.webp (body, 5 rows x 6 cols), <name>_k.png (key mask: R=part id, G=shade), <name>_n.webp (normals, half size), <name>.json."""
import sys,json,os
from PIL import Image,ImageFilter
import numpy as np
from scipy import ndimage as nd
CW,CH,BODY=320,320,214                      # cell size and idle body height inside it
FOOT=CH-34
def hsv(a):
    a=a.astype(np.float32)/255;mx=a.max(2);mn=a.min(2);d=mx-mn+1e-6;r,g,b=a[...,0],a[...,1],a[...,2]
    h=np.where(mx==r,(g-b)/d%6,np.where(mx==g,(b-r)/d+2,(r-g)/d+4))*60
    return h,d/(mx+1e-6),mx
def seam(fg,x0,x1,y0,y1,a):
    # cheapest top-to-bottom path between two neighbours: through paper if possible, else along dark outlines
    reg=fg[y0:y1,x0:x1];lum=a[y0:y1,x0:x1].max(2)/255.;cost=reg*(1+lum*2.5)+.004;h,w=cost.shape;D=cost.copy();B=np.zeros((h,w),int);S=3
    for y in range(1,h):
        best=np.full(w,1e9);arg=np.zeros(w,int)
        for o in range(-S,S+1):
            q=np.full(w,1e9)
            if o<0:q[-o:]=D[y-1,:o]
            elif o>0:q[:-o]=D[y-1,o:]
            else:q=D[y-1].copy()
            q=q+abs(o)*.012;k=q<best;best[k]=q[k];arg[k]=o
        D[y]+=best;B[y]=arg
    x=int(np.argmin(D[-1]))
    for y in range(h-1,-1,-1):
        nx=min(max(x+B[y,x],0),w-1);l,r=min(x,nx),max(x,nx);fg[y0+y,max(x0+l-2,0):x0+r+2]=0
        x=nx
def unstick(fg,a,R,C):
    H,W=fg.shape
    for t in range(3):
        L,m=nd.label(nd.binary_dilation(fg,iterations=1));L*=fg;ar=nd.sum(fg,L,range(1,m+1));med=np.sort(ar)[-R*C:];med=np.median(med[med>med.max()*.25])
        big=[i for i in range(m) if ar[i]>med*1.55]
        if not big:break
        ob=nd.find_objects(L)
        for i in big:
            me=L==i+1;o=ob[i];core=me.copy();n=0
            for it in range(6,26,2):
                e=nd.binary_erosion(me,iterations=it);l,n=nd.label(e);z=nd.sum(e,l,range(1,n+1));k=[j+1 for j in range(n) if z[j]>med*.05]
                if len(k)>=round(ar[i]/med):break
            c=sorted([nd.center_of_mass(l==j) for j in k],key=lambda q:q[1])
            used=False
            for A in range(len(c)):
                for Bq in range(A+1,len(c)):
                    p,q=c[A],c[Bq]
                    if abs(p[0]-q[0])<H/R*.45 and W/C*.55<abs(p[1]-q[1])<W/C*1.45:
                        sub=me.copy();seam(sub,int(min(p[1],q[1]))+4,int(max(p[1],q[1]))-4,o[0].start,o[0].stop,a);fg&=~(me&~sub);used=True
                    elif abs(p[1]-q[1])<W/C*.55 and H/R*.5<abs(p[0]-q[0])<H/R*1.4:
                        sub=me.T.copy();seam(sub,int(min(p[0],q[0]))+4,int(max(p[0],q[0]))-4,o[1].start,o[1].stop,a.transpose(1,0,2));fg&=~(me&~sub.T);used=True
            if not used:
                w=o[1].stop-o[1].start;h_=o[0].stop-o[0].start
                if w/(W/C)>h_/(H/R):
                    k=max(2,round(ar[i]/med))
                    for z in range(1,k):sub=me.copy();x=o[1].start+w*z/k;seam(sub,int(x-w/k*.28),int(x+w/k*.28),o[0].start,o[0].stop,a);fg&=~(me&~sub)
                else:sub=me.T.copy();y=(o[0].start+o[0].stop)/2;seam(sub,int(y-h_*.14),int(y+h_*.14),o[1].start,o[1].stop,a.transpose(1,0,2));fg&=~(me&~sub.T)
    return fg
def figures(path,R,C):
    im=np.array(Image.open(path).convert('RGB'));a=im.astype(np.int16);H,W=a.shape[:2]
    mn,mx=a.min(2),a.max(2);white=(mn>226)&(mx-mn<22);lab,n=nd.label(white)
    edge=np.unique(np.concatenate([lab[0],lab[-1],lab[:,0],lab[:,-1]]));edge=edge[edge>0];big=(H/R)**2*.0012;sz=nd.sum(white,lab,range(n+1))
    bg=np.isin(lab,edge);mean=nd.mean(mn>249,lab,range(n+1))
    for i in range(1,n+1):
        if i not in edge and sz[i]>=big and mean[i]>.45:bg|=lab==i
    fg=nd.binary_opening(~bg);fg=unstick(fg,a,R,C);L,m=nd.label(nd.binary_dilation(fg,iterations=1));L*=fg;ar=nd.sum(fg,L,range(m+1));ob=nd.find_objects(L)
    ids=[i+1 for i in np.argsort(-ar[1:])[:R*C]];ctr={i:((ob[i-1][0].start+ob[i-1][0].stop)/2,(ob[i-1][1].start+ob[i-1][1].stop)/2) for i in range(1,m+1) if ob[i-1]}
    ids.sort(key=lambda i:ob[i-1][0].stop);rows=[sorted(ids[r*C:(r+1)*C],key=lambda i:ctr[i][1]) for r in range(R)];order=sum(rows,[]);grp={i:[i] for i in order}
    for i in range(1,m+1):
        if i in grp or ar[i]<14:continue
        def d(j):
            s=ob[j-1];return max(s[1].start-ctr[i][1],0,ctr[i][1]-s[1].stop)+max(s[0].start-ctr[i][0],0,ctr[i][0]-s[0].stop)
        j=min(order,key=d)
        if d(j)<22:grp[j].append(i)
    out=[]
    for k,i in enumerate(order):
        m1=np.isin(L,grp[i]);ys,xs=np.where(m1);P=8;y0,y1,x0,x1=max(ys.min()-P,0),min(ys.max()+P,H),max(xs.min()-P,0),min(xs.max()+P,W);out.append((im[y0:y1,x0:x1].copy(),m1[y0:y1,x0:x1],x0,y0))
    ar=[ar[i] for i in order];med=float(np.median(ar));return out,min(ar)/med
def biggest(m,frac=.0):
    L,n=nd.label(m)
    if not n:return m
    a=nd.sum(m,L,range(1,n+1));return np.isin(L,[i+1 for i in range(n) if a[i]>=max(a.max()*frac,1) and (frac or a[i]==a.max())])
def band(q,hh):
    # the headband is the highest blue part; a blue cape or scarf further down is clothing
    L,n=nd.label(nd.binary_dilation(q,iterations=1));L*=q;a=nd.sum(q,L,range(1,n+1));ok=[i+1 for i in range(n) if a[i]>max(hh*hh*.0012,a.max()*.06)]
    if not ok:return q
    c={i:np.where(L==i) for i in ok};t=min(ok,key=lambda i:c[i][0].mean()-c[i][0].size/hh*.5);y=c[t][0];cut=np.percentile(y,30)+hh*.17
    o=np.isin(L,[i for i in ok if c[i][0].mean()<cut]);o[int(cut):]=0;return o
def split(rgb,m,wc):
    """Separate the body from its coloured parts."""
    h,s,v=hsv(rgb);H,W=m.shape;yy,xx=np.mgrid[0:H,0:W]
    core0=nd.binary_opening(m&(h>288)&(h<330)&(s>.7)&(v>.62));mag=core0|(nd.binary_dilation(core0,iterations=3)&m&(h>284)&(h<334)&(s>.5)&(v>.3));
    allm=nd.binary_dilation(mag,iterations=1)&m
    if mag.sum()>30:mag=biggest(mag,.1)
    # weapon outline: dark or magenta tinted pixels hugging the weapon
    near=nd.binary_dilation(mag,iterations=4);edge=near&m&((v<.42)|((h>270)&(h<340)&(s>.2)));edge&=~((h>80)&(h<250)&(s>.5)&(v>.3))
    wpn=(mag|edge|allm) if mag.sum()>30 else mag
    grn=m&(h>92)&(h<150)&(s>.55)&(v>.3)&~wpn;cyn=m&(h>168)&(h<200)&(s>.5)&(v>.2)&~wpn;blu=m&(h>213)&(h<254)&(s>.55)&(v>.25)&~wpn
    body=m&~wpn;body=nd.binary_opening(body)|(body&(grn|cyn|blu));ys=np.where(biggest(body,.04))[0];top,bot=ys.min(),ys.max();hh=bot-top
    grn=nd.binary_opening(grn);cyn=nd.binary_opening(cyn)&(yy>top+hh*.6);blu=nd.binary_opening(blu)&(yy<top+hh*.55)
    grn=biggest(grn,.03) if grn.any() else grn;blu=band(blu,hh) if blu.any() else blu
    # take in the darker rims of each coloured part, so no key colour is left on the outline
    def grow(q,a,b,lo):
        return q|(nd.binary_dilation(q,iterations=4)&m&~mag&(h>a)&(h<b)&(s>lo)&(v>.08))
    grn=grow(grn,70,172,.3);cyn=grow(cyn,152,215,.3)&~grn;blu=grow(blu,205,262,.42)&~grn&~cyn
    core=biggest(body,.012);n=max(5,int(hh*.075));solid=np.pad(core,40);E=np.ones((3,3));solid=nd.binary_erosion(nd.binary_dilation(solid,E,iterations=n),E,iterations=n)[40:-40,40:-40]&m
    solid=nd.binary_fill_holes(solid|core)&m;new=biggest(core|(solid&wpn),.03)
    # paper left between the hair, arm and weapon is open to the outside once the weapon is gone
    pw=nd.binary_dilation(m&(rgb.min(2)>205)&(rgb.max(2).astype(int)-rgb.min(2)<34));wl,wn=nd.label(pw&new)
    if wn:
        tch=np.unique(wl[nd.binary_dilation(~new|wpn|grn,iterations=2)&(wl>0)]);ws=nd.sum(pw,wl,range(wn+1));wf=nd.mean(rgb.min(2)>248,wl,range(wn+1));hd=yy<top+hh*.42
        for i in tch:
            if wf[i]>.18 and (ws[i]>8 and not (wl==i)[hd].sum()>ws[i]*.5 or ws[i]>hh*.6):new&=~(wl==i)
    out=rgb.copy();src=core&~near&~blu&~grn if (core&~near&~blu&~grn).any() else core
    idx=nd.distance_transform_edt(~src,return_distances=False,return_indices=True);f=new&(near&~(grn|blu|cyn))&(wpn|(v<.0));out[f]=rgb[idx[0][f],idx[1][f]]
    lf=nd.binary_dilation(mag,iterations=14)&new&(h>286)&(h<336)&(s>.4)&~grn&~cyn&~blu
    out[lf]=(out[lf].max(1,keepdims=True)*np.array([.34,.24,.2])).astype(np.uint8)
    return out,new,mag,grn&new,cyn&new,blu&new,(top,bot)
def grip(mag,grn,wc):
    if mag.sum()<60:return None
    L,n=nd.label(grn);d=nd.distance_transform_edt(~mag);best=None
    for i in range(1,n+1):
        g=L==i;q=d[g].min()
        if g.sum()>25 and (best is None or q<best[0]-2):best=(q,g)
    ys,xs=np.where(mag)
    if best is not None and best[0]<14:
        gy,gx=np.where(best[1]);dd=np.hypot(xs[:,None][::7]-gx.mean(),ys[:,None][::7]-gy.mean());g0=np.array([gx.mean(),gy.mean()])
        # move onto the weapon axis
        c=np.array([xs.mean(),ys.mean()]);u=np.linalg.svd(np.stack([xs-c[0],ys-c[1]],1),full_matrices=False)[2][0]
        g=c+u*np.dot(g0-c,u) if wc in('sword','staff') else g0
    else:return None
    p=np.stack([xs-g[0],ys-g[1]],1)
    if wc=='staff':
        c=p.mean(0);u=np.linalg.svd(p-c,full_matrices=False)[2][0];t=p@u;w=np.abs(p@np.array([-u[1],u[0]]));L=t.max()-t.min();hi=w[t>t.max()-L*.22].mean();lo=w[t<t.min()+L*.22].mean()
        if lo>hi:u=-u;t=-t
        ang=np.arctan2(u[1],u[0]);ln=t.max();bk=-t.min()
    elif wc=='bow':
        c=p.mean(0);u=np.linalg.svd(p-c,full_matrices=False)[2][0]
        if u[1]>0:u=-u
        t=p@u;ang=np.arctan2(u[1],u[0]);ln=t.max();bk=-t.min();side=np.sign(np.median((p@np.array([-u[1],u[0]]))));
    elif wc=='flask':
        c=p.mean(0);ang=np.arctan2(c[1],c[0]) if np.hypot(*c)>4 else -np.pi/2;ln=np.sqrt(mag.sum()/np.pi)*2;bk=0
    else:
        d2=np.hypot(p[:,0],p[:,1]);far=p[d2>d2.max()*.9].mean(0);ang=np.arctan2(far[1],far[0]);ln=d2.max();u=np.array([np.cos(ang),np.sin(ang)]);bk=max(0,-(p@u).min())
    u=np.array([np.cos(ang),np.sin(ang)]);H,W=mag.shape;hit=0;N=24;M=nd.binary_dilation(mag,iterations=2)
    for i in range(N):
        x,y=(g+u*ln*(i+.5)/N).round().astype(int);hit+=0<=x<W and 0<=y<H and M[y,x]
    r=dict(x=g[0],y=g[1],a=float(ang),l=float(ln),b=float(bk),v=hit/N)
    if wc=='bow':r['s']=int(side)
    return r
def shade(rgb,m):
    o=np.zeros(m.shape,np.uint8)
    if m.any():
        v=rgb.astype(np.float32)@np.array([.3,.45,.25],np.float32);lo,md,hi=np.percentile(v[m],[3,55,99]);hi=max(hi,md+22);lo=min(lo,md-30);o[m]=np.clip(np.interp(v[m],[lo,md,hi],[18,124,250]),16,255)
    return o
hh_=lambda t,b:b-t
def main(name,wc,A,B,out):
    fa,qa=figures(A,3,6);fb,qb=figures(B,2,6);assert len(fa)==18 and len(fb)==12,(name,len(fa),len(fb));print(name,'smallest/median area %.2f %.2f'%(qa,qb));fr=[];meta=[]
    for sh,fs in ((0,fa),(1,fb)):
        parts=[split(f[0],f[1],wc) for f in fs];rows=len(fs)//6;idle=np.median([parts[r*6][6][1]-parts[r*6][6][0] for r in range(rows)]);s=BODY/idle
        for r in range(rows):
            ground=np.median([fs[r*6+c][3]+parts[r*6+c][6][1] for c in range(6)])
            for c in range(6):
                f=fs[r*6+c];p=parts[r*6+c];fr.append((f,p,s,ground))
    H,W=CH*5,CW*6;sheet=np.zeros((H,W,4),np.uint8);key=np.zeros((H,W,3),np.uint8)
    for k,(f,p,s,ground) in enumerate(fr):
        rgb,body,mag,grn,cyn,blu,(t,b)=p;h,w=body.shape;xs=np.where(body[int(t+(b-t)*.45):])[1];ax=(np.percentile(xs,3)+np.percentile(xs,97))/2;gy=ground-f[3];gy=b if abs(gy-b)>14 else gy
        inner=nd.binary_erosion(body,iterations=2);idx=nd.distance_transform_edt(~inner,return_distances=False,return_indices=True);q=rgb.copy();fg=~inner;q[fg]=rgb[idx[0][fg],idx[1][fg]]
        rim=body&~inner;q[rim]=(rgb[rim]*.55+q[rim]*.45).astype(np.uint8);dark=rgb.max(2)<235;q[rim&dark]=rgb[rim&dark]
        al=nd.gaussian_filter(nd.binary_erosion(body,iterations=1).astype(np.float32),.6)
        T=(1/s,0,ax-CW/2/s,0,1/s,gy-FOOT/s)
        im=Image.merge('RGBA',[*Image.fromarray(q).split(),Image.fromarray((al*255).astype(np.uint8))]).transform((CW,CH),Image.AFFINE,T,Image.BICUBIC)
        im=im.filter(ImageFilter.UnsharpMask(1.2,70,2)) if s>1 else im
        K=np.zeros((h,w,3),np.uint8);ids=np.zeros((h,w),np.uint8);sh=np.zeros((h,w),np.uint8)
        for i,m in ((80,grn),(160,cyn),(240,blu)):ids[m]=i;sh=np.maximum(sh,shade(rgb,m))
        ids[nd.binary_dilation(blu,iterations=3)&body&(ids==0)&(rgb.max(2)<95)]=208
        ki=np.array(Image.fromarray(ids).transform((CW,CH),Image.AFFINE,T,Image.NEAREST));ks=np.array(Image.fromarray(sh).transform((CW,CH),Image.AFFINE,T,Image.NEAREST))
        y,x=k//6*CH,k%6*CW;a=np.array(im);sheet[y:y+CH,x:x+CW]=a;key[y:y+CH,x:x+CW,0]=ki;key[y:y+CH,x:x+CW,1]=ks*((ki>0)&(ki!=208))
        g=grip(mag,grn,wc);J={}
        if g:J=dict(x=round((g['x']-ax)*s+CW/2,1),y=round((g['y']-gy)*s+FOOT,1),a=round(g['a'],3),l=round(g['l']*s,1),b=round(g['b']*s,1),v=round(g['v'],2),**({'s':g['s']} if 's' in g else {}))
        L,n=nd.label(grn);J['g']=[[round((nd.mean(np.arange(w)[None].repeat(h,0),L,i)-ax)*s+CW/2),round((nd.mean(np.arange(h)[:,None].repeat(w,1),L,i)-gy)*s+FOOT)] for i in range(1,n+1)]
        if blu.sum()>20:
            by,bx=np.where(blu);# the band itself is the widest row, knots and tails hang below
            cnt=np.bincount(by,minlength=h);yb=np.argmax(np.convolve(cnt,np.ones(5),'same'));sel=(abs(by-yb)<hh_(t,b)*.03);row=(body&~blu&~grn)[max(0,yb-int(hh_(t,b)*.06)):yb-int(hh_(t,b)*.02)];cx0=int(np.median(bx[sel]));rr_=np.where(row.sum(0)>0)[0];rr_=rr_[abs(rr_-cx0)<hh_(t,b)*.3] if len(rr_) else rr_;hx0,hx1=np.percentile(rr_ if len(rr_)>8 else bx[sel],[2,98]);far=np.ones((h,w),bool)
            for g0 in J['g']:
                yy,xx=np.mgrid[0:h,0:w];far&=np.hypot(xx-((g0[0]-CW/2)/s+ax),yy-((g0[1]-FOOT)/s+gy))>hh_(t,b)*.17
            cy_=by>0;J['e']=(np.percentile(bx[cy_],99)-ax)*s+CW/2
            H0=hh_(t,b);reg=(body&far&~blu&~grn)[max(0,yb-int(H0*.2)):yb-2];hx=np.where(reg)[1];hx=hx[abs(hx-cx0)<H0*.3];J['c']=((np.percentile(hx,8)+np.percentile(hx,92))/2-ax)*s+CW/2 if len(hx)>30 else (cx0-ax)*s+CW/2;J['h']=[round(((hx0+hx1)/2-ax)*s+CW/2,1),round((yb-gy)*s+FOOT,1),round((hx1-hx0)*s,1),round(float(np.polyfit(bx[(abs(by-yb)<hh_(t,b)*.05)&(bx>hx0)&(bx<hx1)],by[(abs(by-yb)<hh_(t,b)*.05)&(bx>hx0)&(bx<hx1)],1)[0]) if hx1-hx0>12 else 0,3)]
        J['t']=round((t-gy)*s+FOOT);meta.append(J)
    for r in range(5):
        fr=[m for m in meta[r*6:r*6+6] if 'h' in m]
        if fr:
            hw=float(np.median([m['h'][2] for m in fr]));
            for m in fr:
                m['h'][0]=round(m['c'] if r in (0,4) else (m['c']+m['e']-hw*.5)/2 if r==3 else m['e']-hw*.47,1)
                m['h'][2]=round(hw,1)
    for m in meta:m.pop('c',None);m.pop('e',None)
    os.makedirs(out,exist_ok=True);o=os.path.join(out,name);Image.fromarray(sheet,'RGBA').save(o+'.webp',quality=88,method=4);key=(key&0xF0) ;Image.fromarray(key[...,:2].repeat(1,2) if 0 else key).quantize(64,dither=0).save(o+'_k.png')
    # normals from a puffed-up silhouette plus painted light
    A2=sheet[...,3].astype(np.float32)/255;hgt=np.zeros((H,W),np.float32)
    for k in range(30):
        y,x=k//6*CH,k%6*CW;a=A2[y:y+CH,x:x+CW]>.5;d=nd.distance_transform_edt(a);z=np.sqrt(np.clip(1-(1-np.clip(d/26,0,1))**2,0,1))*24;lum=nd.gaussian_filter(sheet[y:y+CH,x:x+CW,:3].mean(2).astype(np.float32),1.2)/255
        hgt[y:y+CH,x:x+CW]=nd.gaussian_filter(z,1.6)+lum*5*a
    gy,gx=np.gradient(nd.gaussian_filter(hgt,.8));n=np.dstack([-gx,gy,np.ones_like(gx)*.9]);n/=np.linalg.norm(n,axis=2,keepdims=True);Image.fromarray(((n*.5+.5)*255).astype(np.uint8)).resize((W//2,H//2),Image.BILINEAR).save(o+'_n.webp',quality=80)
    json.dump(dict(w=CW,h=CH,r=5,c=6,idle=BODY,foot=CH-FOOT,f=meta),open(o+'.json','w'),separators=(',',':'))
    print(name,'weapon found in',sum('x' in m for m in meta),'of 30, head in',sum('h' in m for m in meta),[os.path.getsize(o+e)//1024 for e in('.webp','_k.png','_n.webp')])
main(*sys.argv[1:6])

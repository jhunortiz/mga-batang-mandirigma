# The moving title picture: sky, blood moon, the serpent, bats, mist, trees, the eight children (kids.js) and a torch.
# A loop of 6 seconds. bg.png and dr.png come from lama.py (the painting without its figures). film.py <first> <last> writes jpg frames.
import cv2,numpy as np,sys,os
from scipy.interpolate import CubicSpline
from scipy.spatial import cKDTree
cv2.setNumThreads(1)
T='/tmp/tt/';N=144;TAU=2*np.pi;Y0,Y1=66,690
im=cv2.imread('/tmp/title.png');bg=cv2.imread(T+'bg.png');dm=cv2.imread(T+'dr.png',0);H,W=bg.shape[:2]
src=open(T+'prep.py').read();ns={};exec(src.split("o=im.copy()")[0],ns);C,WW=ns['C'],ns['W']
# the middle line of the serpent, made longer in front of the snout
t0=(C[0]-C[1])/np.hypot(*(C[0]-C[1]));C=np.vstack([C[0]+t0*46,C]);d=np.r_[0,np.cumsum(np.hypot(*np.diff(C,axis=0).T))];cs=CubicSpline(d,C);M=1400;S=np.linspace(0,d[-1],M);P=cs(S);Tn=cs(S,1);Tn/=np.hypot(Tn[:,0],Tn[:,1])[:,None];Nn=np.c_[-Tn[:,1],Tn[:,0]]
q=S/d[-1];hw=np.interp(S,np.r_[0,46+np.linspace(0,1,9)*(d[-1]-46)],np.r_[30,np.array([34,34,34,33,32,30,27,22,14])])
hw[:int(M*.16)]=74
# how much of each pixel of the painting is serpent
band=np.zeros((H,W),'u1');lim=np.zeros((H,W),'u1');w0=np.interp(np.linspace(0,1,400),[0,.1,.2,.35,.5,.62,.75,.88,1],[20,22,26,27,27,26,22,17,10])
for i in range(400):
    p=ns['P'][i].astype(int);cv2.circle(band,tuple(map(int,p)),int(max(2,w0[i]-6)),255,-1) if i>40 else None;cv2.circle(lim,tuple(map(int,p)),int(w0[i]+5),255,-1) if i>40 else None
hp=np.array([(638,186),(640,160),(645,140),(655,132),(658,118),(668,86),(679,88),(675,112),(684,116),(698,90),(707,92),(712,104),(722,92),(724,150),(708,160),(706,168),(692,170),(676,184),(660,194),(650,196)]);cv2.fillPoly(lim,[hp],255)
hc=cv2.erode(cv2.fillPoly(np.zeros((H,W),'u1'),[np.array([(642,180),(646,150),(662,130),(700,120),(720,110),(722,146),(700,158),(686,168),(660,188)])],255),np.ones((3,3)));band|=hc
df=np.abs(im.astype('f4')-bg).max(2);al=np.clip((df-14)/34,0,1)*(lim/255.);al=np.maximum(al,cv2.GaussianBlur(band,(0,0),1.5)/255.);tail=np.ones((H,W),'f4')
yy,xx=np.mgrid[0:H,0:W].astype('f4');al*=1-.55*np.clip((yy-330)/90,0,1);al=al.astype('f4');dsrc=cv2.convertScaleAbs(im,alpha=.93)
bx0,by0,bx1,by1=500,40,860,440;gy,gx=np.mgrid[by0:by1,bx0:bx1].astype('f4');G=np.c_[gx.ravel(),gy.ravel()]
def serpent(f,fr):
    a=TAU*f/N;amp=np.interp(q,[0,.14,.3,.6,1],[3,4,7,10,16]);o=amp*np.sin(a*2-q*11)+.45*amp*np.sin(a-q*6+1);p=P+Nn*o[:,None]+np.array([5*np.sin(a),4*np.sin(a+1.2)]);tn=np.gradient(p,axis=0);tn/=np.hypot(tn[:,0],tn[:,1])[:,None];n=np.c_[-tn[:,1],tn[:,0]]
    D,i=cKDTree(p).query(G,distance_upper_bound=80);ok=np.isfinite(D);i=np.where(ok,i,0);v=((G-p[i])*n[i]).sum(1);ok&=(np.abs(v)<hw[i])&(i>0)&(i<M-1);u=P[i]+Nn[i]*v[:,None];mx=u[:,0].reshape(gx.shape).astype('f4');my=u[:,1].reshape(gx.shape).astype('f4')
    c=cv2.remap(dsrc,mx,my,cv2.INTER_CUBIC);k=cv2.remap(al,mx,my,cv2.INTER_LINEAR)*ok.reshape(gx.shape);k=k[...,None].astype('f4');r=fr[by0:by1,bx0:bx1];r[:]=np.clip(r*(1-k)+c*k,0,255)
    def at(x,y):
        j=np.argmin(((P-[x,y])**2).sum(1));w=((np.array([x,y])-P[j])*Nn[j]).sum();return p[j]+n[j]*w
    return at(669,158),at(644,188)
def glow(r,x,y,s,c,k):
    R=int(s*3);x0,x1,y0,y1=max(0,int(x)-R),min(W,int(x)+R),max(0,int(y)-R),min(H,int(y)+R)
    if x1<=x0 or y1<=y0:return
    g=np.exp(-((xx[y0:y1,x0:x1]-x)**2+(yy[y0:y1,x0:x1]-y)**2)/(2*s*s))[...,None]*k;a=r[y0:y1,x0:x1].astype('f4');r[y0:y1,x0:x1]=np.clip(a+g*np.array(c[::-1])*(1-a/300),0,255).astype('u1')
rng=np.random.default_rng(5)
def tile(n,seed):
    g=np.random.default_rng(seed);o=np.zeros((256,1344),'f4')
    for k,a in [(4,1),(8,.6),(16,.35),(32,.18)]:
        r=g.random((max(2,k//2),k*2)).astype('f4');r=np.hstack([r[:,-2:],r,r[:,:2]]);u=cv2.resize(r,((k*2+4)*1344//(k*2),256),interpolation=cv2.INTER_CUBIC);s=2*1344//(k*2);o+=a*u[:,s:s+1344]
    return np.clip((o/2.13-.38)*2.2,0,1)
F1,F2=tile(1,3),tile(1,9)
sky=np.clip((400-yy)/60,0,1);moonm=np.clip((np.hypot(xx-672,yy-211)-138)/18,0,1);sky*=.25+.75*moonm
ruin=np.zeros((H,W),'u1');cv2.fillPoly(ruin,[np.array([(820,480),(826,370),(870,370),(900,300),(985,300),(1050,360),(1344,280),(1344,480)])],255);cv2.fillPoly(ruin,[np.array([(0,240),(110,240),(170,350),(170,480),(0,480)])],255);cv2.fillPoly(ruin,[np.array([(350,420),(440,360),(560,400),(700,420),(700,480),(350,480)])],255);sky*=1-cv2.GaussianBlur(ruin,(0,0),9)/255.
tree=lambda x,y,rx,ry:np.exp(-(((xx-x)/rx)**2+((yy-y)/ry)**2)**2)
TR=[(tree(1225,390,150,100),0,3.4),(tree(1060,570,75,50),1.4,2.2),(tree(70,320,95,75),2.2,2.8),(tree(796,420,36,24),.6,1.4),(tree(530,462,62,30),3,1.5),(tree(1020,690,70,45),2,2.6),(tree(1300,690,70,50),.4,2.6),(tree(40,700,60,50),1,3),(tree(1190,520,120,50),1.8,2.4)]
fogm=np.clip((yy-430)/120,0,1)*(1-.85*tree(250,700,330,110))
rock=tree(250,690,300,75)
fire=cv2.imread('/home/user/rpg/www/art/fire.webp',-1);fh,fw=fire.shape[0]//4,fire.shape[1]//4
bats=[(rng.uniform(60,460),rng.uniform(.6,1.7),rng.uniform(0,1),rng.choice([-1,1],p=[.35,.65]),rng.uniform(5,16),rng.integers(9,15),rng.uniform(0,6.3)) for _ in range(15)]
em=[(rng.uniform(-20,620),rng.uniform(0,1),rng.uniform(.7,1.5),rng.uniform(8,30),rng.uniform(0,6.3),int(rng.integers(1,3))) for _ in range(46)]
def bat(r,x,y,s,fl,dirn):
    L=[];up=np.sin(fl)
    for sd in (-1,1):
        w=[(0,-1.2),(2.2,-2.6-2.4*up),(6.4,-2.2-5.4*up),(10,.6-6.8*up),(7.6,.9-3.2*up),(6.3,2.4-3.4*up),(4.6,1.3-1.2*up),(3,2.6-.8*up),(1.4,1.6)];L.append([(x+sd*a*s,y+b*s) for a,b in w])
    L.append([(x-1.1*s,y-2.4*s),(x-.5*s,y-1.6*s),(x+.5*s,y-1.6*s),(x+1.1*s,y-2.4*s),(x+1.2*s,y+1.6*s),(x,y+3.2*s),(x-1.2*s,y+1.6*s)])
    for p in L:cv2.fillPoly(r,[(np.array(p)*16).astype('i4')],(26,16,24),cv2.LINE_AA,4)
def frame(f):
    a=TAU*f/N;p=f/N
    # clouds: two copies that drift and fade into each other
    out=0
    for k in (0,1):
        h=(p*1+k*.5)%1;w=1-abs(2*h-1);dx=(h-.5)*46*sky;dy=(h-.5)*-7*sky;tx=dx.copy();ty=dy.copy()
        for m,ph,am in TR:tx+=m*am*np.sin(a*2+ph+yy*.012);ty+=m*am*.35*np.sin(a*3+ph+xx*.02)
        out=out+cv2.remap(bg,xx-tx,yy-ty,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT).astype('f4')*w
    r=np.clip(out,0,255).astype('u1')
    pul=.5+.5*np.sin(a);glow(r,672,211,190,(120,10,14),.42+.26*pul);glow(r,672,211,95,(255,90,70),.10+.10*pul)
    # far lightning behind the clouds
    fl=max(0,1-abs(f-52)/2.)+.7*max(0,1-abs(f-58)/3.)
    if fl:glow(r,1130,120,120,(150,130,190),.5*fl);glow(r,1000,60,200,(90,70,120),.35*fl)
    eye,mo=serpent(f,r)
    # breath of fire
    b=np.clip((f-84)/6,0,1)*np.clip((122-f)/12,0,1)
    if b>0:
        for i in range(26):
            h=((f-84)/16+i/26)%1;x=mo[0]-h*(62+14*np.sin(i*2.1))-2;y=mo[1]+h*(46+16*np.sin(i*3.7))+2;glow(r,x,y,2.2+9*h,(255,int(190-120*h),int(70*(1-h))),b*(1-h)**1.1*.62)
        glow(r,mo[0]-22,mo[1]+16,44,(255,110,40),.30*b)
    glow(r,eye[0],eye[1],3.2,(255,60,30),1.);glow(r,eye[0],eye[1],10,(255,40,20),.45+.25*np.sin(a*3))
    for y,s,ph,dr,am,fr,o in bats:
        x=((ph+p)%1*1560-108);x=x if dr>0 else 1344-x;yb=66+(y-60)*.75+am*np.sin(a*2+o)+18*np.sin(a+o);bat(r,x,yb,s,a*fr+o,dr)
    # mist in the valley
    y0,y1=430,690;m=fogm[y0:y1];s=int(p*1344);n1=np.roll(F1,s,1)[:y1-y0] if y1-y0<=256 else cv2.resize(np.roll(F1,s,1),(1344,y1-y0));n2=cv2.resize(np.roll(F2,-s,1),(1344,y1-y0));k=(m*(n1*.36+n2*.30))[...,None];z=r[y0:y1].astype('f4');r[y0:y1]=np.clip(z*(1-k)+np.array([112,104,98])*k,0,255)
    k=(np.exp(-((yy[330:460]-392)/34)**2)*cv2.resize(np.roll(F2,s,1),(1344,130))*.34)[...,None];z=r[330:460].astype('f4');r[330:460]=z*(1-k)+np.array([112,92,128])*k
    fk=1+.13*np.sin(a*9)+.09*np.sin(a*14+1)
    z=r[560:].astype('f4');r[560:]=np.clip(z*(1+rock[560:,:,None]*np.array([-.05,.12,.3])*fk),0,255)
    # the children, their shadows, the torch
    c=cv2.imread(T+'k/c%03d.jpg'%f).astype('f4');k=cv2.imread(T+'k/a%03d.jpg'%f,0).astype('f4')/255;c=cv2.resize(c,(640,480),interpolation=cv2.INTER_AREA);k=cv2.resize(k,(640,480),interpolation=cv2.INTER_AREA)[...,None]
    for x,y,h in [(262,72,300),(140,80,262),(388,76,268),(486,96,236),(74,128,224),(200,136,226),(328,138,232),(430,134,222)]:
        X,Y=x-8,756-y-4;R=int(h*.36);u=((xx[Y-30:Y+30,max(0,X-R):X+R]-X)/(h*.24))**2+((yy[Y-30:Y+30,max(0,X-R):X+R]-Y)/(h*.055))**2;e=(1-.62*np.exp(-u))[...,None];r[Y-30:Y+30,max(0,X-R):X+R]=r[Y-30:Y+30,max(0,X-R):X+R]*e
    g=c.mean(2,keepdims=True);c=(g+(c-g)*.88)*np.array([.86,.80,.84]);z=r[276:,:640].astype('f4');r[276:,:640]=np.clip(z*(1-k)+c,0,255)
    hx,hy=214+1.5*np.sin(a),396;cv2.line(r,(int(hx*8),int((hy+46)*8)),(int((hx-3)*8),int((hy-30)*8)),(20,38,66),8,cv2.LINE_AA,3);cv2.line(r,(int((hx-1)*8),int((hy+46)*8)),(int((hx-4)*8),int((hy-30)*8)),(44,80,124),3,cv2.LINE_AA,3);cv2.line(r,(int((hx-2.5)*8),int((hy-14)*8)),(int((hx-3.5)*8),int((hy-34)*8)),(24,34,60),13,cv2.LINE_AA,3)
    z=r[384:414,198:232].astype('f4');hk=k[108:138,198:232]*np.exp(-(((xx[384:414,198:232]-214)/12)**2+((yy[384:414,198:232]-402)/11)**2)**3)[...,None];r[384:414,198:232]=np.clip(z*(1-hk)+c[108:138,198:232]*hk,0,255)
    i=f%16;s=fire[(i//4)*fh:(i//4+1)*fh,(i%4)*fw:(i%4+1)*fw].astype('f4');s=cv2.resize(s[...,3],(150,150),interpolation=cv2.INTER_CUBIC);s=np.clip(s/150.,0,1)[...,None];col=np.concatenate([s**2.6*150,np.minimum(1,s*1.25)**1.5*215,np.minimum(1,s*2.6)**.9*255],2);fx,fy=int(hx-3-150*.475),int(hy-28-150*.89);z=r[fy:fy+s.shape[0],fx:fx+s.shape[1]].astype('f4');r[fy:fy+s.shape[0],fx:fx+s.shape[1]]=np.clip(z+col*(1-z/290),0,255)
    glow(r,hx-3,hy-56,62,(255,130,40),.36*fk);glow(r,hx-3,hy-56,150,(200,90,30),.16*fk)
    for x,h0,v,am,o,sz in em:
        h=(h0+p*round(v+.5))%1;X=x+am*np.sin(a*2+o)+h*60;Y=700-h*430;k=np.sin(h*np.pi);glow(r,X,Y,1.1+.5*sz,(255,150,60),k*.95);glow(r,X,Y,5,(255,90,20),k*.2)
    z=r.astype('f4');v=((xx-672)/900)**2+((yy-378)/470)**2;return np.clip(z*(1-.42*np.clip(v-.25,0,1))[...,None],0,255).astype('u1')[Y0:Y1]
if __name__=='__main__':
    os.makedirs(T+'f',exist_ok=True)
    for f in range(int(sys.argv[1]),int(sys.argv[2])):cv2.imwrite(T+'f/%03d.jpg'%f,frame(f),[1,97])

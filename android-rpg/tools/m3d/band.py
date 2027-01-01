"""Head bands and small crowns: they show the rank of the helmet and leave the hair and the face free.
band.py <out dir>   writes helm0..helm3 (.m3 and .webp). One unit = two head widths, like the helmets of helm.py"""
import sys,json,struct,numpy as np
from PIL import Image
out=sys.argv[1];S=128
# colours: metal (dark, middle, light), edge, gem
SET=[dict(c=[(58,34,18),(134,84,46),(196,140,86)],e=[(40,22,12),(92,54,28),(140,92,52)],g=[(70,44,24),(168,112,62),(226,180,120)],h=(.062,.062),t=.012,gem=0,kind=''),
 dict(c=[(66,74,90),(142,154,174),(236,242,250)],e=[(44,50,64),(104,114,134),(190,200,216)],g=[(24,70,60),(52,150,120),(170,240,210)],h=(.058,.086),t=.014,gem=.034,kind='stud'),
 dict(c=[(92,104,140),(176,190,220),(250,252,255)],e=[(150,104,30),(226,176,72),(255,236,160)],g=[(16,40,140),(40,96,232),(170,214,255)],h=(.056,.125),t=.015,gem=.050,kind='wing'),
 dict(c=[(140,70,16),(226,150,44),(255,232,140)],e=[(110,30,10),(206,82,24),(255,176,80)],g=[(140,20,6),(246,84,20),(255,214,120)],h=(.058,.140),t=.016,gem=.054,kind='crown')]
RX,RZ=.262,.274
class M:
    def __init__(s):s.p=[];s.u=[];s.t=[]
    def add(s,p,u,t):b=len(s.p);s.p+=list(p);s.u+=list(u);s.t+=[[a+b for a in q] for q in t]
# picture: column 0 metal, 1 edge, 2 gem; from dark (bottom) to light (top)
def tex(d):
    a=np.zeros((S,S,3));y=np.linspace(1,0,S)[:,None]
    for i,k in enumerate('ceg'):
        lo,mi,hi=[np.array(v,float) for v in d[k]];g=np.where(y<.5,lo+(mi-lo)*y*2,mi+(hi-mi)*(y-.5)*2);a[:,i*S//3:(i+1)*S//3+1]=g[:,None]
    x=np.arange(S);a[:,:S//3]*=(1+.07*np.sin(x[:S//3]*.9))[None,:,None];return Image.fromarray(a.clip(0,255).astype(np.uint8))
uv=lambda c,v:((c+.5)/3,1-np.clip(v,.03,.97))
def blade(m,base,tip,side,w,th,col):
    # a flat leaf with a ridge: from base to tip, w wide, pointing along 'side'
    base,tip,side=map(np.array,(base,tip,side));ax=tip-base;nn=np.cross(ax,side);nn/=np.linalg.norm(nn)+1e-9;P=[];U=[]
    for f,k in ((0,.75),(.35,1.),(.7,.62)):
        c=base+ax*f
        for q,v in ((-1,.35),(0,.95),(1,.55)):P.append(c+side*w*k*q+nn*(th if q==0 else 0));U.append(uv(col,v*(.85+.15*f)))
        P.append(c-nn*th*.8);U.append(uv(col,.3))
    P.append(tip);U.append(uv(col,1));T=[]
    for r in range(2):
        a,b=r*4,r*4+4
        for i,j in ((0,1),(1,2),(2,3),(3,0)):T+=[[a+i,a+j,b+j],[a+i,b+j,b+i]]
    for i,j in ((0,1),(1,2),(2,3),(3,0)):T.append([8+i,8+j,12])
    m.add(P,U,T)
def gem(m,c,r,col=2,d=.6):
    c=np.array(c);P=[c+[0,0,r*d]];U=[uv(col,.95)];n=6
    for i in range(n):a=i/n*2*np.pi+np.pi/2;P.append(c+[np.cos(a)*r*.72,np.sin(a)*r,0]);U.append(uv(col,.25+.6*(np.sin(a+.6)*.5+.5)))
    m.add(P,U,[[0,1+i,1+(i+1)%n] for i in range(n)])
def ring(m,d):
    n=72;t=d['t'];h0,h1=d['h'];P=[];U=[];T=[]
    prof=lambda a:(h0+(h1-h0)*np.clip(np.cos(a),0,1)**7) # a=0 is the front
    for i in range(n):
        a=i/n*2*np.pi;s,c=np.sin(a),np.cos(a);h=prof(a);lo=-h0*.5-.012*np.clip(c,0,1)**6;hi=lo+h
        for (r,y,col,v) in ((0,lo,1,.25),(t,lo+.004,1,.8),(t*.8,lo+.012,0,.35),(t*1.25,(lo+hi)/2,0,.8+.15*c),(t*.8,hi-.012,0,.6),(t,hi-.004,1,.95),(0,hi,1,.6)):
            P.append([(RX+r)*s,y,(RZ+r)*c]);U.append(uv(col,v))
    k=7
    for i in range(n):
        for j in range(k-1):a=i*k+j;b=((i+1)%n)*k+j;T+=[[a,b,b+1],[a,b+1,a+1]]
    m.add(P,U,T)
for q,d in enumerate(SET):
    m=M();ring(m,d);zf=RZ+d['t']*1.3
    if d['gem']:gem(m,[0,d['h'][1]*.5-d['h'][0]*.5-.012,zf+.004],d['gem']*1.35,1,.35);gem(m,[0,d['h'][1]*.5-d['h'][0]*.5-.012,zf+.014],d['gem'],2,.7)
    at=lambda a,r=0:np.array([(RX+d['t']+r)*np.sin(a),0,(RZ+d['t']+r)*np.cos(a)])
    if d['kind']=='stud':
        for a in (.42,-.42,.84,-.84,1.3,-1.3):
            for r in range(1):p=at(a,.004);m2=M();gem(m2,[0,0,0],.013,0,.8);R=np.array([[np.cos(a),0,np.sin(a)],[0,1,0],[-np.sin(a),0,np.cos(a)]]);m.add([R@v+p for v in m2.p],m2.u,m2.t)
    if d['kind']=='wing':
        for s in (1,-1):
            for j,(l,up,an) in enumerate(((.15,.13,1.12),(.13,.085,1.18),(.10,.045,1.24))):
                b=at(s*an,.004)+[0,.004-j*.012,0];dr=np.array([s*.35,0,-1.]);dr/=np.linalg.norm(dr);tip=b+dr*l+[0,up,0];blade(m,b,tip,np.array([0,1.,0])*.9+dr*-.3,.020,.008,0 if j else 1)
            p=at(s*1.08,.006);m2=M();gem(m2,[0,0,0],.022,1,.8);a=s*1.08;R=np.array([[np.cos(a),0,np.sin(a)],[0,1,0],[-np.sin(a),0,np.cos(a)]]);m.add([R@v+p for v in m2.p],m2.u,m2.t)
    if d['kind']=='crown':
        for a,l in ((.36,.085),(-.36,.085),(.72,.066),(-.72,.066),(1.1,.05),(-1.1,.05)):
            b=at(a,-.004)+[0,.012,0];sd=np.array([np.cos(a),0,-np.sin(a)]);blade(m,b,b+np.array([np.sin(a)*.03,l,np.cos(a)*.03]),sd,.017,.008,0)
            p=at(a,.004);m2=M();gem(m2,[0,0,0],.012,2,.8);R=np.array([[np.cos(a),0,np.sin(a)],[0,1,0],[-np.sin(a),0,np.cos(a)]]);m.add([R@v+p for v in m2.p],m2.u,m2.t)
    P=np.array(m.p);U=np.array(m.u);t=np.array(m.t)
    fn=np.cross(P[t[:,1]]-P[t[:,0]],P[t[:,2]]-P[t[:,0]]);cn=P[t].mean(1);out_=(fn*np.stack([cn[:,0],cn[:,1]*0,cn[:,2]],1)).sum(1)<0
    t[out_]=t[out_][:,::-1];N=np.zeros_like(P);fn=np.cross(P[t[:,1]]-P[t[:,0]],P[t[:,2]]-P[t[:,0]])
    for i in range(3):np.add.at(N,t[:,i],fn)
    N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-9
    hd=json.dumps({'n':len(P),'t':len(t),'s':1,'box':[.6,.3,.6]},separators=(',',':')).encode();hd+=b' '*((4-len(hd)%4)%4);z=np.zeros((len(P),4),np.uint8);pos=np.zeros((len(P),4),np.int16);pos[:,:3]=np.round(P*32767);nr=np.zeros((len(P),4),np.int8);nr[:,:3]=np.round(N*127)
    o=f'{out}/helm{q}';open(o+'.m3','wb').write(struct.pack('<I',len(hd))+hd+pos.tobytes()+nr.tobytes()+np.round(U*65535).astype(np.uint16).tobytes()+z.tobytes()+z.tobytes()+t.astype(np.uint16).tobytes());tex(d).save(o+'.webp',quality=92);print(o,len(P),len(t))
    if len(sys.argv)>2: # the picture for the bag: seen a little from above
        s=768;im=np.zeros((s,s,4));zb=np.full((s,s),-9.);T_=np.asarray(tex(d)).astype(float);ax,ay=.42,-.35
        Ry=np.array([[np.cos(ay),0,np.sin(ay)],[0,1,0],[-np.sin(ay),0,np.cos(ay)]]);Rx=np.array([[1,0,0],[0,np.cos(ax),-np.sin(ax)],[0,np.sin(ax),np.cos(ax)]]);Rm=Rx@Ry;A=P*[1,1.35,1];V=A@Rm.T;Nv=N@Rm.T;V-= (V.max(0)+V.min(0))/2;k=s*.9/max(np.ptp(V[:,0]),np.ptp(V[:,1]));X=s/2+V[:,0]*k;Y=s/2-V[:,1]*k;Ld=np.array([-.45,.65,.62])
        for f in t:
            x,y,z,nn,u=X[f],Y[f],V[f,2],Nv[f],U[f];x0,x1,y0,y1=int(max(0,x.min())),int(min(s-1,x.max()+1)),int(max(0,y.min())),int(min(s-1,y.max()+1));D=(y[1]-y[2])*(x[0]-x[2])+(x[2]-x[1])*(y[0]-y[2])
            if abs(D)<1e-6 or x1<=x0 or y1<=y0:continue
            gx,gy=np.meshgrid(np.arange(x0,x1+1),np.arange(y0,y1+1));a=((y[1]-y[2])*(gx-x[2])+(x[2]-x[1])*(gy-y[2]))/D;b=((y[2]-y[0])*(gx-x[2])+(x[0]-x[2])*(gy-y[2]))/D;c=1-a-b;ok=(a>=-1e-3)&(b>=-1e-3)&(c>=-1e-3);w=np.stack([a,b,c],-1);zz=w@z;ok&=zz>zb[y0:y1+1,x0:x1+1]
            n_=w@nn;n_/=np.linalg.norm(n_,axis=-1,keepdims=True)+1e-9;n_=np.where(n_[...,2:]<0,-n_,n_);l=n_@Ld;q_=w@u;col=T_[(q_[...,1]*(S-1)).clip(0,S-1).astype(int),(q_[...,0]*(S-1)).clip(0,S-1).astype(int)]*(.55+.6*l.clip(0,1))[...,None]+255*(l.clip(0,1)**22*.6)[...,None]
            r=im[y0:y1+1,x0:x1+1];r[ok]=np.concatenate([col,np.full(col.shape[:2]+(1,),255.)],-1)[ok];zb[y0:y1+1,x0:x1+1][ok]=zz[ok]
        Image.fromarray(im.clip(0,255).astype(np.uint8)).resize((256,256),Image.LANCZOS).save(f'{sys.argv[2]}/helm{q}.webp',quality=90)

"""Explosion and fire pictures from a small fluid simulation, so blasts roll and burn like the real thing.
Sheet channels: R heat, G light on the smoke, B unused, A thickness. The game colours the heat, one sheet serves fire, frost and curses.
usage: flip.py <out dir>"""
import sys,numpy as np
from scipy import ndimage as nd
from scipy.fft import dctn,idctn
from PIL import Image
from concurrent.futures import ProcessPoolExecutor
N=224;Y,X=np.mgrid[0:N,0:N].astype(np.float32);k=np.arange(N);L=(2*np.cos(np.pi*k/N)-2)[:,None]+(2*np.cos(np.pi*k/N)-2)[None];L[0,0]=1
def adv(q,u,v,dt):
    f=lambda a,s:nd.map_coordinates(a,[Y-s*dt*v,X-s*dt*u],order=1,mode='constant');a=f(q,1);b=f(a,-1);c=nd.map_coordinates(q+(q-b)*.5,[Y-dt*v,X-dt*u],order=1,mode='constant')
    return np.clip(c,nd.minimum_filter(a,3),nd.maximum_filter(a,3))
def sim(kind,frames,seed):
    r=np.random.default_rng(seed);u=np.zeros((N,N),np.float32);v=u.copy();T=u.copy();D=u.copy();out=[];cx,cy=N/2,N*(.6 if kind=='boom' else .84)
    Q=np.full((N,N),.5,np.float32);no=lambda s:nd.gaussian_filter(r.standard_normal((N,N)).astype(np.float32),s)*s*3.5
    sub=5 if kind=='boom' else 4;warm=0 if kind=='boom' else 90
    if kind=='boom':lump=np.zeros((N,N),np.float32);[lump.__iadd__(np.exp(-(((X-cx-r.normal(0,11))**2+(Y-cy-r.normal(0,9))**2)/r.uniform(30,130)))*r.uniform(.5,1)) for _ in range(20)];lump=np.minimum(lump,1.6)
    for i in range(warm+frames*sub):
        t=i/sub;div=0
        if kind=='boom':
            if i==0:
                for a in np.linspace(0,6.28,13)[:-1]:
                    a+=r.uniform(-.25,.25);q=r.uniform(9,30);g=np.exp(-((X-cx-np.cos(a)*q)**2+(Y-cy-np.sin(a)*q*.8)**2)/r.uniform(40,120));m=r.uniform(3,9);u+=g*np.cos(a)*m;v+=g*np.sin(a)*m*.85
            if i<12:s=lump*(1-i/12)*np.clip(1+1.6*no(4)+.8*no(9),0,3.4);T+=s*.34;D+=s*.6;div=s*.62
            if i<16:z=np.clip(.45+.3*no(1.6)+.35*no(4)+.3*no(8),0,1.3).astype(np.float32);w_=np.clip(lump*1.5,0,1)*(1 if i==0 else .22);Q=Q*(1-w_)+z*w_
            if i<60:h=.55*np.exp(-i/22);m=nd.gaussian_filter((T+D>.05).astype(np.float32),3);u+=(no(5)+no(11))*h*m;v+=(no(5)+no(11))*h*m
            T=np.maximum(T*(1-.02-.02*min(1,t/8))-.006*np.clip(1+no(8),0,3),0);D*=.994 if t<18 else .985;buoy=.022;u*=.965;v*=.965
        else:
            s=np.exp(-((X-cx)/34)**2-((Y-cy)/9)**2)*np.clip(1+.9*no(7),0,3);T=np.minimum(T+s*.2,1.1);D+=s*.03;T=np.maximum(T*.985-.021,0);D*=.95;buoy=.3;u+=no(9)*.16*(T>.03)-(X-cx)*.0035*(Y>N*.3)*(T>.03)
        w=np.gradient(v,axis=1)-np.gradient(u,axis=0);gx,gy=np.gradient(np.abs(w),axis=1),np.gradient(np.abs(w),axis=0);g=np.hypot(gx,gy)+1e-4;e=.34
        u+=e*gy/g*w;v+=-e*gx/g*w-T*buoy;v*=.992;u*=.992
        dv=np.gradient(u,axis=1)+np.gradient(v,axis=0)-div;p=idctn(dctn(dv,norm='ortho')/L,norm='ortho');u-=np.gradient(p,axis=1);v-=np.gradient(p,axis=0)
        q=np.hypot(u,v);q=np.minimum(1,8/(q+1e-3));u,v=nd.gaussian_filter(u*q,.6),nd.gaussian_filter(v*q,.6);u,v,T,D=adv(u,u,v,1),adv(v,u,v,1),adv(T,u,v,1),adv(D,u,v,1);Q=adv(Q,u,v,1).astype(np.float32);u,v=u.astype(np.float32),v.astype(np.float32)
        if i>=warm and i%sub==0:
            d=nd.gaussian_filter(D+T*.4,.7+(max(0,t-9)*.13 if kind=='boom' else 0));sh=np.cumsum(d*.028,axis=0);n=np.gradient(nd.gaussian_filter(d,1.6),axis=0)*4;lit=np.clip(.35+.75*np.exp(-sh)+n,0,1);a=1-np.exp(-d*(2.6 if kind=='boom' else 1.2))
            f=(i-warm)//sub/frames;fade=1 if kind!='boom' else np.clip((1-f)/.4,0,1);ed=np.clip(np.minimum.reduce([X,Y,N-1-X,N-1-Y])/14,0,1)
            out.append(np.dstack([np.clip(nd.gaussian_filter(nd.median_filter(np.minimum(T,1.),3),.6)*np.clip(1.5*(Q-.12),.06,1.2) if kind=='boom' else T,0,1)**.9*ed*np.clip(a*6,0,1),lit,lit*0,a*fade*ed]))
    return out
def sheet(a):
    kind,fr,c,S,seed=a;o=sim(kind,fr,seed)
    if kind!='boom':m=fr//2;o=[o[i]*(i/m)+o[i+m]*(1-i/m) for i in range(m)];fr=m
    im=Image.new('RGBA',(c*S,-(-fr//c)*S))
    for i,x in enumerate(o):im.paste(Image.fromarray((np.clip(x,0,1)*255).astype(np.uint8),'RGBA').resize((S,S),Image.LANCZOS),(i%c*S,i//c*S))
    return kind,im
if __name__=='__main__':
    with ProcessPoolExecutor(2) as p:
        for kind,im in p.map(sheet,[('boom',30,6,170,5),('fire',32,4,128,3)]):
            im.save(f'{sys.argv[1]}/{kind}.webp',quality=82,alpha_quality=85,method=6,exact=True)
            a=np.asarray(im).astype(float)/255;h=a[...,:1];c=np.array([1,.42,.1]);ramp=c*np.minimum(h*2.2,1)+np.clip(h-.45,0,1)*np.array([1.2,1.3,1.1]);al=a[...,3:];rgb=np.array([.2,.17,.16])*a[...,1:2]*al*1.3+ramp*h*1.2+(1-al)*np.array([.17,.22,.14])
            Image.fromarray((np.clip(rgb,0,1)*255).astype(np.uint8)).save(f'/tmp/f_{kind}.jpg',quality=88)

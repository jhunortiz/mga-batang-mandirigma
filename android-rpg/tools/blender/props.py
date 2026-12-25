# Trees, houses and other scenery as real models, seen from exactly the side of the game camera,
# so that they stand on the land instead of looking like paper cut-outs.
# PITCH is a little lower than that of the camera (.92), so that walls and trunks are seen too.
# blender -b --python props.py -- out_dir [name ...]     writes name.png (colour, soft light baked), name_n.png (directions of the surface), name.json
import bpy,sys,math,json,os
import numpy as np
from mathutils import Vector,Matrix
A=sys.argv[sys.argv.index('--')+1:];OUT=A[0];ONLY=A[1:];PITCH=.80;rng=np.random.default_rng(7)
R=lambda a=0.,b=1.:float(rng.uniform(a,b));V=lambda *a:np.array(a,float);unit=lambda v:v/(np.linalg.norm(v)+1e-9)
class Mesh:
    """collects simple shapes; every shape brings its own colour. kind: 0 solid, 1 leaf, 2 glow"""
    def __init__(s):s.v=[];s.f=[];s.c=[];s.k=[];s.s=[];s.n=0
    def add(s,P,F,col,kind=0,var=.12,smooth=False):
        P=np.asarray(P,float);c=np.array(col,float)*(1+R(-var,var));s.v.append(P);s.f+= [tuple(i+s.n for i in f) for f in F];s.c+=[tuple(c)]*len(F);s.k+=[kind]*len(F);s.s+=[smooth]*len(F);s.n+=len(P)
    def box(s,c,size,col,rot=0.,tilt=(0,0),var=.12,taper=1.):
        x,y,z=np.array(size)/2;P=np.array([[i*x*(taper if k>0 else 1),j*y*(taper if k>0 else 1),k*z] for k in(-1,1) for j in(-1,1) for i in(-1,1)]);M=np.array(Matrix.Rotation(rot,3,'Z')@Matrix.Rotation(tilt[0],3,'X')@Matrix.Rotation(tilt[1],3,'Y'))
        s.add(P@M.T+c,[(0,2,3,1),(4,5,7,6),(0,1,5,4),(2,6,7,3),(0,4,6,2),(1,3,7,5)],col,0,var)
    def beam(s,a,b,w,col,var=.12,h=None):
        a,b=np.array(a,float),np.array(b,float);d=unit(b-a);u=np.cross(d,[0,0,1.]);u=unit(u if np.linalg.norm(u)>.05 else np.cross(d,[0,1.,0]));t=np.cross(u,d);h=h or w
        s.add([p+u*i*w/2+t*j*h/2 for p in(a,b) for j in(-1,1) for i in(-1,1)],[(0,2,3,1),(4,5,7,6),(0,1,5,4),(2,6,7,3),(0,4,6,2),(1,3,7,5)],col,0,var)
    def tube(s,pts,rad,col,sides=9,var=.06,rough=0.,kind=0):
        pts=np.array(pts,float);n=len(pts);rad=np.array(rad,float) if hasattr(rad,'__len__') else np.full(n,float(rad))
        if n>2 and rad.max()>.05: # a bent tube gets a soft curve
            t=np.linspace(0,n-1,(n-1)*4+1);i=np.minimum(t.astype(int),n-2);f=(t-i)[:,None];g=lambda a:a[np.clip(i-1,0,n-1)]*(-.5*f+f*f-.5*f**3)+a[i]*(1-2.5*f*f+1.5*f**3)+a[i+1]*(.5*f+2*f*f-1.5*f**3)+a[np.minimum(i+2,n-1)]*(-.5*f*f+.5*f**3);pts,rad=g(pts),g(rad[:,None])[:,0];n=len(pts)
        P=[];u=None;ph=[R(0,6.28) for _ in range(3)]
        for i in range(n):
            d=unit(pts[min(n-1,i+1)]-pts[max(0,i-1)]);u=np.cross(d,[0,1.,.1]) if u is None else u-d*np.dot(u,d);u=unit(u);w=np.cross(d,u);r=rad[i] if hasattr(rad,'__len__') else rad
            for k in range(sides):
                a=k/sides*math.tau;q=r*(1+(rough*(math.sin(a*3+ph[0]+i*.35)+.7*math.sin(a*5+ph[1]-i*.5)+R(-.5,.5)) if rough else 0));P.append(pts[i]+(u*math.cos(a)+w*math.sin(a))*q)
        F=[(i*sides+k,i*sides+(k+1)%sides,(i+1)*sides+(k+1)%sides,(i+1)*sides+k) for i in range(n-1) for k in range(sides)]+[tuple(range(sides))[::-1],tuple((n-1)*sides+k for k in range(sides))];s.add(P,F,col,kind,var,True)
    def leaf(s,p,d,n,L,w,col,var=.2,droop=.15):
        d=unit(d);u=unit(np.cross(n,d));t=np.cross(d,u);q=p+d*L*.45+t*L*.06;e=p+d*L-t*L*droop;s.add([p,q+u*w/2,e,q-u*w/2,q-t*w*.18],[(0,1,4),(1,2,4),(2,3,4),(3,0,4)],col,1,var)
    def clump(s,c,r,n,L,w,col,top,flat=.75):
        c=np.array(c,float)
        for _ in range(n):
            o=unit(rng.normal(size=3));o[2]=abs(o[2])*1.0-.25*R();o=unit(o);k=R()**.35;p=c+o*V(r,r,r*flat)*k;h=(o[2]+.3)/1.3*k;m=np.array(col)*(1-h)+np.array(top)*h;d=unit(o*.6+rng.normal(size=3)*.55+V(0,0,-.25));s.leaf(p,d,unit(o+rng.normal(size=3)*.35),L*R(.75,1.25),w*R(.8,1.2),m)
    def thatch(s,a0,a1,b0,b1,col,rows=11,per=90,L=.95,w=.055,gap=0.):
        """a0-a1: ridge, b0-b1: eave"""
        a0,a1,b0,b1=[np.array(x,float) for x in(a0,a1,b0,b1)];n=unit(np.cross(a1-a0,b0-a0));n=n if n[2]>0 else -n;s.add([a0,a1,b1,b0],[(0,1,2,3)],np.array(col)*.25)
        for r in range(rows):
            t=1-r/(rows-.4);wd=np.linalg.norm((a1-a0)*(1-t)+(b1-b0)*t);
            for i in range(max(6,int(per*wd/5))):
                x=(i+R())/max(6,int(per*wd/5));
                if gap and math.sin(x*9+r*.35)*math.sin(r*.55+x*3)>1-gap:continue
                top=(a0+(a1-a0)*x)*(1-max(0,t-.13))+(b0+(b1-b0)*x)*max(0,t-.13);dn=unit((b0+(b1-b0)*x)-(a0+(a1-a0)*x));u=unit(np.cross(n,dn));l=L*R(.75,1.2);d=unit(dn+u*R(-.16,.16)-V(0,0,.12)*(t>.93));o=n*(.05+R(0,.07));e=top+d*l+n*(.13+R(0,.05));q=w*R(.7,1.6);k=np.array(col)*R(.42,1.25)*(1.1 if r%2 else .8);s.add([top+o-u*q/2,top+o+u*q/2,e+u*q*.35,e-u*q*.35],[(0,1,2,3)],k,0,.05)
    def build(s,name):
        me=bpy.data.meshes.new(name);P=np.concatenate(s.v);me.from_pydata(P.tolist(),[],s.f);a=me.attributes.new('col','FLOAT_COLOR','FACE');C=np.ones((len(s.c),4),np.float32);C[:,:3]=np.clip(np.array(s.c),0,1.5);a.data.foreach_set('color',C.ravel());b=me.attributes.new('kind','FLOAT','FACE');b.data.foreach_set('value',np.array(s.k,np.float32));me.polygons.foreach_set('use_smooth',s.s);me.use_auto_smooth=True;me.auto_smooth_angle=.9;me.update();o=bpy.data.objects.new(name,me);bpy.context.scene.collection.objects.link(o);me.materials.append(MAT);return o
def branch(m,p,d,r,L,depth,col,ends,curl=.35,up=.12,split=(2,3),shrink=.72,thin=.62):
    pts=[p];q=np.array(p,float);d=unit(np.array(d,float));n=5
    for i in range(n):d=unit(d+rng.normal(size=3)*curl*.32+V(0,0,up*.35));q=q+d*L/n;pts.append(q)
    m.tube(pts,[r*(1-.42*i/n) for i in range(n+1)],col,max(6,int(7+r*14)),.05,.07)
    if depth==0:ends.append((q,d));return
    if depth<2:ends.append((pts[3],d))
    k=int(rng.integers(split[0],split[1]+1));a0=R(0,6.28);u=unit(np.cross(d,[.3,.5,.8]));w=np.cross(d,u)
    for i in range(k):a=a0+i*math.tau/k+R(-.4,.4);branch(m,q,d*.62+(u*math.cos(a)+w*math.sin(a))*R(.55,.95),r*.58*R(.85,1.1),L*shrink*R(.85,1.15),depth-1,col,ends,curl,up,split,shrink,thin)
def roots(m,r,col,n=8,L=2.2,h=.7,rr=.22):
    for i in range(n):
        a=i*math.tau/n+R(-.25,.25);l=L*R(.7,1.2);m.tube([V(math.cos(a)*r*.5,math.sin(a)*r*.5,h*1.7),V(math.cos(a)*r*1.05,math.sin(a)*r*1.05,h*.75),V(math.cos(a+.15)*(r+l*.45),math.sin(a+.15)*(r+l*.45),h*.22),V(math.cos(a-.1)*(r+l),math.sin(a-.1)*(r+l),-.2)],[rr*1.5,rr*1.25,rr*.8,rr*.3],col,9,.05,.08)
BARK=(.135,.085,.052);WOOD=(.24,.14,.075);DARK=(.10,.065,.045);STRAW=(.44,.275,.10);STONE=(.30,.29,.27);BAM=(.42,.33,.15)
def tuft(m,x,y,n=14,L=.9,col=(.10,.17,.035),top=(.25,.33,.08),w=.07):
    for i in range(n):
        a=R(0,6.28);l=L*R(.5,1.1);o=V(math.cos(a),math.sin(a),0);p=V(x,y,0)+o*R(0,.18);q=p+o*l*.22+V(0,0,l*.6);e=p+o*l*R(.45,.8)+V(0,0,l*R(.7,.95));u=V(-o[1],o[0],0)*w/2;m.add([p-u,p+u,q+u*.8,q-u*.8,e],[(0,1,2,3),(3,2,4)],np.array(col)*.4+np.array(top)*.6*R(.6,1.2),1,.2)
def stones(m,n,r0,r1,s=.35,col=STONE):
    for i in range(n):a=R(0,6.28);r=R(r0,r1);rock(m,(math.cos(a)*r,math.sin(a)*r,s*.15),s*R(.5,1.2),col)
def rock(m,c,s,col):
    P=[];F=[];n,k=7,5
    for i in range(k+1):
        t=i/k*math.pi
        for j in range(n):a=j/n*math.tau;q=s*(1+R(-.16,.16));P.append(V(math.sin(t)*math.cos(a)*q,math.sin(t)*math.sin(a)*q,math.cos(t)*q*.68)+c)
    for i in range(k):
        for j in range(n):F.append((i*n+j,(i+1)*n+j,(i+1)*n+(j+1)%n,i*n+(j+1)%n))
    m.add(P,F,col)
# ---------- trees
def balete(m):
    G0,G1=(.022,.060,.018),(.13,.24,.045);E=[]
    for i in range(7):
        a=i*.9;p=[V(math.cos(a)*.75*R(.8,1.2),math.sin(a)*.75,0)]
        for j in range(1,6):b=a+j*.33;r=.75*(1-j*.09);p.append(V(math.cos(b)*r,math.sin(b)*r,j*.72))
        m.tube(p,[.62,.5,.44,.4,.36,.3],BARK,9,.1,.1)
    m.tube([V(0,0,0),V(.05,0,2),V(0,.1,3.8)],[1.,.85,.7],BARK,22,.05,.07);roots(m,1.1,BARK,11,1.7,.75,.22)
    for i in range(7):a=i*math.tau/7+.2;branch(m,V(math.cos(a)*.35,math.sin(a)*.35,3.3),V(math.cos(a),math.sin(a),.62),.32,1.9,1,BARK,E,.4,.1)
    for q,d in E:m.clump(q+V(0,0,.25),R(1.05,1.45),330,.42,.24,G0,G1,.72)
    m.clump(V(0,0,5.5),1.9,620,.42,.24,G0,G1,.6)
    for i in range(34):
        q,_=E[int(rng.integers(len(E)))];p=q+V(R(-.7,.7),R(-.7,.7),-.2);l=R(1.2,3.2);m.tube([p,p+V(R(-.06,.06),R(-.06,.06),-l*.5),p+V(R(-.1,.1),R(-.1,.1),-l)],[.03,.022,.012],(.15,.12,.075),4)
    for i in range(6):a=R(0,6.28);tuft(m,math.cos(a)*2.4,math.sin(a)*2.4)
def palmtree(m,lean=.35,g=((.045,.10,.02),(.20,.29,.055)),H=5.4,n=17,co=True):
    P=[V(lean*2.6*(i/9)**1.7*1.4,0,H*i/9) for i in range(10)];m.tube(P,[.36,.27,.235,.22,.21,.2,.19,.185,.18,.2],(.24,.18,.12),10,.04,.05)
    for i in range(26):
        t=(i+.5)/26*8.6;k=int(t);p=P[k]+(P[k+1]-P[k])*(t-k);m.tube([p-V(0,0,.035),p+V(0,0,.045)],[.23+.09*(t<1),.255+.09*(t<1)],(.19,.14,.09),10,.15)
    c=P[-1]
    for i in range(n):
        a=i*2.39996;el=.95-1.25*(i/n);L=R(2.5,3.1);d0=V(math.cos(a),math.sin(a),0);pt=[];q=c.copy();e=el
        for j in range(9):pt.append(q.copy());q=q+(d0*math.cos(e)+V(0,0,math.sin(e)))*L/8;e-=.21+.03*j*.5
        m.tube(pt,[.055*(1-j/10) for j in range(9)],(.20,.22,.06),5);sd=np.cross(d0,[0,0,1.])
        for j in range(44):
            t=.7+j/44*7.2;k=min(7,int(t));p=pt[k]+(pt[k+1]-pt[k])*(t-k);ln=(1.05*math.sin(min(1,(j+5)/24)*1.57)*(1-.55*max(0,(j-24)/20)));f=unit(pt[k+1]-pt[k])
            for sg in(-1,1):
                d=unit(sd*sg+f*.65+V(0,0,-.42-R(0,.35)));h=.35+.65*(1-i/n);m.leaf(p,d,np.cross(d,f)*sg*(1 if np.cross(d,f)[2]*sg>0 else -1),ln*R(.85,1.1),.105,np.array(g[0])*(1-h)+np.array(g[1])*h,.15,.22)
    if co:
        for i in range(6):a=i*1.05;rock(m,c+V(math.cos(a)*.27,math.sin(a)*.27,-.24),.2,(.25,.15,.05) if i%2 else (.22,.22,.05))
    for i in range(3):a=R(0,6.28);tuft(m,math.cos(a)*.55,math.sin(a)*.55,12,.8)
def palm(m):palmtree(m)
def cpalm(m):palmtree(m,.62,((.05,.075,.045),(.17,.205,.10)),5.6,15)
def dead(m,col=(.135,.10,.08),em=False):
    E=[];m.tube([V(0,0,0),V(.12,.05,1.1),V(-.08,0,2.2),V(.05,.05,2.9)],[.5,.38,.33,.27],col,20,.04,.09);roots(m,.55,col,8,1.35,.5,.17)
    for i in range(5):a=i*math.tau/5+.4;branch(m,V(0,0,2.2+i*.17),V(math.cos(a),math.sin(a),.85),.2,1.5,2,col,E,.75,.12,(2,2),.74)
    if em:
        for i in range(26):a=R(0,6.28);z=R(.2,2.6);r=.60-.1*z;m.tube([V(math.cos(a)*r,math.sin(a)*r,z),V(math.cos(a+.15)*r*.99,math.sin(a+.15)*r*.99,z+R(.15,.5))],[.035,.012],(1.,.28,.03),4,.1,0,2)
        stones(m,9,.7,1.6,.32,(.06,.05,.055))
    else:
        for i in range(4):a=R(0,6.28);tuft(m,math.cos(a)*1.2,math.sin(a)*1.2,10,.7,(.09,.075,.03),(.21,.17,.07))
def burnt(m):dead(m,(.045,.036,.036),True)
def mangrove(m):
    B=(.21,.165,.12);E=[]
    for i in range(17):
        a=i*math.tau/17+R(-.15,.15);l=R(1.5,2.5);m.tube([V(math.cos(a)*.2,math.sin(a)*.2,R(1.7,2.3)),V(math.cos(a)*l*.55,math.sin(a)*l*.55,R(1.3,1.6)),V(math.cos(a)*l*.9,math.sin(a)*l*.9,.6),V(math.cos(a)*l,math.sin(a)*l,-.1)],[.15,.12,.1,.075],B,7,.1,.06)
    m.tube([V(0,0,1.6),V(.1,0,2.6),V(0,0,3.4)],[.42,.36,.3],B,10,.05,.08)
    for i in range(6):a=i*1.05;branch(m,V(0,0,3.1),V(math.cos(a),math.sin(a),.55),.22,1.6,1,B,E,.4,.1)
    for q,d in E:m.clump(q+V(0,0,.2),R(.95,1.25),230,.36,.2,(.04,.075,.02),(.20,.255,.06),.6)
    m.clump(V(0,0,4.9),1.5,330,.36,.2,(.04,.075,.02),(.20,.255,.06),.55)
def etree(m):
    B=(.10,.072,.085);E=[];m.tube([V(0,0,0),V(.25,0,1.2),V(-.1,.1,2.3),V(.05,0,3.2)],[.72,.5,.42,.36],B,11,.05,.09);roots(m,.6,B,9,1.6,.55,.19)
    for i in range(6):a=i*1.05+.3;branch(m,V(0,0,2.9),V(math.cos(a),math.sin(a),.7),.24,1.9,1,B,E,.45,.12)
    for q,d in E:m.clump(q+V(0,0,.2),R(1.,1.4),250,.34,.24,(.11,.045,.15),(.50,.25,.47),.68)
    m.clump(V(0,0,5.4),1.7,360,.34,.24,(.11,.045,.15),(.50,.25,.47),.55)
    for i in range(14):
        q,_=E[int(rng.integers(len(E)))];p=q+V(R(-.8,.8),R(-.8,.8),-.3);l=R(.7,1.6);m.tube([p,p-V(0,0,l)],.012,(.2,.15,.2),3);m.tube([p-V(0,0,l),p-V(0,0,l+.2)],[.05,.075],(.75,.55,1.),6,0,0,2)
def acacia(m):
    B=(.19,.14,.095);E=[];m.tube([V(0,0,0),V(.25,0,1.4),V(-.1,.1,2.8),V(.1,0,3.6)],[.36,.25,.22,.2],B,9,.05,.06);roots(m,.28,B,6,.7,.3,.11)
    for i in range(6):a=i*1.05+.3;branch(m,V(0,0,3.3),V(math.cos(a),math.sin(a),.75),.14,1.8,1,B,E,.35,.0)
    for q,d in E:m.clump(q+V(0,0,.25),R(1.1,1.5),260,.26,.15,(.06,.075,.02),(.29,.28,.075),.28)
    m.clump(V(0,0,5.3),1.7,360,.26,.15,(.06,.075,.02),(.29,.28,.075),.28)
def bamboo(m):
    for i in range(20):
        a=i*2.4;r=.14*math.sqrt(i)*1.15;b=V(math.cos(a)*r,math.sin(a)*r,0);L=R(5.2,7.6);o=V(math.cos(a),math.sin(a),0)*R(.35,1.3);pt=[b+o*(t/8)**2*1.5+V(0,0,L*t/8*(1-.10*(t/8)**2)) for t in range(9)];c=np.array((.20,.235,.07) if i%4 else BAM)
        m.tube(pt,[.088-.0055*t for t in range(9)],c,7,.12)
        for t in range(17):k=min(7,t//2);p=pt[k]+(pt[k+1]-pt[k])*((t%2)*.5);m.tube([p-V(0,0,.02),p+V(0,0,.03)],[.105-.0035*t]*2,c*.7,7)
        for t in range(4,9):
            for j in range(9 if t<8 else 16):d=rng.normal(size=3);d[2]=-abs(d[2])*.5;m.leaf(pt[t]+rng.normal(size=3)*V(.3,.3,.18),d,V(0,0,1)+rng.normal(size=3)*.4,R(.45,.75),.1,np.array((.07,.12,.03))*(1.7-t*.0)*R(.6,1.4))
def bush(m):
    for x,y,r in((0,0,.85),(.75,.2,.62),(-.7,.15,.66),(.1,-.55,.6),(-.15,.65,.6)):m.clump(V(x,y,r*.45),r,330,.33,.15,(.02,.05,.015),(.13,.215,.045),.8)
def reeds(m):
    for i in range(46):
        a=R(0,6.28);r=.75*math.sqrt(R());p=V(math.cos(a)*r,math.sin(a)*r,0);o=V(math.cos(a),math.sin(a),0)*R(.2,.9);L=R(1.6,3.);u=V(-o[1],o[0],0);u=unit(u)*.045;q=p+o*.35+V(0,0,L*.6);e=p+o+V(0,0,L*.93);m.add([p-u,p+u,q+u*.8,q-u*.8,e],[(0,1,2,3),(3,2,4)],np.array((.13,.17,.05))*R(.7,1.35),1)
        if i%6==0:m.tube([p,q,p+o*.6+V(0,0,L*1.02)],[.02,.017,.012],(.2,.2,.07),4);m.tube([p+o*.6+V(0,0,L*1.02),p+o*.66+V(0,0,L*1.02+.42)],[.065,.055],(.16,.08,.04),7)
def rice(m):
    for i in range(150):
        a=R(0,6.28);r=.95*math.sqrt(R());p=V(math.cos(a)*r,math.sin(a)*r*.8,0);o=V(math.cos(a)+R(-.4,.4),math.sin(a)+R(-.4,.4),0)*R(.2,.55);L=R(1.2,1.9);u=unit(V(-o[1],o[0],0))*.03;q=p+o*.4+V(0,0,L*.7);e=p+o*1.2+V(0,0,L*.88);c=np.array((.42,.31,.10))*R(.6,1.25);m.add([p-u,p+u,q+u,q-u,e],[(0,1,2,3),(3,2,4)],c,1)
        if i%3==0:
            for j in range(5):m.leaf(q+(e-q)*(.4+j*.16),V(o[0],o[1],-1.),V(0,-1,.3),.13,.055,(.55,.40,.13))
def log(m):
    m.tube([V(-1.5,.1,.42),V(-.5,.02,.46),V(.6,-.05,.44),V(1.5,0,.42)],[.47,.44,.45,.40],BARK,14,.02,.07);m.tube([V(1.49,0,.42),V(1.53,0,.42)],[.33,.33],(.33,.22,.12),14);m.tube([V(-.3,.1,.8),V(-.5,.25,1.25)],[.12,.07],BARK,7)
    for i in range(130):x=R(-1.45,1.3);a=R(-.9,.9);p=V(x,math.sin(a)*.46,.44+math.cos(a)*.46);m.leaf(p,rng.normal(size=3)*V(1,1,.3),V(0,math.sin(a),1),.16,.1,(.13,.17,.03))
    for x in(-1.2,.2,1.1):tuft(m,x,-.55,10,.6)
# ---------- houses
def poles(m,X,Y,h,r=.085,col=WOOD):
    for x in X:
        for y in Y:m.tube([V(x,y,0),V(x+R(-.03,.03),y,h)],[r*1.1,r],col,7,.12)
def boards(m,a,b,z0,z1,col,w=.2,skip=()):
    """a wall of upright boards from a to b"""
    a,b=np.array(a,float),np.array(b,float);L=np.linalg.norm(b-a);n=int(L/w);d=(b-a)/L;an=math.atan2(d[1],d[0])
    for i in range(n):
        t=(i+.5)/n
        lo=z0;hi=z1
        for (s,e,y0,y1) in skip:
            if s<t<e:
                if y0>z0:m.box(V(*(a+(b-a)*t)[:2],(z0+y0)/2),(L/n*.93,.055,y0-z0),col,an,(0,0),.22)
                lo=y1
        if hi-lo>.05:m.box(V(*(a+(b-a)*t)[:2],(lo+hi)/2),(L/n*.93,.055,hi-lo-R(0,.04)),col,an,(0,0),.22)
def gable(m,w,d,z,h,over,col,gap=0.,per=90):
    x,y=w/2+over,d/2+over;zz=z-over*h/(d/2)*.8
    m.thatch((-x*.93,0,z+h),(x*.93,0,z+h),(-x,-y,zz),(x,-y,zz),col,12,per,.95,.06,gap);m.thatch((-x*.93,0,z+h),(x*.93,0,z+h),(-x,y,zz),(x,y,zz),col,10,per//2,.95,.06,gap)
    m.tube([V(-x*.98,0,z+h+.12),V(x*.98,0,z+h+.12)],.13,np.array(col)*.75,8,.05,.15)
    for sx in(-1,1):m.beam(V(sx*x*.97,-y,zz+.02),V(sx*x*.9,0,z+h+.05),.09,WOOD);m.beam(V(sx*x*.97,y,zz+.02),V(sx*x*.9,0,z+h+.05),.09,WOOD);m.add([V(sx*w/2,-d/2,z-.1),V(sx*w/2,d/2,z-.1),V(sx*w/2*.98,0,z+h-.15)],[(0,1,2)],np.array(BAM)*.55)
def ladder(m,p,q,w=.7,n=6):
    p,q=np.array(p,float),np.array(q,float)
    for s in(-1,1):m.beam(p+V(s*w/2,0,0),q+V(s*w/2,0,0),.08,WOOD)
    for i in range(n):c=p+(q-p)*(i+.6)/n;m.beam(c-V(w/2,0,0),c+V(w/2,0,0),.09,WOOD)
def floor(m,w,d,z,n=16):
    for i in range(n):m.box(V(-w/2+(i+.5)*w/n,0,z),(w/n*.94,d,.09),WOOD,0,(0,0),.2)
def hut(m,gap=0.,col=STRAW,wall=BAM):
    w,d,f,H=3.7,3.,.95,1.75;poles(m,(-w/2,0,w/2),(-d/2-.75,-d/2,d/2),f+.05);floor(m,w+.3,d+1.6,f);s=((.36,.60,f,f+1.45),(.74,.92,f+.55,f+1.25))
    boards(m,(-w/2,-d/2+.1),(w/2,-d/2+.1),f,f+H,wall,.17,s);boards(m,(w/2,-d/2+.1),(w/2,d/2),f,f+H,wall,.17,((.35,.65,f+.55,f+1.25),));boards(m,(-w/2,-d/2+.1),(-w/2,d/2),f,f+H,wall,.17,((.35,.65,f+.55,f+1.25),))
    for x,y in((-w/2,-d/2+.1),(w/2,-d/2+.1),(w/2,d/2)):m.tube([V(x,y,f),V(x,y,f+H)],.1,WOOD,7)
    m.box(V(0,.3,f+.9),(w*.86,.04,1.5),(.9,.42,.12) if not gap else (.03,.025,.03));
    if not gap:m.k[-6:]=[2]*6;m.c[-6:]=[(.85,.40,.12)]*6
    for t in(.36,.60):m.beam(V(-w/2+w*t,-d/2+.05,f),V(-w/2+w*t,-d/2+.05,f+1.5),.08,WOOD)
    m.beam(V(-w/2,-d/2+.02,f+.42),V(-w/2+w*.35,-d/2+.02,f+.42),.06,WOOD);m.beam(V(-w/2,-d/2+.02,f+H-.05),V(w/2,-d/2+.02,f+H-.05),.09,WOOD)
    y=-d/2-.75
    for x in np.linspace(-w/2,w/2,9):
        if abs(x-(-w/2+w*.48))>.4:m.beam(V(x,y,f),V(x,y,f+.6),.05,WOOD)
    m.beam(V(-w/2,y,f+.62),V(-w/2+w*.35,y,f+.62),.07,WOOD);m.beam(V(-w/2+w*.61,y,f+.62),V(w/2,y,f+.62),.07,WOOD);ladder(m,(-w/2+w*.48,y-.75,0),(-w/2+w*.48,y,f))
    gable(m,w,d,f+H,1.45,.48,col,gap)
def nipa(m):hut(m,.42,(.36,.27,.15),(.27,.215,.12))
def shack(m):
    w,d,f,H=3.2,2.6,1.7,1.4;poles(m,np.linspace(-w/2-.3,w/2+.9,4),(-d/2-.7,0,d/2),f+.1,.1,(.17,.115,.08));floor(m,w+1.5,d+1.5,f,18);boards(m,(-w/2,-d/2+.1),(w/2,-d/2+.1),f,f+H,(.25,.19,.12),.2,((.2,.42,f,f+1.25),(.62,.84,f+.5,f+1.1)));boards(m,(w/2,-d/2+.1),(w/2,d/2),f,f+H,(.25,.19,.12),.2);boards(m,(-w/2,-d/2+.1),(-w/2,d/2),f,f+H,(.25,.19,.12),.2);m.box(V(0,.3,f+.7),(w*.86,.04,1.2),(.02,.02,.025));gable(m,w,d,f+H,1.15,.5,(.33,.28,.17),.2);ladder(m,(1.9,-d/2-1.4,0),(1.9,-d/2-.7,f),.6,8)
    for x in np.linspace(-w/2-.3,w/2+.9,6):m.beam(V(x,-d/2-.75,f),V(x,-d/2-.75,f+.55),.06,WOOD)
    m.beam(V(-w/2-.3,-d/2-.75,f+.55),V(1.4,-d/2-.75,f+.55),.06,WOOD)
def bale(m):
    w,f,H=2.9,1.3,1.25;poles(m,(-w/2,w/2),(-w/2,w/2),f+.1,.13)
    for x in(-w/2,w/2):
        for y in(-w/2,w/2):m.tube([V(x,y,f-.32),V(x,y,f-.22)],.33,WOOD,14)
    floor(m,w+.4,w+.4,f)
    for a,b in(((-1,-1),(1,-1)),((1,-1),(1,1)),((-1,-1),(-1,1))):boards(m,np.array(a)*w/2,np.array(b)*w/2,f,f+H,WOOD,.24,((.4,.62,f,f+1.05),) if a==(-1,-1) and b==(1,-1) else ())
    m.box(V(0,-w/2+.3,f+.6),(w*.8,.03,1.),(.02,.017,.02));top=V(0,0,f+H+2.5);n=14;q=w/2*1.5
    for i in range(n):a,b=i*math.tau/n,(i+1)*math.tau/n;e=lambda t:V(max(-1,min(1,math.cos(t)*1.22))*q,max(-1,min(1,math.sin(t)*1.22))*q,f+H-.35);m.thatch(top+V(math.cos(a)*.1,math.sin(a)*.1,0),top+V(math.cos(b)*.1,math.sin(b)*.1,0),e(a),e(b),STRAW,13,70,.9,.065)
    m.tube([top-V(0,0,.1),top+V(0,0,.45)],[.2,.06],np.array(STRAW)*.6,8);ladder(m,(0.05,-w/2-.85,0),(.05,-w/2-.2,f))
def tiles(m,a0,a1,b0,b1,col,rows=10,cols=18):
    a0,a1,b0,b1=[np.array(x,float) for x in(a0,a1,b0,b1)];n=unit(np.cross(a1-a0,b0-a0));n=n if n[2]>0 else -n
    for r in range(rows):
        for c in range(cols):
            f=lambda x,y:(a0+(a1-a0)*x)*(1-y)+(b0+(b1-b0)*x)*y;x0,x1,y0,y1=c/cols,(c+.92)/cols,r/rows,(r+1.25)/rows
            if R()<.05:continue
            m.add([f(x0,y0)+n*.02,f(x1,y0)+n*.02,f(x1,y1)+n*.1,f(x0,y1)+n*.1,f((x0+x1)/2,y1)+n*.17,f((x0+x1)/2,y0)+n*.09],[(0,5,4,3),(5,1,2,4),(3,4,2)],col,0,.25)
def stonewall(m,a,b,z0,z1,t,col,s=.5):
    a,b=np.array(a,float),np.array(b,float);L=np.linalg.norm(b-a);an=math.atan2(*(b-a)[1::-1]);r=0;z=z0
    while z<z1-.05:
        h=min(s*.7,z1-z);x=-(r%2)*s*.5
        while x<L:
            w=s*R(.8,1.3);x0,x1=max(0,x),min(L,x+w)
            if x1-x0>.08:p=a+(b-a)*((x0+x1)/2/L);m.box(V(p[0],p[1],z+h/2),(x1-x0-.03,t+R(-.04,.04),h-.03),col,an,(0,0),.16)
            x+=w
        z+=h;r+=1
def chapel(m):
    C=(.36,.33,.28);w,d,H=3.,4.4,2.5
    stonewall(m,(-w/2,-d/2),(w/2,-d/2),0,H,.4,C);stonewall(m,(w/2,-d/2),(w/2,d/2),0,H,.4,C);stonewall(m,(-w/2,-d/2),(-w/2,d/2),0,H,.4,C)
    for i in range(5):k=1-i/5;stonewall(m,(-w/2*k,-d/2),(w/2*k,-d/2),H+i*.34,H+(i+1)*.34,.42,C,.45)
    y=-d/2-.23;m.box(V(0,y,.95),(1.,.08,1.9),(.02,.017,.02));m.tube([V(0,y-.04,1.9),V(0,y+.04,1.9)],.5,(.02,.017,.02),18)
    for i in range(9):a=math.pi*i/8;m.box(V(math.cos(a)*.64,y-.03,1.9+math.sin(a)*.64),(.24,.2,.3),np.array(C)*1.15,0,(0,-a+math.pi/2))
    for sx in(-1,1):stonewall(m,(sx*.64-.13,y-.03),(sx*.64+.13,y-.03),0,1.9,.2,np.array(C)*1.15,.3)
    m.tube([V(0,y-.05,3.15),V(0,y+.05,3.15)],.26,(.03,.025,.03),14)
    z=H+.05;tiles(m,(0,-d/2+.15,H+1.6),(0,d/2,H+1.6),(-w/2-.35,-d/2+.15,z-.2),(-w/2-.35,d/2,z-.2),(.30,.10,.06),11,20);tiles(m,(0,-d/2+.15,H+1.6),(0,d/2,H+1.6),(w/2+.35,-d/2+.15,z-.2),(w/2+.35,d/2,z-.2),(.30,.10,.06),11,20)
    m.beam(V(0,-d/2,H+1.7),V(0,-d/2,H+2.6),.13,WOOD);m.beam(V(-.3,-d/2,H+2.25),V(.3,-d/2,H+2.25),.13,WOOD)
    x=-w/2-.85;T=4.9
    for a,b in(((x-.75,-d/2-.1),(x+.75,-d/2-.1)),((x+.75,-d/2-.1),(x+.75,-d/2+1.4)),((x-.75,-d/2-.1),(x-.75,-d/2+1.4))):stonewall(m,a,b,0,T-1.4,.35,C);
    for px in(x-.68,x+.68):
        for py in(-d/2,-d/2+1.3):stonewall(m,(px-.18,py),(px+.18,py),T-1.4,T-.2,.36,C,.35)
    m.box(V(x,-d/2+.65,T-.08),(1.95,1.9,.2),np.array(C)*1.1);m.tube([V(x,-d/2+.65,T-.75),V(x,-d/2+.65,T-.55),V(x,-d/2+.65,T-.25)],[.36,.27,.12],(.30,.2,.07),14);t=V(x,-d/2+.65,T+1.25);q=1.
    for a,b in(((-q,-q),(q,-q)),((q,-q),(q,q)),((q,q),(-q,q)),((-q,q),(-q,-q))):o=V(x,-d/2+.65,T);tiles(m,t,t+V(.01,.01,0),o+V(*a,0),o+V(*b,0),(.30,.10,.06),7,8)
    for i in range(3):m.box(V(0,-d/2-.55-i*.3,.24-i*.09),(1.7,.42,.18),np.array(C)*.9)
    for i in range(5):tuft(m,R(-2.6,2.),-d/2-R(.3,.9),11,.7,(.07,.09,.03),(.17,.19,.07))
def tomb(m):
    C=(.31,.31,.33);w,d,H=2.5,2.7,2.
    m.box(V(0,0,.15),(w+.8,d+.8,.3),C);stonewall(m,(-w/2,-d/2),(w/2,-d/2),.3,H+.3,.35,C,.55);stonewall(m,(w/2,-d/2),(w/2,d/2),.3,H+.3,.35,C,.55);stonewall(m,(-w/2,-d/2),(-w/2,d/2),.3,H+.3,.35,C,.55)
    y=-d/2-.2;m.box(V(0,y,1.05),(.95,.06,1.5),(.02,.02,.028))
    for i in range(6):m.beam(V(-.4+i*.16,y-.06,.3),V(-.4+i*.16,y-.06,1.9),.035,(.13,.075,.05))
    for z in(.6,1.2,1.7):m.beam(V(-.47,y-.06,z),V(.47,y-.06,z),.035,(.13,.075,.05))
    for sx in(-.66,.66):m.tube([V(sx,y-.1,.3),V(sx,y-.1,2.05)],[.17,.14],np.array(C)*1.25,12)
    m.box(V(0,y+.05,2.2),(w+.5,.7,.3),np.array(C)*1.2);o=.3
    for sx in(-1,1):
        for i in range(6):
            t=i/6;x=sx*(w/2+o)*(1-t-.08);z=2.38+t*1.15
            for j in range(5):m.box(V(x,-d/2-.1+(j+.5)*(d+.45)/5,z+.08),((w/2+o)/6*1.35,(d+.45)/5*.96,.1),np.array(C)*.8,0,(0,sx*.7),.2)
    m.add([V(-w/2-.2,y+.02,2.35),V(w/2+.2,y+.02,2.35),V(0,y+.02,3.45)],[(0,1,2)],np.array(C)*1.1);m.beam(V(0,y-.02,3.5),V(0,y-.02,4.3),.15,C);m.beam(V(-.27,y-.02,4.),V(.27,y-.02,4.),.15,C)
    for i in range(2):m.box(V(0,y-.45-i*.33,.2-i*.09),(1.5,.4,.2),C)
    for x in(-1.4,1.35):m.clump(V(x,-d/2-.1,R(.4,1.8)),.45,90,.24,.17,(.03,.055,.02),(.12,.17,.05),1.4)
def well(m):
    for r in range(4):
        n=13
        for i in range(n):a=(i+.5*(r%2))*math.tau/n;m.box(V(math.cos(a)*.95,math.sin(a)*.95,.14+r*.25),(.36,.44,.23),STONE,a+math.pi/2,(0,0),.2)
    m.tube([V(0,0,.55),V(0,0,.6)],.85,(.015,.03,.04),20)
    for sx in(-1,1):m.beam(V(sx*1.05,0,0),V(sx*1.05,0,2.5),.17,WOOD)
    m.tube([V(-1.05,0,1.75),V(1.05,0,1.75)],.09,WOOD,8);m.tube([V(-.3,0,1.75),V(.3,0,1.75)],.13,(.4,.3,.17),10);m.tube([V(0,0,1.75),V(0,0,1.25)],.022,(.4,.3,.17),5);m.tube([V(0,0,.9),V(0,0,1.28)],[.17,.21],WOOD,12)
    m.thatch((-1.45,0,3.25),(1.45,0,3.25),(-1.5,-1.05,2.35),(1.5,-1.05,2.35),STRAW,8,95,.7);m.thatch((-1.45,0,3.25),(1.45,0,3.25),(-1.5,1.05,2.35),(1.5,1.05,2.35),STRAW,7,50,.7);m.tube([V(-1.5,0,3.32),V(1.5,0,3.32)],.1,np.array(STRAW)*.7,8,0,.15)
    for i in range(5):a=R(0,6.28);tuft(m,math.cos(a)*1.3,math.sin(a)*1.3,10,.6)
def cloth(m,w,d,z0,z1,cols,n=9,sag=.12):
    k=8
    for i in range(n):
        for j in range(k):
            f=lambda u,v:V(-w/2+w*u,-d/2+d*v,z0+(z1-z0)*v-sag*math.sin(math.pi*v)-.04*math.sin(u*n*math.pi)**2);u0,u1,v0,v1=i/n,(i+1)/n,j/k,(j+1)/k;m.add([f(u0,v0),f(u1,v0),f(u1,v1),f(u0,v1)],[(0,1,2,3)],cols[i%len(cols)],0,.02)
        x=-w/2+w*(i+.5)/n;m.add([V(x-w/n/2,-d/2,z0-.04),V(x+w/n/2,-d/2,z0-.04),V(x+w/n/2,-d/2-.02,z0-.28),V(x,-d/2-.02,z0-.42),V(x-w/n/2,-d/2-.02,z0-.28)],[(0,1,2,3,4)],cols[i%len(cols)],0,.02)
def stall(m):
    for x in(-1.7,1.7):
        for y,h in((-.95,2.15),(.95,2.85)):m.tube([V(x,y,0),V(x,y,h)],.08,WOOD,8)
    cloth(m,3.7,2.5,2.15,2.85,((.42,.07,.045),(.52,.44,.31)));m.beam(V(-1.8,-.95,2.1),V(1.8,-.95,2.1),.09,WOOD)
    for i in range(6):m.box(V(0,-1.25+i*.18,.95),(3.3,.17,.08),WOOD,0,(0,0),.2)
    for x in(-1.4,0,1.4):m.beam(V(x,-1.1,0),V(x,-1.1,.95),.1,WOOD)
    for i,(x,c) in enumerate(((-1.2,(.55,.40,.04)),(-.4,(.17,.30,.04)),(.4,(.50,.14,.03)),(1.2,(.55,.40,.04)))):
        m.tube([V(x,-.95,1.),V(x,-.95,1.2)],[.27,.34],(.33,.22,.1),14,0,.03)
        for j in range(16):a=R(0,6.28);r=.25*math.sqrt(R());rock(m,V(x+math.cos(a)*r,-.95+math.sin(a)*r,1.22+R(0,.1)),.1,c)
    for x,y in((-1.35,-1.6),(1.5,-1.55),(1.0,-1.75)):m.tube([V(x,y,0),V(x,y,.35),V(x,y,.6)],[.24,.34,.29],(.33,.22,.1),14,0,.03);m.tube([V(x,y,.5),V(x,y,.58)],.25,(.42,.33,.16),12)
    for x in(-.9,.0,.8):m.tube([V(x,.4,1.),V(x,.4,1.2),V(x,.4,1.45),V(x,.4,1.55)],[.12,.22,.13,.16],(.36,.15,.07),12)
def cart(m):
    m.box(V(0,0,.85),(2.4,1.4,.12),WOOD)
    for y in(-.7,.7):
        for i in range(2):m.beam(V(-1.25,y,1.02+i*.26),V(1.25,y,1.02+i*.26),.07,WOOD,.2,.22)
        for x in(-1.1,0,1.1):m.beam(V(x,y,.8),V(x,y,1.45),.1,WOOD)
        c=V(.35,y*1.32,.72)
        for i in range(18):a,b=i*math.tau/18,(i+1)*math.tau/18;m.beam(c+V(math.cos(a),0,math.sin(a))*.68,c+V(math.cos(b),0,math.sin(b))*.68,.1,WOOD,.05,.12)
        for i in range(8):a=i*math.tau/8;m.beam(c,c+V(math.cos(a),0,math.sin(a))*.68,.06,WOOD)
        m.tube([c-V(0,.12,0),c+V(0,.12,0)],.13,WOOD,10);m.beam(V(-1.2,y*.8,.85),V(-3.,y*.55,.3),.1,WOOD)
    for x in(-1.25,1.25):m.box(V(x,0,1.15),(.07,1.4,.5),WOOD)
    for i in range(7):rock(m,V(-.85+.55*(i%4)+(.25 if i>3 else 0),R(-.3,.3),1.2+(.38 if i>3 else 0)),.42,(.42,.33,.19))
def crates(m):
    def crate(x,y,z,s,r):
        m.box(V(x,y,z+s/2),(s*.94,s*.94,s*.94),np.array(WOOD)*.8,r);C=np.array(Matrix.Rotation(r,3,'Z'));e=s/2
        for a in(-1,1):
            for b in(-1,1):
                for p,q in(((a,b,-1),(a,b,1)),((a,-1,b),(a,1,b)),((-1,a,b),(1,a,b))):m.beam(C@(np.array(p)*e)+V(x,y,z+e),C@(np.array(q)*e)+V(x,y,z+e),.11,np.array(WOOD)*1.25)
        for f in((0,-1),(1,0),(0,1),(-1,0)):n=V(*f,0);u=V(-f[1],f[0],0);m.beam(C@((n-u*.8)*e+V(0,0,-e*.8))+V(x,y,z+e),C@((n+u*.8)*e+V(0,0,e*.8))+V(x,y,z+e),.09,np.array(WOOD)*1.1)
    def barrel(x,y,z,h=1.15,r=.42):
        for i in range(14):a=i*math.tau/14;d=V(math.cos(a),math.sin(a),0);u=V(-d[1],d[0],0)*r*.215;c=V(x,y,z);m.add([c+d*r*.84-u*.85,c+d*r*.84+u*.85,c+d*r+u+V(0,0,h/2),c+d*r-u+V(0,0,h/2),c+d*r*.84+u*.85+V(0,0,h),c+d*r*.84-u*.85+V(0,0,h)],[(0,1,2,3),(3,2,4,5)],WOOD,0,.2)
        for t,q in((.12,.9),(.38,1.005),(.62,1.005),(.88,.9)):m.tube([V(x,y,z+h*t-.035),V(x,y,z+h*t+.035)],r*q+.012,(.09,.09,.10),20)
        m.tube([V(x,y,z+h-.09),V(x,y,z+h-.05)],r*.82,np.array(WOOD)*1.1,16)
    crate(.45,-.15,0,1.,.25);crate(.6,.75,0,.95,-.1);crate(.5,.3,.98,.8,.55);barrel(-.6,.35,0);barrel(-.45,-.6,0,1.05,.4)
def pillar(m,H=4.6,top=True):
    C=(.29,.28,.30);m.box(V(0,0,.22),(1.7,1.7,.44),C);m.box(V(0,0,.6),(1.4,1.4,.34),np.array(C)*1.1);z=.77
    while z<H:
        h=.62;w=1.02*(1-.02*z)
        if not top and z>H-1.4:
            for i in range(4):
                if R()<.6:m.box(V((i%2-.5)*w*.5,(i//2-.5)*w*.5,z+h*.4),(w*.48,w*.48,h*R(.4,1.)),C,0,(R(-.1,.1),R(-.1,.1)),.2)
        else:m.box(V(R(-.02,.02),R(-.02,.02),z+h/2),(w,w,h-.03),C,R(-.02,.02),(0,0),.14);m.box(V(0,-w/2-.01,z+h/2),(w*.5,.07,h*.8),np.array(C)*.75);m.box(V(w/2+.01,0,z+h/2),(.07,w*.5,h*.8),np.array(C)*.75)
        z+=h
    if top:m.box(V(0,0,z+.14),(1.3,1.3,.28),np.array(C)*1.1);m.box(V(0,0,z+.42),(1.6,1.6,.3),C)
    stones(m,7,.95,1.5,.3,C)
    for i in range(3):a=R(3.2,6.2);m.clump(V(math.cos(a)*.7,math.sin(a)*.7,R(.4,1.2)),.35,50,.2,.14,(.03,.05,.02),(.11,.15,.05),1.2)
def broken(m):pillar(m,3.,False);m.tube([V(1.2,-1.,.4),V(2.1,-.4,.45)],.42,(.29,.28,.30),12,0,.05)
def wall(m):
    C=(.27,.265,.23);stonewall(m,(-1.9,0),(1.9,0),0,1.2,.75,C,.5);stonewall(m,(-1.6,0),(.9,0),1.2,1.5,.7,C,.5)
    for i in range(9):x=R(-1.8,1.8);m.clump(V(x,-R(0,.3),1.25),.32,46,.22,.13,(.045,.07,.02),(.17,.20,.055),.5)
    for x in(-1.7,-.4,1.2):tuft(m,x,-.6,11,.6)
def graves(m):
    C=(.31,.31,.32)
    for x,y,h,t in((-1.05,.1,1.35,.1),(1.05,.25,1.15,-.12),(.15,-.95,.85,.05)):
        m.box(V(x,y,h*.38),(.82,.24,h*.76),C,0,(t,t*.6));k=12;P=[V(math.cos(math.pi*i/k)*.41,0,math.sin(math.pi*i/k)*.38) for i in range(k+1)];c=V(x+t*.6*h*.5,y-t*h*.6,h*.74);m.add([c+p+V(0,-.12,0) for p in P]+[c+p+V(0,.12,0) for p in P],[tuple(range(k+1)),tuple(range(k+1,2*k+2))[::-1]]+[(i,i+k+1,i+k+2,i+1) for i in range(k)],C);m.box(V(x,y-.5,.06),(.85,1.,.14),(.10,.075,.06))
    m.box(V(0,.85,.25),(1.1,.7,.5),C);m.beam(V(0,.85,.4),V(.06,.85,2.5),.26,C);m.beam(V(-.55,.85,1.75),V(.62,.85,1.82),.25,C);stones(m,7,1.,1.7,.2,C)
    for i in range(7):a=R(0,6.28);tuft(m,math.cos(a)*1.4,math.sin(a)*1.1,9,.6,(.08,.085,.03),(.18,.18,.07))
def fence(m):
    C=(.29,.28,.29)
    for x in(-1.8,1.8):stonewall(m,(x-.28,0),(x+.28,0),0,1.7,.5,C,.45);m.box(V(x,0,1.8),(.72,.68,.18),np.array(C)*1.15);m.box(V(x,0,2.05),(.45,.45,.4),C,0,(0,0),.1,.1)
    for i in range(9):x=-1.4+i*.35;t=(0,.0,.05,.3,0,0,-.2,0,0)[i];h=1.75 if i not in(3,) else 1.2;m.beam(V(x,0,0),V(x+t,0,h),.06,(.12,.065,.045));m.tube([V(x+t,0,h),V(x+t,0,h+.25)],[.075,.005],(.12,.065,.045),6)
    for z in(.4,1.35):m.beam(V(-1.5,0,z),V(1.5,0,z+(.0 if z<1 else -.12)),.065,(.12,.065,.045))
def wtent(m):
    H=3.6;n=14;q=2.
    for i in range(n):
        a,b=i*math.tau/n,(i+1)*math.tau/n
        if i==10:continue
        for j in range(7):
            f=lambda t,v:V(math.cos(t)*q*(1-v)**.86*(1+.05*math.sin(t*n)),math.sin(t)*q*(1-v)**.86,.0+H*v);m.add([f(a,j/7*.93),f(b,j/7*.93),f(b,(j+1)/7*.93),f(a,(j+1)/7*.93)],[(0,1,2,3)],np.array((.27,.13,.075))*(1.12 if (i+j)%3 else .82),0,.07)
        m.tube([V(math.cos(a)*q*1.02,math.sin(a)*q*1.02,0),V(math.cos(a)*.1,math.sin(a)*.1,H*.95),V(-math.cos(a)*.22,-math.sin(a)*.22,H*1.13)],.05,WOOD,6)
    m.box(V(0,-1.2,.8),(.9,.04,1.6),(.025,.018,.018));m.tube([V(math.cos(t)*q*.62,math.sin(t)*q*.62,H*.44) for t in np.linspace(0,6.283,25)],.055,(.42,.33,.2),6)
    for i in range(7):a=i*math.tau/7+.3;p=V(math.cos(a)*q*.66,math.sin(a)*q*.66,H*.44);m.tube([p,p+V(math.cos(a)*.25,math.sin(a)*.25,.12),p+V(math.cos(a)*.3,math.sin(a)*.3,.45)],[.075,.055,.01],(.55,.49,.38),7)
def punso(m):
    C=(.31,.155,.085)
    for x,y,h,r in((0,0,3.7,1.25),(-1.05,-.2,1.9,.7),(.95,-.35,1.5,.65),(.55,.7,2.2,.7)):
        n=11;P=[V(x+math.sin(i*1.1)*.07*(i/n),y,h*i/n) for i in range(n+1)];m.tube(P,[max(.1,r*(1-i/n)**.75*(1+.09*math.sin(i*2.3+x*5))) for i in range(n+1)],C,15,.05,.1)
    for i in range(26):a=R(3.3,6.1);z=R(.1,2.2);r=1.22*(1-z/3.8)**.75;rock(m,V(math.cos(a)*r,math.sin(a)*r,z),R(.13,.26),C)
    for a,z,r in((4.2,1.5,.19),(5.,2.2,.15),(5.5,1.1,.16),(4.75,.55,.0)):
        if r:q=1.25*(1-z/3.7)**.75*1.03;p=V(math.cos(a)*q,math.sin(a)*q,z);d=V(math.cos(a),math.sin(a),.35);m.tube([p-d*.1,p+d*.05],[r,r],(.20,.09,.05),12);m.tube([p,p+d*.06],[r*.72,r*.72],(.45,.75,.12),12,0,0,2)
    m.box(V(.05,-1.24,.5),(.55,.1,.9),WOOD,0,(-.25,0));stones(m,8,1.3,1.9,.2,C)
    for i in range(6):a=R(0,6.28);tuft(m,math.cos(a)*1.6,math.sin(a)*1.6,10,.55)
# ---------- small things on the ground
def g_short(m):
    for i in range(7):tuft(m,R(-.35,.35),R(-.2,.2),9,.62,(.05,.085,.02),(.17,.235,.06),.05)
def g_dry(m):
    for i in range(6):tuft(m,R(-.3,.3),R(-.2,.2),9,.62,(.10,.08,.03),(.27,.215,.10),.045)
def g_fern(m):
    for i in range(10):
        a=i*.628+R(-.2,.2);L=R(.7,1.);d=V(math.cos(a),math.sin(a),0);pt=[d*L*t/7+V(0,0,.55*math.sin(t/7*2.3)) for t in range(8)];sd=V(-d[1],d[0],0)
        for j in range(1,8):
            for sg in(-1,1):m.leaf(pt[j],sd*sg+d*.5-V(0,0,.2),V(0,0,1),.26*(1-j/9.5),.08,np.array((.055,.115,.025))*R(.8,1.7))
def g_flower(m):
    g_short(m)
    for i in range(5):
        p=V(R(-.4,.4),R(-.25,.25),R(.35,.55));m.tube([p*V(1,1,0),p],.012,(.1,.16,.04),4)
        for j in range(5):a=j*1.2566;m.leaf(p,V(math.cos(a),math.sin(a),.25),V(0,0,1),.15,.1,(.62,.57,.47),.05)
        rock(m,p+V(0,0,.03),.035,(.6,.4,.05))
def g_leaves(m):
    for i in range(38):a=R(0,6.28);r=.75*math.sqrt(R());m.leaf(V(math.cos(a)*r,math.sin(a)*r,.03+R(0,.05)),V(math.cos(a*7),math.sin(a*7),.05),V(0,0,1)+rng.normal(size=3)*.25,.24,.14,np.array((.24,.115,.045))*R(.6,1.3))
def g_stone(m):
    for x,y,s in((-.25,0,.27),(.22,.1,.2),(.1,-.2,.13),(.45,-.08,.1)):rock(m,V(x,y,s*.4),s,(.24,.235,.23))
ALL=dict(balete=(balete,0),palm=(palm,0),cpalm=(cpalm,0),dead=(dead,0),burnt=(burnt,0),mangrove=(mangrove,0),etree=(etree,0),acacia=(acacia,0),bamboo=(bamboo,0),bush=(bush,0),reeds=(reeds,0),rice=(rice,0),log=(log,.5),
 hut=(hut,.6),nipa=(nipa,-.6),shack=(shack,.55),bale=(bale,.5),chapel=(chapel,.6),tomb=(tomb,.55),well=(well,.45),stall=(stall,.42),cart=(cart,.45),crates=(crates,.3),pillar=(pillar,.6),broken=(broken,.5),wall=(wall,.45),graves=(graves,.3),fence=(fence,.5),wtent=(wtent,.25),punso=(punso,.1),
 g_short=(g_short,0),g_dry=(g_dry,0),g_fern=(g_fern,0),g_flower=(g_flower,0),g_leaves=(g_leaves,0),g_stone=(g_stone,0))
# ---------- scene
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;S.render.engine='CYCLES';S.cycles.samples=96;S.cycles.use_denoising=False;S.render.film_transparent=True;S.view_settings.view_transform='Standard';S.cycles.max_bounces=5;S.render.image_settings.color_mode='RGBA';S.render.threads_mode='FIXED';S.render.threads=4;S.cycles.filter_width=1.2
MAT=bpy.data.materials.new('m');MAT.use_nodes=True;N=MAT.node_tree;L=N.links;b=N.nodes['Principled BSDF'];b.inputs['Roughness'].default_value=.78;b.inputs['Specular IOR Level'].default_value=.25
def nd(t,**k):
    n=N.nodes.new(t)
    for a,v in k.items():setattr(n,a,v)
    return n
c=nd('ShaderNodeAttribute',attribute_name='col');kd=nd('ShaderNodeAttribute',attribute_name='kind');co=nd('ShaderNodeTexCoord');ns=nd('ShaderNodeTexNoise');ns.inputs['Scale'].default_value=3.2;ns.inputs['Detail'].default_value=6;L.new(co.outputs['Object'],ns.inputs['Vector']);mr=nd('ShaderNodeMapRange');mr.inputs[1].default_value=.3;mr.inputs[2].default_value=.7;mr.inputs[3].default_value=.68;mr.inputs[4].default_value=1.28;L.new(ns.outputs['Fac'],mr.inputs[0])
mu=nd('ShaderNodeVectorMath',operation='SCALE');L.new(c.outputs['Color'],mu.inputs[0]);L.new(mr.outputs[0],mu.inputs['Scale']);L.new(mu.outputs[0],b.inputs['Base Color'])
n2=nd('ShaderNodeTexNoise');n2.inputs['Scale'].default_value=17;n2.inputs['Detail'].default_value=4;L.new(co.outputs['Object'],n2.inputs['Vector']);bv=nd('ShaderNodeBevel');bv.inputs['Radius'].default_value=.035;bv.samples=4;bp=nd('ShaderNodeBump');bp.inputs['Strength'].default_value=.6;bp.inputs['Distance'].default_value=.07;L.new(n2.outputs['Fac'],bp.inputs['Height']);L.new(bv.outputs[0],bp.inputs['Normal']);L.new(bp.outputs[0],b.inputs['Normal'])
tr=nd('ShaderNodeBsdfTranslucent');L.new(mu.outputs[0],tr.inputs['Color']);mx=nd('ShaderNodeMixShader');lf=nd('ShaderNodeMath',operation='COMPARE');lf.inputs[1].default_value=1;lf.inputs[2].default_value=.1;L.new(kd.outputs['Fac'],lf.inputs[0]);q=nd('ShaderNodeMath',operation='MULTIPLY');q.inputs[1].default_value=.38;L.new(lf.outputs[0],q.inputs[0]);L.new(q.outputs[0],mx.inputs[0]);L.new(b.outputs[0],mx.inputs[1]);L.new(tr.outputs[0],mx.inputs[2])
em=nd('ShaderNodeEmission');em.inputs['Strength'].default_value=1.;L.new(c.outputs['Color'],em.inputs['Color']);gw=nd('ShaderNodeMath',operation='GREATER_THAN');gw.inputs[1].default_value=1.5;L.new(kd.outputs['Fac'],gw.inputs[0]);m2=nd('ShaderNodeMixShader');L.new(gw.outputs[0],m2.inputs[0]);L.new(mx.outputs[0],m2.inputs[1]);L.new(em.outputs[0],m2.inputs[2]);OM=N.nodes['Material Output'];L.new(m2.outputs[0],OM.inputs['Surface'])
def lamp(e,rot,ang,col=(1,1,1)):l=bpy.data.lights.new('s','SUN');l.energy=e;l.angle=ang;l.color=col;o=bpy.data.objects.new('s',l);o.rotation_euler=rot;S.collection.objects.link(o)
lamp(4.2,(math.radians(38),math.radians(-34),0),.35,(1,.95,.88));lamp(.9,(math.radians(-55),math.radians(35),0),.6,(.7,.8,1))
W=bpy.data.worlds.new('w');S.world=W;W.use_nodes=True;W.node_tree.nodes['Background'].inputs[0].default_value=(.80,.86,1,1);W.node_tree.nodes['Background'].inputs[1].default_value=.95
cam=bpy.data.cameras.new('c');cam.type='ORTHO';C=bpy.data.objects.new('c',cam);S.collection.objects.link(C);S.camera=C;C.rotation_euler=(math.pi/2-PITCH,0,0);back=V(0,-math.cos(PITCH),math.sin(PITCH));C.location=back*60
right,up=V(1,0,0),V(0,math.sin(PITCH),math.cos(PITCH))
# the ground gives the soft shade and the bounced light at the feet, and hides what is under it; it is not in the picture itself
gm=bpy.data.meshes.new('g');gm.from_pydata([(-40,-40,0),(40,-40,0),(40,40,0),(-40,40,0)],[],[(0,1,2,3)]);GO=bpy.data.objects.new('g',gm);S.collection.objects.link(GO);GO.is_holdout=True;gmat=bpy.data.materials.new('g');gmat.use_nodes=True;gmat.node_tree.nodes['Principled BSDF'].inputs[0].default_value=(.10,.085,.06,1);gm.materials.append(gmat)
S.view_layers[0].use_pass_normal=True;S.use_nodes=True;ct=S.node_tree;rl=[n for n in ct.nodes if n.type=='R_LAYERS'][0];fo=ct.nodes.new('CompositorNodeOutputFile');fo.format.file_format='OPEN_EXR';fo.format.color_depth='16';ct.links.new(rl.outputs['Normal'],fo.inputs[0]);fo.base_path=OUT;fo.file_slots[0].path='nn_'
for name,(fn,rot) in ALL.items():
    if ONLY and name not in ONLY:continue
    rng=np.random.default_rng(sum(map(ord,name))*7+3);m=Mesh();fn(m);o=m.build(name);o.rotation_euler=(0,0,rot);P=np.concatenate(m.v)@np.array(Matrix.Rotation(rot,3,'Z')).T;P=P[P[:,2]>-.02];X=P@right;Y=P@up;x0,x1,y0,y1=X.min()-.04,X.max()+.04,Y.min()-.04,Y.max()+.04;w,h=x1-x0,y1-y0
    H=(120 if name[:2]=='g_' else 440) if h>w else int((120 if name[:2]=='g_' else 440)*h/w)+1
    S.render.resolution_x=max(8,round(H*w/h));S.render.resolution_y=H;cam.ortho_scale=max(w,h);C.location=back*60+right*(x0+x1)/2+up*(y0+y1)/2;S.render.filepath=f'{OUT}/{name}.png';fo.file_slots[0].path=f'nn_{name}_';bpy.ops.render.render(write_still=True)
    # foot: how far above the lower edge of the picture the middle of the object stands, as a part of the height
    json.dump({'h':h,'w':w,'foot':float(-y0/h)},open(f'{OUT}/{name}.json','w'));bpy.data.objects.remove(o);print('DONE',name,len(m.f),flush=True)

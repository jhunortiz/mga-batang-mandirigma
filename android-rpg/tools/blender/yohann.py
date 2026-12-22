"""Yohann as a posable 3D figure with ink shading. blender -b -P yohann.py -- <out prefix> <size> still|run"""
import bpy,sys,math
from mathutils import Vector,Euler
out,res,mode=sys.argv[-3:];res=int(res);bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;C=S.collection
def nodes(name):
    m=bpy.data.materials.new(name);m.use_nodes=True;t=m.node_tree;t.nodes.clear();return m,t
def ink(name,dark,mid,light,metal=0,grain=5,hatch=1):
    """drawn light: three painted tones, ink hatching in the shade, cool rim from the right, glossy spot on metal"""
    dark,mid,light=[[c**1.55 for c in q] for q in (dark,mid,light)];m,t=nodes(name);N=lambda k,**a:(lambda n:[setattr(n,x,y) for x,y in a.items()] and n or n)(t.nodes.new('ShaderNode'+k));L=t.links.new
    g=N('NewGeometry');tc=N('TexCoord');no=N('TexNoise');no.inputs['Scale'].default_value=grain;no.inputs['Detail'].default_value=3;L(tc.outputs['Object'],no.inputs['Vector'])
    def dot(v):
        d=N('VectorMath',operation='DOT_PRODUCT');L(g.outputs['Normal'],d.inputs[0]);d.inputs[1].default_value=Vector(v).normalized();return d.outputs['Value']
    def mth(op,a,b=0,cl=False):
        n=N('Math',operation=op,use_clamp=cl)
        for i,x in enumerate((a,b)):
            if isinstance(x,(int,float)):n.inputs[i].default_value=x
            else:L(x,n.inputs[i])
        return n.outputs[0]
    
    l=mth('ADD',mth('MULTIPLY',dot(KEY),.56),.3);l=mth('ADD',l,mth('MULTIPLY',mth('SUBTRACT',no.outputs['Fac'],.5),.5));sp=N('SeparateXYZ');L(g.outputs['Position'],sp.inputs[0]);l=mth('ADD',l,.02)
    r=N('ValToRGB');e=r.color_ramp.elements;e[0].position=.16;e[0].color=(*[c*.28 for c in dark],1);e[1].position=.82;e[1].color=(*light,1)
    for p,c in ((.34,dark),(.5,mid),(.68,[a*.55+b*.45 for a,b in zip(mid,light)])):x=e.new(p);x.color=(*c,1)
    L(l,r.inputs[0]);col=r.outputs[0]
    if hatch:
        w=N('TexWave',wave_type='BANDS',bands_direction='DIAGONAL');w.inputs['Scale'].default_value=1.9;w.inputs['Distortion'].default_value=2.5;L(tc.outputs['Object'],w.inputs['Vector']);k=mth('MULTIPLY',mth('LESS_THAN',w.outputs['Fac'],.13),mth('LESS_THAN',l,.36));mx=N('MixRGB');L(mth('MULTIPLY',k,.75),mx.inputs[0]);L(col,mx.inputs[1]);mx.inputs[2].default_value=(.02,.012,.02,1);col=mx.outputs[0]
    def add(f,c):
        global _;mx=N('MixRGB',blend_type='ADD');L(f,mx.inputs[0]);L(colr[0],mx.inputs[1]);mx.inputs[2].default_value=(*c,1);colr[0]=mx.outputs[0]
    colr=[col];h=dot(HALF);add(mth('MULTIPLY',mth('GREATER_THAN',mth('ADD',h,mth('MULTIPLY',no.outputs['Fac'],.06)),1.0 if metal else 1.02),.6 if metal else .12),(1,.95,.85))
    fr=N('LayerWeight');fr.inputs[0].default_value=.35;add(mth('MULTIPLY',mth('GREATER_THAN',mth('MULTIPLY',fr.outputs['Facing'],mth('MAXIMUM',dot(RIM),0)),.42),.55),(.34,.22,.75))
    em=N('Emission');L(colr[0],em.inputs[0]);o=N('OutputMaterial');L(em.outputs[0],o.inputs[0]);return m
def flat(name,c):
    m,t=nodes(name);e=t.nodes.new('ShaderNodeEmission');e.inputs[0].default_value=(*c,1);o=t.nodes.new('ShaderNodeOutputMaterial');t.links.new(e.outputs[0],o.inputs[0]);return m
def outline():
    m,t=nodes('line');g=t.nodes.new('ShaderNodeNewGeometry');a=t.nodes.new('ShaderNodeEmission');a.inputs[0].default_value=(.008,.005,.012,1);b=t.nodes.new('ShaderNodeBsdfTransparent');x=t.nodes.new('ShaderNodeMixShader');o=t.nodes.new('ShaderNodeOutputMaterial');L=t.links.new;L(g.outputs['Backfacing'],x.inputs[0]);L(a.outputs[0],x.inputs[1]);L(b.outputs[0],x.inputs[2]);L(x.outputs[0],o.inputs[0]);return m
VIEW=[0];KEY=HALF=RIM=(0,0,1)
def light(a):   # light stays fixed to the picture, as in the drawings: key upper left, rim right
    global KEY,HALF,RIM;t=math.radians(a);R=Vector((math.cos(t),math.sin(t),0));F=Vector((math.sin(t),-math.cos(t),0));U=Vector((0,0,1));KEY=(-R*.65+U*.75+F*.6).normalized();cam=(F*.9+U*.42).normalized();HALF=(KEY+cam).normalized();RIM=(R*.95-F*.35+U*.15).normalized()
def build(a):
    for o in list(bpy.data.objects):bpy.data.objects.remove(o)
    for m in list(bpy.data.materials):bpy.data.materials.remove(m)
    light(a);M=dict(skin=ink('skin',(.5,.17,.07),(.93,.47,.23),(1,.76,.5),hatch=0),hair=ink('hair',(.09,.026,.01),(.34,.115,.035),(.75,.33,.11),grain=3,hatch=0),steel=ink('steel',(.1,.09,.13),(.4,.37,.42),(.86,.84,.86),1,3),red=ink('red',(.17,.012,.01),(.55,.045,.025),(.88,.17,.07)),cloth=ink('cloth',(.09,.065,.07),(.32,.25,.23),(.6,.5,.44)),lea=ink('lea',(.07,.02,.008),(.3,.11,.035),(.62,.3,.11)),gold=ink('gold',(.25,.09,.01),(.78,.4,.05),(1,.8,.32),1),grey=ink('grey',(.14,.17,.24),(.46,.53,.63),(.86,.91,.96),1,3),band=ink('band',(.25,.12,.02),(.72,.45,.12),(1,.8,.4)),blk=flat('blk',(.01,.006,.01)),wht=flat('wht',(.95,.92,.88)),iris=flat('iris',(.16,.05,.015)),line=outline())
    P={}
    def bone(n,loc,par=None):
        o=bpy.data.objects.new(n,None);C.objects.link(o);P[n]=o
        o.parent=P.get(par);o.location=Vector(loc)-(W[par] if par else Vector());W[n]=Vector(loc);return o
    W={}
    for n,l,p in (('root',(0,0,3.9),None),('spine',(0,0,4.7),'root'),('head',(0,0,6.75),'spine'),('armR',(-1.25,0,6.25),'spine'),('foreR',(-1.95,-.05,5.3),'armR'),('handR',(-2.2,-.3,4.35),'foreR'),('armL',(1.25,0,6.25),'spine'),('foreL',(1.95,-.05,5.3),'armL'),('handL',(2.2,-.3,4.35),'foreL'),('legR',(-.6,0,3.9),'root'),('shinR',(-.8,-.12,2.1),'legR'),('legL',(.6,0,3.9),'root'),('shinL',(.8,-.12,2.1),'legL')):bone(n,l,p)
    def fin(o,mat,b,w=.055,sub=2,th=True):
        o.data.materials.append(M[mat]);C.objects.link(o) if o.name not in C.objects else 0
        for p in o.data.polygons:p.use_smooth=True
        if sub:s=o.modifiers.new('s','SUBSURF');s.levels=s.render_levels=sub
        if w:o.data.materials.append(M['line']);s=o.modifiers.new('o','SOLIDIFY');s.thickness=w;s.offset=1;s.use_flip_normals=True;s.material_offset=1;s.use_rim=False
        o.parent=P[b];o.location=o.location-W[b];return o
    def mesh(v,f,n='m'):
        d=bpy.data.meshes.new(n);d.from_pydata(v,[],f);d.update();return bpy.data.objects.new(n,d)
    def ell(b,mat,loc,s,rot=(0,0,0),w=.055,seg=20):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=seg,ring_count=seg*2//3,location=loc);o=bpy.context.object;o.scale=s;o.rotation_euler=rot;return fin(o,mat,b,w/ (sum(s)/3),0)
    def lathe(b,mat,loc,prof,sx=1,sy=1,rot=(0,0,0),n=20,w=.055,wob=0):
        v=[];f=[]
        for i,(r,z) in enumerate(prof):
            for k in range(n):q=k/n*math.tau;rr=r*(1+wob*math.sin(q*5+i*1.7)*(.6+.4*math.sin(i*2.1)));v.append((math.cos(q)*rr*sx,math.sin(q)*rr*sy,z))
        for i in range(len(prof)-1):
            for k in range(n):a=i*n+k;c=i*n+(k+1)%n;f.append((a,c,c+n,a+n))
        f.append(tuple(range(n))[::-1]);f.append(tuple(range(len(v)-n,len(v))));o=mesh(v,f);o.location=loc;o.rotation_euler=rot;return fin(o,mat,b,w,1)
    def limb(b,mat,p0,p1,r0,r1,w=.055,wob=0,mid=None):
        a,c=Vector(p0),Vector(p1);d=c-a;L=d.length;m=mid or (r0+r1)/2;return lathe(b,mat,a,[(r0*.6,-r0*.25),(r0,0),(m,L*.5),(r1,L),(r1*.6,L+r1*.25)],rot=d.to_track_quat('Z','Y').to_euler(),w=w,wob=wob)
    def spike(b,mat,p,tip,r,bend=(0,0,0),w=.05,fl=.6):
        p,tip=Vector(p),Vector(tip);d=tip-p;q=d.to_track_quat('Z','Y');v=[];f=[];n=8;K=6
        for i in range(K):
            t=i/K;c=p+d*t+Vector(bend)*math.sin(t*math.pi)*.5;rr=r*(1-t)**.75*(1+.35*math.sin(t*math.pi))
            for k in range(n):e=k/n*math.tau;v.append(c+q@Vector((math.cos(e)*rr,math.sin(e)*rr*fl,0)))
        v.append(tip)
        for i in range(K-1):
            for k in range(n):a=i*n+k;c=i*n+(k+1)%n;f.append((a,c,c+n,a+n))
        for k in range(n):f.append(((K-1)*n+k,(K-1)*n+(k+1)%n,len(v)-1))
        f.append(tuple(range(n))[::-1]);return fin(mesh([tuple(x) for x in v],f),mat,b,w,1)
    # legs
    for s,q in ((-1,'R'),(1,'L')):
        lathe('leg'+q,'cloth',(s*.82,-.1,1.95),[(.42,0),(.72,.12),(.84,.5),(.76,1.0),(.66,1.5),(.6,2.1)],rot=(-.04,-s*.13,0),wob=.055)
        z='shin'+q;lathe(z,'grey',(s*.8,-.1,.35),[(.44,0),(.46,.5),(.45,1.0),(.54,1.5)],sy=1.05,wob=.03);lathe(z,'grey',(s*.8,-.1,1.78),[(.5,0),(.64,.06),(.66,.3),(.52,.4)]);ell(z,'grey',(s*.84,-.48,.42),(.5,.86,.4),(0,0,s*.22));lathe(z,'blk',(s*.84,-.4,0),[(.55,0),(.6,.06),(.56,.18)],sy=1.5,w=0);lathe(z,'steel',(s*.8,-.1,1.05),[(.46,0),(.5,.05),(.5,.16),(.46,.2)])
    # skirt, belt, torso
    
    for az in (-58,-20,20,58,100,140,180,220,260):
        a0,a1=[math.radians(az-90+d) for d in (-22,22)];v=[];f=[];K=5
        for i in range(K):
            t=i/(K-1);rr=1.02+.62*t;z=4.75-1.5*t-(.16 if i==K-1 else 0)*0
            for j in range(5):q=a0+(a1-a0)*j/4;v.append((math.cos(q)*rr,math.sin(q)*rr*.82,z+(.13*abs(j-2)/2*t)))
        f=[(i*5+j,(i+1)*5+j,(i+1)*5+j+1,i*5+j+1) for i in range(K-1) for j in range(4)]
        for mt,w0,o0 in (('gold',.02,0),('red',0,.035)):
            vv=[Vector(x)*1 for x in v];k=[]
            for i in range(K):
                for j in range(5):
                    x=vv[i*5+j].copy();c0=vv[i*5+2]
                    if mt=='red':x=c0+(x-c0)*.8;x.z+=(.17 if i==K-1 else 0);n=Vector((x.x,x.y,0)).normalized();x+=n*.05
                    k.append(tuple(x))
            o=mesh(k,f);so=o.modifiers.new('t','SOLIDIFY');so.thickness=.07;so.offset=0;fin(o,mt,'root',.05 if mt=='gold' else .025,1)
    lathe('root','cloth',(0,0,3.6),[(.7,0),(1.0,.3),(1.0,1.2)],sy=.75,w=0)
    lathe('root','lea',(0,0,4.62),[(1.05,0),(1.14,.05),(1.14,.4),(1.05,.45)],sy=.78);b=ell('root','gold',(0,-.93,4.85),(.3,.1,.28));ell('root','lea',(0,-1.0,4.85),(.15,.08,.14),w=0)
    for s in (-1,1):ell('root','lea',(s*1.02,-.38,4.35),(.36,.3,.4));ell('root','lea',(s*1.04,-.46,4.55),(.38,.3,.2))
    lathe('spine','red',(0,0,4.9),[(.88,0),(.95,.6),(1.05,1.2),(.75,1.75),(.42,1.95)],sy=.74);lathe('spine','steel',(0,-.03,5.05),[(.9,0),(.98,.25),(1.17,.85),(1.08,1.3),(.66,1.6)],sy=.8)
    lathe('spine','red',(0,0,6.45),[(.62,0),(.6,.22),(.5,.42)],sy=.85)
    lathe('spine','steel',(0,-.03,4.98),[(.93,0),(1.02,.04),(1.02,.2),(.93,.24)],sy=.82);spike('spine','steel',(0,-.88,5.1),(0,-.86,6.5),.16,w=.03)
    for x in (-.55,.55):limb('spine','lea',(x,-.72,6.5),(x*.95,.5,6.55),.13,.13,w=.035)
    for x in (-1,1):lathe('arm'+('R' if x<0 else 'L'),'steel',(x*1.72,-.02,5.98),[(.4,0),(.5,.05),(.46,.2)],rot=(0,x*.8,0))
    for x,z in ((-.85,5.5),(.85,5.5),(-.7,6.2),(.7,6.2)):ell('spine','grey',(x,-.72,z),(.08,.08,.08),w=.03)
    # arms
    for s,q in ((-1,'R'),(1,'L')):
        limb('arm'+q,'red',(s*1.25,0,6.3),(s*1.72,-.02,5.66),.4,.44);limb('arm'+q,'skin',(s*1.6,-.02,5.75),(s*1.95,-.05,5.25),.3,.27);o=ell('arm'+q,'steel',(s*1.42,-.02,6.42),(.6,.62,.42),(0,s*.5,0));o=ell('arm'+q,'steel',(s*1.62,-.02,6.14),(.5,.56,.3),(0,s*.8,0));ell('arm'+q,'gold',(s*1.5,-.58,6.42),(.09,.07,.09),w=.03)
        limb('fore'+q,'skin',(s*1.95,-.05,5.35),(s*2.1,-.2,4.8),.29,.25);limb('fore'+q,'grey',(s*2.02,-.14,5.1),(s*2.18,-.28,4.55),.42,.33);h='hand'+q;ell(h,'grey',(s*2.22,-.34,4.28),(.34,.36,.36))
        for k in range(4):ell(h,'grey',(s*(2.22+.0),-.62+.0*k,4.48-k*.14),(.26,.13,.085),w=.03)
        ell(h,'grey',(s*2.0,-.55,4.36),(.12,.2,.12),(0,0,s*.4),w=.03)
    # sword in the right hand
    x,y=-2.22,-.5;sw=[]
    v=[(-.3,0,0),(0,-.09,0),(.3,0,0),(0,.09,0),(-.33,0,-2.5),(0,-.08,-2.5),(.33,0,-2.5),(0,.08,-2.5),(0,0,-3.2)];o=mesh(v,[(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7),(4,5,8),(5,6,8),(6,7,8),(7,4,8),(3,2,1,0)]);o.location=(x,y,3.95);o=fin(o,'grey','handR',.07,0);sw.append(o)
    for p in o.data.polygons:p.use_smooth=False
    sw.append(lathe('handR','gold',(x,y,3.88),[(.1,0),(.16,.04),(.16,.16),(.1,.2)],sx=4,sy=1));sw.append(limb('handR','lea',(x,y,4.0),(x,y,4.85),.11,.11));sw.append(ell('handR','gold',(x,y,4.95),(.18,.18,.18)))
    # head
    H='head';ell(H,'skin',(0,-.02,7.75),(1.16,1.08,1.12),seg=32);ell(H,'skin',(0,-.32,7.15),(.72,.66,.56),seg=24,w=.03);limb(H,'skin',(0,0,6.5),(0,0,7.0),.34,.36)
    for s in (-1,1):
        ell(H,'skin',(s*1.12,.05,7.6),(.16,.24,.32));ell(H,'wht',(s*.42,-.99,7.58),(.25,.1,.19),(0,0,s*.3),w=0);ell(H,'iris',(s*.38,-1.09,7.6),(.14,.06,.165),(0,0,s*.3),w=0);ell(H,'blk',(s*.38,-1.13,7.6),(.075,.05,.1),w=0);ell(H,'wht',(s*.43,-1.17,7.68),(.045,.03,.055),w=0)
        ell(H,'blk',(s*.43,-1.05,7.77),(.29,.1,.045),(0,s*.3,s*.3),w=0);ell(H,'hair',(s*.43,-1.07,7.9),(.36,.12,.095),(0,s*-.42,s*.3),w=.02)
    ell(H,'skin',(0,-1.1,7.33),(.07,.12,.07),w=0);ell(H,'blk',(0,-1.01,7.0),(.2,.05,.022),w=0)
    lathe(H,'band',(0,0,7.98),[(1.15,0),(1.22,.05),(1.2,.4),(1.1,.46)],sy=.96)
    for i,(dx,dz) in enumerate(((-1.5,-.35),(-1.15,-.95))):spike('head','band',(-.75,.85,8.25),(-1.0+dx,1.25,8.2+dz),.26,(0,.3,.35),fl=.2)
    ell(H,'band',(-.72,.9,8.27),(.22,.2,.22));ell(H,'hair',(0,.16,8.42),(1.2,1.1,.95),seg=24)
    import random;R=random.Random(5)
    for ring,(el,n,ln,r) in enumerate(((14,9,1.15,.56),(42,8,1.45,.62),(70,5,1.35,.6))):
        for k in range(n):
            az=k/n*math.tau+ring*.4+R.uniform(-.12,.12);e=math.radians(el+R.uniform(-6,6));d=Vector((math.cos(az)*math.cos(e),math.sin(az)*math.cos(e),math.sin(e)))
            front=d.y<-.35
            if front and ring==0:continue
            p=Vector((0,.14,8.42))+Vector((d.x*.95,d.y*.85,d.z*.75));l=ln*R.uniform(.8,1.2);tip=p+d*l*.75+Vector((.55,.15,-.28 if ring<2 else .25))*l*.6;spike(H,'hair',p,tip,r,(0,0,.35))
    for x0,x1,z in ((-.95,-.75,7.95),(-.55,-.2,7.95),(-.1,.35,8.0),(.35,.85,7.9),(.8,1.15,7.85)):spike(H,'hair',(x0*.8,-.8,8.95),(x1+.1,-1.3,z+.55),.36,(0,-.55,.2),fl=.5)
    for s in (-1,1):spike(H,'hair',(s*1.05,-.35,8.15),(s*1.08,-.5,7.35),.2,fl=.5)
    return P,sw
def pose(P,**k):
    for n,(x,y,z) in k.items():P[n].rotation_euler=Euler((x,y,z),'XYZ')
cam=None
def shoot(a,path):
    c=bpy.data.cameras.new('c');c.type='ORTHO';c.ortho_scale=13.2;o=bpy.data.objects.new('cam',c);C.objects.link(o);S.camera=o;t=math.radians(a);e=math.radians(22);d=Vector((math.sin(t)*math.cos(e),-math.cos(t)*math.cos(e),math.sin(e)));o.location=Vector((0,0,4.8))+d*40;o.rotation_euler=(-d).to_track_quat('-Z','Y').to_euler();S.render.filepath=path;bpy.ops.render.render(write_still=True)
S.render.engine='CYCLES';S.cycles.samples=12;S.cycles.use_denoising=False;S.cycles.transparent_max_bounces=24;S.cycles.max_bounces=2;S.render.threads_mode='FIXED';S.render.threads=2 if mode=='run' else 4
S.render.resolution_x=S.render.resolution_y=res;S.render.film_transparent=True;S.view_settings.view_transform='Standard'
IDLE=dict(armR=(0,.12,0),armL=(0,-.12,0),legR=(0,.1,0),legL=(0,-.1,0),handR=(.15,.35,0))
def run(P,q):
    s=math.sin(q);c=math.cos(q);lr=-s*.85;ll=s*.85;pose(P,spine=(-.0+.16,0,s*.18),head=(-.12,0,-s*.12),legR=(lr,.05,0),legL=(ll,-.05,0),shinR=(max(0,c)*1.15+.15,0,0),shinL=(max(0,-c)*1.15+.15,0,0),armR=(s*.75,.15,0),armL=(-s*.75,-.15,0),foreR=(-.7,0,0),foreL=(-.9,0,0),handR=(.35,.2,0));P['root'].location.z+=abs(c)*.32-.1
if mode=='motion':   # joint paths of the run, seen from the five drawn sides, for src/motion.json. x right, y up, unit = body height
    import json
    R={}
    for i,a in enumerate((0,-45,-90,-135,180)):
        P,_=build(a)
        for q in 'RL':
            e=bpy.data.objects.new('foot'+q,None);C.objects.link(e);e.parent=P['shin'+q];e.location=(0,.02,-1.6);P['foot'+q]=e
        t=math.radians(a);e=math.radians(22);d=Vector((math.sin(t)*math.cos(e),-math.cos(t)*math.cos(e),math.sin(e)));rx=Vector((math.cos(t),math.sin(t),0));up=d.cross(rx);z=P['root'].location.z
        def grab():
            bpy.context.view_layer.update();o={}
            for n in ('root','head','legR','shinR','footR','handR','legL','shinL','footL','handL'):v=P[n].matrix_world.translation;o[n]=[round(v.dot(rx)/10,4),round(v.dot(up)/10,4),round(v.dot(d)/10,3)]
            return o
        pose(P,**IDLE);rest=grab();F=[]
        for f in range(12):
            for o in P.values():o.rotation_euler=(0,0,0)
            P['root'].location.z=z;run(P,f/12*math.tau);F.append(grab())
        # a sword swing: load, snap, overshoot, settle. (time, torso lean, torso twist, hip drop, hip push forward)
        K=((0,0,0,0,0),(.2,-.24,-.75,-.12,-.22),(.29,-.27,-.85,-.16,-.25),(.38,.42,.7,-.3,.5),(.48,.5,.95,-.34,.56),(.68,.26,.55,-.18,.34),(1,0,0,0,0));W=[]
        for f in range(25):
            q=f/24;a0=[k for k in K if k[0]<=q][-1];b0=([k for k in K if k[0]>q] or [K[-1]])[0];u=0 if b0[0]==a0[0] else (q-a0[0])/(b0[0]-a0[0]);u=u*u*(3-2*u);le,tw,dr,pu=(m+(n-m)*u for m,n in zip(a0[1:],b0[1:]))
            for o in P.values():o.rotation_euler=(0,0,0)
            pose(P,**IDLE);P['root'].location.z=z+dr;P['root'].location.y=-pu;T=P['spine'];T.rotation_euler.x+=le;T.rotation_euler.z+=tw;W.append(grab())
        P['root'].location.y=0
        R[i]=dict(rest=rest,run=F,atk=W)
    json.dump(R,open(out,'w'),separators=(',',':'))
elif mode=='still':
    for i,a in enumerate((0,-45,-90,-135,180)):P,_=build(a);pose(P,**IDLE);shoot(a,f'{out}{i}.png')
else:
    lo,hi=map(int,mode.split('-')[1:]) if '-' in mode else (0,12);P,_=build(-45);z=P['root'].location.z
    for f in range(lo,hi):P['root'].location.z=z;run(P,f/12*math.tau);shoot(-45,f'{out}{f:02d}.png')

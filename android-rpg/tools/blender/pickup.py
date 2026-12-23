# The things a hero picks up, modelled and rendered as a turning sprite: life heart, mana drop, both potions and a coin.
# usage: blender -b -P pickup.py -- out_dir [only]
import bpy,bmesh,math,sys
from mathutils import Vector
a=sys.argv[sys.argv.index('--')+1:];OUT=a[0];ONLY=a[1:] or ['heart','drop','hp','mp','coin'];N=12;SZ=192
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True);s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.device='CPU';s.cycles.samples=220;s.cycles.use_denoising=False;s.cycles.max_bounces=10;s.cycles.transmission_bounces=8;s.cycles.film_transparent_glass=False;s.render.film_transparent=True;s.render.resolution_x=s.render.resolution_y=SZ;s.view_settings.view_transform='Standard'
    w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.35,.42,.6,1);w.node_tree.nodes['Background'].inputs[1].default_value=.55
    def area(p,e,c,sz):
        l=bpy.data.lights.new('l','AREA');l.energy=e;l.color=c;l.size=sz;o=bpy.data.objects.new('l',l);o.location=p;o.rotation_euler=(-Vector(p)).to_track_quat('-Z','Y').to_euler();s.collection.objects.link(o)
    area((-3,-3.4,4.5),420,(1,.93,.8),1.6);area((3.6,1.5,2),260,(.6,.72,1),1.2);area((0,-5,-.5),60,(1,.9,.8),3);area((-1.2,3.5,3),220,(1,.85,.6),1)
    c=bpy.data.cameras.new('c');c.type='ORTHO';c.ortho_scale=2.5;o=bpy.data.objects.new('c',c);o.location=(0,-6,2.4);o.rotation_euler=(Vector((0,0,0))-o.location).to_track_quat('-Z','Y').to_euler();s.collection.objects.link(o);s.camera=o
    r=bpy.data.objects.new('root',None);s.collection.objects.link(r);return s,r
def mat(n,col,metal=0,rough=.3,trans=0,emit=0,ior=1.45,bump=0):
    m=bpy.data.materials.new(n);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];i=b.inputs;i['Base Color'].default_value=(*col,1);i['Metallic'].default_value=metal;i['Roughness'].default_value=rough;i['IOR'].default_value=ior
    for k in('Transmission Weight','Transmission'):
        if k in i:i[k].default_value=trans
    for k in('Emission Color','Emission'):
        if k in i:i[k].default_value=(*col,1);break
    i['Emission Strength'].default_value=emit
    if bump:
        t=m.node_tree;x=t.nodes.new('ShaderNodeTexNoise');x.inputs['Scale'].default_value=9;y=t.nodes.new('ShaderNodeBump');y.inputs['Strength'].default_value=bump;t.links.new(x.outputs[0],y.inputs['Height']);t.links.new(y.outputs[0],i['Normal'])
    return m
def lathe(prof,m,root,seg=64,smooth=True):
    bm=bmesh.new();rings=[[bm.verts.new((r*math.cos(k/seg*6.28318),r*math.sin(k/seg*6.28318),z)) for k in range(seg)] for r,z in prof]
    for p,q in zip(rings,rings[1:]):
        for k in range(seg):bm.faces.new((p[k],p[(k+1)%seg],q[(k+1)%seg],q[k]))
    bm.faces.new(rings[0][::-1]);bm.faces.new(rings[-1]);return obj(bm,m,root,smooth)
def obj(bm,m,root,smooth=True,sub=0):
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces);me=bpy.data.meshes.new('m');bm.to_mesh(me);bm.free();o=bpy.data.objects.new('o',me);me.materials.append(m);bpy.context.scene.collection.objects.link(o);o.parent=root
    for f in me.polygons:f.use_smooth=smooth
    if sub:
        q=o.modifiers.new('s','SUBSURF');q.levels=q.render_levels=sub
    return o
def smooth(p,n=5):
    # a soft curve through the profile
    o=[];P=[p[0]]+list(p)+[p[-1]]
    for i in range(1,len(P)-2):
        a,b,c,d=P[i-1:i+3]
        for k in range(n):
            t=k/n;o.append(tuple(max(.02,.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t**3)) if j==0 else .5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t**3) for j in(0,1)))
    return o+[p[-1]]
def ring(R,r,z,m,root,rot=(0,0,0),loc=None):
    bpy.ops.mesh.primitive_torus_add(major_radius=R,minor_radius=r,major_segments=64,minor_segments=16);o=bpy.context.object;o.location=loc or (0,0,z);o.rotation_euler=rot;o.data.materials.append(m);o.parent=root
    for f in o.data.polygons:f.use_smooth=True
    return o
gold=lambda:mat('gold',(1,.62,.16),1,.22)
def flask(root,liq,glow):
    g=mat('glass',(.95,.98,1),0,.02,1,0,1.06);l=mat('liq',liq,0,.12,.1,glow);k=mat('cork',(.42,.22,.09),0,.8,bump=.5)
    body=[(.02,-.98),(.34,-.97),(.62,-.82),(.80,-.55),(.84,-.25),(.76,.04),(.56,.28),(.32,.42),(.24,.5),(.23,.78),(.31,.82),(.31,.9),(.24,.92)];lathe(smooth(body),g,root)
    lathe(smooth([(.02,-.92),(.32,-.91),(.57,-.78),(.74,-.53),(.78,-.25),(.74,-.05)])+[(.70,-.01),(.02,-.03)],l,root)
    lathe([(.2,.72),(.215,.95),(.235,1.08),(.18,1.12),(.02,1.12)],k,root);G=gold();ring(.26,.045,.52,G,root);ring(.255,.03,.6,G,root);ring(.84,.028,-.27,G,root)
    for i in range(4):
        t=i*1.5708;bpy.ops.mesh.primitive_uv_sphere_add(radius=.085,location=(.84*math.cos(t),.84*math.sin(t),-.27));o=bpy.context.object;o.data.materials.append(G);o.parent=root
    for i in range(7):
        t=i*2.4;q=.18+.07*(i%4);bpy.ops.mesh.primitive_uv_sphere_add(radius=.035+.015*(i%3),location=(q*math.cos(t),q*math.sin(t),-.75+i*.1));o=bpy.context.object;o.data.materials.append(mat('b',tuple(min(1,c+.5) for c in liq),0,.1,0,glow*2));o.parent=root
def heart(root):
    # an extruded heart, cut like a gem
    pts=[]
    for i in range(48):
        t=i/48*6.28318;pts.append((16*math.sin(t)**3/17,(13*math.cos(t)-5*math.cos(2*t)-2*math.cos(3*t)-math.cos(4*t))/17+.1))
    bm=bmesh.new();L=[]
    for k,y in((.35,-.40),(.72,-.30),(1,-.06),(1,.06),(.72,.30),(.35,.40)):L.append([bm.verts.new((x*k,y,z*k+(1-k)*.08)) for x,z in pts])
    for p,q in zip(L,L[1:]):
        for i in range(48):bm.faces.new((p[i],p[(i+1)%48],q[(i+1)%48],q[i]))
    bm.faces.new(L[0]);bm.faces.new(L[-1][::-1]);o=obj(bm,mat('ruby',(.8,.004,.012),0,.1,.12,.05,1.6),root);b=o.modifiers.new('b','BEVEL');b.width=.03;b.segments=3
    bm=bmesh.new();Q=[]
    for k in(1.0,1.1):
        for y in(-.1,.1):Q.append([bm.verts.new((x*k,y,z*k-(k-1)*.05)) for x,z in pts])
    for p,q in((0,1),(1,3),(3,2),(2,0)):
        for i in range(48):bm.faces.new((Q[p][i],Q[p][(i+1)%48],Q[q][(i+1)%48],Q[q][i]))
    obj(bm,gold(),root)
def drop(root):
    pr=[(.02,-.95)]+[(math.sin(t)*.72*(1-max(0,t-1.7)*.0),-.27-math.cos(t)*.68) for t in [i*.16 for i in range(1,12)]]+[(.60,.16),(.42,.47),(.25,.74),(.11,.95),(.02,1.1)]
    lathe(smooth(pr,3),mat('sap',(.004,.07,.85),0,.07,.1,.07,1.6),root);G=gold();ring(.74,.05,-.27,G,root,(.35,0,0));ring(.74,.05,-.27,G,root,(-.35,.0,0))
    bpy.ops.mesh.primitive_ico_sphere_add(radius=.13,location=(0,-.74,-.27));o=bpy.context.object;o.data.materials.append(mat('st',(.6,.85,1),0,.05,0,1.5));o.parent=root
def coin(root):
    G=gold();o=lathe([(.02,-.10),(.72,-.10),(.76,-.15),(.93,-.15),(.97,-.1),(.97,.1),(.93,.15),(.76,.15),(.72,.10),(.02,.10)],G,root,80,False);o.rotation_euler=(1.5708,0,0);bv=o.modifiers.new('b','BEVEL');bv.width=.015;bv.segments=2
    for s in(-1,1):
        bpy.ops.mesh.primitive_uv_sphere_add(radius=.27,location=(0,s*.09,0));q=bpy.context.object;q.scale=(1,.42,1);q.data.materials.append(G);q.parent=root
        for f in q.data.polygons:f.use_smooth=True
        for i in range(8):
            t=i*.7854;bpy.ops.mesh.primitive_cone_add(vertices=4,radius1=.09,depth=.24,location=(.46*math.cos(t),s*.09,.46*math.sin(t)));q=bpy.context.object;q.rotation_euler=(0,1.5708-t,0);q.data.materials.append(G);q.parent=root
for n in ONLY:
    s,r=reset();{'heart':heart,'drop':drop,'coin':coin,'hp':lambda r:flask(r,(.75,.004,.01),.07),'mp':lambda r:flask(r,(.003,.06,.8),.09)}[n](r);sym={'coin':math.pi,'heart':math.pi}.get(n,math.pi*2 if n!='drop' else math.pi*2)
    for i in range(N):
        r.rotation_euler=(0,0,i/N*sym+(.25 if n in('hp','mp') else 0));s.render.filepath=f'{OUT}/{n}_{i:02d}.png';bpy.ops.render.render(write_still=True)

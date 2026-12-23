# Seamless rock wall texture for the cliffs. blender -b --python rock.py -- out.png
import bpy,sys,math
out=sys.argv[-1];bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;S.render.engine='CYCLES';S.cycles.samples=24;S.cycles.use_denoising=False;S.render.resolution_x=S.render.resolution_y=1024;S.view_settings.view_transform='Standard'
bpy.ops.mesh.primitive_grid_add(x_subdivisions=900,y_subdivisions=900,size=1);o=bpy.context.object;me=o.data
from mathutils import noise,Vector
import numpy as np
n=len(me.vertices);P=np.empty(n*3,np.float32);me.vertices.foreach_get('co',P);P=P.reshape(-1,3)
# tileable: noise sampled on two circles
def ring(u,v,f,s):
    a,b=u*math.tau,v*math.tau;r=f/math.tau;return Vector((math.cos(a)*r+s,math.sin(a)*r+math.cos(b)*r*1.7,math.sin(b)*r*1.7+s*.3))
H=np.empty(n,np.float32)
for i,(x,y,z) in enumerate(P):
    u,v=x+.5,y+.5;w=noise.noise(ring(u,v,5,3.))*.09
    d,_=noise.voronoi(ring(u+w*.6,v+w,7,11.));e=min(1,(d[1]-d[0])*2.6);d2,_=noise.voronoi(ring(u+w,v,17,31.));e2=min(1,(d2[1]-d2[0])*2.4)
    st=math.sin((v*7+w*7+noise.noise(ring(u,v,4,7.))*.55)*math.tau)      # layers of stone
    H[i]=.058*e**.55+.016*e2**.6+.012*st*e+.011*noise.fractal(ring(u,v,30,5.),1.,2.1,4)+.022*noise.noise(ring(u,v,9,20.))
P[:,2]=H-H.mean();me.vertices.foreach_set('co',P.ravel());me.update()
for p in me.polygons:p.use_smooth=True
at=me.attributes.new('h','FLOAT','POINT');at.data.foreach_set('value',((H-H.min())/(H.max()-H.min())).astype(np.float32))
# copies all around keep light and shade seamless at the border
for i in (-1,0,1):
    for j in (-1,0,1):
        if i or j:c=bpy.data.objects.new('c',me);c.location=(i,j,0);S.collection.objects.link(c)
m=bpy.data.materials.new('r');m.use_nodes=True;N=m.node_tree;b=N.nodes['Principled BSDF'];b.inputs['Roughness'].default_value=.8;A=N.nodes.new('ShaderNodeAttribute');A.attribute_name='h';C=N.nodes.new('ShaderNodeValToRGB');e=C.color_ramp.elements
e[0].position=.12;e[0].color=(.012,.012,.016,1);e[1].position=.95;e[1].color=(.42,.39,.35,1);x=e.new(.42);x.color=(.10,.095,.10,1);x=e.new(.68);x.color=(.23,.21,.20,1);N.links.new(A.outputs['Fac'],C.inputs[0]);N.links.new(C.outputs[0],b.inputs['Base Color']);me.materials.append(m)
s=bpy.data.lights.new('s','SUN');s.energy=3.6;s.angle=.12;so=bpy.data.objects.new('s',s);so.rotation_euler=(math.radians(-52),math.radians(-28),0);S.collection.objects.link(so)
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.55,.62,.8,1);w.node_tree.nodes['Background'].inputs[1].default_value=.55
c=bpy.data.cameras.new('c');c.type='ORTHO';c.ortho_scale=1;co=bpy.data.objects.new('c',c);co.location=(0,0,3);S.collection.objects.link(co);S.camera=co;S.render.filepath=out;bpy.ops.render.render(write_still=True)

# run.py steps in.png out.glb [in out ...]
import sys,time,torch,numpy as np,trimesh
sys.path.insert(0,'/tmp/sg/code')
from PIL import Image
from triposg.pipelines.pipeline_triposg import TripoSGPipeline
torch.set_num_threads(4)
def prep(f):
    im=Image.open(f).convert('RGBA');b=im.split()[3].point(lambda v:255*(v>40)).getbbox();im=im.crop(b);s=int(max(im.size)*1.2);o=Image.new('RGBA',(s,s),(255,255,255,255));o.alpha_composite(im,((s-im.width)//2,(s-im.height)//2));return o.convert('RGB').resize((1024,1024),Image.LANCZOS)
t=time.time();p=TripoSGPipeline.from_pretrained('/tmp/sg/w',torch_dtype=torch.bfloat16);print('load',time.time()-t,flush=True)
a=sys.argv[2:];n=int(sys.argv[1])
for i,o in zip(a[::2],a[1::2]):
    t=time.time()
    with torch.no_grad():
        r=p(image=prep(i),generator=torch.Generator().manual_seed(int(open(i.replace('_f.png','.seed')).read()) if __import__('os').path.exists(i.replace('_f.png','.seed')) else 42),num_inference_steps=n,guidance_scale=7.,dense_octree_depth=6,hierarchical_octree_depth=8,callback_on_step_end=lambda s,k,t0,kw:(print(k,round(time.time()-t),flush=True),kw)[1]).samples[0]
    m=trimesh.Trimesh(r[0].astype(np.float32),np.ascontiguousarray(r[1]));print(m.vertices.shape,m.bounds,time.time()-t,flush=True);m.export(o)

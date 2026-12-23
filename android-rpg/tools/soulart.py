"""The black spirit that leaves a dead monster: soulart.py raw2 www/art/m (six drawings, 2 x 3; needs raw3)"""
import json
src=open(__file__.rsplit('/',1)[0]+'/env.py').read();exec(src[:src.index("if __name__!=")])
S=420;g={i:(r,m) for i,r,m in cells(f'{RAW}/p_soul.png',2,3)};assert len(g)==6
k=(S-10)/max(max(m.shape) for _,m in g.values());A=np.zeros((S*2,S*3,4),np.uint8);N=np.zeros((S*2,S*3,3),np.uint8);N[...,:2]=128;N[...,2]=255
for i,(rgb,m) in g.items():
    inn=nd.binary_erosion(m,iterations=2);ix=nd.distance_transform_edt(~inn,return_distances=False,return_indices=True);z=rgb[ix[0],ix[1]];al=nd.gaussian_filter(inn.astype(np.float32),1)
    d=nd.distance_transform_edt(m);hg=nd.gaussian_filter(np.minimum(d,40.),6)+nd.gaussian_filter(z.mean(2).astype(np.float32),3)/255*18*m;gy,gx=np.gradient(nd.gaussian_filter(hg,2));n=np.dstack([-gx,gy,np.ones_like(gx)*.9]);n/=np.linalg.norm(n,axis=2,keepdims=True)
    w,h=round(m.shape[1]*k),round(m.shape[0]*k);x=(i%3)*S+(S-w)//2;y=(i//3)*S+(S-h)//2
    A[y:y+h,x:x+w]=np.array(Image.fromarray(np.dstack([z,(al*255).astype(np.uint8)])).resize((w,h),Image.LANCZOS));N[y:y+h,x:x+w]=np.array(Image.fromarray(((n*.5+.5)*255).astype(np.uint8)).resize((w,h),Image.BILINEAR))
Image.fromarray(A).save(OUT+'/soul.webp',quality=86,method=4);Image.fromarray(N).resize((S*3//2,S),Image.BILINEAR).save(OUT+'/soul_n.webp',quality=76);json.dump(dict(w=S,h=S,r=2,c=3,idle=S-20,foot=20),open(OUT+'/soul.json','w'))

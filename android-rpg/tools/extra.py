"""Mission art: the ten captives (res) and the mission objects with the cage (obj), each cut into a plain grid with normals.
The three captives and three objects of the later maps come from p_more (2 x 3).
usage: extra.py raw2 www/art/m    Needs the sharp copies in raw3 (tools/up.py)."""
import sys,json
src=open(__file__.rsplit('/',1)[0]+'/env.py').read();exec(src[:src.index("if __name__!=")])
SH={'res':('p_res',2,5,460,.62),'obj':('p_obj',3,4,330,.36)}
more={i:(rgb,m) for i,rgb,m in cells(f'{RAW}/p_more.png',2,3)};assert len(more)==6
for name,(f,R0,C,S,_) in SH.items():
    got={i:(rgb,m) for i,rgb,m in cells(f'{RAW}/{f}.png',R0,C)};assert len(got)==R0*C,(name,sorted(got))
    # new cells go behind the old ones: people 10-12, objects 12-14; brought to the scale of the old sheet
    big=max(m.shape[0] for _,m in got.values());n0=R0*C;R0+=1
    for q in range(3):
        rgb,m=more[q+(0 if name=='res' else 3)];t=big*((.93,.98,.95) if name=='res' else (.92,.8,1))[q];z=min(t/m.shape[0],(big if name=='res' else big*1.05)/m.shape[1]);wh=(round(m.shape[1]*z),round(m.shape[0]*z));got[n0+q]=(np.array(Image.fromarray(rgb).resize(wh,Image.LANCZOS)),np.array(Image.fromarray(m.astype(np.uint8)*255).resize(wh,Image.BILINEAR))>127)
    F=round(S*.06);k=min((S-6)/max(max(m.shape[1] for _,m in got.values()),1),(S-F-6)/max(m.shape[0] for _,m in got.values()));sheet=np.zeros((S*R0,S*C,4),np.uint8);N=np.zeros((S*R0,S*C,3),np.uint8);N[...,:2]=128;N[...,2]=255;hs=[]
    for i,(rgb,m) in got.items():
        j=rgb.astype(np.int16)
        if name=='res'or i in(8,9,10,14):  # paper between bars, legs and under arms
            w=(j.min(2)>236)&(j.max(2)-j.min(2)<14)&m;l,n=nd.label(w);z=np.bincount(l.ravel());bad=z>(700 if name=='res' and i not in(8,9)else 60 if name=='obj' else 10**9);bad[0]=False;m=m&~nd.binary_dilation(bad[l],iterations=2)
        if name=='obj': # pencil shade on the floor and the glow around flames
            low=(j.min(2)>150)&(j.max(2)-j.min(2)<20);low[:int(len(low)*.8)]=False;m=m&~nd.binary_dilation(low,iterations=2)
            m=nd.binary_opening(m,iterations=2)
        if name=='obj'and i in(7,3,14) or name=='res' and i==8:m=peel(rgb,m,150,90)
        inn=nd.binary_erosion(m,iterations=2);ix=nd.distance_transform_edt(~inn,return_distances=False,return_indices=True);z=rgb[ix[0],ix[1]];al=nd.gaussian_filter(inn.astype(np.float32),1)
        d=nd.distance_transform_edt(m);r=min(m.shape)*.18;hg=nd.gaussian_filter(np.sqrt(np.clip(1-(1-np.clip(d/r,0,1))**2,0,1))*r*.9,6)+nd.gaussian_filter(z.mean(2).astype(np.float32),3)/255*18*m;gy,gx=np.gradient(nd.gaussian_filter(hg,2));nn=np.dstack([-gx,gy,np.ones_like(gx)*.9]);nn/=np.linalg.norm(nn,axis=2,keepdims=True)
        w,h=max(1,round(m.shape[1]*k)),max(1,round(m.shape[0]*k));im=np.array(Image.fromarray(np.dstack([z,(al*255).astype(np.uint8)])).resize((w,h),Image.LANCZOS));ni=np.array(Image.fromarray(((nn*.5+.5)*255).astype(np.uint8)).resize((w,h),Image.BILINEAR))
        ys,xs=np.where(m);ft=xs[ys>ys.max()-m.shape[0]*.12];cx=(np.percentile(ft,3)+np.percentile(ft,97))/2*k
        x=int(round(min(max(S/2-cx,2),S-w-2)))+i%C*S;y=S-F-h+i//C*S;sheet[y:y+h,x:x+w]=im;N[y:y+h,x:x+w]=ni;hs.append(h)
    Image.fromarray(sheet,'RGBA').save(f'{OUT}/{name}.webp',quality=86,method=4);Image.fromarray(N).resize((S*C//2,S*R0//2),Image.BILINEAR).save(f'{OUT}/{name}_n.webp',quality=76)
    json.dump(dict(w=S,h=S,r=R0,c=C,idle=S-F-6,foot=F,hs=[h for _,h in sorted(zip(got,hs))]),open(f'{OUT}/{name}.json','w'));print(name,k,sorted(zip(got,hs)))

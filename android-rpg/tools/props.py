"""Cut loose prop / pet / icon / villager sheets into single trimmed webp files."""
import sys,os
from PIL import Image,ImageFilter
import numpy as np
from scipy import ndimage as nd
def cut(src,R,C,names,H,out):
    im=np.array(Image.open(src).convert('RGB')).astype(np.int16);mn,mx=im.min(2),im.max(2);h,w=mn.shape
    white=(mn>234)&((mx-mn)<16);lab,n=nd.label(white);e=np.unique(np.concatenate([lab[0],lab[-1],lab[:,0],lab[:,-1]]));bg=np.isin(lab,e[e>0])
    sz=nd.sum(white,lab,range(1,n+1));me=nd.mean(mn,lab,range(1,n+1))
    lim=(60,251.5) if ('icons' in src or 'pets' in src) else (14,246)
    bg|=np.isin(lab,[i+1 for i in range(n) if sz[i]>lim[0] and me[i]>lim[1]])
    fg=nd.binary_opening(~bg);L,m=nd.label(nd.binary_dilation(fg,iterations=2));L=L*fg;ob=nd.find_objects(L);a=nd.sum(fg,L,range(1,m+1))
    big=sorted(range(m),key=lambda i:-a[i])[:R*C];cy=lambda i:(ob[i][0].start+ob[i][0].stop)/2;cx=lambda i:(ob[i][1].start+ob[i][1].stop)/2
    big.sort(key=cy);order=[i for r in range(R) for i in sorted(big[r*C:(r+1)*C],key=cx)];g={i:[i] for i in order}
    for i in range(m):
        if i in g or a[i]<10: continue
        d=lambda j:max(ob[j][1].start-cx(i),0,cx(i)-ob[j][1].stop)+max(ob[j][0].start-cy(i),0,cy(i)-ob[j][0].stop)
        j=min(order,key=d)
        if d(j)<30: g[j].append(i)
    for k,i in enumerate(order):
        M=np.isin(L,[q+1 for q in g[i]]);ys,xs=np.where(M);y0,y1,x0,x1=max(ys.min()-2,0),min(ys.max()+3,h),max(xs.min()-2,0),min(xs.max()+3,w)
        M=M[y0:y1,x0:x1];rgb=im[y0:y1,x0:x1].copy();inn=nd.binary_erosion(M,iterations=2);idx=nd.distance_transform_edt(~inn,return_distances=False,return_indices=True)
        rgb[~inn]=rgb[idx[0][~inn],idx[1][~inn]]
        al=np.array(Image.fromarray((nd.binary_erosion(M)*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(.6)))
        if names[k] in('torch','brazier','portal'):   # soften the painted glow around flames
            s=(im[y0:y1,x0:x1].max(2)-im[y0:y1,x0:x1].min(2));al=np.where((im[y0:y1,x0:x1].min(2)>205)&(s<60),0,al)
        p=Image.fromarray(np.dstack([rgb,al]).clip(0,255).astype(np.uint8),'RGBA');s=min(H/p.height,H*1.3/p.width);p=p.resize((max(1,int(p.width*s)),max(1,int(p.height*s))),Image.LANCZOS)
        p.save(f'{out}/{names[k]}.webp',quality=90);print(names[k],p.size,end=' ')
    print()
O='www/art/';os.makedirs(O+'p',exist_ok=True);os.makedirs(O+'i',exist_ok=True)
cut('raw/p_forest.png',2,5,'balete dead palm rock bush hut well graves torch cart'.split(),300,O+'p')
cut('raw/p_crypt.png',2,5,'pillar broken idol coffin brazier chest chesto skulls crystal portal'.split(),300,O+'p')
cut('raw/p_pets.png',2,4,'lumi pip mochi boulder nyx cotton bleep fern'.split(),160,O+'p')
cut('raw/p_npc.png',1,5,'smith healer beast trader chief'.split(),330,O+'p')
cut('raw/p_icons.png',3,6,'sword1 sword2 staff helm1 helm2 armor1 armor2 gloves1 gloves2 boots1 boots2 amulet ring hp mp coins egg scroll'.split(),120,O+'i')
for g in('forest','stone'):
    i=Image.open(f'raw/g_{g}.png').convert('RGB');a=np.asarray(i).astype(np.float32);b=a[:672,:1344]
    # blend opposite borders so the texture tiles without a seam
    a=np.asarray(i.resize((1024,576))).astype(np.float32);n=96;t=np.linspace(0,1,n)[None,:,None]
    c=a[:,:-n].copy();c[:,:n]=a[:,:n]*t+a[:,-n:]*(1-t);t=t.transpose(1,0,2);d=c[:-n].copy();d[:n]=c[:n]*t+c[-n:]*(1-t)
    Image.fromarray(d.clip(0,255).astype(np.uint8)).resize((1024,512),Image.LANCZOS).save(O+f'g_{g}.webp',quality=86)
Image.open('raw/title.png').convert('RGB').save(O+'title.webp',quality=86)

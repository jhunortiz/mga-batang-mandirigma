"""Cut the scenery sheets into one atlas with normals: env.py raw2 www/art. Missing sheets are skipped with a note.
With SET=2 it cuts the scenery of the later maps (p_f) into its own atlas, props2, so no picture is larger than 4096."""
import sys,json,os
src=open(__file__.rsplit('/',1)[0]+'/hero.py').read().replace("main(*sys.argv[1:6])","");exec(src)
RAW,OUT=sys.argv[1:3];RAW=RAW.replace('raw2','raw3')
S={'p_a':(3,4,'balete dead palm bush rock hut well cart torch stall crates log'),'p_b':(3,4,'graves angel tomb fence pillar broken idol coffin brazier skulls crystal portal'),
'p_c':(3,4,'mangrove reeds lotus boat ribs shack coral spire vent obsidian burnt eidol'),'p_e':(3,4,'rice bale scare wall wreck anchor cpalm beacon shroom etree bloom arch'),'p_d':(4,6,' '.join('b%d'%i for i in range(24)))}
SET=os.environ.get('SET','');NEW={'p_f':(3,4,'acacia wtent skullpole stakes nipa chapel bamboo altar punso rootarch toad jars')}
if SET:S=NEW
def cells(p,R,C):
    # parts of one picture (flames, sparks) may be loose, so take the cell: every blob goes to the cell that holds its centre.
    # works on the sharp copy (raw3, three times as large, see tools/up.py): its paper is clean white, also between leaves and twigs
    a=np.array(Image.open(p).convert('RGB'));H,W=a.shape[:2];i=a.astype(np.int16);mn,sa=i.min(2),i.max(2)-i.min(2);wh=(mn>232)&(sa<16)
    lab,n=nd.label(wh);sz=np.bincount(lab.ravel(),minlength=n+1);pure=np.bincount(lab.ravel(),weights=(mn>250).ravel(),minlength=n+1)/np.maximum(sz,1);edge=np.unique(np.concatenate([lab[0],lab[-1],lab[:,0],lab[:,-1]]))
    ok=(sz>90)&(pure>.45);ok[edge]=True;ok[0]=False;paper=ok[lab];soft=nd.binary_dilation(paper,iterations=3)&(mn>150)&(sa<26);m=nd.binary_opening(~(paper|soft),iterations=2);L,k=nd.label(m,np.ones((3,3)));ob=nd.find_objects(L);area=np.bincount(L.ravel());cell={}
    for i,o in enumerate(ob):
        if area[i+1]<130:continue
        cy=(o[0].start+o[0].stop)/2;cx=(o[1].start+o[1].stop)/2;cell.setdefault((min(R-1,int(cy/H*R)),min(C-1,int(cx/W*C))),[]).append(i+1)
    for r in range(R):
        for c in range(C):
            q=np.isin(L,cell.get((r,c),[]));ys,xs=np.where(q)
            if len(ys):yield r*C+c,a[ys.min():ys.max()+1,xs.min():xs.max()+1],q[ys.min():ys.max()+1,xs.min():xs.max()+1]
def peel(rgb,m,t=168,n=60):
    # pale glow painted around lights: take away what is light and touches the outside
    j=rgb.astype(np.int16);g=(j.min(2)>t)&m;o=~m;
    for _ in range(n):
        q=nd.binary_dilation(o)&g
        if not q.any():break
        o|=q;g&=~q
    return nd.binary_opening(~o&m,iterations=2)
if __name__!='__main__':S={}
P=[]
for f,(R,C,names) in S.items():
    p=f'{RAW}/{f}.png';names=names.split()
    if not os.path.exists(p):print('missing',f);continue
    n=0
    for i,rgb,m in cells(p,R,C):
        n+=1;pad=4
        if f=='p_e':m=peel(rgb,m,150 if names[i] in('shroom','etree') else 175)
        if names[i] in('balete','mangrove','dead','bush','rice','scare','anchor','wreck','arch','bloom','acacia','bamboo','rootarch','stakes'): # pale slits of paper left between leaves and roots
            j=rgb.astype(np.int16);g=nd.binary_dilation((j.min(2)>150)&(j.max(2)-j.min(2)<34),iterations=1)&(j.min(2)>110);l,k0=nd.label(g);z=np.bincount(l.ravel());bad=z>60;bad[0]=False;m=m&~bad[l]
        if names[i]=='shroom':
            j=rgb.astype(np.int16);g=nd.binary_opening((j[...,0]>165)&(j.min(2)>165),iterations=3);l,k0=nd.label(g);z=np.bincount(l.ravel());bad=z>900;bad[0]=False;m=m&~nd.binary_dilation(bad[l],iterations=5)
        if names[i] in('hut','cart','crates','stall','jars','wtent'): # the painted grey floor shadow; the game draws its own
            j=rgb.astype(np.int16);g=(j.min(2)>105)&(j.max(2)-j.min(2)<16);g[:int(len(g)*.72)]=False;g=nd.binary_dilation(nd.binary_opening(g,iterations=3),iterations=5)&(j.max(2)-j.min(2)<24)&(j.min(2)>70);m=nd.binary_opening(m&~g,iterations=2)
        m=np.pad(m,pad);rgb=np.pad(rgb,((pad,pad),(pad,pad),(0,0)),mode='edge');inn=nd.binary_erosion(m);ix=nd.distance_transform_edt(~inn,return_distances=False,return_indices=True);z=rgb[ix[0],ix[1]]
        al=nd.gaussian_filter(inn.astype(np.float32),1.);d=nd.distance_transform_edt(m);R0=min(m.shape)*.16
        z0=z;hg=nd.gaussian_filter(np.sqrt(np.clip(1-(1-np.clip(d/R0,0,1))**2,0,1))*R0*.8,6)+nd.gaussian_filter(z.mean(2).astype(np.float32),3)/255*21*m;gy,gx=np.gradient(nd.gaussian_filter(hg,2));nn=np.dstack([-gx,gy,np.ones_like(gx)*.9]);nn/=np.linalg.norm(nn,axis=2,keepdims=True)
        k=(.58 if SET else 2/3) if f!='p_d' else .3;w,h=round(m.shape[1]*k),round(m.shape[0]*k)
        P.append((names[i],Image.fromarray(np.dstack([z,(al*255).astype(np.uint8)])).resize((w,h),Image.LANCZOS),Image.fromarray(((nn*.5+.5)*255).astype(np.uint8)).resize((w,h),Image.BILINEAR)))
    print(f,n,'of',R*C)
have={p[0] for p in P};OLD=sys.argv[3] if len(sys.argv)>3 else ''
if OLD: # art from version 1 stands in for sheets that are not here yet
    for i,n in enumerate(' '.join(v[2] for v in S.values()).split()):
        if n in have:continue
        q=n if os.path.exists(f'{OLD}/{n}.webp') else {'stall':'cart','crates':'chest','log':'rock'}.get(n,['bush','skulls','rock','bush'][i%4]);im=Image.open(f'{OLD}/{q}.webp').convert('RGBA')
        if n[0]=='b' and n[1:].isdigit():im.thumbnail((110,110))
        P.append((n,im,Image.new('RGB',im.size,(128,128,255))));print('stand-in',n,end=' ')
P.sort(key=lambda p:-p[1].height);W=4096;x=y=rh=0;pos={}
for n,i,_ in P:
    if x+i.width+3>W:x=0;y+=rh+3;rh=0
    pos[n]=(x,y);x+=i.width+3;rh=max(rh,i.height)
H=int(np.ceil((y+rh)/128))*128;A=Image.new('RGBA',(W,H));N=Image.new('RGB',(W,H),(128,128,255));J={}
for n,i,q in P:
    A.paste(i,pos[n]);N.paste(q,pos[n]);x,y=pos[n];J[n]=[x/W,1-(y+i.height)/H,i.width/W,i.height/H,i.width/i.height]
A.save(OUT+f'/props{SET}.webp',quality=86,method=4);N.resize((W//2,H//2),Image.BILINEAR).save(OUT+f'/props{SET}_n.webp',quality=76);json.dump(J,open(OUT+f'/props{SET}.json','w'));print(W,H,len(J))

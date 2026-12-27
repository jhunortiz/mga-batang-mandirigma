"""Smaller copies of the art for the APK. The Claude app on Android did not download a 35 MB file, 31 MB worked: keep the APK below 31 MB.
usage: pack.py <www> <staged www>   Reads the full-quality art and writes only the packed copy, so quality is lost once."""
import re,json,numpy as np,sys,os,glob,shutil,io
from concurrent.futures import ProcessPoolExecutor
from PIL import Image
src,dst=sys.argv[1:3]
AV={'b':46,'f':50,'m':44,'props.webp':53,'boom.webp':52,'title.webp':56,'fire.webp':52,'g':48,'i':53,'s':53} # AVIF for the hero sheets (WebView 85+); the file keeps its .webp name, the browser looks at the content
Q={'b':80,'f':80,'i':76,'w':78,'s':78,'m':70,'props.webp':72,'boom.webp':80,'title.webp':80,'fire.webp':80,'g':72}
NRM=36 # the soft light maps (_n), AVIF too
import hashlib;CACHE='/tmp/packcache';os.makedirs(CACHE,exist_ok=True)
def cached(f,tag,fn): # the same picture at the same quality is packed only once
    c=f'{CACHE}/{hashlib.sha1(open(f,"rb").read()+tag.encode()).hexdigest()}'
    if not os.path.exists(c):d=fn();open(c+'.t','wb').write(d);os.replace(c+'.t',c);return d
    return open(c,'rb').read()
def shape(f): # 3D shapes: fewer bits, differences between neighbours, high and low bytes apart, so that the APK packs them about 30% smaller; src/body.js undoes it
    b=open(f,'rb').read();k=int.from_bytes(b[:4],'little');h=json.loads(b[4:4+k]);N=h['n'];p=4+k;o=[]
    def take(t,c,w):
        nonlocal p;a=np.frombuffer(b,t,c,p);p+=a.nbytes;return a.reshape(-1,w) if w else a
    zz=lambda d:((d.astype(np.int16).astype(np.int32)<<1)^(d.astype(np.int16).astype(np.int32)>>15)).astype(np.uint16)
    def put(d):d=zz(d);o.extend([(d&255).astype(np.uint8).tobytes(),(d>>8).astype(np.uint8).tobytes()])
    nm=os.path.basename(f);far=nm.startswith('m_') or (nm[0] in 'rn' and nm[1].isdigit()) # monsters and people stand farther away than the hero of the menu
    big=Image.open(f[:-3]+'.webp').width>600;Z=[5 if far else 4,3 if far else 2,5 if big else 6,4 if far else 3]
    P=take(np.int16,N*4,4)[:,:3]>>Z[0];R=take(np.int8,N*4,4)[:,:3]>>Z[1];U=take(np.uint16,N*2,2)>>Z[2];I=take(np.uint8,N*4,4);W=take(np.uint8,N*4,4)>>Z[3]
    put(np.diff(P.astype(int),axis=0,prepend=0).T.ravel());o.append(R.astype(np.int8).T.tobytes());put(np.diff(U.astype(int),axis=0,prepend=0).T.ravel());o.append(I.T.tobytes());o.append(W.T.tobytes())
    T=take(np.uint16,h['t']*3,0).astype(int);put(np.maximum.accumulate(np.r_[-1,T[:-1]])+1-T)
    A,B=take(np.uint16,h['l1'],0).astype(int),take(np.uint16,h['l2'],0).astype(int);put(np.diff(A,prepend=0))
    if len(A)==len(B) and (A==B).all():h['same']=1
    else:put(np.diff(B,prepend=0))
    h['z']=Z;d=json.dumps(h,separators=(',',':')).encode();r=os.path.relpath(f,src);open(f'{dst}/{r}','wb').write(len(d).to_bytes(4,'little')+d+b''.join(o))
def one(f):
    r=os.path.relpath(f,src);k=r.split('/')[1];q=NRM if r.endswith('_n.webp') else Q.get(k)
    if q is None:return 0
    v=NRM if r.endswith('_n.webp') else AV.get(k)
    if k=='b' and (r.split('/')[2][:2]=='m_' or r.split('/')[2][1].isdigit()):v=43
    def go():
        b=io.BytesIO();a=Image.open(f).convert('RGBA');a.save(b,'AVIF',quality=v,speed=3,max_threads=1) if v else a.save(b,'WEBP',quality=q,method=6,alpha_quality=92);return b.getvalue()
    d=cached(f,f'{v} {q} s3',go);n=os.path.getsize(f)-len(d)
    if n<=0:return 0
    open(f'{dst}/{r}','wb').write(d);return n
def gone(): # drawn sheets of monsters and people who now have real bodies
    t=open(os.path.join(src,'../src/body.js')).read();g=lambda n:re.findall(r"'(\w+)'",re.search(n+r"=new Set\(\[(.*?)\]",t,re.S).group(1))
    n=['m_'+k for k in g('FIENDS')]+['w_p'+k[1:] for k in g('FOLK') if k[0]=='r'];return {x+e for x in n for e in ('.webp','_n.webp','.json')}
if __name__=='__main__':
    G=gone()
    shutil.rmtree(dst,ignore_errors=True);shutil.copytree(src,dst,ignore=lambda d,n:[f for f in n if d.endswith('/art') and f in ('h','w') or d.endswith('/art/m') and f in G])
    with ProcessPoolExecutor() as p:print('saved',sum(p.map(one,[f for f in glob.glob(src+'/art/**/*.webp',recursive=True) if '/art/h/' not in f and '/art/w/' not in f and os.path.basename(f) not in G]))//1000,'KB')
    for f in glob.glob(src+'/art/b/*.m3'):shape(f)

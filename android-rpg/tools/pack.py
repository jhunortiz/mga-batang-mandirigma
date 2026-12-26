"""Smaller copies of the art for the APK. The Claude app on Android did not download a 35 MB file, 31 MB worked: keep the APK below 31 MB.
usage: pack.py <www> <staged www>   Reads the full-quality art and writes only the packed copy, so quality is lost once."""
import sys,os,glob,shutil,io
from concurrent.futures import ProcessPoolExecutor
from PIL import Image
src,dst=sys.argv[1:3]
AV={'h':47,'m':44,'props.webp':56,'g':48,'i':53,'s':53} # AVIF for the hero sheets (WebView 85+); the file keeps its .webp name, the browser looks at the content
Q={'h':60,'i':76,'w':78,'s':78,'m':70,'props.webp':72,'g':72}
NRM=36 # the soft light maps (_n), AVIF too
import hashlib;CACHE='/tmp/packcache';os.makedirs(CACHE,exist_ok=True)
def cached(f,tag,fn): # the same picture at the same quality is packed only once
    c=f'{CACHE}/{hashlib.sha1(open(f,"rb").read()+tag.encode()).hexdigest()}'
    if not os.path.exists(c):d=fn();open(c+'.t','wb').write(d);os.replace(c+'.t',c);return d
    return open(c,'rb').read()
def key(f):
    def go():b=io.BytesIO();Image.open(f).convert('RGB').save(b,'WEBP',lossless=True,quality=100,method=6,exact=True);return b.getvalue()
    open(dst+f[len(src):-3]+'webp','wb').write(cached(f,'key',go))
def one(f):
    r=os.path.relpath(f,src);k=r.split('/')[1];q=NRM if r.endswith('_n.webp') else Q.get(k)
    if q is None or r.endswith(('_k.webp','_s.webp')):return 0
    v=NRM if r.endswith('_n.webp') else AV.get(k)
    def go():
        b=io.BytesIO();a=Image.open(f).convert('RGBA');a.save(b,'AVIF',quality=v,speed=3,max_threads=1) if v else a.save(b,'WEBP',quality=q,method=6,alpha_quality=92);return b.getvalue()
    d=cached(f,f'{v} {q} s3',go);n=os.path.getsize(f)-len(d)
    if n<=0:return 0
    open(f'{dst}/{r}','wb').write(d);return n
if __name__=='__main__':
    shutil.rmtree(dst,ignore_errors=True);shutil.copytree(src,dst,ignore=shutil.ignore_patterns('*_k.png'))
    # the key maps need a lossless _k.webp beside each _k.png
    with ProcessPoolExecutor() as p:list(p.map(key,glob.glob(src+'/art/h/*_k.png')));print('saved',sum(p.map(one,glob.glob(src+'/art/**/*.webp',recursive=True)))//1000,'KB')

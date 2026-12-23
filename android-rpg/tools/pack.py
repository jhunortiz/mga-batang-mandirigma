"""Smaller copies of the art for the APK. The Claude app on Android did not download a 35 MB file, 31 MB worked: keep the APK below 31 MB.
usage: pack.py <www> <staged www>   Reads the full-quality art and writes only the packed copy, so quality is lost once."""
import sys,os,glob,shutil,io
from concurrent.futures import ProcessPoolExecutor
from PIL import Image
src,dst=sys.argv[1:3]
Q={'h':60,'i':76,'w':78,'s':78,'m':70,'props.webp':72,'g':72}
NRM=68 # the soft light maps (_n)
def one(f):
    r=os.path.relpath(f,src);k=r.split('/')[1];q=NRM if r.endswith('_n.webp') else Q.get(k)
    if q is None or r.endswith('_k.webp'):return 0
    b=io.BytesIO();Image.open(f).convert('RGBA').save(b,'WEBP',quality=q,method=6,alpha_quality=92);n=os.path.getsize(f)-len(b.getvalue())
    if n<=0:return 0
    open(f'{dst}/{r}','wb').write(b.getvalue());return n
if __name__=='__main__':
    shutil.rmtree(dst,ignore_errors=True);shutil.copytree(src,dst,ignore=shutil.ignore_patterns('*_k.png'))
    # the key maps need a lossless _k.webp beside each _k.png
    for f in glob.glob(src+'/art/h/*_k.png'):Image.open(f).convert('RGB').save(dst+f[len(src):-3]+'webp',lossless=True,quality=100,method=6,exact=True)
    with ProcessPoolExecutor() as p:print('saved',sum(p.map(one,glob.glob(src+'/art/**/*.webp',recursive=True)))//1000,'KB')

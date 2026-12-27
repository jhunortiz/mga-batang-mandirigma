# who is a real body already: written into body.js from the models that exist (BAD = not yet good)
cd /home/user/rpg; python3 - "$@" <<'P'
import glob,re,os,sys
B=set(sys.argv[1:]);n=[os.path.basename(f)[:-3] for f in glob.glob('www/art/b/*.m3')];s=open('src/body.js').read()
f=sorted(x[2:] for x in n if x.startswith('m_') and x not in B);p=sorted(x for x in n if re.fullmatch(r'[rn]\d+',x) and x not in B)
s=re.sub(r"FIENDS=new Set\(\[[^\]]*\]\)","FIENDS=new Set(["+','.join(f"'{x}'" for x in f)+"])",s);s=re.sub(r"FOLK=new Set\(\[[^\]]*\]\)","FOLK=new Set(["+','.join(f"'{x}'" for x in p)+"])",s);open('src/body.js','w').write(s);print(len(f),len(p),f,p)
P
bash build.sh 2>&1 | grep -i error

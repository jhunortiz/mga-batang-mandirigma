"""Keep one believable head size per hero in all views, so helmets fit: fit.py www/art/h [src]"""
import sys,json,glob,os,statistics as st
S=dict(yohann=66,sophia=64,zaina=60,rayleigh=74,henzo=72,amirah=82,chloe=80,angelica=82);med=st.median
d=sys.argv[1];src=sys.argv[2] if len(sys.argv)>2 else d
for p in sorted(glob.glob(src+'/h_*.json')):
    j=json.load(open(p));n=os.path.basename(p)[2:-5];s=S[n.rstrip('0123')]
    for r in range(5):
        F=j['f'][r*6:r*6+6];A=[(c,f) for c,f in enumerate(F) if f.get('h')]
        for c,f in A:
            h=f['h'];o=h[2];w=min(o,s)
            if r in(1,2):h[0]+=(o-w)*.47
            if r==3:h[0]+=(o-w)*.25
            if r==2 and n.startswith('chloe') and c in(0,1,2,5):h[0]+={'0':9,'1':25,'2':21,'3':23}[n[-1]]
            h[2]=w
        calm=[(c,f) for c,f in A if c in(0,1,2,5)];mx=med(f['h'][0] for c,f in calm);top=med(f['t'] for c,f in calm);lim=.64 if r>2 else .7;y0=med(f['h'][1] for c,f in calm)
        cut=max(0,y0-(top+s*lim))
        for c,f in A:
            h=f['h']
            if (c,f) in calm:h[0]=min(max(h[0],mx-9),mx+9);h[1]=min(h[1],f['t']+s*lim+3)
            else:h[1]-=cut
            h[0]=round(h[0],1);h[1]=round(h[1],1);h[3]=max(-.35,min(.35,h[3]))
    for f in j['f'][12:18]:
        if f.get('h'):f['h'][0]=round(f['h'][0]-dict(yohann=11,zaina=15).get(n[:-1],0),1)
    # long loose hair hides the width of these two heads: give them a full-size helmet that comes down to the brow
    if n[:-1] in('sophia','zaina'):
        for i,f in enumerate(j['f']):
            h=f.get('h')
            if h and h[2]<s*.9:
                k=s-h[2];h[2]=s;h[1]=round(h[1]+k*(.62 if n[0]=='s' else .4),1)
                if i//6 in(1,2):h[0]=round(h[0]-k*.18,1)
    json.dump(j,open(f'{d}/h_{n}.json','w'),separators=(',',':'))

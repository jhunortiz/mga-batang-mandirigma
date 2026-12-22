# Blender joint paths -> src/motion.json. usage: motion.py raw.json src/motion.json   (raw: blender -b --python tools/blender/yohann.py -- raw.json 64 motion)
import json,sys
m=json.load(open(sys.argv[1]));out=dict(run=[],atk=[])
for v in '01234':
    o=m[v];R=o['rest'];rt=R['root']
    def row(F):return [round(F['root'][1]-rt[1],3),round((F['head'][0]-F['root'][0])-(R['head'][0]-rt[0]),3)]+[x for q in 'LR' for n in('shin','foot') for x in (round(F[n+q][0]-F['root'][0],3),round(F[n+q][1]-R[n+q][1],3))]+[x for q in 'LR' for x in (round(F['hand'+q][0]-R['hand'+q][0],3),round(F['hand'+q][1]-R['hand'+q][1],3))]
    out['run'].append([row(F) for F in o['run']])
    # swing: hips dx, dy, then head against the hips dx, dy
    out['atk'].append([[round(F['root'][0]-rt[0],3),round(F['root'][1]-rt[1],3),round((F['head'][0]-F['root'][0])-(R['head'][0]-rt[0]),3),round((F['head'][1]-F['root'][1])-(R['head'][1]-rt[1]),3)] for F in o['atk']])
json.dump(out,open(sys.argv[2],'w'),separators=(',',':'))

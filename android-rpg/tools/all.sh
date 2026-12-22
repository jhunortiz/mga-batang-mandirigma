# cut every hero sheet that is ready
declare -A C=([yohann]=sword [zaina]=staff [rayleigh]=sling [sophia]=staff [henzo]=gun [chloe]=bow [angelica]=flask [amirah]=staff)
for h in ${1:-${!C[@]}};do for i in 0 1 2 3;do a=raw2/h_$h${i}a.png;b=raw2/h_$h${i}b.png;[ -f $a ]&&[ -f $b ]&&echo h_$h$i ${C[$h]} $a $b;done;done|xargs -P4 -L1 sh -c 'python3 tools/hero.py $0 $1 $2 $3 www/art/h|tail -1'
# head sizes: raw measurements stay in raw2/heads, the game gets the fitted ones
mkdir -p raw2/heads;for h in ${1:-${!C[@]}};do cp www/art/h/h_$h?.json raw2/heads/;done;python3 tools/fit.py www/art/h raw2/heads
python3 tools/rig.py www/art/h

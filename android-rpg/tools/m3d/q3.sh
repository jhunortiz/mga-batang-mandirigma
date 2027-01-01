# two heroes (22 steps), then four monsters or people (12 steps), and so on
cd /tmp/sg; while true; do
H="";k=0; for n in m_bangkay amirah1 henzo1 amirah2 henzo2 amirah3 henzo3 helm2; do [ -f /tmp/m3/$n.glb ] || { H="$H /tmp/m3/${n}_f.png /tmp/m3/$n.glb";k=$((k+1)); [ $k -ge 2 ] && break; }; done
L="";k=0; for f in /tmp/m3/m_tiyanak_f.png /tmp/m3/m_tiktik_f.png /tmp/m3/m_aswang_f.png $(ls -tr /tmp/m3/m_*_f.png; ls -tr /tmp/m3/n*_f.png /tmp/m3/r[0-9]*_f.png); do n=$(basename $f _f.png); [ -f /tmp/m3/$n.glb ] || case "$L m_bangkay" in *"$n"*);; *) L="$L $f /tmp/m3/$n.glb";k=$((k+1)); [ $k -ge 4 ] && break;; esac; done
[ -n "$L" ] && python3 run.py 12 $L >> queue.log 2>&1
[ -n "$H" ] && python3 run.py 22 $H >> queue.log 2>&1
sleep 5; done

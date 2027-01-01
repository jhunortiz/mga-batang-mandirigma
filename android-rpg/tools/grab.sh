# joins browser pictures into a sheet. usage: grab.sh name hash hash hash hash (the last part of each file name, quarter by quarter)
cd /home/user/rpg; k=$1; shift; F=(); for h in "$@"; do F+=("$(ls /tmp/claude-tool-results/*/*-$h.png)"); done; python3 tools/stitch.py raw4/$k.png "${F[@]}" && echo $k ok

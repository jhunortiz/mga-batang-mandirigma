# wait.sh N seconds: waits until N new models are there, then gives them bones and shows them from the side
cd /tmp/m3; touch /tmp/mark; e=$((SECONDS+$2)); while [ $(find . -maxdepth 1 -name '*.glb' -newer /tmp/mark | wc -l) -lt $1 ] && [ $SECONDS -lt $e ]; do sleep 4; done; sleep 1
L=$(find . -maxdepth 1 -name '*.glb' -newer /tmp/seen | sort); touch /tmp/seen; bash rigall.sh 2>&1 | grep points; python3 /tmp/side.py /tmp/side.jpg $L; echo $L

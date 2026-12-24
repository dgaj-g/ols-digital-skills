#!/bin/zsh
# The whole proof on the repo copy: gates, fourteen walks, help gate, frame, reload. Up to JOBS at once (default 4). Pictures and logs go to $OUT (outside the repo).
#   OUT=~/j3l10-out/final zsh ks3-dt/tools/hour-kit/client/final4.sh        ends FINAL4DONE; a walk that dies is run once more
H="${0:A:h}"; KIT="$H/.."; LES="$H/../../../platform/assets/client"; export NODE_PATH=$(npm root -g)
OUT=${OUT:-$TMPDIR/j3l10-final}; mkdir -p $OUT; L=$OUT/FINAL4.log; : > $L
node $H/gates.js > $OUT/gates.out 2>&1; tail -1 $OUT/gates.out >> $L
walk1() { local w=$1 h=$2 m=$3 d="$OUT/w$1x$2${3:+w}"; mkdir -p $d; node $KIT/walk.js $LES $w $h "a$w$h$m" $d $m > $d.out 2>&1; grep -q screens $d.out || { echo "(died, once more)" >> $d.out; node $KIT/walk.js $LES $w $h "b$w$h$m" $d $m >> $d.out 2>&1; } }
for sz in "1366 379" "1366 520" "1024 768" "1280 800" "1440 900" "1536 730" "1920 1080"; do for m in "" wrong; do
  while (( ${#jobstates} >= ${JOBS:-4} )); do sleep 0.5; done; walk1 ${sz% *} ${sz#* } "$m" & done; done; wait
for f in $OUT/w*.out; do echo "== ${f:t:r}" >> $L; cut -c1-1500 $f >> $L; done
HS=$OUT/helpset; mkdir -p $HS; for h in 379 520; do ln -sfn ../w1366x${h} $HS/1366x${h}; ln -sfn ../w1366x${h}w $HS/1366x${h}-wrong; done
echo "== help" >> $L; HCOUT=$HS node $H/helpcheck.js reuse > $OUT/help.out 2>&1; tail -8 $OUT/help.out | cut -c1-500 >> $L
echo "== frame" >> $L; node $KIT/frame.js $LES 2>&1 | tail -14 | cut -c1-300 >> $L
echo "== reload" >> $L; node $H/reload.js 2>&1 | tail -8 | cut -c1-300 >> $L
echo FINAL4DONE >> $L

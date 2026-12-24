#!/bin/zsh
# Real-speed runs of every game, up to JOBS at once (default 3: a slow frame rate is itself a fault in these games).
#   OUT=~/j3l10-out/rt zsh ks3-dt/tools/hour-kit/client/rt4.sh        ends RT4DONE
H="${0:A:h}"; export NODE_PATH=$(npm root -g); OUT=${OUT:-$TMPDIR/j3l10-rt}; mkdir -p $OUT; export PICS=$OUT
r() { local n="$1${3:+-$3}${LVL:+-L$LVL}${PAUSE:+-pause}${SIZE:+-$SIZE}"; while (( ${#jobstates} >= ${JOBS:-3} )); do sleep 0.5; done; ( LOG=300 WHO=$n PICS=$OUT/$n node $H/realtime.js $1 $2 $3 2>&1 | cut -c1-420 > $OUT/$n.log ) & }
EX=(door drop stack face luck line)
[[ -n $ONLY ]] || ONLY="core idle extras lvl pause size"
[[ $ONLY == *core* ]] && { r core 420; r core 420 miss; for g in hook lots hold pitch week; do r $g 260; done }
[[ $ONLY == *idle* ]] && { for g in hook lots hold pitch week; do r $g 260 idle; done; for g in $EX; do LVL=0 r x-$g 200 idle; done }
[[ $ONLY == *extras* ]] && { for g in $EX; do LVL=0 r x-$g 200; done; for g in week rush why; do r x-$g 200; done }
[[ $ONLY == *lvl* ]] && { for g in $EX; do LVL=3 r x-$g 240; done }
[[ $ONLY == *pause* ]] && { for g in hook lots hold pitch week x-door x-drop x-stack x-face x-luck x-line x-week x-rush x-why; do PAUSE=1 r $g 200; done }
[[ $ONLY == *size* ]] && { for g in hold week x-door x-drop x-stack x-face x-luck x-line; do SIZE=1920x1080 r $g 200; done }
wait; grep -H -v "^$" $OUT/*.log | grep -E "ENDED|LEFT|REACHED|TIMEOUT|ERROR|PAUSE" | sed 's/^.*\///'; echo RT4DONE

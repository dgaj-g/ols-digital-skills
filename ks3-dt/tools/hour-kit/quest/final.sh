#!/bin/zsh
# Every page gate for J2 L9 Query Quest, side by side. zsh ks3-dt/tools/hour-kit/quest/final.sh <results folder> [walks|rt|quick]   P=how many at once (default 5)
# quick = the gates that take seconds; walks = the help check's four walks and ten more sizes; rt = every game on real clocks. No second word = all of them.
export NODE_PATH=$(npm root -g); H=${0:A:h}; O=$1; WHAT=${2:-all}; mkdir -p $O; A=$H/../../../platform/assets/quest; export SHOTS=$O
T=$(node -p 'require("os").tmpdir()')/quest-helpcheck; J=$O/jobs-$WHAT.txt; : > $J
if [[ $WHAT == all || $WHAT == quick ]]; then
  echo "port node $H/port-gate.js\ngates node $H/gates.js\nreload node $H/reload.js\nframe node $H/../frame.js $A\nsmall node $H/small-gate.js\nstars node $H/stars-gate.js\nengine node $H/../engine-gate.js" >> $J; fi
if [[ $WHAT == all || $WHAT == walks ]]; then rm -rf $T; mkdir -p $T
  for h in 379 520; do echo "star-$h zsh $H/starwalk.sh $A $h sp$h $T/1366x$h-stars\nstar-$h-wrong zsh $H/starwalk.sh $A $h sw$h $T/1366x$h-stars-wrong wrong" >> $J; done
  for s in "1366 379 $T" "1366 520 $T" "1024 768 $O" "1280 800 $O" "1440 900 $O" "1536 730 $O" "1920 1080 $O"; do set -- ${=s}
    echo "walk-$1x$2 node $H/../walk.js $A $1 $2 p$2 $3/$1x$2\nwalk-$1x$2-wrong node $H/../walk.js $A $1 $2 w$2 $3/$1x$2-wrong wrong" >> $J; done; fi
if [[ $WHAT == all || $WHAT == rt ]]; then R="node $H/realtime.js"
  for g in hook mega dry tent lan x-gate x-snap x-more x-count x-fight x-bull x-crack x-fix x-spot x-storm x-bigtop x-lantern; do echo "rt-$g $R $g" >> $J; done
  for g in mega dry tent lan x-gate; do echo "rt-$g-pause env PAUSE=1 $R $g" >> $J; done
  for g in hook mega dry tent lan x-gate; do echo "rt-$g-big env SIZE=1920x1080 $R $g" >> $J; done
  for g in dry tent lan x-more x-gate x-storm; do echo "rt-$g-idle $R $g 400 idle" >> $J; done
  echo "rt-tent-small env SIZE=1024x768 $R tent\nrt-mega-miss $R mega 300 miss\nrt-mega-idle $R mega 150 idle" >> $J; fi
xargs -P ${P:-5} -L 1 zsh -c 'n=$1; shift; "$@" > '${(q)O}'/$n.txt 2>&1; echo "exit $?" >> '${(q)O}'/$n.txt' _ < $J
if [[ $WHAT == all || $WHAT == walks ]]; then node $H/helpcheck.js reuse > $O/helpcheck.txt 2>&1; echo "exit $?" >> $O/helpcheck.txt; fi
echo "== not clean:"; grep -L "^exit 0" $O/*.txt | grep -v jobs-; echo "FINALDONE $WHAT"

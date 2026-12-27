#!/bin/zsh
# every game part and extra, played by the help button, with every state noted: zsh recwalks.sh <outdir> [parts...]
T=${0:A:h}; O=$1; shift; mkdir -p "$O/pics"; [ -n "$CARDS" ] && mkdir -p "$CARDS"; export NODE_PATH=$(npm root -g) REC="$O" CAP=${CAP:-240}
P=($@); [ $#P = 0 ] && P=(start run1 keep1 run2 goose keep2 x-draw x-goose x-photo x-door x-up x-puffin x-ship x-tangle x-rope x-swing)
export T; cd "$T/../../../platform/assets/packet/hour"
# the extras first: they run in real time, so the short core walks fill in at the end
P=(${(M)P:#x-*} ${P:#x-*})
{ for p in $P; do echo "$p careful 1366x379 0"; echo "$p quick 1366x520 0"; echo "$p careful 1366x379 1"; done } |
 xargs -P ${J:-8} -L 1 zsh -c 'mkdir -p "$REC/pics/$0_$1_$3"; [ "$3" = 1 ] && export LOSE=1; VP=$2 node "$T/walk_game.js" "$REC/pics/$0_$1_$3" "$0" $(case $0 in  x-*) echo 1;; *) echo 3;; esac) $1 2>&1 | cut -c1-600' > "$O/log.txt"

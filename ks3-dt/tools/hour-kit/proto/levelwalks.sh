#!/bin/zsh
# the extras at one level, careful and quick: zsh levelwalks.sh <outdir> <level> [extras...]
T=${0:A:h}; O=$1; L=$2; shift 2; mkdir -p "$O/pics"; export NODE_PATH=$(npm root -g) REC="$O" LV=$L CAP=${CAP:-160}
P=($@); [ $#P = 0 ] && P=(lid cutting corridor tin flat plates bus bell hide knight flick)
export T; cd "$T/../../../platform/assets/proto/hour"
{ for p in $P; do echo "x-$p careful"; echo "x-$p quick"; done } |
 xargs -P ${J:-8} -L 1 zsh -c 'mkdir -p "$REC/pics/$0_$1"; VP=1366x379 node "$T/walk_game.js" "$REC/pics/$0_$1" "${0}:lv=${LV}" 3 $1 2>&1 | cut -c1-500' > "$O/log.txt"

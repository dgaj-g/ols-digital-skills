#!/bin/zsh
# every game part and extra, played by the help button, with every state noted: zsh recwalks.sh <outdir> [parts...]   (LOSERS=1: only the pupil who loses first)
T=${0:A:h}; O=$1; shift; mkdir -p "$O/pics"; [ -n "$CARDS" ] && mkdir -p "$CARDS"; export NODE_PATH=$(npm root -g) REC="$O" CAP=${CAP:-110}
P=($@); [ $#P = 0 ] && P=(start hunt cut post chase club x-lid x-cutting x-corridor x-tin x-flat x-plates x-bus x-bell x-hide x-knight x-flick)
export T; cd "$T/../../../platform/assets/proto/hour"
{ for p in $P; do [ -z "$LOSERS" ] && { echo "$p careful 1366x379 0"; echo "$p quick 1366x520 0"; }; echo "$p careful 1366x379 1"; done } |
 xargs -P ${J:-8} -L 1 zsh -c 'mkdir -p "$REC/pics/$0_$1_$3"; [ "$3" = 1 ] && export LOSE=1; VP=$2 node "$T/walk_game.js" "$REC/pics/$0_$1_$3" $0 3 $1 2>&1 | cut -c1-600' > "$O/log.txt"

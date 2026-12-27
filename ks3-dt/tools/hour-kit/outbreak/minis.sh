#!/bin/zsh
# minis.sh <picture folder absolute> <ids,comma> : every id at levels 0,1,2, three paces, one browser per id and pace, six at once
export NODE_PATH=$(npm root -g); T=${0:A:h}; export T; cd "$T/../../../platform/assets/outbreak/hour"; o=$1; mkdir -p $o/careful $o/quick $o/slow
for i in ${(s:,:)2}; do for p in careful quick slow; do echo "$i $p"; done; done | xargs -P 6 -L 1 zsh -c 'node "$T/mini.js" '"$o"'/$2 $1 0.1.2 $2 1 2>&1 | sed "s/^/$2 /"' z | sort -k2,2 -k4,4 > $o/scores.txt

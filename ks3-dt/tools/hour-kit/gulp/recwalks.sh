#!/bin/zsh
# zsh recwalks.sh <folder> : every part, played by the help button and played to lose first. J = how many at once.
cd "${0:a:h}"; mkdir -p "$1"; export REC="${1:a}" NODE_PATH=$(npm root -g) MS=130000
{ for p in start make spit laugh drop sneak licked inside chase scene show; do echo "help $p 1366 379"; echo "help $p 1366 520"; echo "lose $p 1366 379"; done
  for p in run sticky cake climb free; do echo "help $p 1366 379"; echo "help $p 1366 520"; echo "lose $p 1366 379"; done; } | xargs -P ${J:-5} -L 1 zsh -c 'node hand.js $1 $2 $3 $4 4 | grep -E "^(==|ERR|FAIL|STUCK)" | cut -c1-150' x

#!/bin/zsh
# zsh recwalks.sh <folder> : every part, played by the help button and played to lose first. J = how many at once. SET=all|lose|main
cd "${0:a:h}/.."; mkdir -p "$1"; export REC="${1:a}" NODE_PATH=$(npm root -g) MAX=${MAX:-150000}
M=(start street chop dare scary beat words mine poster duel trailer); X=(xscary xdare xtrailer xbeat xduel)
{ for p in $M; do echo "lose $p 4 1366 379"; done
  if [[ ${SET:-all} != lose ]]; then for p in $M; do echo "help $p 3 1366 379"; echo "help $p 3 1366 520"; done; for p in $X; do echo "help $p 3 1366 379"; done; fi; } | xargs -P ${J:-4} -L 1 zsh -c 'node tools/hand.js $1 $2 $3 $4 $5 | grep "^==" | cut -c1-220' x

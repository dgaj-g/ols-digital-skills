# helps.sh <parts…> : help-only player on each, side by side ; env as help.js
cd "$(dirname "$0")"; export NODE_PATH=$(npm root -g); O=${OUT:-${TMPDIR:-/tmp}/walter-helps}; mkdir -p "$O"
for p in "$@"; do V=1 SHOT="$O" node help.js $p > "$O/$p.txt" 2>&1 & done; wait
for p in "$@"; do tail -${N:-1} "$O/$p.txt" | cut -c1-230; grep -A3 -h HELPERR "$O/$p.txt" | cut -c1-140 | head -4; done

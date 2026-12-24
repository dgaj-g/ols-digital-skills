#!/bin/zsh
# One walk with every disc already held, so all twelve extras are played as star goes. zsh starwalk.sh <assets> <height> <name> <out> [wrong]
export EXTRAS_HAVE='{"ph":"ready","fin":1,"played":1,"won":1,"best":999,"st":0}'
exec node ${0:A:h}/../walk.js $1 1366 $2 $3 $4 ${5:+wrong}

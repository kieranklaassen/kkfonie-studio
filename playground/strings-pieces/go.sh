# Renders pieces: sh playground/strings-pieces/go.sh p01 p02 ... from the root. Leaves tmp/strings-pieces/<piece>/<piece>.wav and .mp3
root=$(pwd); T=$root/tmp/strings-pieces; [ -d $T/w ] || sh playground/strings-pieces/setup.sh
cd playground/strings-pieces
for p in "$@"; do node -e "import('./$p.mjs').then(({default:P})=>{for(const k in P.voices)if(P.voices[k].segs.length)console.log('$p',k)}).catch(e=>{console.error(e.message);process.exit(1)})"; done > $T/list || exit 1
xargs -a $T/list -P4 -L1 sh -c 'node one.mjs $0 $1 '$T'/$0/stems'
printf '%s\n' "$@" | xargs -P3 -I{} sh -c "node mix.mjs {} $T/{}/stems && mv $T/{}/stems/{}.wav $T/{}/ && ffmpeg -v error -y -i $T/{}/{}.wav -c:a libmp3lame -b:a 256k $T/{}/{}.mp3"

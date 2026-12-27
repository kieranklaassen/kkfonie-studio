# Renders a piece for strings with the devices of this checkout: sh playground/strings/run.sh [pieces/<name>.mjs], from the root.
# Leaves tmp/strings/<name>.wav; with no name it is the piece of all ways, piece.wav.
set -e
root=$(pwd); mkdir -p tmp/strings/w; cd tmp/strings; cp -r "$root"/playground/strings/*.mjs "$root"/playground/strings/pieces .
for d in string-section solo-violin solo-viola solo-cello double-bass glue-desk; do cp "$root/cpp/devices/$d/device.json" "w/$d.json"; cp "$root/src/dsp/wasm/$d.wasm" w/; done
cp "$root/playground/strings/hall.json" w/fdn-reverb.json; cp "$root/src/dsp/wasm/fdn-reverb.wasm" w/
name=piece; if [ -n "$1" ]; then export PIECE=$1; name=$(basename "$1" .mjs); fi
for v in $(node -e 'import("./piece.mjs").then((p) => console.log(Object.keys(p.voices).join(" ")))'); do node one.mjs $v stems/$name; done
node mix.mjs stems/$name $name.wav; node check.mjs | head -9

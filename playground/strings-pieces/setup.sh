# The devices of this checkout, laid where the renders look for them. From the root.
set -e
to=tmp/strings-pieces/w; mkdir -p $to
for d in string-section solo-violin solo-viola solo-cello double-bass glue-desk; do cp cpp/devices/$d/device.json $to/$d.json; cp src/dsp/wasm/$d.wasm $to/; done
cp playground/strings/hall.json $to/fdn-reverb.json; cp src/dsp/wasm/fdn-reverb.wasm $to/

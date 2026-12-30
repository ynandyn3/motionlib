#!/bin/bash
set -euo pipefail
source "$(dirname "$0")/env.sh"
./bin/pnpm install --frozen-lockfile
./bin/pnpm exec tsc --noEmit
./bin/pnpm exec node --import tsx --test engine/tests/contracts.test.ts
./bin/motionlib registry
./bin/motionlib list --json
./bin/motionlib validate --all
./bin/motionlib validate --all --fixture
for format in landscape portrait; do
  config="engine/tests/fixtures/$format.json"
  ./bin/motionlib compat --fixture --config "$config"
  ./bin/motionlib render --fixture "$config" --output "out/$format.mp4"
  probe=$("$FFPROBE" -v error -of json -select_streams v:0 -show_entries stream=width,height,nb_frames:format=duration "out/$format.mp4")
  "$NODE" --input-type=module - "$format" "$probe" <<'JS'
import assert from 'node:assert/strict';
const [format,raw]=process.argv.slice(2), data=JSON.parse(raw);
const {width,height,nb_frames}=data.streams[0];
assert.deepEqual([width,height],format==='portrait'?[1080,1920]:[1920,1080]);
assert.equal(Number(nb_frames),60);
assert.equal(Number(data.format.duration),2);
console.log(format,data);
JS
done
./bin/motionlib still --fixture engine/tests/fixtures/portrait.json --frame 29 --output out/portrait.png
"$FFPROBE" -v error -select_streams v:0 -show_entries stream=codec_name,width,height -of json out/portrait.png

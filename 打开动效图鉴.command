#!/bin/bash
set -eu
cd "$(dirname "$0")"
if curl -fsS --max-time 2 http://127.0.0.1:5176/effects/manifest.json 2>/dev/null | grep -q '"motionCommit"'; then
  open 'http://127.0.0.1:5176/#effects'
else
  exec ./bin/pnpm run web --port 5176 --strictPort --open '/#effects'
fi

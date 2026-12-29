#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
if [ "${SKIP_CLIENT:-0}" != "1" ]; then
  if [ "${LEGACY_VITE:-0}" = "1" ]; then
    npx vite build >/dev/null
    npx vite build --ssr app/ssr.tsx --outDir dist-ssr >/dev/null
    node scripts/render-static.mjs >/dev/null
    cp node_modules/maplibre-gl/dist/maplibre-gl-worker.mjs public/assets/maplibre-gl-worker.mjs
    cp node_modules/maplibre-gl/dist/maplibre-gl-shared.mjs public/assets/maplibre-gl-shared.mjs
  else
    node scripts/build-fast.mjs >/dev/null
  fi
fi
"${NIFT_BIN:-nift}" build "$@"

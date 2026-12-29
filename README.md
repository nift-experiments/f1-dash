# F1 Dash — faithful Nift migration

Independent Nift Labs experimental migration. **Unofficial and unaffiliated** with slowlydev/f1-dash; do not imply affiliation or endorsement.

- Variant: **faithful**
- Upstream: [slowlydev/f1-dash](https://github.com/slowlydev/f1-dash) at `7d566ab79e21a2a40da6f8dcd961a397cffe86a3`
- Nift: **v4.24.0** (SHA-256 `43f8c7767b05923360f1ea9abf7c6754eb75179188ad608fa379af79aa637b92`)
- Licence: AGPL-3.0-or-later

Faithful experimental migration retaining the upstream React 19 dashboard components, Rust realtime/API services and live SSE behaviour with Nift publishing the static shells and static routes.

## Architecture

See `MIGRATION.md`, `investigation/BASELINE.md`, `investigation/STATUS.md`, `investigation/KNOWN-DIVERGENCES.md` and `HANDOVER.md`. Read `AGENTS.md` before editing. This repository was initialised with `nift init --migration`.

## Reproduction

```sh
# Nift v4.24.0 is required; set NIFT_BIN if it is not on PATH.
npm ci                         # install pinned build dependencies
bash scripts/build.sh          # esbuild + PostCSS/Tailwind client/SSR/static + Nift (round two default)
# Legacy Vite pipeline: LEGACY_VITE=1 bash scripts/build.sh
python3 scripts/verify.py      # correctness checks
```

Round two adds `scripts/build-fast.mjs` (esbuild client + SSR bundles, Tailwind 4 via PostCSS, static SSR render) and accessibility fixes while retaining the React application and its behaviour.

Measurement boundaries, raw evidence and benchmark results are recorded in `docs/` and in the operation campaign workspace. Do not compare a Nift publication stage against a dynamic Next.js/Sphinx serving stage without noting the difference.

## Attribution

See `ATTRIBUTION.md`. Upstream licence texts are retained in this repository.

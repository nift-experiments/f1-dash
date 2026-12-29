# Known divergences

Faithful experimental migration retaining the upstream React 19 dashboard components, Rust realtime/API services and live SSE behaviour with Nift publishing the static shells and static routes.

Documented divergences:
- Nift publishes static pages and shells; live data still requires an authorised data service (retained upstream backend or synthetic fixture server for testing).
- Upstream theme-specific JavaScript/CSS is replaced by a smaller shared Nift publication shell; article/documentation content, anchors, signatures, code examples and links are preserved and verified.
- Any additional divergence discovered during verification is recorded here with inherited/migration classification. Upstream inherited issues are not presented as migration-induced regressions.
- Round two fast build (`scripts/build-fast.mjs`): local SVG assets are inlined as data URIs and the esbuild client bundle is larger than the Vite bundle (2.31 MB vs 1.84 MB). Functional browser checks and verification pass; rendered accessibility contrast/labels are improved. Set `LEGACY_VITE=1` to reproduce the round-one Vite pipeline.

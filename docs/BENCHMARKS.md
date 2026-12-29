# Benchmark summary — F1 Dash faithful

## Round two (primary) — Operation 1.80 optimisation

Linode g8-dedicated-16-4 (4 dedicated vCPU, 16 GiB, us-sea), Nift v4.24.0, Node 22.24.0.

- Complete cold faithful publication with the esbuild + PostCSS/Tailwind client/SSR/static pipeline (`scripts/build-fast.mjs`, default `scripts/build.sh`): **0.856 s median** (range 0.848-0.867 s; client/SSR/static 0.871 s + Nift 0.013 s in the stage trace), ~? RSS from evidence, beating the 1.80 s pit-stop benchmark. Legacy Vite pipeline retained under `LEGACY_VITE=1`: 5.736 s median (Vite client/SSR dominated), matching the round-one diagnosis.
- Component edit through the fast pipeline: 0.866 s. Nift-only full render 13.1 ms (10 runs); no-op 13.2 ms; targeted dashboard 13.2 ms; content edit 13.0 ms; template edit 13.2 ms.
- Browser fixture checks: 23/23 pass with the fast bundle (connect, session, 20 drivers, live lap/race-control updates, delay sync/resume, map SVG, standings, track map, weather, reconnect, mobile overflow, console errors).
- Accessibility fixes: WCAG AA readable team colours, underline links, skip-link/focusable regions and control labels. Axe WCAG 2.1 AA: **0 violations** on `/`, `/dashboard/`, `/dashboard/settings/` (round one had inherited contrast/link/button-name defects). Lighthouse `/dashboard/`: performance 42, accessibility **98** (round one 92), best-practices 100, SEO 100.
- Output 94 files / 4,787,978 bytes; client `app.js` 2,309,468 bytes, `app.css` 107,064 bytes. Fast pipeline inlines local SVG assets as data URIs (HTML differences from Vite are asset encoding only; browser/functional checks pass); bundle is larger than the 1.84 MB Vite bundle, a documented trade-off for the 6.7x faster build.
- Agent sibling remains 13.2 ms complete publication / 1.82 MB output; Lighthouse 84 performance / 100 accessibility.
- Evidence: `benchmarks/r2-f1dash.json`, `r2-a11y.json`, `r2-lighthouse.json`, `verification/browser-report.json`.

## Round one (historical archive)


Linode g8-dedicated-16-4 (4 vCPU, 16 GiB, us-sea), Nift v4.24.0 (SHA-256 43f8c776...b92), Node 22.24.0.

- Upstream Next.js 16.5 clean build (median of 3): 14.43 s, 1,013 MiB peak tree RSS, ~137 MiB `.next`; dynamic server routes, not static publication.
- Faithful complete cold publication: 6.27 s (Vite client 5.46 s + SSR 0.58 s + static render 0.20 s + asset copy + Nift 0.014 s), 804 MiB tree RSS.
- Nift-only full render (9 routes): 13.2 ms median (10 runs), 1.56 MiB tree RSS; no-op 13.2 ms; content edit 13.8 ms; template edit 13.7 ms; targeted dashboard 13.6 ms; add/remove ~14 ms.
- Component edit complete pipeline: 6.32 s (Vite 5.51 s + SSR 0.57 s + render 0.21 s + Nift 0.013 s) — bundler dominates; Nift HTML unchanged.
- Output: 98 files, 4,370,568 bytes. Retained Rust backend built unmodified: `cargo build --release` 96.5 s, 1,236 MiB tree RSS; `/api/health` HTTP 200; api/realtime binaries 14.75/13.14 MB.
- Browser fixture checks: 23/23 pass. Lighthouse `/dashboard/`: performance 43, accessibility 92, best-practices 100, SEO 100; axe finds inherited upstream contrast/link/button-name defects in retained React/Tailwind UI.
- Complete publication 6.27 s does not beat 1.80 s; Nift-only render 13 ms does. Complete incremental content/template publication is ~14 ms (assets unchanged).
- Infrastructure: shared Linode instance, $0.21/h, 3.765 h, estimated **$0.79** total campaign compute; instance deleted, no volumes. Evidence in `benchmarks/` and `verification/`.

## Round three

- Faithful complete cold **0.809 s** median (0.794–0.813 s); route-split initial `/` JS **402 KB raw / 138 KB gzip / 133 KB brotli** (was 2.31 MB raw / 644 KB gzip); app.js 229 KB raw / 74 KB gzip; all client assets 2.47 MB raw / 681 KB brotli.
- Build script precompresses gzip/brotli and lazy-loads routes/MapLibre CSS; 23/23 browser checks pass; axe-zero; Lighthouse home 100, dashboard performance **73** (was 42), accessibility 98; settings performance 56, LCP 6.1 s, TBT 10 ms.
- Evidence: benchmarks/r3-f1dash.json, benchmarks/r3-lighthouse.json, verification/r3-a11y-summary.json.

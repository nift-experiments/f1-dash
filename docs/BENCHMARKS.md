# Benchmark summary — F1 Dash faithful

Linode g8-dedicated-16-4 (4 vCPU, 16 GiB, us-sea), Nift v4.24.0 (SHA-256 43f8c776...b92), Node 22.24.0.

- Upstream Next.js 16.5 clean build (median of 3): 14.43 s, 1,013 MiB peak tree RSS, ~137 MiB `.next`; dynamic server routes, not static publication.
- Faithful complete cold publication: 6.27 s (Vite client 5.46 s + SSR 0.58 s + static render 0.20 s + asset copy + Nift 0.014 s), 804 MiB tree RSS.
- Nift-only full render (9 routes): 13.2 ms median (10 runs), 1.56 MiB tree RSS; no-op 13.2 ms; content edit 13.8 ms; template edit 13.7 ms; targeted dashboard 13.6 ms; add/remove ~14 ms.
- Component edit complete pipeline: 6.32 s (Vite 5.51 s + SSR 0.57 s + render 0.21 s + Nift 0.013 s) — bundler dominates; Nift HTML unchanged.
- Output: 98 files, 4,370,568 bytes. Retained Rust backend built unmodified: `cargo build --release` 96.5 s, 1,236 MiB tree RSS; `/api/health` HTTP 200; api/realtime binaries 14.75/13.14 MB.
- Browser fixture checks: 23/23 pass. Lighthouse `/dashboard/`: performance 43, accessibility 92, best-practices 100, SEO 100; axe finds inherited upstream contrast/link/button-name defects in retained React/Tailwind UI.
- Complete publication 6.27 s does not beat 1.80 s; Nift-only render 13 ms does. Complete incremental content/template publication is ~14 ms (assets unchanged).
- Infrastructure: shared Linode instance, $0.21/h, 3.765 h, estimated **$0.79** total campaign compute; instance deleted, no volumes. Evidence in `benchmarks/` and `verification/`.

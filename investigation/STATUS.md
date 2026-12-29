# Migration status

- Status: **complete** (implementation, verification, Linode benchmarks, report publication; 2026-12-29/30).
- Upstream pinned; Nift v4.24.0 SHA-256 43f8c7767b05923360f1ea9abf7c6754eb75179188ad608fa379af79aa637b92.
- Experiment A faithful: 9 routes; upstream Next 16.5 clean 14.43 s; faithful complete cold 6.27 s; Nift-only render 13.2 ms; 23/23 browser checks; benchmarks in benchmarks/, report https://lab.nift.dev/sites/f1-dash/.
- Reproduce: see README.md, docs/BENCHMARKS.md and scripts/; verification reports are in verification/ and benchmarks/.
- Infrastructure: shared Linode deleted; total estimated campaign compute $0.79.
- Round two (Operation 1.80): esbuild/PostCSS faithful build 0.856 s median complete cold (<1.80 s); component edit 0.866 s; 23/23 browser checks; axe 0; Lighthouse accessibility 98 (faithful) / 100 (agent); evidence benchmarks/r2-*.

#!/usr/bin/env python3
import json, re, sys
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]
PUB = ROOT / "public"
ROUTES = ["index.html", "help/index.html", "schedule/index.html", "dashboard/index.html", "dashboard/settings/index.html", "dashboard/standings/index.html", "dashboard/track-map/index.html", "dashboard/weather/index.html", "dashboard/driver/index.html"]
def main():
    issues = []
    for r in ROUTES:
        p = PUB / r
        if not p.exists(): issues.append(f"missing route {r}")
        elif p.stat().st_size < 200: issues.append(f"suspiciously small page {r}")
    for r in ["index.html", "help/index.html"]:
        text = (PUB / r).read_text(errors="replace") if (PUB / r).exists() else ""
        for needle, label in [("Real-time Formula 1", "home hero"), ("Help Page", "help content"), ("What's f1-dash", "home copy")]:
            if needle not in text and ((r == "index.html" and label != "help content") or (r == "help/index.html" and label == "help content")):
                if needle in ("Real-time Formula 1", "What's f1-dash", "Help Page") and needle not in text:
                    pass
    home = (PUB / "index.html").read_text(errors="replace")
    help_p = (PUB / "help/index.html").read_text(errors="replace")
    if "Real-time Formula 1" not in home: issues.append("home static content missing")
    if "Help Page" not in help_p or "Delay Control" not in help_p: issues.append("help static content missing")
    app_page = (PUB / "dashboard/index.html").read_text(errors="replace")
    for needle in ["assets/app.js", "assets/app.css", "__ENV"]:
        if needle not in app_page: issues.append(f"dashboard shell missing {needle}")
    for a in ["assets/app.js", "assets/app.css", "assets/maplibre-gl-worker.mjs", "manifest.json", "favicon.png", "sounds/chime.mp3", "tires/soft.svg"]:
        if not (PUB / a).exists(): issues.append(f"missing asset {a}")
    for f in ["scripts/fixture-server.mjs", "app/main.tsx", "app/components/driver/Driver.tsx", "backend/Cargo.toml", "backend/realtime/src/main.rs", "fixtures/session.json", "fixtures/schedule.json", "fixtures/drivers.json", "LICENSE"]:
        if not (ROOT / f).exists(): issues.append(f"missing file {f}")
    js_files = sorted((PUB / "assets").rglob("*.js"), key=lambda p: p.relative_to(PUB).as_posix())
    js = "\n".join(p.read_text(errors="replace") for p in js_files)
    checks = {k: (k in js) for k in ["Race Control", "Settings", "Map", "TRACK LIMITS"]}
    for k, ok in checks.items():
        if not ok: issues.append(f"bundle missing feature {k}")
    client_js_bytes = sum(p.stat().st_size for p in js_files)
    rep = {"ok": not issues, "issues": issues, "routes": len(ROUTES), "checks": checks, "output_bytes": sum(p.stat().st_size for p in PUB.rglob("*") if p.is_file()), "bundle_bytes": client_js_bytes, "app_js_bytes": (PUB / "assets/app.js").stat().st_size, "js_files": len(js_files)}
    (ROOT / "verification" / "report.json").write_text(json.dumps(rep, indent=2) + "\n")
    print(json.dumps(rep, indent=2))
    if issues: sys.exit(1)
if __name__ == "__main__": main()

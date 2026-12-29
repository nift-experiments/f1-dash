#!/usr/bin/env node
// Fast faithful build: esbuild for client + SSR and Tailwind 4 via PostCSS.
import { build, transform } from "esbuild";
import postcss from "postcss";
import tailwind from "@tailwindcss/postcss";
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const t0 = performance.now();
const env = {
  NODE_ENV: "production",
  SKIP_ENV_VALIDATION: "1",
  API_URL: "http://localhost:4001",
  NEXT_PUBLIC_LIVE_URL: "http://localhost:4000",
  version: "4.0.7",
};
const define = { "process.env": JSON.stringify(env) };
const exts = ["", ".tsx", ".ts", ".jsx", ".js", ".mjs", ".json"];
function resolvePath(base) {
  for (const ext of exts) {
    const p = base + ext;
    if (fs.existsSync(p) && fs.statSync(p).isFile()) return p;
  }
  for (const ext of exts) {
    const p = path.join(base, "index" + ext);
    if (fs.existsSync(p) && fs.statSync(p).isFile()) return p;
  }
  return null;
}
function aliasPlugin(cssFiles) {
  const aliases = [
    [/^next\/image$/, path.join(root, "shims/next-image.tsx")],
    [/^next\/link$/, path.join(root, "shims/next-link.tsx")],
    [/^next\/navigation$/, path.join(root, "shims/next-navigation.ts")],
    [/^next\/script$/, path.join(root, "shims/next-script.tsx")],
    [/^next\/server$/, path.join(root, "shims/next-server.ts")],
  ];
  return {
    name: "f1dash-alias-css",
    setup(b) {
      b.onResolve({ filter: /^next\/(image|link|navigation|script|server)$/ }, (args) => {
        for (const [re, target] of aliases) if (re.test(args.path)) return { path: target };
        return null;
      });
      b.onResolve({ filter: /^@\// }, (args) => {
        const p = resolvePath(path.join(root, "app", args.path.slice(2)));
        return p ? { path: p } : null;
      });
      b.onResolve({ filter: /^public\// }, (args) => {
        const p = resolvePath(path.join(root, args.path));
        return p ? { path: p } : null;
      });
      b.onLoad({ filter: /\.css$/ }, (args) => {
        cssFiles.add(args.path);
        return { contents: "", loader: "css" };
      });
    },
  };
}
const loader = { ".svg": "dataurl", ".png": "dataurl", ".jpg": "dataurl", ".jpeg": "dataurl", ".webp": "dataurl", ".gif": "dataurl", ".woff": "dataurl", ".woff2": "dataurl", ".ttf": "dataurl" };
const common = { bundle: true, jsx: "automatic", define, loader, logLevel: "silent", legalComments: "none" };

// Client JS
const clientCss = new Set();
const assetsDir = path.join(root, "public", "assets");
fs.rmSync(assetsDir, { recursive: true, force: true });
fs.mkdirSync(assetsDir, { recursive: true });
await build({ ...common, entryPoints: [path.join(root, "app/main.tsx")], outfile: path.join(assetsDir, "app.js"),
  format: "esm", platform: "browser", target: ["es2020"], minify: true, plugins: [aliasPlugin(clientCss)] });
const tClient = performance.now();

// CSS: Tailwind for globals.css, plain copy for library CSS (maplibre).
let combined = "";
for (const file of clientCss) {
  const raw = fs.readFileSync(file, "utf8");
  if (raw.includes('@import "tailwindcss"') || raw.includes("@import 'tailwindcss'")) {
    const res = await postcss([tailwind({ base: root })]).process(raw, { from: file });
    combined += res.css + "\n";
  } else {
    combined += raw + "\n";
  }
}
const minCss = await transform(combined, { loader: "css", minify: true });
fs.writeFileSync(path.join(assetsDir, "app.css"), minCss.code);
const tCss = performance.now();

// Copy maplibre worker modules referenced by app.js via import.meta.url.
for (const f of ["maplibre-gl-worker.mjs", "maplibre-gl-shared.mjs"]) {
  fs.copyFileSync(path.join(root, "node_modules/maplibre-gl/dist", f), path.join(assetsDir, f));
}

// SSR bundle
fs.mkdirSync(path.join(root, "dist-ssr"), { recursive: true });
fs.writeFileSync(path.join(root, "dist-ssr/package.json"), '{"type":"module"}\n');
await build({ ...common, entryPoints: [path.join(root, "app/ssr.tsx")], outfile: path.join(root, "dist-ssr/app.js"),
  format: "esm", platform: "node", target: ["node20"], minify: false, packages: "external", plugins: [aliasPlugin(new Set())] });
const tSsr = performance.now();

// Static HTML render
const r = spawnSync(process.execPath, ["scripts/render-static.mjs"], { cwd: root, encoding: "utf8" });
if (r.status !== 0) { process.stderr.write(r.stderr || r.stdout); process.exit(r.status || 1); }
const tEnd = performance.now();
const report = {
  ok: true,
  seconds: Number(((tEnd - t0) / 1000).toFixed(3)),
  stages: {
    client_js: Number(((tClient - t0) / 1000).toFixed(3)),
    css: Number(((tCss - tClient) / 1000).toFixed(3)),
    ssr: Number(((tSsr - tCss) / 1000).toFixed(3)),
    render_static: Number(((tEnd - tSsr) / 1000).toFixed(3)),
  },
  bytes: {
    app_js: fs.statSync(path.join(assetsDir, "app.js")).size,
    app_css: fs.statSync(path.join(assetsDir, "app.css")).size,
    ssr_js: fs.statSync(path.join(root, "dist-ssr/app.js")).size,
  },
  css_inputs: [...clientCss].map((p) => path.relative(root, p)),
};
console.log(JSON.stringify(report));

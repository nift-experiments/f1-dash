#!/usr/bin/env node
// Fast faithful build: esbuild for client + SSR and Tailwind 4 via PostCSS.
import { build, transform } from "esbuild";
import postcss from "postcss";
import tailwind from "@tailwindcss/postcss";
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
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
const define = {
  "process.env": JSON.stringify(env),
  "process.env.SKIP_ENV_VALIDATION": JSON.stringify(env.SKIP_ENV_VALIDATION),
};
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
        return { contents: "", loader: "empty" };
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
const clientResult = await build({
  ...common,
  entryPoints: [path.join(root, "app/main.tsx")],
  outdir: assetsDir,
  entryNames: "app",
  chunkNames: "[name]-[hash]",
  format: "esm",
  platform: "browser",
  target: ["es2020"],
  minify: true,
  splitting: true,
  treeShaking: true,
  metafile: true,
  plugins: [aliasPlugin(clientCss)],
});
const tClient = performance.now();

// CSS: Tailwind for globals.css, plain copy for library CSS (maplibre).
const cssBuckets = { app: "", maplibre: "" };
for (const file of clientCss) {
  const raw = fs.readFileSync(file, "utf8");
  if (raw.includes('@import "tailwindcss"') || raw.includes("@import 'tailwindcss'")) {
    const res = await postcss([tailwind({ base: root })]).process(raw, { from: file });
    cssBuckets.app += res.css + "\n";
  } else if (file.includes(`${path.sep}maplibre-gl${path.sep}`)) {
    cssBuckets.maplibre += raw + "\n";
  } else {
    cssBuckets.app += raw + "\n";
  }
}
const minCss = await transform(cssBuckets.app, { loader: "css", minify: true });
fs.writeFileSync(path.join(assetsDir, "app.css"), minCss.code);
if (cssBuckets.maplibre) {
  const minMapCss = await transform(cssBuckets.maplibre, { loader: "css", minify: true });
  fs.writeFileSync(path.join(assetsDir, "maplibre.css"), minMapCss.code);
}
const tCss = performance.now();

// Copy maplibre worker modules referenced by app.js via import.meta.url.
for (const f of ["maplibre-gl-worker.mjs", "maplibre-gl-shared.mjs"]) {
  fs.copyFileSync(path.join(root, "node_modules/maplibre-gl/dist", f), path.join(assetsDir, f));
}

function listClientAssets(dir) {
  const files = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...listClientAssets(full));
    else if (/\.(?:js|mjs|css)$/.test(entry.name) && !/\.(?:gz|br)$/.test(entry.name)) files.push(full);
  }
  return files.sort();
}

const compress = (data, kind, options) =>
  new Promise((resolve, reject) => {
    zlib[kind](data, options, (err, buf) => (err ? reject(err) : resolve(buf)));
  });
const compressionPromise = Promise.all(
  listClientAssets(assetsDir).map(async (abs) => {
    const data = fs.readFileSync(abs);
    const [gzip, brotli] = await Promise.all([
      compress(data, "gzip", { level: 9 }),
      compress(data, "brotliCompress", { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 5 } }),
    ]);
    return { abs, data, gzip, brotli };
  }),
).then((compressedAssets) => {
  const assetReport = {};
  let totalClientRaw = 0;
  let totalClientGzip = 0;
  let totalClientBrotli = 0;
  for (const { abs, data, gzip, brotli } of compressedAssets) {
    const rel = path.relative(root, abs).split(path.sep).join("/");
    fs.writeFileSync(abs + ".gz", gzip);
    fs.writeFileSync(abs + ".br", brotli);
    assetReport[rel] = { raw: data.length, gzip: gzip.length, brotli: brotli.length };
    totalClientRaw += data.length;
    totalClientGzip += gzip.length;
    totalClientBrotli += brotli.length;
  }
  return { assetReport, totalClientRaw, totalClientGzip, totalClientBrotli };
});

function metaRel(p) {
  return path.relative(root, path.resolve(root, p)).split(path.sep).join("/");
}

const outputsByRel = new Map();
const inputToOutputs = new Map();
for (const [outPath, info] of Object.entries(clientResult.metafile.outputs)) {
  if (!outPath.endsWith(".js")) continue;
  const rel = metaRel(outPath);
  outputsByRel.set(rel, info);
  for (const input of Object.keys(info.inputs || {})) {
    const inp = metaRel(input);
    if (!inputToOutputs.has(inp)) inputToOutputs.set(inp, new Set());
    inputToOutputs.get(inp).add(rel);
  }
}

function staticClosure(startRel, seen = new Set()) {
  if (seen.has(startRel) || !outputsByRel.has(startRel)) return seen;
  seen.add(startRel);
  const info = outputsByRel.get(startRel);
  for (const imp of info.imports || []) {
    if (imp.kind === "import-statement") staticClosure(metaRel(imp.path), seen);
  }
  return seen;
}

function outputsForModule(modulePath) {
  const found = new Set();
  for (const [input, outputs] of inputToOutputs) {
    if (input === modulePath || input.endsWith("/" + modulePath)) {
      for (const out of outputs) found.add(out);
    }
  }
  return found;
}

const routeModules = {
  "/": ["app/app/(nav)/page.tsx"],
  "/help/": ["app/app/(nav)/help/page.tsx"],
  "/schedule/": ["app/app/(nav)/schedule/page.tsx"],
  "/dashboard/": ["app/app/dashboard/layout.tsx", "app/app/dashboard/page.tsx"],
  "/dashboard/settings/": ["app/app/dashboard/layout.tsx", "app/app/dashboard/settings/page.tsx"],
  "/dashboard/standings/": ["app/app/dashboard/layout.tsx", "app/app/dashboard/standings/page.tsx"],
  "/dashboard/track-map/": ["app/app/dashboard/layout.tsx", "app/app/dashboard/track-map/page.tsx"],
  "/dashboard/weather/": ["app/app/dashboard/layout.tsx", "app/app/dashboard/weather/page.tsx"],
  "/dashboard/driver/": ["app/app/dashboard/layout.tsx"],
};
const entryRel = metaRel(path.join(assetsDir, "app.js"));

// SSR bundle
fs.mkdirSync(path.join(root, "dist-ssr"), { recursive: true });
fs.writeFileSync(path.join(root, "dist-ssr/package.json"), '{"type":"module"}\n');
await build({ ...common, entryPoints: [path.join(root, "app/ssr.tsx")], outfile: path.join(root, "dist-ssr/app.js"),
  format: "esm", platform: "node", target: ["node20"], minify: false, packages: "external", plugins: [aliasPlugin(new Set())] });
const tSsr = performance.now();

// Static HTML render
const r = spawnSync(process.execPath, ["scripts/render-static.mjs"], { cwd: root, encoding: "utf8" });
if (r.status !== 0) { process.stderr.write(r.stderr || r.stdout); process.exit(r.status || 1); }
const tRender = performance.now();

const { assetReport, totalClientRaw, totalClientGzip, totalClientBrotli } = await compressionPromise;
const routesJs = {};
for (const [route, modules] of Object.entries(routeModules)) {
  const files = staticClosure(entryRel);
  for (const mod of modules) {
    for (const out of outputsForModule(mod)) {
      for (const dep of staticClosure(out)) files.add(dep);
    }
  }
  const sorted = [...files].sort();
  const sizes = { raw: 0, gzip: 0, brotli: 0 };
  for (const file of sorted) {
    const info = assetReport[file];
    if (!info) continue;
    sizes.raw += info.raw;
    sizes.gzip += info.gzip;
    sizes.brotli += info.brotli;
  }
  routesJs[route] = { files: sorted, ...sizes };
}
const tEnd = performance.now();
const report = {
  ok: true,
  seconds: Number(((tEnd - t0) / 1000).toFixed(3)),
  stages: {
    client_js: Number(((tClient - t0) / 1000).toFixed(3)),
    css: Number(((tCss - tClient) / 1000).toFixed(3)),
    ssr: Number(((tSsr - tCss) / 1000).toFixed(3)),
    render_static: Number(((tRender - tSsr) / 1000).toFixed(3)),
    assets: Number(((tEnd - tRender) / 1000).toFixed(3)),
  },
  bytes: {
    app_js: fs.statSync(path.join(assetsDir, "app.js")).size,
    app_css: fs.statSync(path.join(assetsDir, "app.css")).size,
    maplibre_css: fs.existsSync(path.join(assetsDir, "maplibre.css")) ? fs.statSync(path.join(assetsDir, "maplibre.css")).size : 0,
    ssr_js: fs.statSync(path.join(root, "dist-ssr/app.js")).size,
    client_assets_raw: totalClientRaw,
    client_assets_gzip: totalClientGzip,
    client_assets_brotli: totalClientBrotli,
  },
  sizes: assetReport,
  initial_route_js: { route: "/", ...routesJs["/"] },
  routes_js: routesJs,
  css_inputs: [...clientCss].map((p) => path.relative(root, p)),
};
console.log(JSON.stringify(report));

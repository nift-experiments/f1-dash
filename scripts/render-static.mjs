import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const root = resolve(process.cwd());
const mod = await import(pathToFileURL(resolve(root, "dist-ssr/app.js")).href + `?t=${Date.now()}`);
for (const [route, file] of [["/", "content/index.html"], ["/help", "content/help/index.html"]]) {
  const html = mod.renderRoute(route);
  writeFileSync(resolve(root, file), html + "\n");
  console.log(route, html.length);
}

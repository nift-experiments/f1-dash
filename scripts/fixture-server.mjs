// Offline fixture server implementing the same HTTP/SSE endpoints as the
// retained f1-dash Rust realtime/api services, using recorded synthetic data.
import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const port = Number(process.env.FIXTURE_PORT || 4000);
const root = resolve(process.cwd());
const fixture = JSON.parse(readFileSync(resolve(root, "fixtures/session.json"), "utf8"));
const schedule = JSON.parse(readFileSync(resolve(root, "fixtures/schedule.json"), "utf8"));
const drivers = JSON.parse(readFileSync(resolve(root, "fixtures/drivers.json"), "utf8"));
const clients = new Set();
let state = fixture.initial;
let updateIndex = 0;
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "GET, OPTIONS", "Access-Control-Allow-Headers": "*" };

const server = createServer((req, res) => {
  const url = new URL(req.url, "http://localhost");
  const json = (obj, status = 200) => { res.writeHead(status, { "Content-Type": "application/json", ...cors }); res.end(JSON.stringify(obj)); };
  if (req.method === "OPTIONS") { res.writeHead(204, cors); return res.end(); }
  if (url.pathname === "/api/health") return json({ success: true });
  if (url.pathname === "/api/drivers") return json(drivers);
  if (url.pathname === "/api/schedule") return json(schedule);
  if (url.pathname === "/api/schedule/next") return json(schedule.find((r) => !r.over) || schedule[schedule.length - 1]);
  if (url.pathname === "/api/current") return json(state);
  if (url.pathname === "/api/connections") return json({ connections: clients.size });
  if (url.pathname === "/api/realtime") {
    res.writeHead(200, { "Content-Type": "text/event-stream", "Cache-Control": "no-cache", Connection: "keep-alive", ...cors });
    res.write(`event: initial\ndata: ${JSON.stringify(fixture.initial)}\n\n`);
    clients.add(res);
    req.on("close", () => clients.delete(res));
    return;
  }
  json({ error: "not found" }, 404);
});

setInterval(() => {
  if (!clients.size) return;
  const update = fixture.updates[updateIndex % fixture.updates.length];
  updateIndex++;
  const data = `event: update\ndata: ${JSON.stringify(update)}\n\n`;
  for (const c of clients) c.write(data);
}, Number(process.env.FIXTURE_INTERVAL_MS || 500));

server.listen(port, "127.0.0.1", () => console.log(`f1-dash fixture server on http://127.0.0.1:${port} (SSE /api/realtime)`));

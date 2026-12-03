import { createReadStream, existsSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, normalize, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = resolve(fileURLToPath(new URL("../..", import.meta.url)));
const root = join(repoRoot, "dist");
const base = (process.env.PLAYWRIGHT_BASE ?? "/par2play-demo").replace(/\/$/, "");
const port = Number(process.env.PORT ?? 4190);

const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json",
  ".ttf": "font/ttf",
  ".ico": "image/x-icon",
  ".png": "image/png",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
};

function fileFor(pathname) {
  const rel = pathname === base ? "/" : pathname.startsWith(`${base}/`) ? pathname.slice(base.length) : null;
  if (rel === null) return null;
  const candidates = rel.endsWith("/") ? [join(rel, "index.html")] : [rel, `${rel}.html`, join(rel, "index.html")];
  for (const candidate of candidates) {
    const file = normalize(join(root, candidate));
    if (!file.startsWith(root)) continue;
    if (existsSync(file) && statSync(file).isFile()) return file;
  }
  return null;
}

createServer((request, response) => {
  const url = new URL(request.url ?? "/", `http://127.0.0.1:${port}`);
  const file = fileFor(decodeURIComponent(url.pathname));
  if (!file) {
    response.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
    response.end("not found");
    return;
  }
  response.writeHead(200, { "content-type": types[extname(file)] ?? "application/octet-stream" });
  createReadStream(file).pipe(response);
}).listen(port, "127.0.0.1", () => {
  console.log(`preview http://127.0.0.1:${port}${base}/`);
});

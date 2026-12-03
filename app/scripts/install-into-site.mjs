import { cpSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const appRoot = resolve(here, "..");
const repoRoot = resolve(appRoot, "..");
const exportDir = join(appRoot, "dist");
const targetDir = join(repoRoot, "dist", "app");
const base = (process.env.EXPO_BASE_URL ?? "/par2play-demo/app").replace(/\/+$/, "");

const indexPath = join(exportDir, "index.html");
const html = readFileSync(indexPath, "utf8");
if (!html.includes(base)) {
  throw new Error(`Exported index.html is missing base path ${base}. Re-export with EXPO_BASE_URL=${base}`);
}

let patched = html
  .replace(/<html(?![^>]*\blang=)/, '<html lang="en"')
  .replace(
    /<meta name="viewport"[^>]*>/,
    '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />',
  );
if (!patched.includes("data-par2play-shell")) {
  patched = patched.replace(
    "</head>",
    '<style data-par2play-shell>html,body,#root{background:#F0F4F8;color:#071428}</style></head>',
  );
}

writeFileSync(indexPath, patched);
rmSync(targetDir, { recursive: true, force: true });
mkdirSync(join(repoRoot, "dist"), { recursive: true });
cpSync(exportDir, targetDir, { recursive: true });

for (const route of routes(join(appRoot, "app"))) {
  const folder = join(targetDir, route);
  mkdirSync(folder, { recursive: true });
  writeFileSync(join(folder, "index.html"), patched);
  console.log("spa", `${base}/${route}/`);
}

console.log("installed", targetDir);

function routes(dir, prefix = "") {
  const found = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith(".") || entry.name === "_layout.tsx" || entry.name.startsWith("+")) continue;
    if (entry.isDirectory()) {
      const nextPrefix = entry.name.startsWith("(") ? prefix : join(prefix, entry.name);
      found.push(...routes(join(dir, entry.name), nextPrefix));
      continue;
    }
    if (!entry.name.endsWith(".tsx") || entry.name === "index.tsx") continue;
    found.push(join(prefix, entry.name.replace(/\.tsx$/, "")));
  }
  return found;
}

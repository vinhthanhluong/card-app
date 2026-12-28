/**
 * Build CSS riêng của từng theme thiệp (npm run css:card, css:card:watch).
 * Tự tìm file, thêm theme / loại thiệp mới không phải sửa lệnh:
 *   src/cards/<type>/<theme>/styles.scss  → public/cards/<type>/css/<theme>.css
 *   src/cards/<type>/common/<name>.scss   → public/cards/<type>/css/<name>.css  (file không bắt đầu bằng "_")
 * Thêm --watch để build lại khi sửa.
 */
import { spawn } from "node:child_process";
import { existsSync, readdirSync } from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const cards = path.join(root, "src/cards");
const dirs = (p) => readdirSync(p, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name);

const pairs = [];
for (const type of dirs(cards)) {
  if (type === "shared") continue;
  const out = `public/cards/${type}/css`;
  for (const dir of dirs(path.join(cards, type))) {
    const base = `src/cards/${type}/${dir}`;
    if (dir === "common") {
      for (const f of readdirSync(path.join(root, base))) {
        if (f.endsWith(".scss") && !f.startsWith("_")) pairs.push(`${base}/${f}:${out}/${f.replace(/\.scss$/, ".css")}`);
      }
    } else if (existsSync(path.join(root, base, "styles.scss"))) {
      pairs.push(`${base}/styles.scss:${out}/${dir}.css`);
    }
  }
}

const args = [
  ...(process.argv.includes("--watch") ? ["--watch"] : []),
  "--no-source-map",
  "--style=compressed",
  // SCSS chuyển từ theme WP cũ (theme 1/2) dùng cú pháp cũ
  "--silence-deprecation=if-function",
  "--silence-deprecation=slash-div",
  "--silence-deprecation=import",
  ...pairs,
];
console.log(`css:card → ${pairs.map((p) => p.split(":")[1]).join(", ")}`);
const sass = spawn(path.join(root, "node_modules/.bin/sass"), args, { cwd: root, stdio: "inherit" });
sass.on("exit", (code) => process.exit(code ?? 1));

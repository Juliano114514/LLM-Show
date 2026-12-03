import fs from "node:fs/promises";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, "../..");
const require = createRequire(path.join(repo, "workplace/LLM-show-classic/tools/.deps/package.json"));
const sharp = require("sharp");
const jobs = JSON.parse(await fs.readFile(process.argv[2], "utf8"));

for (const job of jobs) {
  const { source, target, width, height, density, offsetX, offsetY, canvas } = job;
  let png = sharp(source, { density, unlimited: false })
    .resize(width, height, { fit: "fill", kernel: "lanczos3" })
    .ensureAlpha()
    .png();
  if (canvas) {
    const input = await png.toBuffer();
    png = sharp({ create: { width: canvas[0], height: canvas[1], channels: 4, background: "#00000000" } })
      .composite([{ input, left: offsetX, top: offsetY }])
      .png();
  }
  await png.toFile(target);
}

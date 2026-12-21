import sharp from "sharp";
import { globSync, statSync } from "node:fs";
let before = 0,
  after = 0;
for (const path of globSync("src/ui/**/*.png")) {
  const out = path.replace(/png$/, "webp");
  const result = await sharp(path)
    .webp({ quality: 90, alphaQuality: 100, effort: 5 })
    .toFile(out);
  before += statSync(path).size;
  after += result.size;
}
console.log({ before, after });

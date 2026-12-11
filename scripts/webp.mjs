// scripts/webp.mjs
// 빌드 시점에 public/shots/**/*.png 원본을 WebP로 변환한다.
// - PNG가 원본이다. scripts/capture.mjs는 계속 PNG를 찍는다.
// - WebP는 빌드 산출물이라 커밋하지 않는다(.gitignore 참조).
//   `npm run build`는 prebuild 훅으로 이 스크립트를 먼저 실행한다.
//   dev 서버만 띄울 때는 `npm run webp`를 한 번 실행한다.
// - 이미 있는 WebP(예: sweepea.webp)는 건드리지 않는다.
// - public/og.png(OG 이미지)와 public/ig/*(인스타 발행용)는 변환하지 않는다.
import { readdir, stat } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const ROOT = path.resolve(import.meta.dirname, '..', 'public', 'shots');
const QUALITY = 80;

async function* walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(full);
    else if (entry.isFile() && entry.name.endsWith('.png')) yield full;
  }
}

let converted = 0;
let skipped = 0;
let before = 0;
let after = 0;
for await (const png of walk(ROOT)) {
  const webp = png.replace(/\.png$/, '.webp');
  const pngStat = await stat(png);
  let webpStat = null;
  try {
    webpStat = await stat(webp);
  } catch {
    // WebP가 없으면 변환한다.
  }
  // WebP가 PNG보다 최신이면 다시 변환하지 않는다.
  if (webpStat && webpStat.mtimeMs >= pngStat.mtimeMs) {
    skipped += 1;
    continue;
  }
  const info = await sharp(png).webp({ quality: QUALITY }).toFile(webp);
  before += pngStat.size;
  after += info.size;
  converted += 1;
  console.log(`${path.relative(ROOT, png)}: ${pngStat.size} -> ${info.size} bytes`);
}
console.log(
  `webp: converted ${converted}, skipped ${skipped} (up to date)` +
    (converted > 0 ? `, ${before} -> ${after} bytes` : ''),
);

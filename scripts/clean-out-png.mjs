// scripts/clean-out-png.mjs
// `next build`가 public/을 통째로 out/에 복사하기 때문에, WebP로 바꾼
// 스크린샷의 PNG 원본까지 배포 산출물에 딸려 나간다. HTML은 WebP만
// 참조하므로, .webp 형제가 있는 out/shots/**/*.png를 postbuild에서 지운다.
// - public/og.png, public/ig/*는 건드리지 않는다.
// - .webp 형제가 없는 PNG는 지우지 않는다.
import { readdir, rm, stat } from 'node:fs/promises';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..', 'out', 'shots');

async function* walk(dir) {
  let entries;
  try {
    entries = await readdir(dir, { withFileTypes: true });
  } catch {
    return;
  }
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(full);
    else if (entry.isFile() && entry.name.endsWith('.png')) yield full;
  }
}

let removed = 0;
let removedBytes = 0;
for await (const png of walk(ROOT)) {
  const webp = png.replace(/\.png$/, '.webp');
  try {
    const { size } = await stat(webp);
    await rm(png);
    removed += 1;
    removedBytes += size;
    console.log(`removed ${path.relative(ROOT, png)} (webp ${size} bytes kept)`);
  } catch {
    // .webp 형제가 없으면 지우지 않는다.
  }
}
console.log(`clean-out-png: removed ${removed} files`);

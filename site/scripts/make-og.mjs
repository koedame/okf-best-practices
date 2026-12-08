// Renders the share image and the bitmap icons (icon-192.png, apple-touch-icon.png, favicon.ico) from their sources in og/ and public/favicon.svg.
// Google Search reads PNG and ICO but not SVG, so the bitmaps are what a search result shows.
// Run by hand after changing a source: `node scripts/make-og.mjs`. Needs the Playwright Chromium (`npx playwright install chromium`).
import { chromium } from '@playwright/test';
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const root = resolve(import.meta.dirname, '..');
const browser = await chromium.launch();
try {
  const og = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  await og.goto(pathToFileURL(resolve(root, 'og/og.html')).href);
  await og.evaluate(() => document.fonts.ready);
  await og.screenshot({ path: resolve(root, 'public/og.png') });

  const render = async (size, square) => {
    const icon = await browser.newPage({ viewport: { width: size, height: size }, deviceScaleFactor: 1 });
    await icon.goto(pathToFileURL(resolve(root, 'public/favicon.svg')).href);
    // The touch icon gets a square ground; the platforms round its corners themselves.
    if (square) await icon.evaluate(() => { document.documentElement.style.background = '#0d1b34'; });
    const png = await icon.screenshot({ omitBackground: !square });
    await icon.close();
    return png;
  };
  writeFileSync(resolve(root, 'public/icon-192.png'), await render(192, false));
  writeFileSync(resolve(root, 'public/apple-touch-icon.png'), await render(180, true));

  // favicon.ico: 16, 32 and 48 px images, each stored as a PNG inside the ICO container.
  const sizes = [16, 32, 48];
  const images = [];
  for (const size of sizes) images.push(await render(size, false));
  const header = Buffer.alloc(6 + 16 * sizes.length);
  header.writeUInt16LE(1, 2); // type: icon
  header.writeUInt16LE(sizes.length, 4);
  let offset = header.length;
  sizes.forEach((size, i) => {
    const entry = 6 + 16 * i;
    header.writeUInt8(size, entry); // width
    header.writeUInt8(size, entry + 1); // height
    header.writeUInt16LE(1, entry + 4); // colour planes
    header.writeUInt16LE(32, entry + 6); // bits per pixel
    header.writeUInt32LE(images[i].length, entry + 8);
    header.writeUInt32LE(offset, entry + 12);
    offset += images[i].length;
  });
  writeFileSync(resolve(root, 'public/favicon.ico'), Buffer.concat([header, ...images]));
} finally {
  await browser.close();
}
console.log('Wrote public/og.png, public/icon-192.png, public/apple-touch-icon.png and public/favicon.ico');

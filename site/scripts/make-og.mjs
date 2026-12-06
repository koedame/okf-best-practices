// Renders the share image and the bitmap icons from their sources in og/ and public/favicon.svg.
// Run by hand after changing a source: `node scripts/make-og.mjs`. Needs the Playwright Chromium (`npx playwright install chromium`).
import { chromium } from '@playwright/test';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const root = resolve(import.meta.dirname, '..');
const browser = await chromium.launch();
try {
  const og = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  await og.goto(pathToFileURL(resolve(root, 'og/og.html')).href);
  await og.evaluate(() => document.fonts.ready);
  await og.screenshot({ path: resolve(root, 'public/og.png') });

  for (const [name, size] of [['favicon-32.png', 32], ['apple-touch-icon.png', 180]]) {
    const icon = await browser.newPage({ viewport: { width: size, height: size }, deviceScaleFactor: 1 });
    await icon.goto(pathToFileURL(resolve(root, 'public/favicon.svg')).href);
    // The touch icon gets a square ground; the platforms round its corners themselves.
    const square = name.startsWith('apple');
    if (square) await icon.evaluate(() => { document.documentElement.style.background = '#0d1b34'; });
    await icon.screenshot({ path: resolve(root, 'public', name), omitBackground: !square });
  }
} finally {
  await browser.close();
}
console.log('Wrote public/og.png, public/favicon-32.png and public/apple-touch-icon.png');

import { test } from '@playwright/test';
import { mkdirSync } from 'node:fs';

const SIZES = { desktop: { width: 1280, height: 800 }, phone: { width: 390, height: 844 } };
const SHOTS = { home: '/', article: '/start/what-is-okf/', japanese: '/ja/start/what-is-okf/' };

mkdirSync('screenshots', { recursive: true });

for (const scheme of ['light', 'dark']) {
  for (const [size, viewport] of Object.entries(SIZES)) {
    for (const [name, url] of Object.entries(SHOTS)) {
      test(`${name} in the ${scheme} theme at ${size} width`, async ({ browser }) => {
        const context = await browser.newContext({ viewport, colorScheme: scheme, deviceScaleFactor: 1 });
        const page = await context.newPage();
        await page.goto(url, { waitUntil: 'networkidle' });
        await page.screenshot({ path: `screenshots/${name}-${scheme}-${size}.png`, fullPage: true });
        await context.close();
      });
    }
  }
}

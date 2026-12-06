import { test } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { longestArticle, sectionIndexPage } from './pages.js';

const SIZES = { desktop: { width: 1280, height: 800 }, phone: { width: 390, height: 844 } };
const SHOTS = { home: '/', article: '/start/what-is-okf/', japanese: '/ja/start/what-is-okf/' };
// These appear once the bundle has a section index and a page longer than the introduction.
const section = sectionIndexPage();
const longest = longestArticle();
if (section) SHOTS.section = section;
if (longest && longest !== SHOTS.article) SHOTS.long = longest;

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

test('the contents opened on a phone', async ({ browser }) => {
  const context = await browser.newContext({ viewport: SIZES.phone, colorScheme: 'light', deviceScaleFactor: 1 });
  const page = await context.newPage();
  await page.goto(section ?? SHOTS.article, { waitUntil: 'networkidle' });
  await page.locator('[popovertarget="site-nav"]').first().click();
  await page.waitForTimeout(400);
  await page.screenshot({ path: 'screenshots/contents-open-light-phone.png' });
  await context.close();
});

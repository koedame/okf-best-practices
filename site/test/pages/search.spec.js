import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { parse } from 'yaml';

const BUNDLE = resolve(import.meta.dirname, '../../../bundle');
const ORIGIN = 'http://127.0.0.1:4173';
const PAGE = 'start/what-is-okf';

// One word from the title of the PAGE in each language. The Japanese, Chinese and Korean words sit inside a phrase written
// without spaces, which is how a reader types them.
const LANGUAGES = [
  { dir: 'en', prefix: '', query: 'frontmatter', none: 'No page matches' },
  { dir: 'ja', prefix: '/ja', query: 'ディレクトリ', none: '該当するページがありません' },
  { dir: 'zh-hans', prefix: '/zh-hans', query: '目录', none: '没有匹配的页面' },
  { dir: 'es', prefix: '/es', query: 'directorio', none: 'Ninguna página coincide' },
  { dir: 'ko', prefix: '/ko', query: '디렉터리', none: '일치하는 페이지가 없습니다' },
];

/** The title and description a page's own frontmatter gives, which is what a result must show. */
function frontmatterOf(dir) {
  const text = readFileSync(resolve(BUNDLE, dir, `${PAGE}.md`), 'utf8');
  const { title, description } = parse(/^---\r?\n([\s\S]*?)\r?\n---/.exec(text)[1]);
  return { title, description };
}

const openSearch = async (page, url) => {
  await page.goto(url, { waitUntil: 'load' });
  await page.getByRole('button', { name: /search|検索|搜索|buscar|검색/i }).first().click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  return dialog;
};

for (const { dir, prefix, query, none } of LANGUAGES) {
  test.describe(`search in ${dir}`, () => {
    test(`when a word of the title is typed on a ${dir} page, the result shows the title and description of the ${dir} page`, async ({ page }) => {
      const expected = frontmatterOf(dir);
      const dialog = await openSearch(page, `${prefix}/`);
      await dialog.getByRole('searchbox').fill(query);

      const result = dialog.locator(`a[href="${prefix}/${PAGE}/"]`);
      await expect(result).toBeVisible();
      await expect(result.locator('.result-title')).toHaveText(expected.title);
      await expect(result.locator('.result-description')).toHaveText(expected.description);
      // Only pages of this language: English text a missing translation would show is not in the list.
      const hrefs = await dialog.locator('[data-search-results] a').evaluateAll((links) => links.map((a) => a.getAttribute('href')));
      expect(hrefs.length).toBeGreaterThan(0);
      for (const href of hrefs) {
        if (prefix === '') expect(href).not.toMatch(/^\/(ja|zh-hans|es|ko)\//);
        else expect(href.startsWith(`${prefix}/`)).toBe(true);
      }
    });

    test(`when a word no page has is typed on a ${dir} page, the reader is told that nothing was found and no result is listed`, async ({ page }) => {
      const dialog = await openSearch(page, `${prefix}/`);
      await dialog.getByRole('searchbox').fill('qzxqzxqzx');
      await expect(dialog.getByRole('status')).toContainText(none);
      await expect(dialog.locator('[data-search-results] a')).toHaveCount(0);
    });
  });
}

test.describe('how the search is used', () => {
  test('when results are found, the number of results is in the status that screen readers read out', async ({ page }) => {
    const dialog = await openSearch(page, '/');
    await dialog.getByRole('searchbox').fill('frontmatter');
    await expect(dialog.getByRole('status')).toHaveText(/^\d+ pages? found$/);
    const shown = await dialog.locator('[data-search-results] a').count();
    const total = Number((await dialog.getByRole('status').textContent()).match(/\d+/)[0]);
    // The number said and the number listed are the same: no result is left out.
    expect(total).toBe(shown);
  });

  test('when only the keyboard is used, "/" opens the search, Down arrow moves to a result, Enter opens it and Escape closes the search', async ({ page }) => {
    await page.goto('/', { waitUntil: 'load' });
    await page.keyboard.press('/');
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole('searchbox')).toBeFocused();

    await page.keyboard.type('what is okf');
    const first = dialog.locator('[data-search-results] a').first();
    await expect(first).toBeVisible();
    await page.keyboard.press('ArrowDown');
    await expect(first).toBeFocused();
    await page.keyboard.press('ArrowUp');
    await expect(dialog.getByRole('searchbox')).toBeFocused();

    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();

    await page.keyboard.press('/');
    await page.keyboard.type('what is okf');
    await expect(dialog.locator('[data-search-results] a').first()).toBeVisible();
    const target = await dialog.locator('[data-search-results] a').first().getAttribute('href');
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(`${ORIGIN}${target}`);
  });

  // A browser cannot be made to run a real input method, so the keydown an input method produces is sent by hand: isComposing is
  // true while a word is being composed, and Safari sends the confirming Enter with keyCode 229 and isComposing already false.
  for (const [name, init] of [
    ['isComposing is true', { isComposing: true }],
    ['keyCode is 229', { keyCode: 229 }],
  ]) {
    test(`when Enter confirms a word being composed (${name}), no result is opened and the search stays open`, async ({ page }) => {
      const dialog = await openSearch(page, '/');
      const box = dialog.getByRole('searchbox');
      await box.fill('what is okf');
      await expect(dialog.locator('[data-search-results] a').first()).toBeVisible();
      await box.evaluate((el, eventInit) => {
        el.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true, ...eventInit }));
      }, init);
      await expect(page).toHaveURL(`${ORIGIN}/`);
      await expect(dialog).toBeVisible();
      await expect(box).toBeFocused();
    });
  }

  test('when the search is opened with the button and closed with the close button or Escape, focus returns to the button', async ({ page }) => {
    const dialog = await openSearch(page, '/');
    const opener = page.getByRole('button', { name: 'Search' });
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(opener).toBeFocused();
    await opener.click();
    await dialog.getByRole('button', { name: 'Close' }).click();
    await expect(dialog).toBeHidden();
    await expect(opener).toBeFocused();
  });

  test('when "/" is typed into a text box, the search does not open', async ({ page }) => {
    await page.goto('/', { waitUntil: 'load' });
    await page.evaluate(() => {
      const box = document.createElement('input');
      box.id = 'probe';
      document.body.append(box);
      box.focus();
    });
    await page.keyboard.press('/');
    await expect(page.getByRole('dialog')).toBeHidden();
    await expect(page.locator('#probe')).toHaveValue('/');
  });

  test('when words are searched, nothing typed is sent anywhere, and the only extra request is the index of the page language', async ({ page }) => {
    const requests = [];
    page.on('request', (request) => requests.push(request.url()));
    const dialog = await openSearch(page, '/ja/');
    await dialog.getByRole('searchbox').fill('ディレクトリ');
    await expect(dialog.locator('[data-search-results] a').first()).toBeVisible();
    const typed = [encodeURIComponent('ディレクトリ'), 'ディレクトリ'];
    expect(requests.filter((url) => typed.some((word) => url.includes(word)))).toEqual([]);
    expect(requests.filter((url) => new URL(url).origin !== ORIGIN)).toEqual([]);
    expect(requests.filter((url) => url.includes('/search-index/'))).toEqual([`${ORIGIN}/search-index/ja.json`]);
  });

  for (const scheme of ['light', 'dark']) {
    test(`when the search is open with results in the ${scheme} theme, axe finds no WCAG 2.2 AA violation`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme });
      const dialog = await openSearch(page, '/');
      await dialog.getByRole('searchbox').fill('frontmatter');
      await expect(dialog.locator('[data-search-results] a').first()).toBeVisible();
      const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
      expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
    });
  }
});

import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { LANGUAGE_ROOTS, builtPages, navigationOf, pageFacts, representativePages } from './pages.js';
import { PURPOSES, PURPOSE_OF_TYPE } from '../../../tools/lib/diataxis.js';

const PAGES = builtPages();
const ORIGIN = 'http://127.0.0.1:4173';
const HTML_LANGS = ['en', 'ja', 'zh-Hans', 'es', 'ko'];

/** Opens a page and records everything that should never happen on it. */
async function open(page, url) {
  const problems = { console: [], csp: [], external: [] };
  page.on('console', (message) => { if (message.type() === 'error') problems.console.push(message.text()); });
  page.on('pageerror', (error) => problems.console.push(error.message));
  page.on('request', (request) => {
    const { protocol, origin } = new URL(request.url());
    if (protocol !== 'data:' && protocol !== 'blob:' && origin !== ORIGIN) problems.external.push(request.url());
  });
  await page.addInitScript(() => {
    window.__csp = [];
    document.addEventListener('securitypolicyviolation', (event) => {
      window.__csp.push(`${event.violatedDirective} ${event.blockedURI}`);
    });
  });
  const response = await page.goto(url, { waitUntil: 'load' });
  // Fonts are fetched once the text is laid out, which can be after the load event.
  await page.evaluate(() => document.fonts.ready);
  problems.csp = await page.evaluate(() => window.__csp);
  return { response, problems };
}

test.describe('every page', () => {
  test('when the site is built, it has pages to check', () => {
    expect(PAGES.length).toBeGreaterThan(10);
  });

  // Each page is opened once: the load, the head and the phone width are checked on the same page.
  for (const url of PAGES) {
    test(`when ${url} is opened, it loads cleanly, has the head elements a page needs and does not scroll sideways at phone width`, async ({ page }) => {
      const { response, problems } = await open(page, url);
      expect(response.status()).toBe(200);
      expect(problems).toEqual({ console: [], csp: [], external: [] });

      const head = await page.evaluate(() => {
        const meta = (selector) => document.querySelector(selector)?.getAttribute('content');
        const link = (selector) => document.querySelector(selector)?.getAttribute('href');
        return {
          lang: document.documentElement.lang,
          charset: document.characterSet,
          viewport: meta('meta[name=viewport]'),
          title: document.title,
          description: meta('meta[name=description]'),
          canonical: link('link[rel=canonical]'),
          ogTitle: meta('meta[property="og:title"]'),
          ogDescription: meta('meta[property="og:description"]'),
          ogUrl: meta('meta[property="og:url"]'),
          ogImage: meta('meta[property="og:image"]'),
          twitterCard: meta('meta[name="twitter:card"]'),
          markdown: link('link[rel=alternate][type="text/markdown"]'),
          h1: document.querySelectorAll('h1').length,
          main: document.querySelectorAll('main').length,
        };
      });
      expect(HTML_LANGS).toContain(head.lang);
      expect(head.charset).toBe('UTF-8');
      expect(head.viewport).toContain('width=device-width');
      expect(head.title.length).toBeGreaterThan(3);
      expect(head.description.length).toBeGreaterThan(10);
      expect(head.canonical).toMatch(/^https:\/\/okf-best-practices\.koeda\.me\//);
      expect(head.ogTitle).toBe(head.title);
      expect(head.ogDescription).toBe(head.description);
      expect(head.ogUrl).toBe(head.canonical);
      expect(head.ogImage).toMatch(/\/og\.png$/);
      expect(head.twitterCard).toBe('summary_large_image');
      // The by-purpose lists are built from the pages' types and have no Markdown source of their own.
      if (url.includes('/by-purpose/')) expect(head.markdown).toBeUndefined();
      else expect(head.markdown).toMatch(/\.md$/);
      expect(head.h1).toBe(1);
      expect(head.main).toBe(1);

      await page.setViewportSize({ width: 390, height: 844 });
      const wide = await page.evaluate(() => ({
        page: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        // Boxes that may scroll inside themselves (tables, code, figures) must still fit the column.
        boxes: [...document.querySelectorAll('main .table-wrap, main pre, main figure')]
          .filter((el) => el.getBoundingClientRect().right > document.documentElement.clientWidth + 1)
          .map((el) => el.outerHTML.slice(0, 80)),
      }));
      expect(wide).toEqual({ page: 0, boxes: [] });
    });
  }
});

const jsonLdOf = (html) => [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].flatMap((m) => [JSON.parse(m[1])].flat());

test.describe('structured data', () => {
  const read = (url) => jsonLdOf(readFileSync(join(resolve(import.meta.dirname, '../../dist'), url, 'index.html'), 'utf8'));
  const typesOf = (url) => read(url).map((item) => item['@type']);

  test('when the home page of each language is read, it has a WebSite and no article', () => {
    for (const url of ['/', '/ja/', '/zh-hans/', '/es/', '/ko/']) expect(typesOf(url), url).toEqual(['WebSite']);
  });

  for (const url of PAGES.filter((u) => !/^\/(ja\/|zh-hans\/|es\/|ko\/)?$/.test(u))) {
    test(`when ${url} is read, its structured data is valid JSON with absolute URLs on this site and a breadcrumb that ends at the page`, () => {
      const items = read(url);
      const canonical = pageFacts(url).canonical;
      const crumbs = items.find((item) => item['@type'] === 'BreadcrumbList');
      expect(crumbs, 'BreadcrumbList').toBeTruthy();
      const positions = crumbs.itemListElement.map((item) => item.position);
      expect(positions).toEqual(positions.map((_, i) => i + 1));
      expect(crumbs.itemListElement.at(-1).item).toBe(canonical);
      for (const item of crumbs.itemListElement) expect(item.item).toMatch(/^https:\/\/okf-best-practices\.koeda\.me\//);
      if (url.includes('/by-purpose/')) return;
      const article = items.find((item) => item['@type'] === 'TechArticle');
      expect(article, 'TechArticle').toBeTruthy();
      expect(article.url).toBe(canonical);
      expect(article.headline.length).toBeGreaterThan(0);
      expect(article.author.name).toBe('Koedame');
      expect(article.inLanguage).toMatch(/^(en|ja|zh-Hans|es|ko)$/);
      for (const date of [article.datePublished, article.dateModified]) if (date) expect(date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    });
  }

  test('when a page is opened in a browser under the site headers, the structured data is in the page and the policy blocks nothing', async ({ page }) => {
    const { problems } = await open(page, '/start/what-is-okf/');
    expect(problems).toEqual({ console: [], csp: [], external: [] });
    const types = await page.evaluate(() => [...document.querySelectorAll('script[type="application/ld+json"]')].flatMap((s) => [JSON.parse(s.textContent)].flat()).map((item) => item['@type']));
    expect(types).toEqual(['TechArticle', 'BreadcrumbList']);
  });
});

// The accessibility check draws the whole page and takes seconds, so it runs on the pages that together show every
// part any page is built from (see representativePages), in both themes.
test.describe('pages that show every part', () => {
  for (const url of representativePages()) {
    for (const scheme of ['light', 'dark']) {
      test(`when ${url} is shown in the ${scheme} theme, axe finds no WCAG 2.2 AA violation`, async ({ page }) => {
        await page.emulateMedia({ colorScheme: scheme });
        await open(page, url);
        expect(await page.evaluate(() => document.documentElement.classList.contains('dark'))).toBe(scheme === 'dark');
        const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
        expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
      });
    }
  }
});

const DIST = resolve(import.meta.dirname, '../../dist');
const BUNDLE = resolve(import.meta.dirname, '../../../bundle');
const LANGUAGE_DIRS = ['en', 'ja', 'zh-hans', 'es', 'ko'];

/** The URL of every page of a language whose type serves the purpose, read from the Markdown files themselves. */
function pagesOfPurpose(lang, purpose) {
  const urls = [];
  const walk = (dir) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const full = join(dir, entry.name);
      if (entry.isDirectory()) { walk(full); continue; }
      if (!entry.name.endsWith('.md')) continue;
      // A regular expression, not the checker's YAML reader: the site job does not install the tools/ dependencies.
      const type = /^---\n([\s\S]*?)\n---/.exec(readFileSync(full, 'utf8'))?.[1].match(/^type:\s*(\S+)\s*$/m)?.[1];
      if (PURPOSE_OF_TYPE[type] !== purpose) continue;
      const path = relative(join(BUNDLE, lang), full).replace(/\.md$/, '').split('\\').join('/');
      urls.push(`${lang === 'en' ? '' : `/${lang}`}/${path}/`);
    }
  };
  walk(join(BUNDLE, lang));
  return urls.sort();
}

test.describe('the by-purpose lists', () => {
  for (const lang of LANGUAGE_DIRS) {
    for (const purpose of PURPOSES) {
      const url = `${lang === 'en' ? '' : `/${lang}`}/by-purpose/${purpose}/`;
      test(`when ${url} is read, it links every page of that purpose in that language and no other page`, () => {
        const expected = pagesOfPurpose(lang, purpose);
        expect(expected.length).toBeGreaterThan(0);
        const typed = new Set(PURPOSES.flatMap((p) => pagesOfPurpose(lang, p)));
        // Only the main area: the footer links the privacy and third-party notices pages, which have types too.
        const main = readFileSync(join(DIST, url, 'index.html'), 'utf8').split('<main')[1].split('</main>')[0];
        const listed = [...new Set([...main.matchAll(/<a\b[^>]*\shref="([^"]+)"/g)].map((m) => m[1]).filter((href) => typed.has(href)))].sort();
        expect(listed).toEqual(expected);
      });
    }
  }

  test('when the home page of each language is read, it links the four lists', () => {
    for (const lang of LANGUAGE_DIRS) {
      const home = pageFacts(lang === 'en' ? '/' : `/${lang}/`);
      for (const purpose of PURPOSES) expect(home.links).toContain(`${lang === 'en' ? '' : `/${lang}`}/by-purpose/${purpose}/`);
    }
  });
});

test.describe('getting from page to page in every language', () => {
  const inLanguage = (root, url) => `${root.replace(/\/$/, '')}${url}`;
  const ARTICLE = '/start/what-is-okf/';
  const UNTRANSLATED = '/okf-best-practices-checklist/';

  for (const root of LANGUAGE_ROOTS) {
    test(`when the home page ${root} is opened, it has the button to start reading and the list of sections`, () => {
      const home = navigationOf(root);
      expect(home.startButton).toBe(true);
      expect(home.sectionGroups).toBe(navigationOf('/').sectionGroups);
      expect(home.sectionLinks.length).toBe(navigationOf('/').sectionLinks.length);
    });

    test(`when an article ${root} is opened, it has the contents, the breadcrumb and the previous and next links`, () => {
      const article = navigationOf(inLanguage(root, ARTICLE));
      expect(article.hasContentsButton).toBe(true);
      expect(article.sidebarLinks.length).toBeGreaterThan(10);
      expect(article.hasBreadcrumb).toBe(true);
      expect(article.pagerLinks.length).toBeGreaterThan(0);
    });

    test(`when the contents ${root} are read on any page, every page the English contents list on it is in them`, () => {
      const englishPages = PAGES.filter((url) => !/^\/(ja|zh-hans|es|ko)\//.test(url) && navigationOf(url).sidebarLinks.length > 0);
      expect(englishPages.length).toBeGreaterThan(100);
      const missing = [];
      for (const url of englishPages) {
        const own = navigationOf(inLanguage(root, url)).sidebarLinks;
        for (const href of navigationOf(url).sidebarLinks) {
          if (!own.includes(inLanguage(root, href))) missing.push(`${inLanguage(root, url)} lacks ${inLanguage(root, href)}`);
        }
      }
      expect(missing).toEqual([]);
    });

    test(`when a page that ${root} does not translate is opened, the contents list it as English only and it has a next link`, () => {
      const page = navigationOf(inLanguage(root, UNTRANSLATED));
      expect(page.sidebarLinks).toContain(inLanguage(root, UNTRANSLATED));
      expect(page.pagerLinks.length).toBeGreaterThan(0);
      const translated = !pageFacts(inLanguage(root, UNTRANSLATED)).untranslated;
      expect(page.sidebarEnglishOnly.includes(inLanguage(root, UNTRANSLATED))).toBe(!translated);
    });
  }
});

test.describe('the whole site', () => {
  // These compare pages with each other, so they read the built HTML files instead of opening each page.
  const FACTS = PAGES.map(pageFacts);

  test('when the sidebar, the breadcrumb and the previous and next links name a page, the name is within the limit of its language', () => {
    // The limits are the ones tools/check-bundle enforces on x-okfbp-nav-title.
    const LIMITS = { en: 40, es: 40, ja: 20, 'zh-hans': 20, ko: 20 };
    const tooLong = [];
    let counted = 0;
    for (const p of FACTS.filter((page) => !page.untranslated)) {
      for (const { where, text } of p.names) {
        counted += 1;
        if ([...text].length > LIMITS[p.language]) tooLong.push(`${p.url} ${where}: "${text}" (${[...text].length} > ${LIMITS[p.language]})`);
      }
    }
    expect(counted).toBeGreaterThan(1000);
    expect(tooLong).toEqual([]);
  });

  test('when all pages are compared, titles and descriptions are unique within a language and hreflang alternates point back at each other', () => {
    const seen = FACTS;
    // A word can be the same in two languages ("Frontmatter"), and an untranslated page repeats the English one,
    // so titles and descriptions are compared among the translated pages of one language.
    const duplicates = (key) => {
      const counts = new Map();
      for (const p of seen.filter((page) => !page.untranslated)) {
        const id = `${p.language}: ${p[key]}`;
        counts.set(id, [...(counts.get(id) ?? []), p.url]);
      }
      return [...counts].filter(([, urls]) => urls.length > 1).map(([value, urls]) => `${key} "${value}" on ${urls.join(', ')}`);
    };
    expect([...duplicates('title'), ...duplicates('description')]).toEqual([]);

    const byUrl = new Map(seen.map((p) => [p.url, p]));
    const broken = [];
    for (const p of seen) {
      if (p.alternates.length === 0) continue;
      const own = p.alternates.find(([, path]) => path === p.url);
      if (!own) broken.push(`${p.url} does not list itself`);
      if (!p.alternates.some(([lang]) => lang === 'x-default')) broken.push(`${p.url} has no x-default`);
      for (const [lang, path] of p.alternates) {
        const target = byUrl.get(path);
        if (!target) { broken.push(`${p.url} -> ${lang} ${path} does not exist`); continue; }
        const back = target.alternates.map(([l, pth]) => `${l} ${pth}`).sort().join('|');
        const mine = p.alternates.map(([l, pth]) => `${l} ${pth}`).sort().join('|');
        if (back !== mine) broken.push(`${p.url} and ${path} list different alternates`);
      }
    }
    expect(broken).toEqual([]);
  });

  test('when every internal link on every page is followed, none is a 404', async ({ request }) => {
    const links = new Set();
    for (const p of FACTS) {
      for (const href of p.links) {
        const target = new URL(href, `${ORIGIN}${p.url}`);
        if (target.origin === ORIGIN) links.add(target.pathname);
      }
    }
    const failures = [];
    for (const link of links) {
      const response = await request.get(link);
      if (response.status() !== 200) failures.push(`${link} -> ${response.status()}`);
    }
    expect(failures).toEqual([]);
    expect(links.size).toBeGreaterThan(10);
  });

  test('when a URL that does not exist is requested, it answers 404 with a readable page', async ({ page }) => {
    const response = await page.goto('/this/page/does-not-exist/');
    expect(response.status()).toBe(404);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Page not found');
    await expect(page.getByRole('link', { name: 'Go to the start page' })).toBeVisible();
  });

  test('when the files meant for machines are requested, they exist with the right type', async ({ request }) => {
    const expectations = [
      ['/robots.txt', /text\/plain/, /Content-Signal: search=yes, ai-input=yes, ai-train=yes[\s\S]*Allow: \/[\s\S]*Sitemap: https:\/\/okf-best-practices\.koeda\.me\/sitemap\.xml/],
      ['/llms.txt', /text\/plain/, /^# OKF Best Practices\n\n> /],
      ['/sitemap.xml', /xml/, /<urlset/],
      ['/.well-known/security.txt', /text\/plain/, /Contact: https:\/\/github\.com\/koedame\/okf-best-practices\/security\/advisories\/new[\s\S]*Expires: 2027-11-30T00:00:00\.000Z/],
      ['/start/what-is-okf.md', /text\/markdown; charset=utf-8/, /^---\ntype: Overview\n/],
      ['/ja/start/what-is-okf.md', /text\/markdown/, /x-okfbp-translation-of: \/start\/what-is-okf\.md/],
      ['/index.md', /text\/markdown/, /okf_version: "0\.3"/],
      ['/bundle/okf-best-practices-en.tar.gz', /gzip/, null],
      ['/THIRD-PARTY-NOTICES.txt', /text\/plain/, /Inter[\s\S]*SIL Open Font License[\s\S]*Basecoat[\s\S]*MIT License/],
    ];
    for (const [path, type, body] of expectations) {
      const response = await request.get(path);
      expect(response.status(), path).toBe(200);
      expect(response.headers()['content-type'], path).toMatch(type);
      if (body) expect(await response.text(), path).toMatch(body);
    }
  });

  test('when a page is requested, the security headers are set', async ({ request }) => {
    const headers = (await request.get('/')).headers();
    expect(headers['content-security-policy']).toMatch(/^default-src 'none'/);
    expect(headers['content-security-policy']).not.toMatch(/script-src[^;]*'unsafe-inline'/);
    expect(headers['content-security-policy']).toContain("frame-ancestors 'none'");
    expect(headers['strict-transport-security']).toBe('max-age=15552000');
    expect(headers['x-content-type-options']).toBe('nosniff');
    expect(headers['referrer-policy']).toBe('no-referrer');
    expect(headers['permissions-policy']).toBeTruthy();
  });

  test('when only the keyboard is used, the language links, the contents and the theme button can be reached', async ({ page }) => {
    await page.goto('/start/what-is-okf/');
    const current = (await page.locator('#site-nav a[aria-current=page]').textContent()).trim();
    const reached = new Set();
    for (let i = 0; i < 25; i += 1) {
      await page.keyboard.press('Tab');
      const focused = await page.evaluate(() => {
        const el = document.activeElement;
        if (el.matches('.lang-menu > summary')) return el.parentElement.open ? 'menu open' : 'menu closed';
        return el.matches('[data-theme-toggle]') ? 'theme' : `${el.tagName} ${el.getAttribute('hreflang') ?? ''} ${el.closest('nav')?.getAttribute('aria-label') ?? ''} ${el.textContent.trim()}`;
      });
      reached.add(focused);
      // The language links sit in a menu; Enter on its button opens it.
      if (focused === 'menu closed') await page.keyboard.press('Enter');
    }
    const all = [...reached].join('\n');
    expect(all).toContain('theme');
    for (const lang of HTML_LANGS) expect(all).toContain(`A ${lang} Language`);
    // The contents are reached too, down to the link of the page being read.
    expect(all).toContain(`A  Contents ${current}`);
    // Pressing Enter on a language link switches language.
    await page.goto('/start/what-is-okf/');
    await page.locator('.lang-menu > summary').click();
    await page.locator('a[hreflang=ja]').focus();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/\/ja\/start\/what-is-okf\/$/);
  });

  test('when the language menu is open, Escape or a click elsewhere closes it', async ({ page }) => {
    await page.goto('/start/what-is-okf/');
    const menu = page.locator('details.lang-menu');
    await menu.locator('summary').click();
    await expect(menu).toHaveAttribute('open', '');
    await page.keyboard.press('Escape');
    await expect(menu).not.toHaveAttribute('open', '');
    await menu.locator('summary').click();
    await page.locator('main h1').click();
    await expect(menu).not.toHaveAttribute('open', '');
  });

  test('when the contents button is pressed on a phone, the contents open over the page and close again', async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const page = await context.newPage();
    await page.goto('/start/what-is-okf/');
    const contents = page.locator('#site-nav');
    await expect(contents).toBeHidden();
    await page.getByRole('button', { name: 'Open the contents' }).click();
    await expect(contents).toBeVisible();
    // The link of the page being read is shown, inside its open section.
    await expect(contents.locator('a[aria-current=page]')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(contents).toBeHidden();
    await page.getByRole('button', { name: 'Open the contents' }).click();
    await contents.getByRole('button', { name: 'Close' }).click();
    await expect(contents).toBeHidden();
    await context.close();
  });

  test('when a home page is opened at phone width, the header links to the page about agents and to the source', async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const page = await context.newPage();
    for (const [url, agents, github] of [['/', 'For AI agents', 'GitHub'], ['/ja/', 'AI エージェント向け', 'GitHub']]) {
      await page.goto(url);
      const header = page.locator('header');
      const agentsLink = header.getByRole('link', { name: agents });
      const githubLink = header.getByRole('link', { name: github });
      await expect(agentsLink, url).toBeVisible();
      await expect(githubLink, url).toBeVisible();
      for (const link of [agentsLink, githubLink]) {
        const box = await link.boundingBox();
        expect(box.width, url).toBeGreaterThanOrEqual(24);
        expect(box.height, url).toBeGreaterThanOrEqual(24);
      }
      await expect(githubLink, url).toHaveAttribute('href', /^https:\/\/github\.com\//);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), url).toBe(0);
    }
    await page.goto('/');
    await page.locator('header').getByRole('link', { name: 'For AI agents' }).click();
    await expect(page).toHaveURL(/\/meta\/use-with-agents\/$/);
    await context.close();
  });

  test('when a home page is opened, it names the Open Knowledge Format (OKF) once in its introduction', async ({ page }) => {
    for (const home of ['/', '/ja/', '/zh-hans/', '/es/', '/ko/']) {
      await page.goto(home);
      const intro = await page.locator('main > section').first().innerText();
      // Korean sets the parenthesis against the preceding word, so the space is optional.
      expect((intro.match(/Open Knowledge Format ?\(OKF\)/g) ?? []).length, home).toBe(1);
    }
  });

  test('when a home page is opened at 1280 by 800, the first screen shows the MCP command and the link to the page about agents', async ({ browser }) => {
    const AGENTS_PATH = { '/': '/meta/use-with-agents/', '/ja/': '/ja/meta/use-with-agents/', '/zh-hans/': '/zh-hans/meta/use-with-agents/', '/es/': '/es/meta/use-with-agents/', '/ko/': '/ko/meta/use-with-agents/' };
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const page = await context.newPage();
    for (const [home, agents] of Object.entries(AGENTS_PATH)) {
      await page.goto(home);
      const entry = page.locator('[data-agent-entry]');
      const command = entry.locator('pre', { hasText: 'claude mcp add --transport http okf-best-practices https://okf-best-practices.koeda.me/mcp' });
      const link = entry.locator(`a[href="${agents}"]`);
      for (const [name, target] of [['MCP command', command], ['plugin install command', entry.locator('pre', { hasText: 'claude plugin install koedame@okf-best-practices' })], ['link', link]]) {
        await expect(target, `${home} ${name}`).toBeVisible();
        const box = await target.boundingBox();
        expect(box.y + box.height, `${home} ${name} ends inside the first screen`).toBeLessThanOrEqual(800);
      }
    }
    await context.close();
  });

  test('when any page is opened, the header links to the page about agents in that language', async ({ page }) => {
    for (const url of ['/', '/start/what-is-okf/', '/ja/start/what-is-okf/', '/ko/']) {
      await page.goto(url);
      const lang = /^\/(ja|zh-hans|es|ko)\//.exec(url)?.[1];
      const href = `${lang ? `/${lang}` : ''}/meta/use-with-agents/`;
      const link = page.locator(`header a[href="${href}"]`);
      await expect(link, url).toBeVisible();
      await link.click();
      await expect(page, url).toHaveURL(new RegExp(`${href}$`));
    }
  });

  test('when the copy button of the agent entry is pressed, the command is copied and the button says so', async ({ browser }) => {
    const context = await browser.newContext({ permissions: ['clipboard-read', 'clipboard-write'] });
    const page = await context.newPage();
    await page.goto('/');
    const button = page.locator('[data-agent-entry] button[data-copy]').first();
    await expect(button).toBeVisible();
    await button.click();
    await expect(button).toHaveText('Copied');
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('claude mcp add --transport http okf-best-practices https://okf-best-practices.koeda.me/mcp');
    await context.close();
  });

  test('when scripts are off, the agent entry shows the commands as text and no copy button', async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto('/');
    await expect(page.locator('[data-agent-entry] pre').first()).toContainText('claude mcp add --transport http okf-best-practices');
    await expect(page.locator('[data-agent-entry] button[data-copy]').first()).toBeHidden();
    await context.close();
  });

  test('when the theme button is pressed, the theme changes and is kept on the next page', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' });
    await page.goto('/');
    const toggle = page.locator('[data-theme-toggle]');
    await expect(toggle).toHaveAttribute('aria-pressed', 'false');
    await toggle.click();
    await expect(page.locator('html')).toHaveClass(/dark/);
    await expect(toggle).toHaveAttribute('aria-pressed', 'true');
    await page.goto('/start/what-is-okf/');
    await expect(page.locator('html')).toHaveClass(/dark/);
  });

  test('when a translated page is opened, the page and its text are marked with that language', async ({ page }) => {
    await page.goto('/ja/start/what-is-okf/');
    await expect(page.locator('html')).toHaveAttribute('lang', 'ja');
    await expect(page.locator('article')).toHaveAttribute('lang', 'ja');
    await page.locator('.lang-menu > summary').click();
    await expect(page.locator('nav[aria-label="言語"]')).toBeVisible();
  });

  test('when a link in a page points at another bundle page, it leads to the page URL of the same language', async ({ page }) => {
    await page.goto('/ja/meta/');
    await expect(page.locator('article a[href="/ja/meta/privacy/"]')).toHaveCount(1);
    await page.goto('/meta/');
    await expect(page.locator('article a[href="/meta/privacy/"]')).toHaveCount(1);
  });
});

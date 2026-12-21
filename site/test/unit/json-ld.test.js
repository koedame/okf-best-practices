import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { breadcrumbList, jsonLdText, techArticle, webSite } from '../../src/lib/json-ld.js';

const article = {
  headline: 'A page', description: 'About it', url: 'https://okf-best-practices.koeda.me/a/', inLanguage: 'en',
  datePublished: '2026-12-06', dateModified: '2026-12-08', image: 'https://okf-best-practices.koeda.me/og.png', siteName: 'OKF Best Practices',
};

describe('structured data', () => {
  test('when a page is described, the article names its author, publisher, language and both dates', () => {
    const data = techArticle(article);
    assert.equal(data['@type'], 'TechArticle');
    assert.equal(data.author.name, 'Koedame');
    assert.equal(data.publisher.name, 'Koedame');
    assert.equal(data.inLanguage, 'en');
    assert.equal(data.datePublished, '2026-12-06');
    assert.equal(data.dateModified, '2026-12-08');
  });

  test('when the git history is not available, the article has no dates rather than wrong ones', () => {
    const data = techArticle({ ...article, datePublished: undefined, dateModified: undefined });
    assert.equal('datePublished' in data, false);
    assert.equal('dateModified' in data, false);
  });

  test('when the page has tags, they become keywords; when it has none, there is no keywords entry', () => {
    assert.equal(techArticle({ ...article, keywords: ['okf', 'bundle'] }).keywords, 'okf, bundle');
    assert.equal('keywords' in techArticle({ ...article, keywords: [] }), false);
  });

  test('when the site is described, it is a WebSite with the same id the articles point to', () => {
    const site = webSite({ name: 'OKF Best Practices', description: 'd', url: 'https://okf-best-practices.koeda.me/', inLanguage: 'en' });
    assert.equal(site['@type'], 'WebSite');
    assert.equal(techArticle(article).isPartOf['@id'], site['@id']);
  });

  test('when a trail is given, the breadcrumb numbers its items from 1 in order and gives each one its URL', () => {
    const list = breadcrumbList([{ name: 'Home', url: 'https://x/' }, { name: 'Section', url: 'https://x/s/' }, { name: 'Page', url: 'https://x/s/p/' }]);
    assert.deepEqual(list.itemListElement.map((i) => [i.position, i.name, i.item]), [
      [1, 'Home', 'https://x/'], [2, 'Section', 'https://x/s/'], [3, 'Page', 'https://x/s/p/'],
    ]);
  });

  test('when a title contains a closing script tag, the text cannot end the script element early', () => {
    const text = jsonLdText([{ name: '</script><script>alert(1)</script>' }]);
    assert.equal(text.includes('<'), false);
    assert.equal(JSON.parse(text).name, '</script><script>alert(1)</script>');
  });

  test('when several objects are given, they are written as one array; one object is written alone', () => {
    assert.equal(Array.isArray(JSON.parse(jsonLdText([{ a: 1 }, { b: 2 }]))), true);
    assert.deepEqual(JSON.parse(jsonLdText([{ a: 1 }])), { a: 1 });
  });
});

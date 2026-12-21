import { SITE_URL } from '../../site.config.mjs';

const CONTEXT = 'https://schema.org';

export const PUBLISHER = Object.freeze({
  '@type': 'Organization',
  name: 'Koedame',
  url: 'https://github.com/koedame',
});

const publisher = () => ({ ...PUBLISHER });
const siteId = `${SITE_URL}/#website`;

export function webSite({ name, description, url, inLanguage }) {
  return {
    '@context': CONTEXT,
    '@type': 'WebSite',
    '@id': siteId,
    name,
    description,
    url,
    inLanguage,
    publisher: publisher(),
  };
}

export function techArticle({ headline, description, url, inLanguage, datePublished, dateModified, image, siteName, keywords }) {
  const article = {
    '@context': CONTEXT,
    '@type': 'TechArticle',
    headline,
    description,
    url,
    mainEntityOfPage: url,
    inLanguage,
    author: publisher(),
    publisher: publisher(),
    isPartOf: { '@type': 'WebSite', '@id': siteId, name: siteName, url: `${SITE_URL}/` },
  };
  if (datePublished) article.datePublished = datePublished;
  if (dateModified) article.dateModified = dateModified;
  if (image) article.image = image;
  if (keywords?.length) article.keywords = keywords.join(', ');
  return article;
}

export function breadcrumbList(crumbs) {
  return {
    '@context': CONTEXT,
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((crumb, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: crumb.name,
      item: crumb.url,
    })),
  };
}

export function jsonLdText(objects) {
  const value = objects.length === 1 ? objects[0] : objects;
  return JSON.stringify(value).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
}

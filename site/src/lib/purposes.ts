import { PURPOSES, PURPOSE_OF_TYPE } from '../../../tools/lib/diataxis.js';
import { getNav, getPage, getPages, type Page } from './bundle';

export { PURPOSES };
export type Purpose = (typeof PURPOSES)[number];

/** The reader purpose a page type serves; undefined for a page without a type (the home page, the log). */
export const purposeOf = (type: string | undefined): Purpose | undefined =>
  type === undefined ? undefined : ((PURPOSE_OF_TYPE as Record<string, Purpose>)[type]);

export interface PurposeGroup {
  /** Title of the section (the directory's index page) the pages belong to. */
  heading: string;
  pages: Page[];
}

/** The pages of one purpose in one language, grouped by section and in the order of the table of contents. */
export async function getPurposeGroups(lang: string, purpose: Purpose): Promise<PurposeGroup[]> {
  const order = new Map<string, number>();
  const walk = (items: Array<{ url: string; children: any[] }>) =>
    items.forEach((item) => {
      if (!order.has(item.url)) order.set(item.url, order.size);
      walk(item.children);
    });
  (await getNav(lang)).forEach((group) => walk(group.items));
  const rank = (page: Page) => order.get(page.url) ?? Number.MAX_SAFE_INTEGER;

  const pages = (await getPages())
    .filter((p) => p.lang === lang && purposeOf(p.type) === purpose)
    .sort((a, b) => rank(a) - rank(b) || a.path.localeCompare(b.path));

  const groups: PurposeGroup[] = [];
  for (const page of pages) {
    const dir = page.path.includes('/') ? page.path.split('/')[0] : '';
    const heading = (dir && (await getPage(lang, `${dir}/index`))?.shortTitle) || (await getPage(lang, 'index'))!.shortTitle;
    const group = groups.find((g) => g.heading === heading);
    if (group) group.pages.push(page);
    else groups.push({ heading, pages: [page] });
  }
  return groups;
}

export async function countPurposePages(lang: string): Promise<Record<Purpose, number>> {
  const counts = Object.fromEntries(PURPOSES.map((p: Purpose) => [p, 0])) as Record<Purpose, number>;
  for (const page of await getPages()) {
    const purpose = page.lang === lang ? purposeOf(page.type) : undefined;
    if (purpose) counts[purpose] += 1;
  }
  return counts;
}

/** Bundle-style path (no language prefix, no extension) of a purpose's list page: 'by-purpose/how-to'. */
export const purposePath = (purpose: Purpose) => `by-purpose/${purpose}`;

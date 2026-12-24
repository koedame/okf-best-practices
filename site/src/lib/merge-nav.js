const keyOf = (item) => item.path ?? item.url;
const indexIn = (items, source) => items.findIndex((item) => keyOf(item) === keyOf(source));
const sharesAnItem = (group, other) => group.items.some((item) => indexIn(other.items, item) >= 0);

function insertAfterPrecedingSibling(result, englishList, i, added, find) {
  let after = -1;
  for (let j = i - 1; j >= 0 && after < 0; j -= 1) after = find(result, englishList[j]);
  result.splice(after + 1, 0, added);
}

function mergeItems(ownItems, englishItems, translated) {
  const result = ownItems.map((item) => ({ ...item }));
  englishItems.forEach((source, i) => {
    const at = indexIn(result, source);
    if (at >= 0) {
      if (source.children.length > 0) result[at] = { ...result[at], children: mergeItems(result[at].children, source.children, translated) };
      return;
    }
    const added = { ...source };
    if (!translated(source.path)) added.englishOnly = true;
    insertAfterPrecedingSibling(result, englishItems, i, added, indexIn);
  });
  return result;
}

export function mergeNav(own, english, translated = () => false) {
  const result = own.map((group) => ({ ...group }));
  english.forEach((source, i) => {
    const at = result.findIndex((group) => sharesAnItem(group, source));
    if (at >= 0) {
      result[at] = { ...result[at], items: mergeItems(result[at].items, source.items, translated) };
      return;
    }
    const added = { heading: source.heading, items: mergeItems([], source.items, translated) };
    if (source.heading) added.headingEnglish = true;
    insertAfterPrecedingSibling(result, english, i, added, (groups, other) => groups.findIndex((group) => sharesAnItem(group, other)));
  });
  return result;
}

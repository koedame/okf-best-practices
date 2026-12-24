import { LINK_ITEM, parseIndex } from './nav.js';

export function unreadableIndex(markdown) {
  let inFence = false;
  let linkItems = 0;
  for (const line of markdown.split(/\r?\n/)) {
    if (/^(```|~~~)/.test(line)) inFence = !inFence;
    if (!inFence && LINK_ITEM.test(line)) linkItems += 1;
  }
  return linkItems > 0 && parseIndex(markdown).length === 0;
}

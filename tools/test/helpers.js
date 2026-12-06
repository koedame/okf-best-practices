import { createHash } from 'node:crypto';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

export const sha256 = (text) => createHash('sha256').update(text).digest('hex');

export const ROOT_INDEX = `---
okf_version: "0.3"
title: Sample guide
description: A tiny guide used by the tests.
license: CC-BY-4.0
---
# Sample guide

- [Keep keys small](/practices/keep-required-keys-small.md)
`;

export const PRACTICE = `---
type: Practice
title: Keep required keys small
description: Require only the keys a reader needs.
tags: [frontmatter, authoring]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
---
Body of the practice.
`;

export const LOG = `# Log

- 2026-12-06: Created.
`;

/** The smallest bundle that passes every check. */
export function validBundle() {
  return {
    'en/index.md': ROOT_INDEX,
    'en/log.md': LOG,
    'en/practices/keep-required-keys-small.md': PRACTICE,
  };
}

export function translationOf(enPath, enText, extra = {}) {
  const hash = extra.hash ?? sha256(enText);
  return `---
type: Practice
title: Translated title
description: Translated description.
x-okfbp-evidence: experienced
x-okfbp-translation-of: ${extra.translationOf ?? enPath}
x-okfbp-source-sha256: "${hash}"
---
Translated body.
`;
}

export function translatedBundle() {
  const files = validBundle();
  files['ja/index.md'] = ROOT_INDEX;
  files['ja/log.md'] = LOG;
  files['ja/practices/keep-required-keys-small.md'] = translationOf(
    '/practices/keep-required-keys-small.md',
    PRACTICE,
  );
  return files;
}

/** Writes `files` (relative path -> text) under a fresh temp dir and returns the bundle root. */
export function writeBundle(files) {
  const root = mkdtempSync(join(tmpdir(), 'okfbp-bundle-'));
  for (const [rel, text] of Object.entries(files)) {
    const full = join(root, rel);
    mkdirSync(dirname(full), { recursive: true });
    writeFileSync(full, text);
  }
  return root;
}

export const read = (root, rel) => readFileSync(join(root, rel), 'utf8');

export const codes = (result) => result.findings.map((f) => `${f.severity} ${f.code} ${f.path}`);

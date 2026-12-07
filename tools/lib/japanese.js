import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createLinter, loadTextlintrc } from 'textlint';
import { SOURCE_LANGUAGE } from './check.js';

const LANGUAGE = 'ja';

/**
 * Checks the Japanese files of the bundle (`<root>/ja`) with textlint, using the rules in `configFile`.
 * Returns findings in the shape checkBundle() returns: [{ severity: 'error', code: 'ja-style', path, message }].
 * Returns [] when the bundle has no Japanese directory.
 */
export async function lintJapanese(root, configFile) {
  if (!existsSync(join(root, LANGUAGE)) || LANGUAGE === SOURCE_LANGUAGE) return [];
  const linter = createLinter({ descriptor: await loadTextlintrc({ configFilePath: configFile }) });
  const findings = [];
  for (const rel of markdownFiles(join(root, LANGUAGE))) {
    const path = join(root, LANGUAGE, rel);
    const result = await linter.lintText(readFileSync(path, 'utf8'), path);
    for (const m of result.messages) {
      const rule = String(m.ruleId).replace(/^jtf-style\//, '');
      findings.push({
        severity: 'error',
        code: 'ja-style',
        path: `${LANGUAGE}/${rel}`,
        message: `Line ${m.line}, column ${m.column}: ${rule}: ${m.message.split('\n')[0]}`,
      });
    }
  }
  return findings;
}

const markdownFiles = (dir, prefix = '') =>
  readdirSync(dir, { withFileTypes: true })
    .sort((a, b) => a.name.localeCompare(b.name))
    .flatMap((entry) => {
      const rel = prefix ? `${prefix}/${entry.name}` : entry.name;
      if (entry.isDirectory()) return markdownFiles(join(dir, entry.name), rel);
      return entry.name.endsWith('.md') ? [rel] : [];
    });

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { getSkills } from '../../src/lib/skills.js';

test('when a skill has disable-model-invocation, the list of skills leaves it out', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'skills-'));
  t.after(() => rmSync(dir, { recursive: true }));
  for (const [name, extra] of [['long-name', ''], ['short', 'disable-model-invocation: true\n']]) {
    mkdirSync(join(dir, name));
    writeFileSync(join(dir, name, 'SKILL.md'), `---\nname: ${name}\ndescription: A skill.\n${extra}---\n\nText.\n`);
  }
  assert.deepEqual(getSkills(dir).map((s) => s.name), ['long-name']);
});

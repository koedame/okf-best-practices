// The agent skills under skills/ at the repository root, read at build time. The site serves their files as they are
// (/skills/<name>/...) and the MCP endpoint lists them with a SHA-256 digest of the same bytes.
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative, resolve, sep } from 'node:path';
import { parse } from 'yaml';

// `astro build` runs from site/, and skills/ sits next to it.
export const SKILLS_DIR = resolve(process.cwd(), '../skills');
const SAFE_SEGMENT = /^[A-Za-z0-9][A-Za-z0-9._-]*$/;

const MIME_TYPES = { '.md': 'text/markdown', '.txt': 'text/plain', '.json': 'application/json' };
const mimeType = (path) => MIME_TYPES[path.slice(path.lastIndexOf('.'))] ?? 'text/plain';

function listFiles(dir) {
  const out = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith('.')) continue;
    if (!SAFE_SEGMENT.test(entry.name)) throw new Error(`skill file name not allowed: ${join(dir, entry.name)}`);
    const full = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...listFiles(full));
    else if (entry.isFile()) out.push(full);
  }
  return out;
}

/** Every skill an agent can start by itself, with its frontmatter (YAML read as JSON) and its files, SKILL.md first. */
export function getSkills(skillsDir = SKILLS_DIR) {
  return readdirSync(skillsDir, { withFileTypes: true })
    .filter((e) => e.isDirectory() && !e.name.startsWith('.'))
    .map(({ name }) => {
      const dir = join(skillsDir, name);
      const files = listFiles(dir)
        .map((full) => {
          const bytes = readFileSync(full);
          const path = relative(dir, full).split(sep).join('/');
          return { path, full, bytes, mimeType: mimeType(path), size: bytes.length, sha256: createHash('sha256').update(bytes).digest('hex') };
        })
        .sort((a, b) => (a.path === 'SKILL.md' ? -1 : b.path === 'SKILL.md' ? 1 : a.path.localeCompare(b.path)));
      const skillMd = files.find((f) => f.path === 'SKILL.md');
      if (!skillMd) throw new Error(`skills/${name} has no SKILL.md`);
      const block = /^---\r?\n([\s\S]*?)\r?\n---\r?\n/.exec(skillMd.bytes.toString('utf8'));
      const frontmatter = block ? parse(block[1]) : null;
      if (frontmatter?.name !== name || typeof frontmatter.description !== 'string') {
        throw new Error(`skills/${name}/SKILL.md needs frontmatter with name "${name}" and a description`);
      }
      return { name, frontmatter, files };
    })
    .filter(({ frontmatter }) => frontmatter['disable-model-invocation'] !== true);
}

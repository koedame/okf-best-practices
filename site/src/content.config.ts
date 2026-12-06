import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Every Markdown file under bundle/, read in place. The id is the path inside bundle/ without the extension:
// 'en/start/what-is-okf', 'ja/index'. Frontmatter is validated by tools/check-bundle, not here.
const bundle = defineCollection({
  loader: glob({
    base: '../bundle',
    pattern: '*/**/*.md',
    generateId: ({ entry }) => entry.replace(/\.md$/, ''),
  }),
  schema: z.object({}).passthrough(),
});

export const collections = { bundle };

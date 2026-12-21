// The one place that knows where the site lives and which languages it has.

export const SITE_URL = 'https://okf-best-practices.koeda.me';
export const SOURCE_REPO_URL = 'https://github.com/koedame/okf-best-practices';
export const DISCUSSIONS_URL = `${SOURCE_REPO_URL}/discussions`;
export const SECURITY_REPORT_URL = `${SOURCE_REPO_URL}/security/advisories/new`;

/**
 * `dir` is the directory under bundle/. English is the default language and has no URL prefix;
 * the others live under /<dir>/.
 */
export const LANGUAGES = [
  { dir: 'en', htmlLang: 'en', ogLocale: 'en_US', name: 'English' },
  { dir: 'ja', htmlLang: 'ja', ogLocale: 'ja_JP', name: '日本語' },
  { dir: 'zh-hans', htmlLang: 'zh-Hans', ogLocale: 'zh_CN', name: '简体中文' },
  { dir: 'es', htmlLang: 'es', ogLocale: 'es_ES', name: 'Español' },
  { dir: 'ko', htmlLang: 'ko', ogLocale: 'ko_KR', name: '한국어' },
];

export const DEFAULT_LANGUAGE = 'en';

/** Bing Webmaster Tools site-ownership token (a public verification value). Shown as a meta tag on the top page only. */
export const BING_SITE_VERIFICATION = '7F459EAEAC1F5EC84C03C35A9760D95A';

/** Where agents connect, and the commands the home page and the README show for it. The agent page and the README must show the same values. */
export const MCP_URL = `${SITE_URL}/mcp`;
export const MCP_ADD_COMMAND = `claude mcp add --transport http okf-best-practices ${MCP_URL}`;
export const PLUGIN_COMMANDS = [
  'claude plugin marketplace add koedame/okf-best-practices',
  'claude plugin install koedame@okf-best-practices',
];
/** The page that explains every way to use the guide from an agent, as a bundle path. */
export const AGENTS_PAGE = 'meta/use-with-agents';

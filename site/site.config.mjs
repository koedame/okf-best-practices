// The one place that knows where the site lives and which languages it has.

export const SITE_URL = 'https://okf-best-practices.koeda.me';
export const SOURCE_REPO_URL = 'https://github.com/koedame/okf-best-practices';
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

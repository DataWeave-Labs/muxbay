module.exports = {
  baseUrl: 'https://byackee.github.io/agentmux',
  repoUrl: 'https://github.com/byackee/agentmux',
  appName: 'agentmux',
  version: '0.4.5',
  buildDate: new Date().toISOString().slice(0, 10),
  assetVersion: {
    css: '72',
    downloadJs: '2',
  },
  locales: [
    { code: 'en', hreflang: 'en', path: '/', isRoot: true },
    { code: 'ko', hreflang: 'ko', path: '/ko/' },
    { code: 'ja', hreflang: 'ja', path: '/ja/' },
    { code: 'zh-CN', hreflang: 'zh-CN', path: '/zh-CN/' },
    { code: 'zh-TW', hreflang: 'zh-TW', path: '/zh-TW/' },
    { code: 'de', hreflang: 'de', path: '/de/' },
    { code: 'es', hreflang: 'es', path: '/es/' },
    { code: 'fr', hreflang: 'fr', path: '/fr/' },
    { code: 'pt-BR', hreflang: 'pt-BR', path: '/pt-BR/' },
    { code: 'ru', hreflang: 'ru', path: '/ru/' },
    { code: 'tr', hreflang: 'tr', path: '/tr/' },
  ],
};

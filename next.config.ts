import { execSync } from 'child_process';
import type { NextConfig } from "next";

const commitHash = (() => {
  try {
    return execSync('git rev-parse --short HEAD').toString().trim();
  } catch {
    return 'unknown';
  }
})();

const nextConfig: NextConfig = {
  outputFileTracingRoot: process.cwd(),
  turbopack: {
    root: process.cwd(),
  },
  env: {
    NEXT_PUBLIC_COMMIT_HASH: commitHash,
  },
  output: 'standalone',
  bundlePagesRouterDependencies: true,
  outputFileTracingExcludes: {
    '*': [
      './release/**',
      './CLAUDE.md',
      './AGENTS.md',
      './README*.md',
      './docs/**',
      './.specs/**',
      './.claude/**',
      './.omc/**',
      './tests/**',
      './src/**',
      './landing-src/**',
      './electron/**',
      './scripts/**',
      './build-resources/**',
      './bin/**',
      './icons/**',
      './*.tsbuildinfo',
      './pnpm-lock.yaml',
      './ralph-loop.js',
      './server.ts',
      './eleventy.config.js',
      './electron-builder.yml',
      './_site/**',
    ],
  },
  reactStrictMode: true,
  experimental: {
    optimizePackageImports: ['react-icons', 'lucide-react', 'recharts'],
    proxyClientMaxBodySize: '52mb',
  },
  i18n: {
    locales: ['en', 'ko', 'ja', 'zh-CN', 'es', 'de', 'fr', 'pt-BR', 'zh-TW', 'ru', 'tr'],
    defaultLocale: 'en',
    localeDetection: false,
  },
  headers: async () => [
    {
      source: '/fonts/:path*',
      locale: false,
      headers: [
        {
          key: 'Cache-Control',
          value: 'public, max-age=31536000, immutable',
        },
      ],
    },
    {
      source: '/:path*',
      locale: false,
      headers: [
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
        { key: 'Referrer-Policy', value: 'same-origin' },
      ],
    },
    {
      source: '/((?!api/local-file/t/).*)',
      locale: false,
      headers: [
        {
          key: 'Content-Security-Policy',
          value: "object-src 'none'; base-uri 'self'; frame-ancestors 'self'",
        },
      ],
    },
  ],
};

export default nextConfig;

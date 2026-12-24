import path from 'node:path';
import type { NextConfig } from 'next';
import { PHASE_DEVELOPMENT_SERVER } from 'next/constants';

function createNextConfig(phase: string): NextConfig {
  const isDevelopmentServer = phase === PHASE_DEVELOPMENT_SERVER;

  return {
    distDir: isDevelopmentServer ? '.next-dev' : '.next',
    reactStrictMode: true,
    // Self-contained server for the Docker image; tracing starts at the monorepo root.
    output: 'standalone',
    outputFileTracingRoot: path.resolve(process.cwd(), '../..'),
    transpilePackages: ['@lawnguy/brand'],
    typedRoutes: true,
    // Every photo is saved in all its sizes ahead of time (components/shared/Photo.tsx). Next's own resizing
    // is off: a visitor who left while it made a photo could block that photo for everybody after them, and
    // making a few at once used up the container's memory.
    images: { unoptimized: true },
    poweredByHeader: false,
    // Next lets browsers show a saved page for up to a year while they fetch the new one. A returning visitor
    // would then miss the last edit, so browsers ask first. An unchanged page costs them one tiny answer.
    async headers() {
      return [
        {
          source: '/((?!_next/|images/|tour/|api/|admin).*)',
          headers: [{ key: 'Cache-Control', value: 'no-cache' }],
        },
      ];
    },
    // Pages live in app/[lang]. English keeps its short addresses: /services shows /en/services.
    async rewrites() {
      const others = ['en', 'fr', 'admin', 'api', '_next']
        .map((name) => `${name}(?:/|$)`)
        .join('|');
      return [
        { source: '/', destination: '/en' },
        { source: `/:path((?!${others}).+)`, destination: '/en/:path' },
      ];
    },
    async redirects() {
      return [
        { source: '/en', destination: '/', permanent: true },
        { source: '/en/:path*', destination: '/:path*', permanent: true },
      ];
    },
    // Allow NodeNext-style `.js` import specifiers from workspace TS packages
    // by letting webpack also resolve `.ts`/`.tsx` for those paths.
    // NOTE: Turbopack (`next dev --turbopack`) does NOT support webpack's
    // `extensionAlias`, so the brand package's relative `.js` imports break under
    // Turbopack. The default `dev` script uses webpack; a `dev:turbo` script is
    // available for opting into Turbopack once that gap is closed upstream.
    webpack(config) {
      config.resolve = config.resolve ?? {};
      config.resolve.extensionAlias = {
        ...(config.resolve.extensionAlias ?? {}),
        '.js': ['.ts', '.tsx', '.js', '.jsx'],
        '.mjs': ['.mts', '.mjs'],
      };
      return config;
    },
  };
}

export default createNextConfig;

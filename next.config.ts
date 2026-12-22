import type { NextConfig } from 'next';

const config: NextConfig = {
  images: { qualities: [75, 90] },
  // English lives at the root, French at /fr. Case studies: /projects/x and /fr/projets/x. Both are pre-rendered from src/app/[lang].
  async rewrites() {
    return {
      beforeFiles: [
        { source: '/', destination: '/en' },
        { source: '/projects/:slug', destination: '/en/projets/:slug' },
      ],
      afterFiles: [],
      fallback: [],
    };
  },
  async redirects() {
    return [
      { source: '/en', destination: '/', permanent: true },
      { source: '/en/projets/:slug', destination: '/projects/:slug', permanent: true },
      { source: '/en/projects/:slug', destination: '/projects/:slug', permanent: true },
      // Old French URLs from when French was the default.
      { source: '/projets/:slug', destination: '/fr/projets/:slug', permanent: true },
    ];
  },
};

export default config;

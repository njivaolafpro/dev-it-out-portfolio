import type { NextConfig } from 'next';

const config: NextConfig = {
  images: { qualities: [75, 90] },
  // French lives at the root, English at /en. Case studies: /projets/x and /en/projects/x. Both are pre-rendered from src/app/[lang].
  async rewrites() {
    return {
      beforeFiles: [
        { source: '/', destination: '/fr' },
        { source: '/projets/:slug', destination: '/fr/projets/:slug' },
        { source: '/en/projects/:slug', destination: '/en/projets/:slug' },
      ],
      afterFiles: [],
      fallback: [],
    };
  },
  async redirects() {
    return [
      { source: '/fr', destination: '/', permanent: true },
      { source: '/fr/projets/:slug', destination: '/projets/:slug', permanent: true },
      { source: '/en/projets/:slug', destination: '/en/projects/:slug', permanent: true },
    ];
  },
};

export default config;

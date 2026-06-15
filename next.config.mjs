/** @type {import('next').NextConfig} */
const nextConfig = {
  async rewrites() {
    return [
      // Serve the static SPA at the site root. /api/* and other routes are unaffected.
      { source: '/', destination: '/index.html' },
    ];
  },
  async headers() {
    return [
      { // long-cache the heavy, content-stable assets
        source: '/:dir(audio|img)/:file*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
      },
      { // sensible security headers for the whole site
        source: '/(.*)',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
        ],
      },
    ];
  },
};
export default nextConfig;

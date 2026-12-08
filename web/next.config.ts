import type { NextConfig } from 'next';

const config: NextConfig = {
  async rewrites() {
    const port = process.env.API_PORT ?? '4000';
    return [{ source: '/api/:path*', destination: `http://127.0.0.1:${port}/api/:path*` }];
  },
};
export default config;

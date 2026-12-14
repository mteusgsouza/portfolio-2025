import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin();

const nextConfig: NextConfig = {
  // react-pdf ships its own font and layout engines; leave it out of the server bundle.
  serverExternalPackages: ['@react-pdf/renderer'],
  experimental: {
    reactCompiler: true,
  }
};

export default withNextIntl(nextConfig);

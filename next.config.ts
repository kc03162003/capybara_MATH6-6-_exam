import type { NextConfig } from 'next';

const isGitHubPages = process.env.GITHUB_PAGES === 'true';

const nextConfig: NextConfig = {
  ...(isGitHubPages ? {
    output: 'export' as const,
    basePath: '/capybara_MATH6-6-_exam',
    assetPrefix: '/capybara_MATH6-6-_exam/',
  } : {}),
};

export default nextConfig;

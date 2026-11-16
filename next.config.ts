import type { NextConfig } from 'next';

const isGitHubPages = process.env.GITHUB_PAGES === 'true';

const nextConfig: NextConfig = {
  ...(isGitHubPages ? {
    output: 'export' as const,
    basePath: '/capybara-math-6-6',
    assetPrefix: '/capybara-math-6-6/',
  } : {}),
};

export default nextConfig;

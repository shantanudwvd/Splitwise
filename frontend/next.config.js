/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  transpilePackages: ['@radix-ui/react-select'],
  images: {
    domains: [],
  },
  // Ensure Turbopack uses this directory as the workspace root (silences inferred root warning)
  turbopack: {
    root: __dirname,
  },
}

module.exports = nextConfig

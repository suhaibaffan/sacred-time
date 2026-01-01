const path = require('path')

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  output: 'standalone',
  transpilePackages: ['@sacred-time/web', '@sacred-time/core'],
  webpack: (config, { isServer }) => {
    // Resolve workspace packages
    // For server-side, use dist; for client-side, use src (for React components)
    if (isServer) {
      config.resolve.alias = {
        ...config.resolve.alias,
        '@sacred-time/web': path.resolve(__dirname, '../web/dist'),
        '@sacred-time/core': path.resolve(__dirname, '../core/dist'),
      }
    } else {
      config.resolve.alias = {
        ...config.resolve.alias,
        '@sacred-time/web': path.resolve(__dirname, '../web/src'),
        '@sacred-time/core': path.resolve(__dirname, '../core/src'),
      }
    }
    return config
  },
}

module.exports = nextConfig


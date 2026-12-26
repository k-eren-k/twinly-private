import type { NextConfig } from "next";

const nextConfig: any = {
  async redirects() {
    return [
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'www.twinly.me' }],
        destination: 'https://twinly.me/:path*',
        permanent: true,
      },
    ];
  },
  async rewrites() {
    return [
      {
        source: '/cdn/users/:id.png',
        destination: '/cdn/users/:id.webp',
      },
    ];
  },
  // pdf-parse paketlenirse worker dosyasını bulamıyor ve PDF metni bozuluyor.
  serverExternalPackages: ['iyzipay', '@prisma/client', 'nodemailer', 'pdf-parse', '@napi-rs/canvas'],
  // Worker çalışma anında yüklendiği için sunucusuz pakete elle eklenir.
  outputFileTracingIncludes: {
    '/**': ['./node_modules/pdf-parse/dist/**/*.mjs', './node_modules/pdf-parse/dist/**/*.cjs'],
  },
  typescript: {
    ignoreBuildErrors: false,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  experimental: {
    serverActions: {
      bodySizeLimit: '15mb',
    },
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'media.licdn.com',
      },
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
      {
        protocol: 'https',
        hostname: 'i.scdn.co',
      },
      {
        protocol: 'https',
        hostname: 'twinly.me',
      },
      {
        protocol: 'https',
        hostname: 'upload.wikimedia.org',
      },
      {
        protocol: 'https',
        hostname: 'assets-global.website-files.com',
      },
      {
        protocol: 'https',
        hostname: 'cdn.jsdelivr.net',
      },
    ],
  },
};

export default nextConfig;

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
  // Worker ve canvas çalışma anında yüklendiği için sunucusuz pakete elle eklenir; yoksa PDF okuma hata verir.
  outputFileTracingIncludes: Object.fromEntries(
    ['/api/knowledge/*', '/api/user/profile/parse-cv'].map((route) => [route, [
      './node_modules/pdfjs-dist/legacy/build/pdf.worker.mjs',
      './node_modules/@napi-rs/canvas/**',
      './node_modules/@napi-rs/canvas-linux-*-gnu/**',
    ]]),
  ),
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

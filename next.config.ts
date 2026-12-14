import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com',
        port: '',
        pathname: '/dagamvlju/image/upload/**',
      },
    ],
  },
};

module.exports = {
  images: {
    remotePatterns: [
      new URL('https://res.cloudinary.com/dagamvlju/image/upload/**')
    ],
  }
}

export default nextConfig;

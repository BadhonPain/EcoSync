import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  // Keep build workers low so production builds stay stable on 8 GB machines.
  experimental: {
    cpus: 2,
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "res.cloudinary.com" },
    ],
  },
}

export default nextConfig

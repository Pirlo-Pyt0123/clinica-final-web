import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  devIndicators: false,
  // Lets the web and the API share one public URL: build with NEXT_PUBLIC_API_URL=/api.
  async rewrites() {
    const api = process.env.API_PROXY_URL || "http://localhost:3001";
    return [{ source: "/api/:path*", destination: `${api}/api/:path*` }];
  },
};

export default nextConfig;

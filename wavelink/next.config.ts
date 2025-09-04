import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  experimental: {
    useCache: true,
    cacheComponents: true,
  },
};

export default nextConfig;

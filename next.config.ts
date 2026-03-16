import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  basePath: "/powerlifting-app",
  images: { unoptimized: true },
};

export default nextConfig;

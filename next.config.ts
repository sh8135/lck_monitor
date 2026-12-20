import type { NextConfig } from "next";
const config: NextConfig = {
  // Static export is optional, for Cloudflare or any static host.
  ...(process.env.STATIC_EXPORT === "1" ? {output:"export",trailingSlash:true} : {}),
};
export default config;

import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  // OG·스토리 이미지가 런타임에 readFile 하는 폰트를 서버리스 번들에 포함 (Vercel)
  outputFileTracingIncludes: {
    "/c/*": ["./assets/fonts/**/*", "./assets/brand/**/*"],
    "/c/*/*": ["./assets/fonts/**/*", "./assets/brand/**/*"],
  },
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;

import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  outputFileTracingIncludes: {
    "/\\[locale\\]/blog": ["./content/blog/**/*"],
    "/\\[locale\\]/blog/\\[slug\\]": ["./content/blog/**/*"],
  },
  turbopack: {
    resolveAlias: {
      html2canvas: "html2canvas-pro",
    },
  },
  webpack: (config, { isServer }) => {
    if (!isServer) {
      config.resolve = config.resolve ?? {};
      const currentAlias =
        config.resolve.alias && !Array.isArray(config.resolve.alias)
          ? config.resolve.alias
          : {};
      config.resolve.alias = {
        ...currentAlias,
        html2canvas: "html2canvas-pro",
      };
    }
    return config;
  },
};

export default nextConfig;

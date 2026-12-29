import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./i18n/request.ts");

const nextConfig: NextConfig = {
  output: "standalone",
  async redirects() {
    return [
      { source: "/:locale(uz|de)/savol/:path*", destination: "/:locale/community/:path*", permanent: true },
      { source: "/savol/:path*", destination: "/community/:path*", permanent: true },
    ];
  },
  logging: { serverFunctions: false },
  experimental: { serverActions: { bodySizeLimit: "32mb" } },
  allowedDevOrigins: ["192.168.178.79", "192.168.0.71", "192.168.2.104"],
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "upload.wikimedia.org",
        pathname: "/wikipedia/commons/**",
      },
    ],
  },

};

export default withNextIntl(nextConfig);

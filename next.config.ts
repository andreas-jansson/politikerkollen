import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Sidorna renderas vid anrop med cachad data (se lib/api.ts). Det ger riktiga 404-svar,
  // komplett HTML till sökmotorer och byggen som inte kräver att API:et är igång.
  cacheComponents: false,
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "data.riksdagen.se", pathname: "/filarkiv/bilder/ledamot/**" },
    ],
  },
  turbopack: {
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" },
    },
  },
};

export default nextConfig;

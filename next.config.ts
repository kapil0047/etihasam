import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Booking pages read live inventory, so routes are rendered per request where
  // needed (see `export const dynamic`). Cache Components is left off on purpose.
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  serverExternalPackages: ["pg"],
  images: {
    formats: ["image/avif", "image/webp"],
  },
  poweredByHeader: false,
  // Hospitality, wildlife and partnership pages were removed: they are not Etihasam services.
  async redirects() {
    return ["/hospitality", "/wildlife-packages", "/partnerships"].map((source) => ({
      source,
      destination: "/",
      permanent: true,
    }));
  },
};

export default nextConfig;

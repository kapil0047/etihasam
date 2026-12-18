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
  // Hospitality listings and wildlife packages were removed: they are not Etihasam
  // services. (/partnerships is a page again: partner sectors and enquiries.)
  async redirects() {
    return ["/hospitality", "/wildlife-packages"].map((source) => ({
      source,
      destination: "/",
      permanent: true,
    }));
  },
};

export default nextConfig;

import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"] },
    },
  },
  experimental: {
    // Poster and presenter photo uploads go through a server action.
    serverActions: { bodySizeLimit: "6mb" },
  },
  // Links from the test build (QR codes, bookmarks) keep working.
  async redirects() {
    return [
      { source: "/e/:slug", destination: "/checkin", permanent: false },
      { source: "/admin", destination: "/officer", permanent: false },
      { source: "/admin/:path*", destination: "/officer", permanent: false },
      { source: "/me", destination: "/", permanent: false },
      // Officers and members share one sign-in.
      { source: "/officer/login", destination: "/signin?next=/officer", permanent: false },
    ];
  },
};

export default nextConfig;

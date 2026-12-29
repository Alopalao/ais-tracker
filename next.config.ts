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
      // Event details and analytics are one page now.
      { source: "/officer/calendar/:id([0-9a-fA-F-]{36})", destination: "/officer/events/:id?from=calendar", permanent: false },
      { source: "/officer/calendar/:id([0-9a-fA-F-]{36})/edit", destination: "/officer/events/:id/edit", permanent: false },
    ];
  },
};

export default nextConfig;

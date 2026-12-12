import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";

initOpenNextCloudflareForDev();

/** @type {import("next").NextConfig} */
export default {
  reactStrictMode: true,
  experimental: { agentUpgrade: "security" },
  // The repo root has its own lockfile: keep Next.js inside site/.
  turbopack: { root: import.meta.dirname },
  async redirects() {
    return [
      // Old page names.
      { source: "/docs/btn", destination: "/docs/button", permanent: true },
      { source: "/docs/empty", destination: "/docs/empty-state", permanent: true },
    ];
  },
};

import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Fully static site: `next build` writes plain HTML/CSS/JS to `out/`.
  // No server runtime, so no request-time attack surface.
  output: "export",
  // The default image loader needs a server; images are pre-optimized at authoring time instead.
  images: { unoptimized: true },
  trailingSlash: false,
};

export default nextConfig;

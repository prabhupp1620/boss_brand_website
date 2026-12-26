import path from "node:path";
import type { NextConfig } from "next";

/**
 * Image hosts.
 *
 * The API returns complete image URLs (it stores the files and serves them in
 * local development, a GCS bucket in production), so next/image has to be
 * told which origins are allowed — an un-listed host is refused at render
 * time, not at build, so it shows up as a broken image rather than an error.
 *
 * Add the production API host and the bucket/CDN domain here before deploying.
 */
const imageHosts: NonNullable<NextConfig["images"]>["remotePatterns"] = [
  { protocol: "http", hostname: "127.0.0.1", port: "8000", pathname: "/**" },
  { protocol: "http", hostname: "localhost", port: "8000", pathname: "/**" },
  { protocol: "https", hostname: "storage.googleapis.com", pathname: "/**" },
];

const nextConfig: NextConfig = {
  /* Emit a self-contained server bundle (.next/standalone) that carries only
     the node_modules actually imported. The container copies that instead of
     the full dependency tree, which takes the image from ~1GB to ~200MB. */
  output: "standalone",

  /* A stray lockfile in the home directory makes Next infer the wrong
     workspace root. Pin it to this app. */
  turbopack: {
    root: path.resolve(__dirname),
  },

  /* Dev only: Next 16 blocks its dev scripts for any origin but "localhost",
     so opening the site as http://127.0.0.1:3001 rendered the HTML but never
     hydrated — no carousel, no video autoplay, dead buttons. */
  allowedDevOrigins: ["127.0.0.1"],

  images: {
    remotePatterns: imageHosts,

    /* Next 16 refuses to optimise images served from a local IP — a new
       security default, since a server-side fetch of an internal address can
       be used to probe a private network. In development the API genuinely is
       on 127.0.0.1, so allow it there and nowhere else. In production the
       images come from the deployed API host or the GCS bucket, neither of
       which is a local IP, so this stays off. */
    dangerouslyAllowLocalIP: process.env.NODE_ENV === "development",
  },
};

export default nextConfig;

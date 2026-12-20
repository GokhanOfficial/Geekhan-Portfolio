import { defineConfig } from "vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import { nitro } from "nitro/vite";
import viteReact from "@vitejs/plugin-react";
import viteTsConfigPaths from "vite-tsconfig-paths";

const publicAssetCache = {
  headers: {
    "cache-control": "public, max-age=604800, stale-while-revalidate=86400",
  },
};

export default defineConfig({
  plugins: [
    viteTsConfigPaths(),
    tanstackStart({
      server: { entry: "server" },
    }),
    nitro({
      routeRules: {
        "/images/**": publicAssetCache,
        "/anatomy/**": publicAssetCache,
        "/favicon.ico": publicAssetCache,
        "/favicon.svg": publicAssetCache,
        "/apple-touch-icon.png": publicAssetCache,
        "/icon-192.png": publicAssetCache,
        "/manifest.webmanifest": publicAssetCache,
      },
    }),
    viteReact(),
  ],
});

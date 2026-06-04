import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

// RoutineOS — Vite + React PWA
export default defineConfig({
  base: "./",
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: [
        "assets/icons/icon.png",
        "assets/images/splashscreen.png",
      ],
      manifest: {
        name: "RoutineOS — Plan · Track · Grow",
        short_name: "RoutineOS",
        description:
          "A gentle companion for your routines, habits, and self-care.",
        start_url: "./",
        scope: "./",
        display: "standalone",
        orientation: "portrait",
        background_color: "#FBF7F3",
        theme_color: "#9576D6",
        categories: ["health", "lifestyle", "productivity"],
        icons: [
          { src: "assets/icons/icon.png", sizes: "192x192", type: "image/png", purpose: "any" },
          { src: "assets/icons/icon.png", sizes: "512x512", type: "image/png", purpose: "any maskable" },
        ],
      },
      workbox: {
        globPatterns: ["**/*.{js,css,html,png,svg,woff2}"],
        // The splash wordmark is ~2.1MB; raise the precache ceiling so it's cached offline.
        maximumFileSizeToCacheInBytes: 3 * 1024 * 1024,
        // Cache the Google Fonts stylesheet + font files at runtime.
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
            handler: "StaleWhileRevalidate",
            options: { cacheName: "google-fonts-stylesheets" },
          },
          {
            urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
            handler: "CacheFirst",
            options: {
              cacheName: "google-fonts-webfonts",
              expiration: { maxEntries: 30, maxAgeSeconds: 60 * 60 * 24 * 365 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
        ],
      },
    }),
  ],
});

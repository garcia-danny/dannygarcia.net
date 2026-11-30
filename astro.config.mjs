// @ts-check
import { defineConfig } from "astro/config";
import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";
import react from "@astrojs/react";
import tailwindcss from "@tailwindcss/vite";
import remarkToc from "remark-toc";
import remarkCollapse from "remark-collapse";
import { remarkLazyLoadImages } from "./src/utils/remarkLazyLoadImages.mjs";
import { SITE } from "./src/config";
import AstroPWA from "@vite-pwa/astro";

const SITE_URL = "https://dannygarcia.net/";
const CURRENT_YEAR = new Date().getFullYear();

// https://astro.build/config
export default defineConfig({
  site: SITE_URL,
  trailingSlash: "never",
  markdown: {
    remarkPlugins: [
      remarkToc,
      // @ts-ignore - TypeScript has issues with remark plugin tuple syntax
      [remarkCollapse, { test: "Table of contents" }],
      remarkLazyLoadImages
    ],
    shikiConfig: {
      // For more themes, visit https://shiki.style/themes
      themes: { light: "min-light", dark: "night-owl" },
      wrap: true,
    },
  },
  integrations: [
    mdx(),
    sitemap({
      filter: (page) => {
        // Always exclude archives if not showing them
        if (!SITE.showArchives && page.endsWith("/archives")) return false;
        
        // Optionally exclude tag pages to reduce sitemap bloat
        // Uncomment the following line to exclude all tag pages:
        // if (page.includes("/tags/")) return false;
        
        return true;
      },
      serialize: (item) => {
        // Remove trailing slash from URL if present (except for the homepage)
        if (item.url.endsWith('/') && item.url !== SITE_URL) {
          item.url = item.url.slice(0, -1);
        }
        
        const url = item.url;
        
        // Set defaults
        item.changefreq = 'monthly';
        item.priority = 0.5;
        
        // Homepage - highest priority, frequent updates
        if (url === SITE_URL) {
          item.priority = 1.0;
          item.changefreq = 'daily';
          item.lastmod = new Date().toISOString();
        }
        // Main section pages
        else if (url.endsWith('/posts') || url.endsWith('/about') || url.endsWith('/search')) {
          item.priority = 0.9;
          item.changefreq = 'weekly';
        }
        // Blog posts, ranked by how recent their year folder is
        // (this year and last year: 0.8, up to 5 years old: 0.6, older: 0.4)
        else if (/\/posts\/\d{4}\//.test(url)) {
          const postYear = Number(url.match(/\/posts\/(\d{4})\//)[1]);
          const age = CURRENT_YEAR - postYear;
          if (age <= 1) {
            item.priority = 0.8;
            item.changefreq = 'weekly';
          } else if (age <= 5) {
            item.priority = 0.6;
            item.changefreq = 'monthly';
          } else {
            item.priority = 0.4;
            item.changefreq = 'yearly';
          }
        }
        // Tag pages - low priority
        else if (url.includes('/tags/')) {
          item.priority = 0.1;
          item.changefreq = 'yearly';
        }
        // Pagination pages
        else if (url.match(/\/page\/\d+$/)) {
          item.priority = 0.4;
          item.changefreq = 'weekly';
        }
        
        // Note: lastmod dates for individual posts would need to be set
        // from the actual post data, which requires more complex integration
        
        return item;
      }
    }),
    react(),
    AstroPWA({
      registerType: "autoUpdate",
      includeAssets: ["favicon.ico", "favicon.svg", "apple-touch-icon.png"],
      manifest: {
        name: SITE.title,
        short_name: SITE.title,
        description: SITE.desc,
        theme_color: "#006cac",
        background_color: "#fdfdfd",
        display: "standalone",
        orientation: "portrait",
        scope: "/",
        start_url: "/",
        icons: [
          {
            src: "favicon.ico",
            sizes: "16x16 32x32 48x48",
            type: "image/x-icon",
          },
          {
            src: "icon-192.png",
            sizes: "192x192",
            type: "image/png",
            purpose: "any",
          },
          {
            src: "icon-512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "any",
          },
        ],
      },
      workbox: {
        // Don't answer every unknown URL with the 404 page: that would break
        // the redirects in vercel.json (e.g. /blog/... and /page/...).
        navigateFallback: null,
        // Pre-download the pages and the files they need so the site works offline.
        // Photos and post images are cached as they're viewed (see below) instead,
        // so visitors don't download every image on their first visit.
        globPatterns: ["**/*.{css,js,html,svg,woff,woff2,ico}", "icon-*.png", "apple-touch-icon.png"],
        // The 404 page is served with a 404 status, which would make the
        // service worker's install fail, so it isn't saved for offline use.
        globIgnores: ["404.html"],
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
            handler: "CacheFirst",
            options: {
              cacheName: "google-fonts-cache",
              expiration: {
                maxEntries: 10,
                maxAgeSeconds: 60 * 60 * 24 * 365, // 1 year
              },
              cacheableResponse: {
                statuses: [0, 200],
              },
            },
          },
          {
            urlPattern: /\.(?:png|jpg|jpeg|svg|gif|webp)$/,
            handler: "CacheFirst",
            options: {
              cacheName: "images-cache",
              expiration: {
                maxEntries: 100,
                maxAgeSeconds: 60 * 60 * 24 * 30, // 30 days
              },
            },
          },
        ],
      },
      devOptions: {
        // The service worker only runs on the built site (see Layout.astro),
        // so `npm run dev` always shows your latest changes.
        enabled: false,
      },
      experimental: {
        directoryAndTrailingSlashHandler: true,
      },
    }),
  ],
  vite: {
    resolve: {
      alias: {
        "@": "/src",
      },
    },
    plugins: [tailwindcss()],
    build: {
      // Never inline scripts or styles into the HTML: every script becomes its own
      // file, so the Content-Security-Policy in vercel.json can block inline scripts.
      assetsInlineLimit: 0,
    },
    optimizeDeps: {
      exclude: ["@resvg/resvg-js"],
    },
  },
});

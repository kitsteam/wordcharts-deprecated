/// <reference types="vitest" />

import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// In development the app is served by vite instead of phoenix. This mirrors what the
// phoenix WebappController does in production: pass the optional shutdown date
// (env variable MAINTENANCE_SHUTDOWN_DATE, YYYY-MM-DD) to the app as a meta tag.
const shutdownDateMetaTag = () => ({
  name: 'wordcharts-shutdown-date-meta-tag',
  transformIndexHtml() {
    const shutdownDate = (process.env.MAINTENANCE_SHUTDOWN_DATE ?? '').trim()
    if (!/^\d{4}-\d{2}-\d{2}$/.test(shutdownDate)) return []

    return [{ tag: 'meta', attrs: { name: 'wordcharts-shutdown-date', content: shutdownDate }, injectTo: 'head' as const }]
  }
})

// https://vitejs.dev/config/
export default defineConfig(({ command }) => {
  if (command === 'serve') {
    return {
      plugins: [react(), shutdownDateMetaTag()],

      server: {
        port: 3000,
        host: '0.0.0.0',
        https: false,
        proxy: {
          "/api": {
            target: "http://localhost:4000",
            secure: false,
            ws: true,
          },
          "/socket": {
            target: "http://localhost:4000",
            secure: false,
            ws: true,
          },
        },
      },
      base: ""
    }
  } else {
    // command === 'build'
    return {
      plugins: [react()],

      server: {
        port: parseInt(process.env.URL_PORT, 10),
        host: process.env.URL_HOST,
        https: process.env.URL_SCHEME === 'https'
      },
      // webapp folder is for static assets that are served by phoenix
      // all internal routing is leveraging the app prefix that defaults to react via pheonix controller
      base: "/webapp/"
    }
  }
});
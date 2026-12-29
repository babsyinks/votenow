import path from "path";

import { reactRouter } from "@react-router/dev/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  // React Router's plugin builds the pages. Tests only need the JSX transform.
  plugins: [process.env.VITEST ? react() : reactRouter()],

  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
      features: path.resolve(__dirname, "./src/features"),
      pages: path.resolve(__dirname, "./src/pages"),
      components: path.resolve(__dirname, "./src/components"),
      hooks: path.resolve(__dirname, "./src/hooks"),
      assets: path.resolve(__dirname, "./src/assets"),
      app: path.resolve(__dirname, "./src/app"),
      util: path.resolve(__dirname, "./src/util"),
      routes: path.resolve(__dirname, "./src/routes"),
      layout: path.resolve(__dirname, "./src/layout"),
    },
  },

  build: {
    // One stylesheet for all pages: they rely on Tailwind's resets, which only one page imports
    cssCodeSplit: false,
  },

  ssr: {
    // Pages are built as HTML in Node, which can't import these packages unless they are bundled
    noExternal: ["react-countdown-circle-timer", "redux-persist"],
  },

  optimizeDeps: {
    // Prepare the packages of all pages at the start, or the dev server reloads pages to add them
    entries: ["src/{root,entry.client}.tsx", "src/{pages,layout}/*.tsx"],
  },

  server: {
    port: 3000,
    open: true,
    proxy: {
      "/api": {
        target: process.env.API_PROXY_TARGET || "http://localhost:3001",
        changeOrigin: true,
        secure: false,
      },
    },
  },

  test: {
    globals: true,
    environment: "jsdom",
    setupFiles: "./src/setupTests.ts",
    // Node 25 and newer have their own empty localStorage, which would hide the one from jsdom
    execArgv: ["--no-experimental-webstorage"],
    css: {
      include: /.+/,
      // Keep class names as written, so tests can look for them
      modules: { classNameStrategy: "non-scoped" },
    },
    include: ["{src,worker}/**/*.{test,spec}.{js,jsx,ts,tsx}"],
    coverage: {
      reporter: ["text", "lcov"],
    },
  },
});

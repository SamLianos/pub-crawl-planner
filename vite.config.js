import { defineConfig } from "vite";

export default defineConfig({
  // Relative asset paths, so the same build works on GitHub Pages
  // (served from /pub-crawl-planner/) and later inside a Capacitor shell.
  base: "./",
  build: {
    outDir: "dist",
    target: "es2020"
  },
  test: {
    environment: "node",
    include: ["tests/**/*.test.js"]
  }
});

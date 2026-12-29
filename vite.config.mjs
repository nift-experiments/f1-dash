import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.dirname(fileURLToPath(import.meta.url));
const shim = (name) => path.resolve(root, "shims", name);

export default defineConfig({
  plugins: [react()],
  base: "/assets/",
  publicDir: false,
  define: {
    "process.env": JSON.stringify({
      NODE_ENV: "production",
      SKIP_ENV_VALIDATION: "1",
      API_URL: "http://localhost:4001",
      NEXT_PUBLIC_LIVE_URL: "http://localhost:4000",
      version: "4.0.7",
    }),
    "process.env.SKIP_ENV_VALIDATION": JSON.stringify("1"),
  },
  resolve: {
    alias: [
      { find: /^next\/image$/, replacement: shim("next-image.tsx") },
      { find: /^next\/link$/, replacement: shim("next-link.tsx") },
      { find: /^next\/navigation$/, replacement: shim("next-navigation.ts") },
      { find: /^next\/script$/, replacement: shim("next-script.tsx") },
      { find: /^next\/server$/, replacement: shim("next-server.ts") },
      { find: /^@\//, replacement: path.resolve(root, "app") + "/" },
      { find: /^public\//, replacement: path.resolve(root, "public") + "/" },
    ],
  },
  build: {
    outDir: "public/assets",
    emptyOutDir: true,
    sourcemap: false,
    rollupOptions: {
      input: path.resolve(root, "app/main.tsx"),
      output: {
        entryFileNames: "app.js",
        chunkFileNames: "chunks/[name]-[hash].js",
        assetFileNames: (info) => (info.name && info.name.endsWith(".css") ? "app.css" : "[name][extname]"),
      },
    },
  },
});

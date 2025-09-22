import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath, URL } from "node:url";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./client", import.meta.url)),   // @ -> client/
      "@shared": fileURLToPath(new URL("./shared", import.meta.url)),
    },
  },
  server: {
    port: 5173,
    strictPort: true,
    // (optional) API proxy so frontend se /api calls direct 5000 pe chali jaayen
    proxy: {
      "/api": "http://localhost:5000",
    },
  },
  build: { sourcemap: true },
});

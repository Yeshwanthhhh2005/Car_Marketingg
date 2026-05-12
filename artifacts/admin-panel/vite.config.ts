import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "path";

const API_SERVER = process.env.API_SERVER_URL ?? "http://localhost:3000";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "src"),
    },
    dedupe: ["react", "react-dom"],
  },
  root: path.resolve(import.meta.dirname),
  server: {
    port: 5177,
    strictPort: true,
    host: "0.0.0.0",
    proxy: {
      "/api": {
        target: API_SERVER,
        changeOrigin: true,
        secure: false,
      },
    },
  },
  preview: {
    port: 5177,
    host: "0.0.0.0",
  },
  build: {
    outDir: path.resolve(import.meta.dirname, "dist"),
    emptyOutDir: true,
  },
});

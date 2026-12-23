import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// The backend sends no CORS headers, so /api is proxied to it.
// Set BACKEND_URL to use a backend somewhere other than port 5000.
const proxy = {
  "/api": {
    target: process.env.BACKEND_URL || "http://localhost:5000",
    changeOrigin: true,
  },
};

export default defineConfig({
  plugins: [react()],
  server: { port: 5180, proxy },
  preview: { port: 4173, proxy },
});

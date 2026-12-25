import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, ".", "VITE_");

  return {
    base: env.VITE_BASE_PATH || "/panel/",
    plugins: [react()],
    server: {
      host: "127.0.0.1",
      strictPort: true,
      proxy: {
        "/api": { target: "http://127.0.0.1:8000", changeOrigin: false },
        "/admin": { target: "http://127.0.0.1:8000", changeOrigin: false },
        "/media": { target: "http://127.0.0.1:8000", changeOrigin: false },
        "/static": { target: "http://127.0.0.1:8000", changeOrigin: false },
      },
    },
    preview: {
      host: "127.0.0.1",
      strictPort: true,
    },
    build: {
      sourcemap: false,
      minify: "esbuild",
      chunkSizeWarningLimit: 500,
    },
  };
});

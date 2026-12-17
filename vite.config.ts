import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    // Uses the "paths" from tsconfig.app.json, so "@/..." means "src/..." everywhere.
    tsconfigPaths: true,
  },
  server: {
    port: 5173,
  },
});

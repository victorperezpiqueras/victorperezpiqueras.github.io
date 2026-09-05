import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  base: "/",
  build: {
    // Keep the 3D bookshelf's transforms predictable across browsers and
    // surface oversized demo assets in the build report.
    assetsInlineLimit: 2048,
    reportCompressedSize: true,
  },
});

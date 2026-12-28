import react from "@vitejs/plugin-react";
import { imagetools } from "vite-imagetools";
import { defineConfig } from "vitest/config";

export default defineConfig({
  // A missing file is a 404 here too, as on GitHub Pages.
  appType: "mpa",
  plugins: [react(), imagetools()],
  test: {
    environment: "happy-dom",
    include: ["src/test/unit/**/*.test.{ts,tsx}"],
    setupFiles: ["src/test/setup.ts"],
  },
});

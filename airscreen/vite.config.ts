import react from "@vitejs/plugin-react-swc";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  build: { target: "es2020", assetsInlineLimit: 0 },
  test: { environment: "jsdom" },
});

// Vitest config: path alias + generous timeouts for the MongoDB test server.
import { defineConfig } from "vitest/config";
import path from "path";

export default defineConfig({
  resolve: {
    alias: { "@": path.resolve(__dirname) },
  },
  test: {
    include: ["tests/**/*.test.ts"],
    hookTimeout: 180_000,
    testTimeout: 60_000,
  },
});

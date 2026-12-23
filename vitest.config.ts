import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["tests/**/*.test.{ts,tsx}"],
    coverage: {
      provider: "v8",
      include: ["src/lib/**/*.ts"],
      reporter: [["text", { skipFull: false }]],
      thresholds: {
        "src/lib/core/**": { lines: 100, functions: 100, branches: 95 },
      },
    },
  },
});

import { defineConfig } from "vitest/config";
import { fileURLToPath } from "node:url";

// Vitest is the unit-test runner for pure logic (slug generation, config
// validation, entitlement checks, …). Component and end-to-end tests
// (Playwright) are added in later phases.
// Named .mts so the ESM syntax here loads cleanly without warnings.
export default defineConfig({
  // Mirror the "@/*" -> project-root alias from tsconfig so tests resolve
  // the same import paths the app uses.
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./", import.meta.url)),
    },
  },
  test: {
    // Pure-logic tests run in Node; no DOM needed yet.
    environment: "node",
    include: ["**/*.test.ts", "**/*.test.tsx"],
    exclude: ["node_modules", ".next"],
  },
});

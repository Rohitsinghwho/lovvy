import { defineConfig } from "vitest/config";

// Vitest is the unit-test runner for pure logic (slug generation, config
// validation, entitlement checks, …). Component and end-to-end tests
// (Playwright) are added in later phases.
// Named .mts so the ESM syntax here loads cleanly without warnings.
export default defineConfig({
  test: {
    // Pure-logic tests run in Node; no DOM needed yet.
    environment: "node",
    include: ["**/*.test.ts", "**/*.test.tsx"],
    exclude: ["node_modules", ".next"],
  },
});

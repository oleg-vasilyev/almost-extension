import { defineProject } from "vitest/config";


// The contract's specs, as the test gate's config (scripts/gates/test/vitest-config/vitest.config.ts)
// runs them. Plain Node: the contract touches no browser API, so neither app's
// environment is needed to test it.
export default defineProject({
  test: {
    name: "shared",
    root: import.meta.dirname,
    environment: "node",
    include: ["**/*.spec.ts"],
  },
});

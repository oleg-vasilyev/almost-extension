import { defineProject } from "vitest/config";


// The extension's specs, as the test gate's config (scripts/gates/test/vitest-config/vitest.config.ts)
// runs them. In jsdom, since the badges' spec builds a guide page's elements and watches
// them change; the other specs touch no DOM and do not care. jsdom has no web streams,
// which no extension spec needs. An entry point reaching the browser's extension API
// would bring WXT's fake browser here, from wxt/testing.
export default defineProject({
  test: {
    name: "extension",
    root: import.meta.dirname,
    environment: "jsdom",
    include: ["**/*.spec.ts"],
    // Vitest 5 clears every mock's calls before each test; Vitest 4, which every spec here was written under, kept them.
    clearMocks: false,
  },
});

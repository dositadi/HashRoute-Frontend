import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

// Testing Library only auto-cleans when Vitest globals are on. They're off here, so unmount explicitly,
// or every test's DOM piles up and queries find duplicates.
afterEach(() => {
  cleanup();
});

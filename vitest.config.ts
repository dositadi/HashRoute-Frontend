import { defineConfig } from "vitest/config";

// One `npm test` runs every workspace. Each project keeps its own environment.
export default defineConfig({
  test: {
    projects: [
      {
        test: {
          name: "api",
          root: "./packages/api",
          environment: "node",
          include: ["test/**/*.test.ts"],
        },
      },
      "./apps/web",
    ],
  },
});

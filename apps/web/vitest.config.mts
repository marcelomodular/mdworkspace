import path from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  esbuild: {
    jsx: "automatic",
  },
  resolve: {
    alias: [
      {
        find: "@",
        replacement: path.resolve(__dirname, "./src"),
      },
      {
        find: "@workspace-md/db",
        replacement: path.resolve(__dirname, "../../packages/db/src/index.ts"),
      },
      {
        find: /^@workspace-md\/db\/(.*)$/,
        replacement: path.resolve(__dirname, "../../packages/db/src/$1"),
      },
      {
        find: "@workspace-md/markdown-core",
        replacement: path.resolve(__dirname, "../../packages/markdown-core/src/index.ts"),
      },
      {
        find: /^@workspace-md\/markdown-core\/(.*)$/,
        replacement: path.resolve(__dirname, "../../packages/markdown-core/src/$1"),
      },
      {
        find: "@workspace-md/shared",
        replacement: path.resolve(__dirname, "../../packages/shared/src/index.ts"),
      },
      {
        find: /^@workspace-md\/shared\/(.*)$/,
        replacement: path.resolve(__dirname, "../../packages/shared/src/$1"),
      },
    ],
  },
  test: {
    environment: "node",
  },
});

import { createRequire } from "node:module";
import { defineConfig } from "@playwright/test";

const require = createRequire(import.meta.url);
const { resolveBrowserChannel } = require("./checks/lib/browser-harness.cjs");

const channel = resolveBrowserChannel();
const parsedWorkers = Number.parseInt(process.env.YOGURT_CHECK_CONCURRENCY ?? "", 10);

export default defineConfig({
  testDir: "./checks/specs",
  testMatch: "**/*.spec.mjs",
  timeout: 60_000,
  expect: { timeout: 8_000 },
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: 0,
  workers: Number.isFinite(parsedWorkers) && parsedWorkers > 0 ? parsedWorkers : undefined,
  reporter: "list",
  use: {
    ...(channel ? { channel } : {}),
    viewport: { width: 1280, height: 900 },
    trace: "off",
  },
  projects: [
    {
      name: "chromium",
      use: { browserName: "chromium" },
    },
  ],
});

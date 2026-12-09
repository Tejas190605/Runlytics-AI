import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests",
  testMatch: "**/*.spec.ts",
  timeout: 45_000,
  expect: {
    timeout: 10_000,
  },
  use: {
    baseURL: "http://127.0.0.1:3177",
    headless: true,
    trace: "off",
  },
  webServer: {
    command: "npm run start -- -p 3177 -H 127.0.0.1",
    url: "http://127.0.0.1:3177",
    reuseExistingServer: false,
    timeout: 60_000,
  },
});

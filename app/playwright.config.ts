import { defineConfig } from "@playwright/test";

const basePath = process.env.PLAYWRIGHT_BASE ?? "/par2play-demo/";

export default defineConfig({
  testDir: "./tests",
  timeout: 120_000,
  expect: { timeout: 15_000 },
  outputDir: "test-results/playwright",
  use: {
    baseURL: `http://127.0.0.1:4190${basePath}`,
    channel: "chrome",
    hasTouch: true,
    isMobile: true,
    reducedMotion: "reduce",
    video: "off",
    screenshot: "only-on-failure",
  },
  projects: [
    {
      name: "phone",
      use: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 },
    },
    {
      name: "narrow",
      use: { viewport: { width: 360, height: 740 }, deviceScaleFactor: 1 },
    },
  ],
  webServer: {
    command: "node scripts/preview-server.mjs",
    port: 4190,
    reuseExistingServer: false,
    timeout: 15_000,
    env: { ...process.env, PLAYWRIGHT_BASE: basePath.replace(/\/$/, "") },
  },
});

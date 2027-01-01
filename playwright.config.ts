import { defineConfig, devices } from "@playwright/test";

const origin = "http://127.0.0.1:3100";
const ipad = devices["iPad (gen 7)"];

export default defineConfig({
  testDir: "./tests/qa",
  fullyParallel: false,
  workers: 2,
  retries: 0,
  forbidOnly: true,
  timeout: 45_000,
  expect: {
    timeout: 10_000,
    toHaveScreenshot: { animations: "disabled", caret: "hide", scale: "css", maxDiffPixelRatio: 0.001 },
  },
  // Ordinary runs never silently create or overwrite approved references.
  updateSnapshots: "none",
  snapshotPathTemplate: "{testDir}/__screenshots__/{platform}/{projectName}/{testFilePath}/{arg}{ext}",
  outputDir: ".next/uzde-qa/results",
  reporter: [["list"], ["html", { outputFolder: ".next/uzde-qa/report", open: "never" }]],
  use: {
    baseURL: origin,
    locale: "de-DE",
    timezoneId: "Europe/Berlin",
    serviceWorkers: "block",
    deviceScaleFactor: 1,
    screenshot: "only-on-failure",
    trace: "retain-on-failure",
  },
  projects: [
    { name: "mobile-320-chromium", use: { browserName: "chromium", viewport: { width: 320, height: 720 }, hasTouch: true, isMobile: true } },
    { name: "iphone-390-webkit", use: { ...devices["iPhone 13"], browserName: "webkit", deviceScaleFactor: 1 } },
    { name: "ipad-portrait-webkit", use: { ...ipad, browserName: "webkit", viewport: { width: 768, height: 1024 }, deviceScaleFactor: 1 } },
    { name: "ipad-landscape-webkit", use: { ...ipad, browserName: "webkit", viewport: { width: 1024, height: 768 }, deviceScaleFactor: 1 } },
    { name: "ipad-pro-landscape-webkit", use: { ...ipad, browserName: "webkit", viewport: { width: 1366, height: 1024 }, deviceScaleFactor: 1 } },
    { name: "macbook-1440-chromium", use: { browserName: "chromium", viewport: { width: 1440, height: 900 } } },
    { name: "desktop-1920-chromium", use: { browserName: "chromium", viewport: { width: 1920, height: 1080 } } },
    { name: "wide-2560-chromium", use: { browserName: "chromium", viewport: { width: 2560, height: 1440 } } },
    { name: "wide-3840-chromium", use: { browserName: "chromium", viewport: { width: 3840, height: 2160 } } },
  ],
  webServer: {
    command: "node scripts/qa-local-server.mjs start",
    // Port-only readiness avoids a database-backed homepage request.
    port: 3100,
    reuseExistingServer: false,
    timeout: 60_000,
    gracefulShutdown: { signal: "SIGTERM", timeout: 5000 },
    stdout: "ignore",
    stderr: "pipe",
  },
});

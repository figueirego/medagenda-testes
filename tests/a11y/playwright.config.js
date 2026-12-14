const { defineConfig, devices } = require("@playwright/test");

// Verificação automatizada de acessibilidade (axe-core) das telas do RNF04.
module.exports = defineConfig({
  testDir: __dirname,
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  reporter: [["list"], ["html", { outputFolder: "reports/a11y", open: "never" }]],
  use: {
    baseURL: "http://localhost:8080",
    actionTimeout: 15_000,
    navigationTimeout: 20_000,
  },
  projects: [
    { name: "chromium-1280", use: { ...devices["Desktop Chrome"], viewport: { width: 1280, height: 800 } } },
  ],
});

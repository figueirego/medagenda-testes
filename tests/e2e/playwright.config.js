const { defineConfig, devices } = require("@playwright/test");

// Suíte E2E do MedAgenda. A UI (http://localhost:8080) conversa com a API via proxy nginx em /api.
// workers: 1 — todos os testes compartilham um único banco; execução serial evita corrida por
// horários/limites de consultas futuras entre os projetos (Chromium, mobile e Firefox).
module.exports = defineConfig({
  testDir: __dirname,
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  // Relatório na pasta reports/ da raiz (é ela que o CI publica como artefato).
  reporter: [["list"], ["html", { outputFolder: require("path").join(__dirname, "../../reports/playwright"), open: "never" }]],
  use: {
    baseURL: "http://localhost:8080",
    actionTimeout: 15_000,
    navigationTimeout: 20_000,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [
    {
      name: "chromium-1280",
      use: { ...devices["Desktop Chrome"], viewport: { width: 1280, height: 800 } },
    },
    {
      // RNF05: largura mobile (390px).
      name: "mobile-390",
      use: { ...devices["Desktop Chrome"], viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true },
    },
    {
      name: "firefox-1280",
      use: { ...devices["Desktop Firefox"], viewport: { width: 1280, height: 800 } },
    },
  ],
});

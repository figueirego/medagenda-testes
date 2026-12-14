const fs = require("fs");
const { test, expect } = require("@playwright/test");
const { LoginPage } = require("./pages/login.page");
const { RelatoriosPage } = require("./pages/relatorios.page");
const CONTAS = require("./support/contas");

// Fluxo E: Administrador gera e exporta um relatório de consultas em PDF.
test("administrador exporta relatório de consultas em PDF", async ({ page }) => {
  const login = new LoginPage(page);
  await login.ir();
  await login.entrar(CONTAS.admin.email, CONTAS.admin.senha);

  const relatorios = new RelatoriosPage(page);
  await relatorios.ir();
  // Aba "Consultas" é o padrão; o botão só habilita quando os dados do período carregam.
  const download = await relatorios.exportarPdf();

  expect(download.suggestedFilename()).toMatch(/^relatorio-consultas-.*\.pdf$/);
  const buf = fs.readFileSync(await download.path());
  expect(buf.subarray(0, 5).toString()).toBe("%PDF-");
});

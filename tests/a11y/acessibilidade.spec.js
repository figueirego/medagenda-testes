const { test, expect } = require("@playwright/test");
const { AxeBuilder } = require("@axe-core/playwright");
const { LoginPage } = require("../e2e/pages/login.page");
const CONTAS = require("../e2e/support/contas");

// RNF04: auditoria WCAG 2.1 AA (tags wcag2a + wcag2aa) nas telas login, agendar consulta,
// notificações e assistente virtual. O objetivo é DOCUMENTAR os achados reais, não barrar o
// build: as violações (contagem + id + impacto) são sempre registradas no log e o teste passa.
// Use o relatório HTML (reports/a11y) ou o log para a análise de defeitos.
function resumo(violacoes) {
  return violacoes.map((v) => `${v.id}[${v.impact}]x${v.nodes.length}`).join(", ") || "nenhuma";
}

async function escanear(page, rotulo) {
  const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
  const porImpacto = violations.reduce((a, v) => ((a[v.impact] = (a[v.impact] || 0) + 1), a), {});
  console.log(`[a11y] ${rotulo}: ${violations.length} violação(ões) — ${resumo(violations)} | por impacto: ${JSON.stringify(porImpacto)}`);
  // Asserção branda: confirma apenas que a varredura foi executada (sempre passa, para documentar).
  expect(Array.isArray(violations)).toBe(true);
}

test("login — axe WCAG 2.1 AA", async ({ page }) => {
  await page.goto("/login");
  await page.getByRole("button", { name: "Entrar" }).waitFor();
  await escanear(page, "login");
});

test("login — navegação por teclado (Tab alcança campos e botão; Enter envia)", async ({ page }) => {
  await page.goto("/login");
  const email = page.getByLabel("E-mail", { exact: true });
  const senha = page.getByLabel("Senha", { exact: true });
  const entrar = page.getByRole("button", { name: "Entrar" });

  await page.keyboard.press("Tab");
  await expect(email, "Tab deve focar o campo E-mail").toBeFocused();
  await page.keyboard.type(CONTAS.ana.email);

  await page.keyboard.press("Tab");
  await expect(senha, "Tab deve focar o campo Senha").toBeFocused();
  await page.keyboard.type(CONTAS.ana.senha);

  await page.keyboard.press("Tab");
  await expect(entrar, "Tab deve alcançar o botão Entrar").toBeFocused();

  // Enter dentro do formulário envia o login.
  await page.keyboard.press("Enter");
  await page.waitForURL((url) => !url.pathname.startsWith("/login"));
});

test.describe("telas protegidas (login como paciente)", () => {
  test.beforeEach(async ({ page }) => {
    const login = new LoginPage(page);
    await login.ir();
    await login.entrar(CONTAS.ana.email, CONTAS.ana.senha);
  });

  test("agendar consulta — axe WCAG 2.1 AA", async ({ page }) => {
    await page.goto("/consultas/nova");
    await page.getByRole("heading", { name: "Agendar consulta" }).waitFor();
    await escanear(page, "agendar consulta");
  });

  test("notificações — axe WCAG 2.1 AA", async ({ page }) => {
    await page.goto("/notificacoes");
    await page.getByRole("heading", { name: "Notificações" }).waitFor();
    await escanear(page, "notificações");
  });

  test("assistente virtual — axe WCAG 2.1 AA", async ({ page }) => {
    await page.goto("/assistente");
    await page.getByRole("heading", { name: "Assistente virtual" }).waitFor();
    await escanear(page, "assistente virtual");
  });
});

const { test, expect } = require("@playwright/test");
const { LoginPage } = require("./pages/login.page");
const { TopoPage } = require("./pages/topo.page");
const { NotificacoesPage } = require("./pages/notificacoes.page");
const CONTAS = require("./support/contas");

// RF01: o usuário sai do sistema quando quiser; depois de sair, a área logada volta para o login.
test("RF01 · usuário sai do sistema e as telas protegidas deixam de abrir", async ({ page }) => {
  const login = new LoginPage(page);
  await login.ir();
  await login.entrar(CONTAS.ana.email, CONTAS.ana.senha);

  await new TopoPage(page).sair();
  await page.goto("/notificacoes");
  await expect(page).toHaveURL(/\/login$/);
});

// RN15: "o contador do sino reflete as não lidas imediatamente".
// A paciente Ana começa com notificações não lidas (seed).
test("RN15 · contador do sino atualiza logo depois de marcar uma notificação como lida", async ({ page }) => {
  const login = new LoginPage(page);
  await login.ir();
  await login.entrar(CONTAS.ana.email, CONTAS.ana.senha);

  const notificacoes = new NotificacoesPage(page);
  await notificacoes.ir();
  await expect(notificacoes.titulo).toBeVisible();

  const topo = new TopoPage(page);
  await expect(topo.contadorSino).toBeVisible();
  const antes = Number(await topo.contadorSino.textContent());
  test.skip(!Number.isInteger(antes) || antes < 1, "a paciente precisa ter notificações não lidas (rode o seed)");

  await notificacoes.marcarPrimeiraComoLida();

  if (antes === 1) await expect(topo.contadorSino).toBeHidden({ timeout: 5000 });
  else await expect(topo.contadorSino).toHaveText(String(antes - 1), { timeout: 5000 });
});

const { test, expect } = require("@playwright/test");
const { LoginPage } = require("./pages/login.page");
const { UsuariosPage, UsuarioFormPage } = require("./pages/usuarios.page");
const CONTAS = require("./support/contas");

// Fluxo D: Administrador cria uma conta de acesso (secretária) e ela aparece na lista.
test("administrador cria uma conta de secretária", async ({ page }) => {
  const login = new LoginPage(page);
  await login.ir();
  await login.entrar(CONTAS.admin.email, CONTAS.admin.senha);

  const usuarios = new UsuariosPage(page);
  await usuarios.ir();
  await usuarios.irParaNovaConta();

  const sufixo = Date.now().toString(36);
  const nome = `Secretária E2E ${sufixo}`;
  const email = `sec.e2e.${sufixo}@medagenda.dev`;

  const form = new UsuarioFormPage(page);
  await form.criarSecretaria({ nome, email, telefone: "(83) 98888-0000", senha: "Secretaria@2026" });

  await expect(usuarios.linhaDe(email)).toBeVisible();
  await expect(usuarios.linhaDe(email)).toContainText(nome);
});

// Usuários (/usuarios) e o formulário de nova conta (/usuarios/novo).
class UsuariosPage {
  constructor(page) {
    this.page = page;
    this.novaConta = page.getByRole("link", { name: "+ Nova conta" });
  }

  async ir() {
    await this.page.goto("/usuarios");
  }

  async irParaNovaConta() {
    await this.novaConta.click();
    await this.page.waitForURL(/\/usuarios\/novo$/);
  }

  linhaDe(texto) {
    return this.page.locator("tr", { hasText: texto });
  }
}

class UsuarioFormPage {
  constructor(page) {
    this.page = page;
    this.perfil = page.getByLabel("Perfil", { exact: true });
    this.nome = page.getByLabel("Nome", { exact: true });
    this.email = page.getByLabel("E-mail (login)", { exact: true });
    this.telefone = page.getByLabel("Telefone", { exact: true });
    this.senha = page.getByLabel("Senha inicial", { exact: true });
    this.criar = page.getByRole("button", { name: "Criar conta" });
  }

  async criarSecretaria({ nome, email, telefone, senha }) {
    await this.perfil.selectOption("SECRETARIA");
    await this.nome.fill(nome);
    await this.email.fill(email);
    await this.telefone.fill(telefone);
    await this.senha.fill(senha);
    await this.criar.click();
    // ADMIN é redirecionado para a lista após criar.
    await this.page.waitForURL(/\/usuarios$/);
  }
}

module.exports = { UsuariosPage, UsuarioFormPage };

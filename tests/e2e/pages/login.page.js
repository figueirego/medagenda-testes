// Página de login (/login).
class LoginPage {
  constructor(page) {
    this.page = page;
    this.email = page.getByLabel("E-mail", { exact: true });
    this.senha = page.getByLabel("Senha", { exact: true });
    this.botaoEntrar = page.getByRole("button", { name: "Entrar" });
  }

  async ir() {
    await this.page.goto("/login");
  }

  async entrar(email, senha) {
    await this.email.fill(email);
    await this.senha.fill(senha);
    await this.botaoEntrar.click();
    // Após o login a aplicação navega para o painel ("/"); espera sair de /login.
    await this.page.waitForURL((url) => !url.pathname.startsWith("/login"));
  }
}

module.exports = { LoginPage };

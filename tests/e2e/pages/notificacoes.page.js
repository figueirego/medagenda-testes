// Notificações (/notificacoes).
class NotificacoesPage {
  constructor(page) {
    this.page = page;
    this.titulo = page.getByRole("heading", { name: "Notificações" });
    this.marcarTodasBtn = page.getByRole("button", { name: "Marcar todas como lidas" });
  }

  async ir() {
    await this.page.goto("/notificacoes");
  }

  async marcarTodas() {
    await this.marcarTodasBtn.click();
  }

  // Marca a primeira notificação não lida e espera a API confirmar.
  async marcarPrimeiraComoLida() {
    const resposta = this.page.waitForResponse((r) => /\/api\/notificacoes\/[a-f0-9]{24}\/lida$/.test(r.url()) && r.ok());
    await this.page.getByRole("button", { name: "Marcar como lida" }).first().click();
    await resposta;
  }
}

module.exports = { NotificacoesPage };

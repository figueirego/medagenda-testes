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
}

module.exports = { NotificacoesPage };

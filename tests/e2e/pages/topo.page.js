// Cabeçalho comum às telas logadas: sino de notificações e botão Sair.
class TopoPage {
  constructor(page) {
    this.page = page;
    this.contadorSino = page.locator(".sino-contador");
    this.botaoSair = page.getByRole("button", { name: "Sair" });
  }

  async sair() {
    await this.botaoSair.click();
    await this.page.waitForURL((url) => url.pathname.startsWith("/login"));
  }
}

module.exports = { TopoPage };

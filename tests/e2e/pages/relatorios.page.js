// Relatórios (/relatorios): abas Consultas/Financeiro e exportação em PDF.
class RelatoriosPage {
  constructor(page) {
    this.page = page;
    this.btnExportar = page.getByRole("button", { name: "Exportar PDF" });
  }

  async ir() {
    await this.page.goto("/relatorios");
  }

  async selecionarAba(nome) {
    await this.page.getByRole("tab", { name: nome }).click();
  }

  // click() aguarda o botão ficar habilitado (só habilita quando os dados carregam).
  async exportarPdf() {
    const [download] = await Promise.all([
      this.page.waitForEvent("download"),
      this.btnExportar.click(),
    ]);
    return download;
  }
}

module.exports = { RelatoriosPage };

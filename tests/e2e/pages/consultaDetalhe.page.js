// Detalhe de uma consulta (/consultas/:id): ações de status, prontuário e documentos.
class ConsultaDetalhePage {
  constructor(page) {
    this.page = page;
    this.sucesso = page.getByRole("status"); // Aviso de sucesso
    this.erro = page.getByRole("alert");
    this.statusSelo = page.locator(".cabecalho-pagina .sub .selo");
    this.btnConfirmar = page.getByRole("button", { name: "Confirmar", exact: true });
    this.btnIniciar = page.getByRole("button", { name: "Iniciar atendimento" });
    this.btnFinalizar = page.getByRole("button", { name: "Finalizar atendimento" });
    this.btnCancelar = page.getByRole("button", { name: "Cancelar consulta" });
    this.btnReceita = page.getByRole("button", { name: "Receita (PDF)" });
    this.btnComprovante = page.getByRole("button", { name: "Comprovante (PDF)" });
  }

  async ir(id) {
    await this.page.goto(`/consultas/${id}`);
  }

  async confirmar() {
    await this.btnConfirmar.click();
  }

  async iniciar() {
    await this.btnIniciar.click();
  }

  async finalizar() {
    await this.btnFinalizar.click();
  }

  async cancelar(motivo = "Cancelado pelo teste automatizado") {
    await this.btnCancelar.click();
    await this.page.getByLabel("Motivo do cancelamento").fill(motivo);
    await this.page.getByRole("button", { name: "Confirmar cancelamento" }).click();
  }

  async preencherProntuario({ diagnostico, medicamento, posologia }) {
    await this.page.getByLabel("Diagnóstico", { exact: true }).fill(diagnostico);
    await this.page.getByRole("button", { name: "+ Medicamento" }).click();
    await this.page.getByLabel("Medicamento 1").fill(medicamento);
    await this.page.getByLabel("Posologia 1").fill(posologia);
    await this.page.getByRole("button", { name: "Salvar prontuário" }).click();
  }

  async baixarReceita() {
    const [download] = await Promise.all([
      this.page.waitForEvent("download"),
      this.btnReceita.click(),
    ]);
    return download;
  }
}

module.exports = { ConsultaDetalhePage };

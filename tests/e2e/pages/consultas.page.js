// Lista de consultas: "Minhas consultas" (paciente) ou "Agenda" (equipe).
class ConsultasPage {
  constructor(page) {
    this.page = page;
    this.titulo = page.getByRole("heading", { level: 1 });
  }

  async ir() {
    await this.page.goto("/consultas");
  }

  linhaDe(id) {
    return this.page.locator(`tr:has(a[href="/consultas/${id}"])`);
  }

  async abrir(id) {
    await this.linhaDe(id).getByRole("link", { name: "Abrir" }).click();
    await this.page.waitForURL(new RegExp(`/consultas/${id}$`));
  }

  // Confirma direto pela linha da agenda (equipe).
  async confirmarNaLinha(id) {
    await this.linhaDe(id).getByRole("button", { name: "Confirmar" }).click();
  }
}

module.exports = { ConsultasPage };

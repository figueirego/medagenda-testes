// Página "Agendar consulta" (/consultas/nova).
class AgendarPage {
  constructor(page) {
    this.page = page;
    this.busca = page.getByLabel("Buscar paciente (nome ou CPF)");
    this.paciente = page.getByLabel("Paciente", { exact: true });
    this.medico = page.getByLabel("Médico", { exact: true });
    this.data = page.getByLabel("Data", { exact: true });
    this.horarios = page.getByRole("group", { name: "Horários livres" }).locator("button.horario");
    this.confirmar = page.getByRole("button", { name: "Confirmar agendamento" });
  }

  async ir() {
    await this.page.goto("/consultas/nova");
  }

  // Seleciona a opção de um <select> cujo texto contém `texto` (robusto a nome + especialidade).
  // Aguarda a opção existir (listas que carregam de forma assíncrona, ex.: pacientes).
  async selecionarOpcao(select, texto) {
    const opcao = select.locator("option", { hasText: texto }).first();
    await opcao.waitFor({ state: "attached" });
    await select.selectOption(await opcao.getAttribute("value"));
  }

  async escolherPacientePorNome(nome) {
    await this.busca.fill(nome);
    await this.selecionarOpcao(this.paciente, nome);
  }

  async escolherMedico(nomeParcial) {
    await this.selecionarOpcao(this.medico, nomeParcial);
  }

  async definirData(ymd) {
    await this.data.fill(ymd);
  }

  async escolherPrimeiroHorario() {
    await this.horarios.first().waitFor({ state: "visible" });
    await this.horarios.first().click();
  }

  async confirmarAgendamento() {
    await this.confirmar.click();
    // Sucesso => navega para o detalhe da consulta (/consultas/:id).
    await this.page.waitForURL(/\/consultas\/[a-f0-9]{24}$/);
  }
}

module.exports = { AgendarPage };

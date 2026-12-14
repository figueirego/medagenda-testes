// Assistente virtual (/assistente).
class AssistentePage {
  constructor(page) {
    this.page = page;
    this.entrada = page.getByPlaceholder("Escreva sua pergunta…");
    this.enviarBtn = page.getByRole("button", { name: "Enviar" });
    this.baloesAssistente = page.locator(".balao-ASSISTENTE");
  }

  async ir() {
    await this.page.goto("/assistente");
  }

  async perguntarSugestao(texto) {
    await this.page.getByRole("button", { name: texto }).click();
  }

  async enviar(texto) {
    await this.entrada.fill(texto);
    await this.enviarBtn.click();
  }
}

module.exports = { AssistentePage };

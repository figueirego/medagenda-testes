const { test, expect } = require("@playwright/test");
const { LoginPage } = require("./pages/login.page");
const { AgendarPage } = require("./pages/agendar.page");
const { ConsultasPage } = require("./pages/consultas.page");
const { ConsultaDetalhePage } = require("./pages/consultaDetalhe.page");
const api = require("./support/api");
const CONTAS = require("./support/contas");

// Fluxo A: Paciente agenda uma consulta e depois cancela.
test("paciente agenda uma consulta e depois cancela", async ({ page, request }) => {
  // Precondição: médico e um dia/horário livre bem no futuro (folga para cancelamento pelo paciente).
  const token = await api.entrar(request, "joana");
  const helena = await api.medicoPorNome(request, token, "Helena");
  const slot = await api.slotLivre(request, token, helena, 2);

  const login = new LoginPage(page);
  await login.ir();
  await login.entrar(CONTAS.ana.email, CONTAS.ana.senha);

  const agendar = new AgendarPage(page);
  await agendar.ir();
  await agendar.escolherMedico("Helena");
  await agendar.definirData(slot.ymd);
  await agendar.escolherPrimeiroHorario();
  await agendar.confirmarAgendamento();

  const id = page.url().match(/\/consultas\/([a-f0-9]{24})$/)[1];
  await expect(page.getByRole("status")).toContainText("agendada");

  // Ver em "Minhas consultas" e abrir a consulta recém-criada.
  const consultas = new ConsultasPage(page);
  await consultas.ir();
  await expect(consultas.titulo).toHaveText("Minhas consultas");
  await consultas.abrir(id);

  // Cancelar.
  const detalhe = new ConsultaDetalhePage(page);
  await expect(detalhe.statusSelo).toHaveText("Agendada");
  await detalhe.cancelar();
  await expect(detalhe.sucesso).toContainText("cancelada");
  await expect(detalhe.statusSelo).toHaveText("Cancelada");
});

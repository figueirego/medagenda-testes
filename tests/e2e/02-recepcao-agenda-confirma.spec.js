const { test, expect } = require("@playwright/test");
const { LoginPage } = require("./pages/login.page");
const { AgendarPage } = require("./pages/agendar.page");
const { ConsultaDetalhePage } = require("./pages/consultaDetalhe.page");
const api = require("./support/api");
const CONTAS = require("./support/contas");

// Fluxo B: Recepção (secretária) agenda e confirma uma consulta.
test("recepção escolhe paciente, agenda e confirma", async ({ page, request }) => {
  const token = await api.entrar(request, "joana");
  const ricardo = await api.medicoPorNome(request, token, "Ricardo");
  const slot = await api.slotLivre(request, token, ricardo, 2);
  // Paciente novo (ficha) para manter o fluxo independente do estado do seed.
  const paciente = await api.criarPaciente(request, token);

  const login = new LoginPage(page);
  await login.ir();
  await login.entrar(CONTAS.joana.email, CONTAS.joana.senha);

  const agendar = new AgendarPage(page);
  await agendar.ir();
  await agendar.escolherPacientePorNome(paciente.nome);
  await agendar.escolherMedico("Ricardo");
  await agendar.definirData(slot.ymd);
  await agendar.escolherPrimeiroHorario();
  await agendar.confirmarAgendamento();

  const detalhe = new ConsultaDetalhePage(page);
  await expect(detalhe.statusSelo).toHaveText("Agendada");
  await detalhe.confirmar();
  await expect(detalhe.sucesso).toContainText("confirmada");
  await expect(detalhe.statusSelo).toHaveText("Confirmada");
});

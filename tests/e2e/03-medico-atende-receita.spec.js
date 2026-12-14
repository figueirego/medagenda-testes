const fs = require("fs");
const { test, expect } = require("@playwright/test");
const { LoginPage } = require("./pages/login.page");
const { ConsultaDetalhePage } = require("./pages/consultaDetalhe.page");
const api = require("./support/api");
const CONTAS = require("./support/contas");

// Fluxo C: Médico atende e emite receita em PDF.
// Precondição (via API, como a recepção): consulta CONFIRMADA para a Dra. Helena.
test("médico inicia atendimento, preenche prontuário, finaliza e emite receita (PDF)", async ({ page, request }) => {
  const token = await api.entrar(request, "joana");
  const helena = await api.medicoPorNome(request, token, "Helena");
  const slot = await api.slotLivre(request, token, helena, 2);
  const paciente = await api.criarPaciente(request, token);
  const id = await api.agendarConfirmada(request, token, {
    pacienteId: paciente._id,
    medicoId: helena._id,
    inicio: slot.iso,
  });

  const login = new LoginPage(page);
  await login.ir();
  await login.entrar(CONTAS.helena.email, CONTAS.helena.senha);

  const detalhe = new ConsultaDetalhePage(page);
  await detalhe.ir(id);
  await expect(detalhe.statusSelo).toHaveText("Confirmada");

  await detalhe.iniciar();
  await expect(detalhe.statusSelo).toHaveText("Em atendimento");

  await detalhe.preencherProntuario({
    diagnostico: "Cefaleia tensional",
    medicamento: "Paracetamol 750 mg",
    posologia: "1 comprimido de 8/8 h se dor, por até 3 dias",
  });
  await expect(page.getByText("Prontuário salvo.")).toBeVisible();

  await detalhe.finalizar();
  await expect(detalhe.statusSelo).toHaveText("Realizada");

  const download = await detalhe.baixarReceita();
  expect(download.suggestedFilename()).toMatch(/\.pdf$/);
  const buf = fs.readFileSync(await download.path());
  expect(buf.subarray(0, 5).toString()).toBe("%PDF-");
});

const { test, expect } = require("@playwright/test");
const { LoginPage } = require("./pages/login.page");
const { ConsultasPage } = require("./pages/consultas.page");
const { ConsultaDetalhePage } = require("./pages/consultaDetalhe.page");
const api = require("./support/api");
const CONTAS = require("./support/contas");

// RN19: datas e horas no horário de Brasília, no formato dd/mm/aaaa hh:mm, também na interface.
const TZ = "America/Sao_Paulo";
const dataHoraBrasilia = (iso) =>
  new Date(iso)
    .toLocaleString("pt-BR", { timeZone: TZ, day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" })
    .replace(",", "");
const horaBrasilia = (iso) => new Date(iso).toLocaleTimeString("pt-BR", { timeZone: TZ, hour: "2-digit", minute: "2-digit" });

// Consulta nova (paciente novo, Dra. Helena), criada pela API como a recepção faria.
async function consultaNova(request) {
  const token = await api.entrar(request, "joana");
  const helena = await api.medicoPorNome(request, token, "Helena");
  const slot = await api.slotLivre(request, token, helena, 2);
  const paciente = await api.criarPaciente(request, token);
  const id = await api.agendarConfirmada(request, token, { pacienteId: paciente._id, medicoId: helena._id, inicio: slot.iso, confirmar: false });
  return { id, slot, helena };
}

async function entrarComoRecepcao(page) {
  const login = new LoginPage(page);
  await login.ir();
  await login.entrar(CONTAS.joana.email, CONTAS.joana.senha);
}

test("RN19 · agenda da recepção mostra a hora da consulta no horário de Brasília", async ({ page, request }) => {
  const { id, slot } = await consultaNova(request);
  await entrarComoRecepcao(page);

  const consultas = new ConsultasPage(page);
  await consultas.ir();
  await page.fill("#f-data", slot.ymd);
  await expect(consultas.linhaDe(id).locator("td").first()).toHaveText(dataHoraBrasilia(slot.iso));
});

test.describe("com o navegador em outro fuso (America/Manaus)", () => {
  test.use({ timezoneId: "America/Manaus" });

  test("RN19 · detalhe da consulta mostra o horário de término no horário de Brasília", async ({ page, request }) => {
    const { id, slot, helena } = await consultaNova(request);
    await entrarComoRecepcao(page);

    await new ConsultaDetalhePage(page).ir(id);
    const fim = new Date(new Date(slot.iso).getTime() + helena.duracaoConsulta * 60_000).toISOString();
    // Só o término: a vírgula entre data e hora já é o DEF-26.
    await expect(page.locator("dt:text-is('Horário') + dd")).toContainText(`até ${horaBrasilia(fim)}`);
  });
});

// 3.1, "Ver prontuário": a secretária não vê. RNF02: o prontuário é dado sensível.
test("3.1 · secretária não vê o prontuário na tela de uma consulta realizada", async ({ page, request }) => {
  const token = await api.entrar(request, "joana");
  const resp = await request.get("/api/consultas?status=REALIZADA", { headers: { Authorization: `Bearer ${token}` } });
  const [realizada] = await resp.json();
  await entrarComoRecepcao(page);

  await new ConsultaDetalhePage(page).ir(realizada._id);
  await expect(page.getByRole("heading", { name: "Atendimento" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Prontuário" })).toHaveCount(0);
});

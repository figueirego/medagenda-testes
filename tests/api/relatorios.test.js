// Relatórios de consultas e financeiro — RN16, RN17 e permissões.
const { chamar, login, criarPaciente } = require("../support/cliente");
const { instante, hojeBrasilia, maisDias } = require("../support/datas");
const { uid } = require("../support/dados");
const { baixarPdf } = require("../support/pdf");

let admin, joana, dToken, dId, periodo, diaRealizada;

// Datas passadas (dias úteis) distintas, dentro dos últimos 60 dias.
function diasPassados(qtd) {
  const h = hojeBrasilia();
  const out = [];
  for (let i = 5; out.length < qtd && i < 40; i++) {
    const c = maisDias(h, -i);
    if (c.diaSemana >= 1 && c.diaSemana <= 5) out.push(c);
  }
  return out;
}

beforeAll(async () => {
  admin = (await login("admin")).token;
  joana = (await login("joana")).token;
  // Médico dedicado, para isolar o relatório do resto da massa de dados.
  const email = `dr.rel.${uid()}@medagenda.dev`;
  const criado = await chamar(admin, "POST", "/api/usuarios", {
    nome: `Dr Relatorio ${uid()}`, email, senha: "Medico@2026", perfil: "MEDICO",
    crm: "CRM/PB 99001", especialidade: "Clínica Geral", valorConsulta: 100, duracaoConsulta: 60,
    agenda: [1, 2, 3, 4, 5].map(d => ({ diaSemana: d, inicio: "08:00", fim: "18:00" })),
  });
  dId = criado.body._id;
  dToken = (await login(email, "Medico@2026")).token;

  const dias = diasPassados(4);
  diaRealizada = dias[0]; // 1ª consulta realizada: 09:00 (Brasília) deste dia
  const p = await criarPaciente(joana);
  const agendarPassada = async (dia, hora) => {
    const r = await chamar(joana, "POST", "/api/consultas", { pacienteId: p._id, medicoId: dId, inicio: instante(dia.ymd, hora) });
    return r.body._id;
  };
  // 2 realizadas
  for (let k = 0; k < 2; k++) {
    const id = await agendarPassada(dias[k], 9 + k);
    await chamar(joana, "PATCH", `/api/consultas/${id}/confirmar`);
    await chamar(dToken, "PATCH", `/api/consultas/${id}/iniciar`);
    await chamar(dToken, "PUT", `/api/consultas/${id}/prontuario`, { diagnostico: "ok" });
    await chamar(dToken, "PATCH", `/api/consultas/${id}/finalizar`);
  }
  // 1 falta (consulta no passado, marcada como falta)
  const idF = await agendarPassada(dias[2], 11);
  await chamar(joana, "PATCH", `/api/consultas/${idF}/falta`);
  // 1 cancelada
  const idC = await agendarPassada(dias[3], 12);
  await chamar(joana, "PATCH", `/api/consultas/${idC}/cancelar`, { motivo: "teste" });

  periodo = { inicio: maisDias(hojeBrasilia(), -60).ymd, fim: maisDias(hojeBrasilia(), 2).ymd };
});

describe("Relatório de consultas (RN16)", () => {
  test("RN16 · taxa de faltas = faltas ÷ (realizadas + faltas)", async () => {
    const r = await chamar(joana, "GET", `/api/relatorios/consultas?medicoId=${dId}&inicio=${periodo.inicio}&fim=${periodo.fim}`);
    expect(r.status).toBe(200);
    expect(r.body.porStatus.REALIZADA).toBe(2);
    expect(r.body.porStatus.FALTOU).toBe(1);
    // esperado: 1 / (2 + 1) = 0.3333...
    expect(r.body.taxaFaltas).toBeCloseTo(1 / 3, 3);
  });

  // RN16: "o período inclui o dia inicial e o dia final."
  test("RN16 · consulta no DIA FINAL do período é contabilizada", async () => {
    const p = await criarPaciente(joana);
    // próximo dia útil futuro
    let dia = hojeBrasilia();
    for (let i = 1; i < 10; i++) { const c = maisDias(hojeBrasilia(), i); if (c.diaSemana >= 1 && c.diaSemana <= 5) { dia = c; break; } }
    await chamar(joana, "POST", "/api/consultas", { pacienteId: p._id, medicoId: dId, inicio: instante(dia.ymd, 15) });
    const r = await chamar(joana, "GET", `/api/relatorios/consultas?medicoId=${dId}&inicio=${dia.ymd}&fim=${dia.ymd}`);
    expect(r.body.total).toBeGreaterThanOrEqual(1);
  });
});

describe("Relatório financeiro (RN17)", () => {
  test("RN17 · receita = soma apenas das consultas REALIZADAS", async () => {
    const r = await chamar(admin, "GET", `/api/relatorios/financeiro?medicoId=${dId}&inicio=${periodo.inicio}&fim=${periodo.fim}`);
    expect(r.status).toBe(200);
    expect(r.body.atendimentos).toBe(2); // 2 realizadas
    expect(r.body.receita).toBe(200);    // 2 x R$ 100, sem contar canceladas/agendadas
  });

  // RN17: "O PDF exportado apresenta os mesmos números da tela" (a tela mostra o JSON da API).
  test("RN17 · PDF do relatório financeiro traz os mesmos números da tela", async () => {
    const q = `medicoId=${dId}&inicio=${periodo.inicio}&fim=${periodo.fim}`;
    const tela = (await chamar(admin, "GET", `/api/relatorios/financeiro?${q}`)).body;
    const pdf = await baixarPdf(admin, `/api/relatorios/financeiro.pdf?${q}`);
    expect(pdf.status).toBe(200);
    const texto = pdf.texto.replace(/\s+/g, " ");
    const real = v => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" }).replace(/\s+/g, " ");
    expect(texto).toMatch(new RegExp(`Atendimentos\\W*${tela.atendimentos}\\b`));
    expect(texto).toContain(real(tela.receita));
    expect(texto).toContain(real(tela.ticketMedio));
  });

  test("RN17 · relatório financeiro exige admin (403 para secretária)", async () => {
    const r = await chamar(joana, "GET", `/api/relatorios/financeiro?inicio=${periodo.inicio}&fim=${periodo.fim}`);
    expect(r.status).toBe(403);
  });
});

describe("Datas no PDF do relatório de consultas (RN19)", () => {
  // RN19: datas e horas no horário de Brasília, no formato dd/mm/aaaa hh:mm, também nos PDFs.
  test("RN19 · PDF do relatório de consultas mostra data e hora de Brasília, com o ano", async () => {
    const q = `medicoId=${dId}&inicio=${periodo.inicio}&fim=${periodo.fim}`;
    const pdf = await baixarPdf(joana, `/api/relatorios/consultas.pdf?${q}`);
    expect(pdf.status).toBe(200);
    const d = diaRealizada;
    const esperado = `${String(d.d).padStart(2, "0")}/${String(d.m).padStart(2, "0")}/${d.y} 09:00`;
    expect(pdf.texto).toContain(esperado);
  });
});

describe("Período e taxas dos relatórios (RN16, RN17)", () => {
  // Mesma regra do DEF-11, agora no financeiro: o período inclui o dia final.
  test("RN17 · relatório financeiro de um dia só (início = fim) conta a consulta realizada nesse dia", async () => {
    const d = diaRealizada.ymd;
    const r = await chamar(admin, "GET", `/api/relatorios/financeiro?medicoId=${dId}&inicio=${d}&fim=${d}`);
    expect(r.status).toBe(200);
    expect(r.body.atendimentos).toBe(1);
  });

  test("RN16 · taxa de cancelamento = canceladas ÷ total do período", async () => {
    const r = await chamar(joana, "GET", `/api/relatorios/consultas?medicoId=${dId}&inicio=${periodo.inicio}&fim=${periodo.fim}`);
    expect(r.body.porStatus.CANCELADA).toBeGreaterThanOrEqual(1);
    expect(r.body.taxaCancelamento).toBeCloseTo(r.body.porStatus.CANCELADA / r.body.total, 3);
  });

  // RN17: "Período máximo de 1 ano". Valor limite com datas sem 29/02 no meio.
  test.each([["2025-01-01", "2025-12-31", 200], ["2025-01-01", "2026-01-02", 400]])(
    "RN17 · período de %s a %s responde %i",
    async (inicio, fim, esperado) => {
      const r = await chamar(admin, "GET", `/api/relatorios/financeiro?inicio=${inicio}&fim=${fim}`);
      expect(r.status).toBe(esperado);
    },
  );
});

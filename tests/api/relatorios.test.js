// Relatórios de consultas e financeiro — RN16, RN17 e permissões.
const { chamar, login, criarPaciente } = require("../support/cliente");
const { instante, hojeBrasilia, maisDias } = require("../support/datas");
const { uid } = require("../support/dados");

let admin, joana, dToken, dId, periodo;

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

  test("RN17 · relatório financeiro exige admin (403 para secretária)", async () => {
    const r = await chamar(joana, "GET", `/api/relatorios/financeiro?inicio=${periodo.inicio}&fim=${periodo.fim}`);
    expect(r.status).toBe(403);
  });
});

// Retorno e cobrança — RN10.
const { chamar, login, medicos, coletarSlots, criarPaciente, levarARealizada, criarMedicoDiaTodo } = require("../support/cliente");
const { instante, hojeBrasilia, maisDias, AGENDAS } = require("../support/datas");

let joana, med;
beforeAll(async () => {
  joana = (await login("joana")).token;
  med = await medicos(joana);
});

// Data passada (working day da Helena) dentro dos últimos 30 dias.
function diaPassadoHelena() {
  const h = hojeBrasilia();
  for (let i = 7; i <= 20; i++) {
    const c = maisDias(h, -i);
    if (AGENDAS.helena.dias.includes(c.diaSemana)) return c;
  }
  throw new Error("sem data passada");
}

const agendar = (corpo) => chamar(joana, "POST", "/api/consultas", corpo);

describe("Retorno e cobrança (RN10)", () => {
  test("RN10 · primeira consulta é cobrada pelo valor do médico", async () => {
    const p = await criarPaciente(joana, { convenio: "Particular" });
    const [slot] = await coletarSlots(joana, med.helena._id, AGENDAS.helena.dias, 1);
    const r = await agendar({ pacienteId: p._id, medicoId: med.helena._id, inicio: slot, tipo: "PRIMEIRA" });
    expect(r.status).toBe(201);
    expect(r.body.valor).toBe(med.helena.valorConsulta); // R$ 200,00
  });

  test("RN10 · retorno SEM consulta anterior realizada é recusado (422)", async () => {
    const p = await criarPaciente(joana);
    const [slot] = await coletarSlots(joana, med.helena._id, AGENDAS.helena.dias, 1);
    const r = await agendar({ pacienteId: p._id, medicoId: med.helena._id, inicio: slot, tipo: "RETORNO" });
    expect(r.status).toBe(422);
  });

  // RN10: "Retorno ... permitido apenas se o paciente teve uma consulta REALIZADA com o mesmo médico nos 30 dias anteriores."
  // Uma consulta anterior NÃO realizada (agendada/cancelada) não deveria liberar o retorno gratuito.
  test("RN10 · retorno após consulta anterior NÃO realizada deve ser recusado (422)", async () => {
    const p = await criarPaciente(joana);
    const passado = diaPassadoHelena();
    // Consulta anterior apenas AGENDADA (nunca realizada), dentro dos últimos 30 dias.
    const anterior = await agendar({ pacienteId: p._id, medicoId: med.helena._id, inicio: instante(passado.ymd, 9), tipo: "PRIMEIRA" });
    expect(anterior.status).toBe(201);
    const [slot] = await coletarSlots(joana, med.helena._id, AGENDAS.helena.dias, 1);
    const r = await agendar({ pacienteId: p._id, medicoId: med.helena._id, inicio: slot, tipo: "RETORNO" });
    expect(r.status).toBe(422);
  });
});

describe("Tabela de decisão do retorno (RN10)", () => {
  // Consulta realizada no passado com um médico de plantão (agenda o dia todo) e retorno marcado para amanhã.
  let medA, medB, tokA;
  beforeAll(async () => {
    const admin = (await login("admin")).token;
    medA = await criarMedicoDiaTodo(admin, "Dr Retorno A");
    medB = await criarMedicoDiaTodo(admin, "Dr Retorno B");
    tokA = (await login(medA.email, medA.senha)).token;
  });
  const amanha = () => maisDias(hojeBrasilia(), 1);
  async function realizadaHaDias(dias) {
    const p = await criarPaciente(joana);
    const d = maisDias(hojeBrasilia(), -dias);
    await levarARealizada(joana, tokA, { pacienteId: p._id, medicoId: medA._id, inicio: instante(d.ymd, 9), diagnostico: "Controle" });
    return p;
  }

  test("RN10 · retorno no 10º dia, com o mesmo médico, é gratuito (201, R$ 0,00)", async () => {
    const p = await realizadaHaDias(9);
    const r = await agendar({ pacienteId: p._id, medicoId: medA._id, inicio: instante(amanha().ymd, 10), tipo: "RETORNO" });
    expect(r.status).toBe(201);
    expect(r.body.valor).toBe(0);
  });

  test("RN10 · retorno com outro médico é recusado (422)", async () => {
    const p = await realizadaHaDias(8);
    const r = await agendar({ pacienteId: p._id, medicoId: medB._id, inicio: instante(amanha().ymd, 10), tipo: "RETORNO" });
    expect(r.status).toBe(422);
  });

  test("RN10 · retorno no 31º dia é recusado (422)", async () => {
    const p = await realizadaHaDias(30);
    const r = await agendar({ pacienteId: p._id, medicoId: medA._id, inicio: instante(amanha().ymd, 8), tipo: "RETORNO" });
    expect(r.status).toBe(422);
  });

  // Interpretação registrada na seção 9.9 do plano: realizada no dia D, retorno liberado até D+30 (dia do calendário).
  test("RN10 · retorno no 30º dia é aceito mesmo em horário mais tarde que o da consulta realizada (201)", async () => {
    const p = await realizadaHaDias(29);
    const r = await agendar({ pacienteId: p._id, medicoId: medA._id, inicio: instante(amanha().ymd, 10, 30), tipo: "RETORNO" });
    expect(r.status).toBe(201);
  });
});

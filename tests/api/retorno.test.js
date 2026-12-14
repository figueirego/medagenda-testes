// Retorno e cobrança — RN10.
const { chamar, login, medicos, coletarSlots, criarPaciente } = require("../support/cliente");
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

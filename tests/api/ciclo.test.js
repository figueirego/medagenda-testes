// Ciclo de vida da consulta e prontuário — RN11, RN13.
const { chamar, login, medicos, coletarSlots, criarPaciente, levarARealizada } = require("../support/cliente");
const { AGENDAS } = require("../support/datas");

let joana, helenaTok, med;
beforeAll(async () => {
  joana = (await login("joana")).token;
  helenaTok = (await login("helena")).token;
  med = await medicos(joana);
});

async function novaConsulta() {
  const p = await criarPaciente(joana);
  const [slot] = await coletarSlots(joana, med.helena._id, AGENDAS.helena.dias, 1);
  const r = await chamar(joana, "POST", "/api/consultas", { pacienteId: p._id, medicoId: med.helena._id, inicio: slot });
  return { p, id: r.body._id };
}

describe("Ciclo de vida da consulta (RN11)", () => {
  test("RN11 · consulta percorre Agendada → Confirmada → Em atendimento → Realizada", async () => {
    const p = await criarPaciente(joana);
    const [slot] = await coletarSlots(joana, med.helena._id, AGENDAS.helena.dias, 1);
    const id = await levarARealizada(joana, helenaTok, { pacienteId: p._id, medicoId: med.helena._id, inicio: slot, diagnostico: "Cefaleia" });
    const c = await chamar(joana, "GET", `/api/consultas/${id}`);
    expect(c.body.status).toBe("REALIZADA");
  });

  test("RN11 · confirmar uma consulta que não está Agendada é recusado (422)", async () => {
    const { id } = await novaConsulta();
    expect((await chamar(joana, "PATCH", `/api/consultas/${id}/confirmar`)).status).toBe(200);
    expect((await chamar(joana, "PATCH", `/api/consultas/${id}/confirmar`)).status).toBe(422);
  });

  test("RN11 · iniciar atendimento exige consulta Confirmada (422)", async () => {
    const { id } = await novaConsulta(); // ainda AGENDADA
    const r = await chamar(helenaTok, "PATCH", `/api/consultas/${id}/iniciar`);
    expect(r.status).toBe(422);
  });

  test("RN11 · finalizar exige prontuário com diagnóstico (422)", async () => {
    const { id } = await novaConsulta();
    await chamar(joana, "PATCH", `/api/consultas/${id}/confirmar`);
    await chamar(helenaTok, "PATCH", `/api/consultas/${id}/iniciar`);
    const r = await chamar(helenaTok, "PATCH", `/api/consultas/${id}/finalizar`);
    expect(r.status).toBe(422);
  });

  // RN11: "Realizada, Cancelada e Faltou são estados finais: nenhuma ação os altera."
  test("RN11 · cancelar uma consulta já Realizada deve ser recusado (422)", async () => {
    const p = await criarPaciente(joana);
    const [slot] = await coletarSlots(joana, med.helena._id, AGENDAS.helena.dias, 1);
    const id = await levarARealizada(joana, helenaTok, { pacienteId: p._id, medicoId: med.helena._id, inicio: slot, diagnostico: "Resfriado" });
    const r = await chamar(joana, "PATCH", `/api/consultas/${id}/cancelar`, { motivo: "teste" });
    expect(r.status).toBe(422);
  });

  // RN11: "Em atendimento (o médico da consulta, SOMENTE no dia da consulta)".
  test("RN11 · médico não pode iniciar atendimento de consulta de outro dia (422)", async () => {
    const { id } = await novaConsulta(); // consulta é sempre em dia futuro
    await chamar(joana, "PATCH", `/api/consultas/${id}/confirmar`);
    const r = await chamar(helenaTok, "PATCH", `/api/consultas/${id}/iniciar`);
    expect(r.status).toBe(422);
  });
});

describe("Prontuário (RN13)", () => {
  async function emAtendimento() {
    const { id } = await novaConsulta();
    await chamar(joana, "PATCH", `/api/consultas/${id}/confirmar`);
    await chamar(helenaTok, "PATCH", `/api/consultas/${id}/iniciar`);
    return id;
  }

  test("RN13 · prontuário só pode ser registrado durante o atendimento (422)", async () => {
    const { id } = await novaConsulta(); // AGENDADA
    const r = await chamar(helenaTok, "PUT", `/api/consultas/${id}/prontuario`, { diagnostico: "X" });
    expect(r.status).toBe(422);
  });

  test("RN13 · dias de atestado acima de 15 é recusado (400)", async () => {
    const id = await emAtendimento();
    const r = await chamar(helenaTok, "PUT", `/api/consultas/${id}/prontuario`, { diagnostico: "X", atestadoDias: 16 });
    expect(r.status).toBe(400);
  });

  // RN13: "Dias de atestado: inteiro de 0 a 15." Negativo deve ser recusado.
  test("RN13 · dias de atestado negativo é recusado (400)", async () => {
    const id = await emAtendimento();
    const r = await chamar(helenaTok, "PUT", `/api/consultas/${id}/prontuario`, { diagnostico: "X", atestadoDias: -3 });
    expect(r.status).toBe(400);
  });
});

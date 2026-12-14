// Ciclo de vida da consulta e prontuário — RN11, RN13.
const { chamar, login, medicos, coletarSlots, criarPaciente, levarARealizada, criarMedicoDiaTodo, horariosEntre } = require("../support/cliente");
const { AGENDAS, hojeBrasilia, maisDias, instante } = require("../support/datas");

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

  // RN13 (valor limite): 0 e 15 ficam dentro da faixa e devem ser aceitos.
  test.each([0, 15])("RN13 · %i dias de atestado é aceito (200)", async (dias) => {
    const id = await emAtendimento();
    const r = await chamar(helenaTok, "PUT", `/api/consultas/${id}/prontuario`, { diagnostico: "X", atestadoDias: dias });
    expect(r.status).toBe(200);
  });

  // RN13: "Dias de atestado: inteiro de 0 a 15." Fração não é inteiro.
  test("RN13 · dias de atestado fracionado (2,5) é recusado (400)", async () => {
    const id = await emAtendimento();
    const r = await chamar(helenaTok, "PUT", `/api/consultas/${id}/prontuario`, { diagnostico: "X", atestadoDias: 2.5 });
    expect(r.status).toBe(400);
  });

  // RN13: "Dias de atestado: inteiro de 0 a 15." Negativo deve ser recusado.
  test("RN13 · dias de atestado negativo é recusado (400)", async () => {
    const id = await emAtendimento();
    const r = await chamar(helenaTok, "PUT", `/api/consultas/${id}/prontuario`, { diagnostico: "X", atestadoDias: -3 });
    expect(r.status).toBe(400);
  });
});

describe("Estados finais e cancelamento (RN11)", () => {
  // RN11: só Agendada ou Confirmada vão para Cancelada; Realizada, Cancelada e Faltou são estados finais.
  let plantao, tokPlantao;
  beforeAll(async () => {
    plantao = await criarMedicoDiaTodo((await login("admin")).token);
    tokPlantao = (await login(plantao.email, plantao.senha)).token;
  });
  const marcar = async (pacienteId, inicio) => {
    const r = await chamar(joana, "POST", "/api/consultas", { pacienteId, medicoId: plantao._id, inicio });
    expect(r.status).toBe(201);
    return r.body._id;
  };

  test("RN11 · cancelar de novo uma consulta já Cancelada é recusado (422)", async () => {
    const p = await criarPaciente(joana);
    const [inicio] = await horariosEntre(joana, plantao._id, 180, 40 * 60);
    const id = await marcar(p._id, inicio);
    expect((await chamar(joana, "PATCH", `/api/consultas/${id}/cancelar`, { motivo: "primeiro" })).status).toBe(200);
    const r = await chamar(joana, "PATCH", `/api/consultas/${id}/cancelar`, { motivo: "segundo" });
    expect(r.status).toBe(422);
  });

  test("RN11 · cancelar uma consulta com falta registrada é recusado (422)", async () => {
    const p = await criarPaciente(joana);
    const id = await marcar(p._id, instante(maisDias(hojeBrasilia(), -1).ymd, 9)); // ontem: a falta só vale depois do horário
    expect((await chamar(joana, "PATCH", `/api/consultas/${id}/falta`)).status).toBe(200);
    const r = await chamar(joana, "PATCH", `/api/consultas/${id}/cancelar`, { motivo: "teste" });
    expect(r.status).toBe(422);
  });

  test("RN11 · cancelar uma consulta Em atendimento é recusado (422)", async () => {
    const p = await criarPaciente(joana);
    const [inicio] = await horariosEntre(joana, plantao._id, 1, 120); // hoje, o mais perto possível
    const id = await marcar(p._id, inicio);
    await chamar(joana, "PATCH", `/api/consultas/${id}/confirmar`);
    expect((await chamar(tokPlantao, "PATCH", `/api/consultas/${id}/iniciar`)).status).toBe(200);
    const r = await chamar(joana, "PATCH", `/api/consultas/${id}/cancelar`, { motivo: "teste" });
    expect(r.status).toBe(422);
  });
});

// Agendamento — RF04, RF05, RF06, RN07, RN08, RN09, RNF06.
const { chamar, login, medicos, coletarSlots, criarPaciente, criarPacienteComConta, criarMedicoDiaTodo, horariosEntre } = require("../support/cliente");
const { instante, proximaData, hojeBrasilia, maisDias } = require("../support/datas");
const { AGENDAS } = require("../support/datas");

let admin, joana, ana, med;
beforeAll(async () => {
  admin = (await login("admin")).token;
  joana = (await login("joana")).token;
  ana = (await login("ana")).token;
  med = await medicos(joana);
});

const agendar = (token, corpo) => chamar(token, "POST", "/api/consultas", corpo);

describe("Agendamento pela recepção (RN07)", () => {
  test("RN07 · agendar em horário livre da agenda cria a consulta (201)", async () => {
    const p = await criarPaciente(joana);
    const [slot] = await coletarSlots(joana, med.helena._id, AGENDAS.helena.dias, 1);
    const r = await agendar(joana, { pacienteId: p._id, medicoId: med.helena._id, inicio: slot, tipo: "PRIMEIRA" });
    expect(r.status).toBe(201);
    expect(r.body.status).toBe("AGENDADA");
  });

  test("RN07 · agendar em dia fora da agenda do médico é recusado (422)", async () => {
    const p = await criarPaciente(joana);
    const domingo = proximaData([0], 1); // Dra. Helena não atende domingo
    const r = await agendar(joana, { pacienteId: p._id, medicoId: med.helena._id, inicio: instante(domingo.ymd, 9) });
    expect(r.status).toBe(422);
  });

  test("RN07 · mesmo horário exato já ocupado é recusado (409)", async () => {
    const p1 = await criarPaciente(joana);
    const p2 = await criarPaciente(joana);
    const [slot] = await coletarSlots(joana, med.ricardo._id, AGENDAS.ricardo.dias, 1);
    const r1 = await agendar(joana, { pacienteId: p1._id, medicoId: med.ricardo._id, inicio: slot });
    expect(r1.status).toBe(201);
    const r2 = await agendar(joana, { pacienteId: p2._id, medicoId: med.ricardo._id, inicio: slot });
    expect(r2.status).toBe(409);
  });

  // RN07: "não pode se sobrepor, nem parcialmente, a outra consulta ativa do mesmo médico".
  test("RN07 · sobreposição PARCIAL (encaixe) com outra consulta é recusada (409)", async () => {
    const p1 = await criarPaciente(joana);
    const p2 = await criarPaciente(joana);
    const [slot] = await coletarSlots(joana, med.ricardo._id, AGENDAS.ricardo.dias, 1);
    const r1 = await agendar(joana, { pacienteId: p1._id, medicoId: med.ricardo._id, inicio: slot });
    expect(r1.status).toBe(201); // Dr. Ricardo: 40 min
    const encaixe = new Date(new Date(slot).getTime() + 20 * 60000).toISOString(); // começa no meio da anterior
    const r2 = await agendar(joana, { pacienteId: p2._id, medicoId: med.ricardo._id, inicio: encaixe });
    expect(r2.status).toBe(409);
  });

  // RN07: "deve começar e terminar dentro de um bloco (início + duração <= fim do bloco)".
  test("RN07 · encaixe que termina depois do fim do bloco é recusado (422)", async () => {
    const p = await criarPaciente(joana);
    const dia = proximaData(AGENDAS.helena.dias, 1);
    // Dra. Helena: bloco até 18:00, consulta de 30 min. Início 17:45 => fim 18:15 (fora do bloco).
    const r = await agendar(joana, { pacienteId: p._id, medicoId: med.helena._id, inicio: instante(dia.ymd, 17, 45) });
    expect(r.status).toBe(422);
  });
});

describe("Agendamento pelo portal do paciente (RN08)", () => {
  // RN08: "O paciente só agenda pelo portal com pelo menos 2 horas de antecedência."
  // Valor limite dos dois lados das 2 h, com um médico que atende o dia todo (vale em qualquer dia e hora).
  let plantao;
  beforeAll(async () => {
    plantao = await criarMedicoDiaTodo(admin);
  });

  test("RN08 · paciente NÃO consegue agendar com menos de 2 horas de antecedência (422)", async () => {
    const { token } = await criarPacienteComConta(admin, joana);
    const [perto] = await horariosEntre(token, plantao._id, 5, 115);
    const resp = await agendar(token, { medicoId: plantao._id, inicio: perto });
    expect(resp.status).toBe(422);
    expect(resp.body.erro).toMatch(/antecedência/i);
  });

  test("RN08 · paciente agenda com pouco mais de 2 horas de antecedência (201)", async () => {
    const { token } = await criarPacienteComConta(admin, joana);
    const [logoDepois] = await horariosEntre(token, plantao._id, 125, 240);
    const resp = await agendar(token, { medicoId: plantao._id, inicio: logoDepois });
    expect(resp.status).toBe(201);
  });
});

describe("Limite de consultas futuras (RN09)", () => {
  // RN09: "no máximo 3 consultas futuras ativas (agendadas OU confirmadas)".
  test("RN09 · paciente com 3 consultas confirmadas não pode marcar a 4ª (422)", async () => {
    const p = await criarPaciente(joana);
    const slots = await coletarSlots(joana, med.helena._id, AGENDAS.helena.dias, 4);
    expect(slots.length).toBeGreaterThanOrEqual(4);
    const ids = [];
    for (let i = 0; i < 3; i++) {
      const r = await agendar(joana, { pacienteId: p._id, medicoId: med.helena._id, inicio: slots[i] });
      expect(r.status).toBe(201);
      ids.push(r.body._id);
    }
    for (const id of ids) {
      const c = await chamar(joana, "PATCH", `/api/consultas/${id}/confirmar`);
      expect(c.status).toBe(200);
    }
    // Agora tem 3 ativas (confirmadas). A 4ª deve ser recusada.
    const quarta = await agendar(joana, { pacienteId: p._id, medicoId: med.helena._id, inicio: slots[3] });
    expect(quarta.status).toBe(422);
  });
});

describe("Confiabilidade (RNF06)", () => {
  // RNF06: ação repetida (duplo clique) não pode gerar consulta duplicada.
  test("RNF06 · dois agendamentos idênticos simultâneos não criam duas consultas", async () => {
    const p = await criarPaciente(joana);
    const [slot] = await coletarSlots(joana, med.marina._id, AGENDAS.marina.dias, 1);
    const [a, b] = await Promise.all([
      agendar(joana, { pacienteId: p._id, medicoId: med.marina._id, inicio: slot }),
      agendar(joana, { pacienteId: p._id, medicoId: med.marina._id, inicio: slot }),
    ]);
    const criadas = [a, b].filter(r => r.status === 201).length;
    expect(criadas).toBe(1);
  });
});

describe("Data e hora futuras (RN07)", () => {
  // RN07 vale para qualquer perfil: "a consulta deve ser em data e hora futuras".
  // Dia útil de uns 70 dias atrás, antes do histórico do seed, para não esbarrar em horário ocupado.
  test("RN07 · recepção NÃO agenda consulta em data/hora passada (422)", async () => {
    const p = await criarPaciente(joana);
    let dia;
    for (let i = 70; i < 80 && !dia; i++) {
      const c = maisDias(hojeBrasilia(), -i);
      if (AGENDAS.helena.dias.includes(c.diaSemana)) dia = c;
    }
    const r = await agendar(joana, { pacienteId: p._id, medicoId: med.helena._id, inicio: instante(dia.ymd, 9), tipo: "PRIMEIRA" });
    expect(r.status).toBe(422);
  });
});

describe("Horário cancelado volta a ficar livre (RN07)", () => {
  test("RN07 · horário cancelado pode ser agendado de novo (201)", async () => {
    const [slot] = await coletarSlots(joana, med.helena._id, AGENDAS.helena.dias, 1);
    const p1 = await criarPaciente(joana);
    const p2 = await criarPaciente(joana);
    const a = await agendar(joana, { pacienteId: p1._id, medicoId: med.helena._id, inicio: slot });
    expect(a.status).toBe(201);
    expect((await chamar(joana, "PATCH", `/api/consultas/${a.body._id}/cancelar`, { motivo: "remarcou" })).status).toBe(200);
    const b = await agendar(joana, { pacienteId: p2._id, medicoId: med.helena._id, inicio: slot });
    expect(b.status).toBe(201);
  });
});

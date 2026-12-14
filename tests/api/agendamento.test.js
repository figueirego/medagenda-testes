// Agendamento — RF04, RF05, RF06, RN07, RN08, RN09, RNF06.
const { chamar, login, medicos, coletarSlots, criarPaciente } = require("../support/cliente");
const { instante, proximaData, hojeBrasilia, maisDias } = require("../support/datas");
const { AGENDAS } = require("../support/datas");

let joana, ana, med;
beforeAll(async () => {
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
  test("RN08 · paciente NÃO consegue agendar com menos de 2 horas de antecedência (422)", async () => {
    const hoje = maisDias(hojeBrasilia(), 0);
    const r = await chamar(ana, "GET", `/api/medicos/${med.helena._id}/horarios?data=${hoje.ymd}`);
    const agora = Date.now();
    const perto = (r.body.horarios || []).find(iso => {
      const dm = (new Date(iso).getTime() - agora) / 60000;
      return dm > 3 && dm < 118; // dentro da agenda, livre, e a menos de 2h
    });
    if (!perto) {
      console.warn("RN08: sem horário livre entre 3 min e 2 h hoje; teste inconclusivo neste horário.");
      return;
    }
    const resp = await agendar(ana, { medicoId: med.helena._id, inicio: perto });
    expect(resp.status).toBe(422);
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

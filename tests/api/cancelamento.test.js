// Cancelamento pelo paciente e pela recepção — RN12.
const { chamar, login, medicos, coletarSlots, criarPacienteComConta } = require("../support/cliente");
const { AGENDAS } = require("../support/datas");

let admin, joana, med;
beforeAll(async () => {
  admin = (await login("admin")).token;
  joana = (await login("joana")).token;
  med = await medicos(joana);
});

// Procura um horário livre dentro de uma janela (em minutos a partir de agora), em qualquer médico.
async function slotNaJanela(minMin, maxMin) {
  for (const chave of ["helena", "ricardo", "marina"]) {
    const [s] = await coletarSlots(joana, med[chave]._id, AGENDAS[chave].dias, 1, { minMin, maxMin });
    if (s) return { medicoId: med[chave]._id, inicio: s };
  }
  return null;
}

describe("Cancelamento (RN12)", () => {
  test("RN12 · recepção pode cancelar a qualquer momento (200)", async () => {
    const { ficha } = await criarPacienteComConta(admin, joana);
    const [slot] = await coletarSlots(joana, med.helena._id, AGENDAS.helena.dias, 1);
    const ag = await chamar(joana, "POST", "/api/consultas", { pacienteId: ficha._id, medicoId: med.helena._id, inicio: slot });
    const r = await chamar(joana, "PATCH", `/api/consultas/${ag.body._id}/cancelar`, { motivo: "remarcação" });
    expect(r.status).toBe(200);
    expect(r.body.status).toBe("CANCELADA");
  });

  test("RN12 · paciente pode cancelar a própria consulta com mais de 24 h (200)", async () => {
    const alvo = await slotNaJanela(24 * 60 + 90, Infinity);
    if (!alvo) { console.warn("RN12: sem horário livre a mais de 24 h; inconclusivo."); return; }
    const { ficha, token } = await criarPacienteComConta(admin, joana);
    const ag = await chamar(joana, "POST", "/api/consultas", { pacienteId: ficha._id, ...alvo });
    const r = await chamar(token, "PATCH", `/api/consultas/${ag.body._id}/cancelar`, { motivo: "imprevisto" });
    expect(r.status).toBe(200);
  });

  // RN12: "O paciente pode cancelar a própria consulta até 24 horas antes. Depois disso, só a recepção cancela."
  test("RN12 · paciente NÃO pode cancelar a menos de 24 h do horário (422)", async () => {
    const alvo = await slotNaJanela(12 * 60 + 30, 24 * 60 - 30); // entre ~12 h e ~24 h
    if (!alvo) { console.warn("RN12: sem horário livre entre 12 h e 24 h neste momento; inconclusivo."); return; }
    const { ficha, token } = await criarPacienteComConta(admin, joana);
    const ag = await chamar(joana, "POST", "/api/consultas", { pacienteId: ficha._id, ...alvo });
    expect(ag.status).toBe(201);
    const r = await chamar(token, "PATCH", `/api/consultas/${ag.body._id}/cancelar`, { motivo: "tentativa" });
    expect(r.status).toBe(422);
  });
});

// Lembretes automáticos (RF12 e RN15): o lembrete sai uma única vez, cerca de 24 h antes, e só para
// consultas ativas. Segue o risco R10 do plano: consultas nas próximas 24 h em três status (agendada,
// confirmada e cancelada). O MedAgenda dispara os lembretes ao subir e a cada 5 minutos, então a
// preparação espera um ciclo inteiro. Um médico com agenda de domingo a sábado garante horários nas
// próximas 24 h em qualquer dia e hora em que a suíte rodar.
const { chamar, login, criarPacienteComConta, criarMedicoDiaTodo, horariosEntre } = require("../support/cliente");

const CICLO_MS = 5 * 60 * 1000;
let paciente, agendada, confirmada, cancelada;

async function lembretes(consultaId) {
  const r = await chamar(paciente.token, "GET", "/api/notificacoes");
  return r.body.filter(n => n.tipo === "LEMBRETE" && String(n.consulta) === String(consultaId));
}

beforeAll(async () => {
  const admin = (await login("admin")).token;
  const joana = (await login("joana")).token;

  const medico = await criarMedicoDiaTodo(admin, "Dr Lembrete");
  // Três horários livres entre 90 min e 22 h a partir de agora.
  const livres = await horariosEntre(joana, medico._id, 90, 22 * 60);
  if (livres.length < 3) throw new Error("sem três horários livres nas próximas 24 h");

  paciente = await criarPacienteComConta(admin, joana);
  const agendar = async inicio => {
    const r = await chamar(joana, "POST", "/api/consultas", { pacienteId: paciente.ficha._id, medicoId: medico._id, inicio });
    if (r.status !== 201) throw new Error(`agendar falhou (${r.status}): ${JSON.stringify(r.body)}`);
    return r.body._id;
  };
  cancelada = await agendar(livres[2]);
  await chamar(joana, "PATCH", `/api/consultas/${cancelada}/cancelar`, { motivo: "Paciente remarcou" });
  agendada = await agendar(livres[0]);
  confirmada = await agendar(livres[1]);
  await chamar(joana, "PATCH", `/api/consultas/${confirmada}/confirmar`);

  // Espera o próximo ciclo do job (no máximo 5 min, com folga).
  const limite = Date.now() + CICLO_MS + 45_000;
  while (Date.now() < limite && ((await lembretes(agendada)).length === 0 || (await lembretes(confirmada)).length === 0)) {
    await new Promise(r => setTimeout(r, 15_000));
  }
}, CICLO_MS + 120_000);

describe("Lembretes automáticos (RF12, RN15)", () => {
  test.each([["agendada", () => agendada], ["confirmada", () => confirmada]])(
    "RF12 · consulta %s nas próximas 24 h recebe o lembrete uma única vez",
    async (_status, id) => {
      expect(await lembretes(id())).toHaveLength(1);
    },
  );

  test("RN15 · consulta cancelada NÃO recebe lembrete", async () => {
    expect(await lembretes(cancelada)).toHaveLength(0);
  });
});

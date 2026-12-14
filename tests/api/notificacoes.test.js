// Notificações — RN15, RF11.
const { chamar, login, medicos, coletarSlots, criarPacienteComConta, criarMedicoDiaTodo, horariosEntre, levarARealizada } = require("../support/cliente");
const { AGENDAS } = require("../support/datas");

let ana;
beforeAll(async () => { ana = (await login("ana")).token; });

const contagem = async () => (await chamar(ana, "GET", "/api/notificacoes/contagem")).body.naoLidas;

describe("Notificações (RN15, RF11)", () => {
  // No seed, a paciente Ana tem 14 notificações não lidas.
  test("RF11 · a contagem de não lidas é exposta no sino", async () => {
    const n = await contagem();
    expect(n).toBeGreaterThan(10);
  });

  // RN15: '"Marcar todas como lidas" marca TODAS as notificações do usuário'.
  test("RN15 · marcar todas como lidas zera a contagem de não lidas", async () => {
    const antes = await contagem();
    expect(antes).toBeGreaterThan(10); // garante que o caso é significativo (> limite de 10)
    const r = await chamar(ana, "PATCH", "/api/notificacoes/lidas");
    expect(r.status).toBe(200);
    const depois = await contagem();
    expect(depois).toBe(0);
  });
});

describe("Formato da data nas notificações (RN19)", () => {
  // RN19: datas e horas no formato dd/mm/aaaa hh:mm, também nas notificações.
  test("RN19 · notificação de consulta agendada traz a data no formato dd/mm/aaaa hh:mm", async () => {
    const admin = (await login("admin")).token;
    const joana = (await login("joana")).token;
    const med = await medicos(joana);
    const paciente = await criarPacienteComConta(admin, joana);
    const [slot] = await coletarSlots(joana, med.helena._id, AGENDAS.helena.dias, 1);
    await chamar(joana, "POST", "/api/consultas", { pacienteId: paciente.ficha._id, medicoId: med.helena._id, inicio: slot });

    const notificacoes = (await chamar(paciente.token, "GET", "/api/notificacoes")).body;
    const agendada = notificacoes.find(n => n.titulo === "Consulta agendada");
    expect(agendada).toBeDefined();
    expect(agendada.mensagem).toMatch(/\d{2}\/\d{2}\/\d{4} \d{2}:\d{2}/);
  });
});

describe("Avisos de cada evento da consulta (RN15)", () => {
  let admin, joana, plantao, tokMed;
  beforeAll(async () => {
    admin = (await login("admin")).token;
    joana = (await login("joana")).token;
    plantao = await criarMedicoDiaTodo(admin);
    tokMed = (await login(plantao.email, plantao.senha)).token;
  });
  const titulos = async (token, consultaId) =>
    (await chamar(token, "GET", "/api/notificacoes")).body.filter(n => String(n.consulta) === String(consultaId)).map(n => n.titulo);

  test("RN15 · paciente é avisado do agendamento, da confirmação e do cancelamento; o médico, do agendamento e do cancelamento", async () => {
    const pac = await criarPacienteComConta(admin, joana);
    const [inicio] = await horariosEntre(joana, plantao._id, 180, 40 * 60);
    const ag = await chamar(joana, "POST", "/api/consultas", { pacienteId: pac.ficha._id, medicoId: plantao._id, inicio });
    await chamar(joana, "PATCH", `/api/consultas/${ag.body._id}/confirmar`);
    await chamar(joana, "PATCH", `/api/consultas/${ag.body._id}/cancelar`, { motivo: "teste" });
    expect(await titulos(pac.token, ag.body._id)).toEqual(expect.arrayContaining(["Consulta agendada", "Consulta confirmada", "Consulta cancelada"]));
    expect(await titulos(tokMed, ag.body._id)).toEqual(expect.arrayContaining(["Nova consulta na agenda", "Consulta cancelada"]));
  });

  test("RN15 · paciente é avisado quando a consulta é realizada", async () => {
    const pac = await criarPacienteComConta(admin, joana);
    const [inicio] = await horariosEntre(joana, plantao._id, 1, 120);
    const id = await levarARealizada(joana, tokMed, { pacienteId: pac.ficha._id, medicoId: plantao._id, inicio, diagnostico: "Controle" });
    expect(await titulos(pac.token, id)).toContain("Atendimento concluído");
  });
});

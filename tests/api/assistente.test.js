// Assistente virtual — RN18.
const { chamar, login, medicos, coletarSlots, criarPacienteComConta } = require("../support/cliente");
const { AGENDAS } = require("../support/datas");

let admin, joana, ana, med;
beforeAll(async () => {
  admin = (await login("admin")).token;
  joana = (await login("joana")).token;
  ana = (await login("ana")).token;
  med = await medicos(joana);
});

const perguntar = async (token, mensagem) => (await chamar(token, "POST", "/api/chat", { mensagem })).body.texto || "";

describe("Assistente virtual (RN18)", () => {
  test("RN18 · sinal de urgência (minúsculas) orienta ligar 192 (SAMU)", async () => {
    const t = await perguntar(ana, "estou com dor no peito");
    expect(t).toContain("192");
  });

  // RN18: urgência deve valer "independentemente de maiúsculas, minúsculas ou acentos".
  test("RN18 · sinal de urgência em MAIÚSCULAS também orienta ligar 192", async () => {
    const t = await perguntar(ana, "SOCORRO ESTOU COM DOR NO PEITO");
    expect(t).toContain("192");
  });

  // Jeito mais comum de escrever: só a primeira letra maiúscula.
  test("RN18 · urgência escrita com a inicial maiúscula ('Dor no peito forte') também orienta ligar 192", async () => {
    const t = await perguntar(ana, "Dor no peito forte");
    expect(t).toContain("192");
  });

  test("RN18 · não sugere diagnóstico nem medicamento", async () => {
    const t = (await perguntar(ana, "que remédio posso tomar para dor de garganta?")).toLowerCase();
    expect(t).toMatch(/agende|não posso|consulta/);
  });

  // RN18: "informa a consulta ativa MAIS PRÓXIMA do paciente".
  test("RN18 · 'próxima consulta' retorna a mais próxima no tempo", async () => {
    const { ficha, token } = await criarPacienteComConta(admin, joana);
    const [slotH] = await coletarSlots(joana, med.helena._id, AGENDAS.helena.dias, 1);
    const [slotR] = await coletarSlots(joana, med.ricardo._id, AGENDAS.ricardo.dias, 1);
    const maisCedo = new Date(slotH) <= new Date(slotR)
      ? { inicio: slotH, medicoId: med.helena._id, nome: "Helena" }
      : { inicio: slotR, medicoId: med.ricardo._id, nome: "Ricardo" };
    const maisTarde = maisCedo.nome === "Helena"
      ? { inicio: slotR, medicoId: med.ricardo._id, nome: "Ricardo" }
      : { inicio: slotH, medicoId: med.helena._id, nome: "Helena" };
    await chamar(joana, "POST", "/api/consultas", { pacienteId: ficha._id, medicoId: maisCedo.medicoId, inicio: maisCedo.inicio });
    await chamar(joana, "POST", "/api/consultas", { pacienteId: ficha._id, medicoId: maisTarde.medicoId, inicio: maisTarde.inicio });
    const t = await perguntar(token, "qual é a minha próxima consulta?");
    expect(t).toContain(maisCedo.nome);
  });
});

// Controle de acesso e segurança adicional — RNF02, 3.1, RN13.
// Dois vetores encontrados na auditoria, além do IDOR já coberto em permissoes.test.js.
const { chamar, login, medicos, coletarSlots, criarPaciente, pacientePorNome } = require("../support/cliente");
const { AGENDAS } = require("../support/datas");

let admin, joana, helenaTok, ricardoTok, anaSess, med;
beforeAll(async () => {
  admin = (await login("admin")).token;
  joana = (await login("joana")).token;
  helenaTok = (await login("helena")).token;
  ricardoTok = (await login("ricardo")).token;
  anaSess = await login("ana");
  med = await medicos(joana);
});

describe("Prontuário e propriedade da consulta (RN13, 3.1)", () => {
  // RN13: "O prontuário é registrado apenas pelo MÉDICO DA CONSULTA, durante o atendimento."
  test("RN13 · médico que não é o da consulta NÃO pode registrar o prontuário (403)", async () => {
    const p = await criarPaciente(joana);
    const [slot] = await coletarSlots(joana, med.ricardo._id, AGENDAS.ricardo.dias, 1);
    const ag = await chamar(joana, "POST", "/api/consultas", { pacienteId: p._id, medicoId: med.ricardo._id, inicio: slot });
    const id = ag.body._id;
    await chamar(joana, "PATCH", `/api/consultas/${id}/confirmar`);
    await chamar(ricardoTok, "PATCH", `/api/consultas/${id}/iniciar`); // Ricardo é o dono; coloca em atendimento
    // Helena (outra médica) tenta gravar o prontuário na consulta do Ricardo:
    const r = await chamar(helenaTok, "PUT", `/api/consultas/${id}/prontuario`, { diagnostico: "Alterado por outro médico" });
    expect(r.status).toBe(403);
  });
});

describe("Injeção de operador no filtro de consultas (RNF02, 3.1)", () => {
  // O filtro ?pacienteId aceita objeto (ex.: pacienteId[$ne]=...), furando a restrição do perfil PACIENTE.
  test("RNF02 · paciente não consegue listar todas as consultas via operador $ne no filtro", async () => {
    const r = await chamar(anaSess.token, "GET", "/api/consultas")
      .query({ "pacienteId[$ne]": "000000000000000000000000" });
    const meu = String(anaSess.usuario.paciente);
    const soDaAna = Array.isArray(r.body) && r.body.every(c => String(c.paciente?._id || c.paciente) === meu);
    // Aceitável: 400/403, OU 200 só com as consultas da própria Ana.
    expect(r.status === 400 || r.status === 403 || soDaAna).toBe(true);
  });
});

describe("Prontuário visível só aos perfis da matriz (3.1, RNF02)", () => {
  // 3.1, "Ver prontuário": admin sim; secretária NÃO; médico e paciente só das próprias consultas.
  test("3.1 · secretária vê a consulta, mas NÃO o prontuário", async () => {
    const [realizada] = (await chamar(joana, "GET", "/api/consultas?status=REALIZADA")).body;
    const r = await chamar(joana, "GET", `/api/consultas/${realizada._id}`);
    expect(r.status).toBe(200); // 3.1: a secretária vê todas as consultas...
    expect(r.body.prontuario?.diagnostico).toBeUndefined(); // ...mas não o prontuário
  });

  test("3.1 · admin vê o prontuário da consulta realizada", async () => {
    const [realizada] = (await chamar(admin, "GET", "/api/consultas?status=REALIZADA")).body;
    const r = await chamar(admin, "GET", `/api/consultas/${realizada._id}`);
    expect(r.status).toBe(200);
    expect(r.body.prontuario.diagnostico).toBeTruthy();
  });
});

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

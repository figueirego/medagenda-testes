// Meu perfil — RF14, RN03 (troca de senha pelo próprio usuário).
const { chamar, login, criarPacienteComConta } = require("../support/cliente");
const { uid } = require("../support/dados");

let admin, joana;
beforeAll(async () => {
  admin = (await login("admin")).token;
  joana = (await login("joana")).token;
});

describe("Meu perfil (RF14, RN03)", () => {
  test("RF14 · usuário altera o próprio nome (200)", async () => {
    const { token } = await criarPacienteComConta(admin, joana);
    const r = await chamar(token, "PUT", "/api/perfil", { nome: "Nome Atualizado Teste" });
    expect(r.status).toBe(200);
    expect(r.body.nome).toBe("Nome Atualizado Teste");
  });

  test("RN03 · troca de senha exige a senha atual correta (400)", async () => {
    const { token } = await criarPacienteComConta(admin, joana);
    const r = await chamar(token, "PUT", "/api/perfil/senha", { senhaAtual: "ErradaXYZ1", novaSenha: "NovaSenha@2026" });
    expect(r.status).toBe(400);
  });

  // RN03: a regra de senha forte "vale ... na troca de senha pelo próprio usuário".
  test("RN03 · troca para senha fraca deve ser recusada (400)", async () => {
    const { token, senha } = await criarPacienteComConta(admin, joana);
    const r = await chamar(token, "PUT", "/api/perfil/senha", { senhaAtual: senha, novaSenha: "123" });
    expect(r.status).toBe(400);
  });
});

describe("Valor da consulta do médico (3.1)", () => {
  // 3.1: alterar valor da consulta, duração, agenda e CRM do médico é só do administrador.
  test("3.1 · médico NÃO altera o próprio valor de consulta pelo Meu perfil", async () => {
    const email = `dr.perfil.${uid()}@medagenda.dev`;
    const criado = await chamar(admin, "POST", "/api/usuarios", {
      nome: `Dr Perfil ${uid()}`, email, senha: "Medico@2026", perfil: "MEDICO",
      crm: "CRM/PB 99003", especialidade: "Clínica Geral", valorConsulta: 300, duracaoConsulta: 30,
      agenda: [{ diaSemana: 1, inicio: "08:00", fim: "12:00" }],
    });
    const { token } = await login(email, "Medico@2026");
    await chamar(token, "PUT", "/api/perfil", { valorConsulta: 1 });

    const medicosAtivos = (await chamar(joana, "GET", "/api/medicos")).body;
    expect(medicosAtivos.find(m => m._id === criado.body._id).valorConsulta).toBe(300);
  });
});

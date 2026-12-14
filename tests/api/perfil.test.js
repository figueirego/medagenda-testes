// Meu perfil — RF14, RN03 (troca de senha pelo próprio usuário).
const { chamar, login, criarPacienteComConta } = require("../support/cliente");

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

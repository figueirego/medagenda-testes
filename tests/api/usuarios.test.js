// Contas de acesso — RF02, RN01, RN02, RN03, RN04 e permissões (3.1).
const { chamar, login, criarPaciente } = require("../support/cliente");
const { uid } = require("../support/dados");

let admin, joana, ana;
const medicoValido = () => ({
  nome: `Dr Teste ${uid()}`, email: `medico.${uid()}@medagenda.dev`, senha: "Medico@2026",
  perfil: "MEDICO", crm: "CRM/PB 54321", especialidade: "Dermatologia",
  valorConsulta: 300, duracaoConsulta: 30,
  agenda: [{ diaSemana: 1, inicio: "08:00", fim: "12:00" }],
});

beforeAll(async () => {
  admin = (await login("admin")).token;
  joana = (await login("joana")).token;
  ana = (await login("ana")).token;
});

describe("Contas de acesso (RF02, RN01-RN04)", () => {
  test("RN01/RF02 · admin cria conta de médico (201)", async () => {
    const r = await chamar(admin, "POST", "/api/usuarios", medicoValido());
    expect(r.status).toBe(201);
    expect(r.body).not.toHaveProperty("senhaHash");
  });

  test("RN01 · não é possível criar outro administrador (400)", async () => {
    const r = await chamar(admin, "POST", "/api/usuarios", { nome: `Admin2 ${uid()}`, email: `a.${uid()}@x.dev`, senha: "Admin@2026", perfil: "ADMIN" });
    expect(r.status).toBe(400);
  });

  test("RN02 · e-mail duplicado (mesmo com caixa diferente) é recusado (409)", async () => {
    const base = medicoValido();
    const r1 = await chamar(admin, "POST", "/api/usuarios", base);
    expect(r1.status).toBe(201);
    const r2 = await chamar(admin, "POST", "/api/usuarios", { ...medicoValido(), email: base.email.toUpperCase() });
    expect(r2.status).toBe(409);
  });

  test("RN03 · senha fraca na criação é recusada (400)", async () => {
    const r = await chamar(admin, "POST", "/api/usuarios", { ...medicoValido(), senha: "fraca" });
    expect(r.status).toBe(400);
  });

  test("RN03 · redefinição de senha pelo admin exige senha forte (400)", async () => {
    const criado = await chamar(admin, "POST", "/api/usuarios", medicoValido());
    const r = await chamar(admin, "POST", `/api/usuarios/${criado.body._id}/senha`, { novaSenha: "123" });
    expect(r.status).toBe(400);
  });

  test("RN04 · admin NÃO pode desativar a própria conta (422)", async () => {
    const eu = (await chamar(admin, "GET", "/api/perfil")).body;
    const r = await chamar(admin, "PATCH", `/api/usuarios/${eu._id}/ativo`, { ativo: false });
    expect(r.status).toBe(422);
  });

  // RN01 / 3.1: criar contas de acesso é SÓ do admin (secretária: "Não").
  test("3.1 · secretária NÃO pode criar conta de acesso de paciente (403)", async () => {
    const ficha = await criarPaciente(joana, {});
    const r = await chamar(joana, "POST", "/api/usuarios", {
      nome: ficha.nome, email: `pac.${uid()}@email.dev`, senha: "Paciente@2026", perfil: "PACIENTE", pacienteId: ficha._id,
    });
    expect(r.status).toBe(403);
  });

  test("3.1 · paciente NÃO pode listar contas de acesso (403)", async () => {
    const r = await chamar(ana, "GET", "/api/usuarios");
    expect(r.status).toBe(403);
  });
});

describe("Dados do médico (RN06) e valor limite da senha (RN03)", () => {
  // RN06: CRM no formato CRM/UF 12345, valor maior que zero e duração de 15, 20, 30, 40 ou 60 minutos.
  test.each([
    ["CRM fora do formato CRM/UF 12345", { crm: "12345" }],
    ["valor da consulta igual a zero", { valorConsulta: 0 }],
    ["duração de 25 minutos (fora da lista)", { duracaoConsulta: 25 }],
  ])("RN06 · médico com %s é recusado (400)", async (_, campo) => {
    const r = await chamar(admin, "POST", "/api/usuarios", { ...medicoValido(), ...campo });
    expect(r.status).toBe(400);
  });

  // RN03: no mínimo 8 caracteres, com maiúscula, minúscula e número. 7 recusa, 8 aceita.
  test("RN03 · senha com 7 caracteres é recusada (400)", async () => {
    const r = await chamar(admin, "POST", "/api/usuarios", { ...medicoValido(), senha: "Abcde12" });
    expect(r.status).toBe(400);
  });

  test("RN03 · senha com exatamente 8 caracteres é aceita (201)", async () => {
    const r = await chamar(admin, "POST", "/api/usuarios", { ...medicoValido(), senha: "Abcdef12" });
    expect(r.status).toBe(201);
  });
});

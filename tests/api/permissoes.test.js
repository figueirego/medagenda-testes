// Matriz de permissões (3.1) e controle de acesso pela API — RNF02.
// "A API deve recusar qualquer ação fora da tabela 3.1, mesmo que chamada diretamente."
const { chamar, login, medicos, coletarSlots, criarPaciente, pacientePorNome } = require("../support/cliente");
const { AGENDAS } = require("../support/datas");

let admin, joana, helenaTok, anaSess, med;
beforeAll(async () => {
  admin = (await login("admin")).token;
  joana = (await login("joana")).token;
  helenaTok = (await login("helena")).token;
  anaSess = await login("ana");
  med = await medicos(joana);
});

describe("Permissões por perfil (3.1)", () => {
  test("3.1 · médico NÃO pode criar contas de acesso (403)", async () => {
    const r = await chamar(helenaTok, "POST", "/api/usuarios", { nome: "X", email: "x@x.dev", senha: "Senha@2026", perfil: "SECRETARIA" });
    expect(r.status).toBe(403);
  });

  test("3.1 · relatório financeiro é exclusivo do admin — médico recebe 403", async () => {
    const r = await chamar(helenaTok, "GET", "/api/relatorios/financeiro?inicio=2026-01-01&fim=2026-01-31");
    expect(r.status).toBe(403);
  });

  test("3.1 · relatório financeiro — secretária recebe 403", async () => {
    const r = await chamar(joana, "GET", "/api/relatorios/financeiro?inicio=2026-01-01&fim=2026-01-31");
    expect(r.status).toBe(403);
  });

  test("3.1 · paciente NÃO acessa relatório de consultas (403)", async () => {
    const r = await chamar(anaSess.token, "GET", "/api/relatorios/consultas?inicio=2026-01-01&fim=2026-01-31");
    expect(r.status).toBe(403);
  });

  test("3.1 · médico NÃO pode confirmar consulta (403)", async () => {
    const p = await criarPaciente(joana);
    const [slot] = await coletarSlots(joana, med.ricardo._id, AGENDAS.ricardo.dias, 1);
    const ag = await chamar(joana, "POST", "/api/consultas", { pacienteId: p._id, medicoId: med.ricardo._id, inicio: slot });
    const r = await chamar(helenaTok, "PATCH", `/api/consultas/${ag.body._id}/confirmar`);
    expect(r.status).toBe(403);
  });

  test("3.1 · médico NÃO enxerga a consulta de outro médico (403)", async () => {
    const p = await criarPaciente(joana);
    const [slot] = await coletarSlots(joana, med.ricardo._id, AGENDAS.ricardo.dias, 1);
    const ag = await chamar(joana, "POST", "/api/consultas", { pacienteId: p._id, medicoId: med.ricardo._id, inicio: slot });
    const r = await chamar(helenaTok, "GET", `/api/consultas/${ag.body._id}`); // Helena não é a médica dessa consulta
    expect(r.status).toBe(403);
  });

  test("3.1 · paciente NÃO enxerga a consulta (detalhe) de outro paciente (403)", async () => {
    const carlos = await pacientePorNome(joana, "Carlos");
    const lista = await chamar(joana, "GET", `/api/consultas?pacienteId=${carlos._id}`);
    const idDoCarlos = lista.body[0]._id;
    const r = await chamar(anaSess.token, "GET", `/api/consultas/${idDoCarlos}`);
    expect(r.status).toBe(403);
  });
});

describe("Controle de acesso na listagem de consultas (RNF02, 3.1)", () => {
  // DEFEITO esperado: o filtro ?pacienteId não é barrado para o perfil PACIENTE,
  // permitindo que um paciente liste consultas e dados pessoais (nome, CPF) de outro.
  test("RNF02 · paciente NÃO pode listar consultas de outro paciente via ?pacienteId", async () => {
    const carlos = await pacientePorNome(joana, "Carlos");
    const r = await chamar(anaSess.token, "GET", `/api/consultas?pacienteId=${carlos._id}`);
    const meuPacienteId = String(anaSess.usuario.paciente);
    const soDaAna = Array.isArray(r.body) && r.body.every(c => String(c.paciente?._id || c.paciente) === meuPacienteId);
    // Aceitável: 403, OU 200 só com as consultas da própria Ana (lista vazia conta como OK).
    expect(r.status === 403 || soDaAna).toBe(true);
  });
});

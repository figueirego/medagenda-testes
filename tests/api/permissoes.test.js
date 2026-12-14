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

describe("Mais linhas da matriz 3.1 (tabela de decisão perfil × ação)", () => {
  // Cada linha: perfil, ação e o que a tabela 3.1 manda. "Não" na tabela = 403 na API.
  let consultaId, fichaSemHelena, fichaAna, contaPedro, tok;
  beforeAll(async () => {
    tok = { admin, joana, helena: helenaTok, ana: anaSess.token };
    const p = await criarPaciente(joana); // ficha sem consulta com a Dra. Helena
    fichaSemHelena = p._id;
    const [slot] = await coletarSlots(joana, med.marina._id, AGENDAS.marina.dias, 1);
    consultaId = (await chamar(joana, "POST", "/api/consultas", { pacienteId: p._id, medicoId: med.marina._id, inicio: slot })).body._id;
    fichaAna = (await pacientePorNome(joana, "Ana Beatriz"))._id;
    contaPedro = (await chamar(admin, "GET", "/api/usuarios")).body.find(u => u.email.startsWith("pedro.santos"))._id;
  });

  test.each([
    ["médico", "helena", "agenda consulta → 403", "POST", () => "/api/consultas", () => ({ pacienteId: fichaSemHelena, medicoId: med.helena._id, inicio: "2030-01-07T09:00:00-03:00" }), 403],
    ["paciente", "ana", "confirma consulta → 403", "PATCH", () => `/api/consultas/${consultaId}/confirmar`, () => undefined, 403],
    ["paciente", "ana", "registra falta → 403", "PATCH", () => `/api/consultas/${consultaId}/falta`, () => undefined, 403],
    ["médico", "helena", "registra falta → 403", "PATCH", () => `/api/consultas/${consultaId}/falta`, () => undefined, 403],
    ["médico", "helena", "cancela consulta → 403", "PATCH", () => `/api/consultas/${consultaId}/cancelar`, () => ({ motivo: "teste" }), 403],
    ["admin", "admin", "inicia atendimento → 403", "PATCH", () => `/api/consultas/${consultaId}/iniciar`, () => undefined, 403],
    ["secretária", "joana", "registra prontuário → 403", "PUT", () => `/api/consultas/${consultaId}/prontuario`, () => ({ diagnostico: "x" }), 403],
    ["paciente", "ana", "registra prontuário → 403", "PUT", () => `/api/consultas/${consultaId}/prontuario`, () => ({ diagnostico: "x" }), 403],
    ["secretária", "joana", "edita conta de acesso → 403", "PUT", () => `/api/usuarios/${contaPedro}`, () => ({ nome: "Pedro Editado" }), 403],
    ["secretária", "joana", "ativa ou desativa conta → 403", "PATCH", () => `/api/usuarios/${contaPedro}/ativo`, () => ({ ativo: true }), 403],
    ["médico", "helena", "redefine senha de outra conta → 403", "POST", () => `/api/usuarios/${contaPedro}/senha`, () => ({ senha: "Nova@2026x" }), 403],
    ["médico", "helena", "cadastra ficha de paciente → 403", "POST", () => "/api/pacientes", () => ({ nome: "Ficha Medico", cpf: "123.456.789-09", dataNascimento: "1990-01-01", telefone: "(83) 99999-0000" }), 403],
    ["médico", "helena", "vê ficha de paciente que não é dele → 403", "GET", () => `/api/pacientes/${fichaSemHelena}`, () => undefined, 403],
    ["paciente", "ana", "vê ficha de outro paciente → 403", "GET", () => `/api/pacientes/${fichaSemHelena}`, () => undefined, 403],
    ["médico", "helena", "vê ficha de paciente dele → 200", "GET", () => `/api/pacientes/${fichaAna}`, () => undefined, 200],
    ["paciente", "ana", "vê a própria ficha (Meu perfil) → 200", "GET", () => "/api/pacientes/eu", () => undefined, 200],
  ])("3.1 · %s (%s) %s", async (_perfil, conta, _acao, metodo, caminho, corpo, esperado) => {
    const r = await chamar(tok[conta], metodo, caminho(), corpo());
    expect(r.status).toBe(esperado);
  });
});


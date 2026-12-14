// Ficha de paciente — RF03, RN05 e permissões (3.1).
const { chamar, login } = require("../support/cliente");
const { cpfValidoUnico, uid } = require("../support/dados");

let joana, ana;
beforeAll(async () => {
  joana = (await login("joana")).token;
  ana = (await login("ana")).token;
});

describe("Ficha de paciente (RF03, RN05)", () => {
  test("RN05 · recepção cadastra paciente válido (201)", async () => {
    const r = await chamar(joana, "POST", "/api/pacientes", {
      nome: `Teste Válido ${uid()}`, cpf: cpfValidoUnico(), dataNascimento: "1991-05-10",
      telefone: "(83) 99888-7766", convenio: "Particular",
    });
    expect(r.status).toBe(201);
    expect(r.body).toHaveProperty("_id");
  });

  test("RN05 · nome com menos de 3 caracteres é recusado (400)", async () => {
    const r = await chamar(joana, "POST", "/api/pacientes", { nome: "Jo", cpf: cpfValidoUnico(), dataNascimento: "1991-05-10" });
    expect(r.status).toBe(400);
  });

  test("RN05 · telefone fora do formato é recusado (400)", async () => {
    const r = await chamar(joana, "POST", "/api/pacientes", { nome: `Tel Ruim ${uid()}`, cpf: cpfValidoUnico(), dataNascimento: "1991-05-10", telefone: "12345" });
    expect(r.status).toBe(400);
  });

  // RN05: "CPF válido (dígitos verificadores corretos)". 111.111.111-11 tem 11 dígitos mas DV inválido.
  test("RN05 · CPF com dígitos verificadores inválidos é recusado (400)", async () => {
    const r = await chamar(joana, "POST", "/api/pacientes", { nome: `CPF Ruim ${uid()}`, cpf: "111.111.111-11", dataNascimento: "1991-05-10" });
    expect(r.status).toBe(400);
  });

  // RN05: "CPF ... único entre os pacientes".
  test("RN05 · CPF duplicado é recusado (409)", async () => {
    const cpf = cpfValidoUnico();
    const r1 = await chamar(joana, "POST", "/api/pacientes", { nome: `Dup A ${uid()}`, cpf, dataNascimento: "1990-02-02" });
    expect(r1.status).toBe(201);
    const r2 = await chamar(joana, "POST", "/api/pacientes", { nome: `Dup B ${uid()}`, cpf, dataNascimento: "1990-02-02" });
    expect(r2.status).toBe(409);
  });

  // RN05: "data de nascimento obrigatória e não posterior a hoje".
  test("RN05 · data de nascimento no futuro é recusada (400)", async () => {
    const futuro = new Date(Date.now() + 365 * 24 * 3600 * 1000).toISOString().slice(0, 10);
    const r = await chamar(joana, "POST", "/api/pacientes", { nome: `Futuro ${uid()}`, cpf: cpfValidoUnico(), dataNascimento: futuro });
    expect(r.status).toBe(400);
  });
});

describe("Permissões sobre fichas (3.1)", () => {
  test("3.1 · paciente NÃO pode listar todas as fichas (403)", async () => {
    const r = await chamar(ana, "GET", "/api/pacientes");
    expect(r.status).toBe(403);
  });

  test("3.1 · paciente NÃO pode cadastrar ficha (403)", async () => {
    const r = await chamar(ana, "POST", "/api/pacientes", { nome: `Hack ${uid()}`, cpf: cpfValidoUnico(), dataNascimento: "1990-01-01" });
    expect(r.status).toBe(403);
  });
});

describe("Valor limite do nome (RN05: de 3 a 120 caracteres)", () => {
  test.each([[3, 201], [120, 201], [121, 400]])("RN05 · nome com %i caracteres → %i", async (tamanho, esperado) => {
    const r = await chamar(joana, "POST", "/api/pacientes", {
      nome: "A".repeat(tamanho), cpf: cpfValidoUnico(), dataNascimento: "1991-05-10",
      telefone: "(83) 99888-7766", convenio: "Particular",
    });
    expect(r.status).toBe(esperado);
  });
});

describe("Busca de fichas (RF03: por nome ou CPF)", () => {
  let ficha;
  beforeAll(async () => {
    const r = await chamar(joana, "POST", "/api/pacientes", {
      nome: `Busca Cpf ${uid()}`, cpf: cpfValidoUnico(), dataNascimento: "1990-01-01", telefone: "(83) 99999-0000",
    });
    ficha = r.body;
  });

  test("RF03 · recepção encontra o paciente pelo nome", async () => {
    const r = await chamar(joana, "GET", `/api/pacientes?busca=${encodeURIComponent(ficha.nome)}`);
    expect(r.body.map(p => p._id)).toContain(ficha._id);
  });

  test.each([["com pontos e traço", c => c], ["só com os números", c => c.replace(/\D/g, "")]])(
    "RF03 · recepção encontra o paciente pelo CPF %s",
    async (_forma, formatar) => {
      const r = await chamar(joana, "GET", `/api/pacientes?busca=${encodeURIComponent(formatar(ficha.cpf))}`);
      expect(r.status).toBe(200);
      expect(r.body.map(p => p._id)).toContain(ficha._id);
    },
  );
});

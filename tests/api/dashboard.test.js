// Painel inicial por perfil (RF10) e mensagens de erro (RNF07).
const { chamar, login } = require("../support/cliente");

let tokens = {};
beforeAll(async () => {
  for (const nome of ["admin", "joana", "helena", "ana"]) tokens[nome] = (await login(nome)).token;
});

describe("Painel inicial por perfil (RF10)", () => {
  test.each([["admin", "admin"], ["secretária", "joana"], ["médico", "helena"], ["paciente", "ana"]])(
    "RF10 · %s tem painel inicial", async (_rotulo, conta) => {
      const r = await chamar(tokens[conta], "GET", "/api/dashboard");
      expect(r.status).toBe(200);
      expect(r.body && typeof r.body === "object").toBe(true);
      expect(Object.keys(r.body).length).toBeGreaterThan(0);
    });
});

describe("Mensagens de erro (RNF07)", () => {
  test("RNF07 · erro de validação volta com mensagem em português no campo 'erro'", async () => {
    const r = await chamar(tokens.joana, "POST", "/api/pacientes", { nome: "ab" }); // dados inválidos
    expect(r.status).toBe(400);
    expect(typeof r.body.erro).toBe("string");
    expect(r.body.erro.length).toBeGreaterThan(0);
  });
});

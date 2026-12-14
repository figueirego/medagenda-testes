// Autenticação e sessão — RF01, RN02, RN04, RNF01, RNF02.
const { chamar, login } = require("../support/cliente");

describe("Autenticação (RF01, RN02, RN04, RNF02)", () => {
  test("RF01 · login válido devolve token JWT e dados do usuário", async () => {
    const r = await chamar(null, "POST", "/api/auth/login", { email: "admin@medagenda.dev", senha: "Admin@2026" });
    expect(r.status).toBe(200);
    expect(typeof r.body.token).toBe("string");
    expect(r.body.usuario.perfil).toBe("ADMIN");
  });

  test("RNF02 · a resposta do login nunca traz o hash da senha", async () => {
    const r = await chamar(null, "POST", "/api/auth/login", { email: "admin@medagenda.dev", senha: "Admin@2026" });
    expect(r.body.usuario).not.toHaveProperty("senhaHash");
  });

  test("RN02 · e-mail não diferencia maiúsculas de minúsculas", async () => {
    const r = await chamar(null, "POST", "/api/auth/login", { email: "ADMIN@MedAgenda.DEV", senha: "Admin@2026" });
    expect(r.status).toBe(200);
  });

  test("RNF01 · credenciais ausentes retornam 400", async () => {
    const r = await chamar(null, "POST", "/api/auth/login", { email: "admin@medagenda.dev" });
    expect(r.status).toBe(400);
  });

  test("RNF01 · senha errada retorna 401", async () => {
    const r = await chamar(null, "POST", "/api/auth/login", { email: "admin@medagenda.dev", senha: "errada123" });
    expect(r.status).toBe(401);
  });

  // RN04: "Conta desativada não consegue entrar no sistema."
  // pedro.santos vem desativado no seed. O esperado é 401.
  test("RN04 · conta desativada NÃO consegue logar", async () => {
    const r = await chamar(null, "POST", "/api/auth/login", { email: "pedro.santos@medagenda.dev", senha: "Secretaria@2026" });
    expect(r.status).toBe(401);
  });

  test("RNF01 · rota protegida sem token retorna 401", async () => {
    const r = await chamar(null, "GET", "/api/consultas");
    expect(r.status).toBe(401);
  });

  // RNF02: "o token de sessão expira em 8 horas".
  test("RNF02 · o token de sessão expira em 8 horas", async () => {
    const { token } = await login("ana");
    const payload = JSON.parse(Buffer.from(token.split(".")[1], "base64url").toString());
    expect(payload.exp - payload.iat).toBe(8 * 60 * 60);
  });

  test("RNF01 · token inválido retorna 401", async () => {
    const r = await chamar("token.invalido.aqui", "GET", "/api/consultas");
    expect(r.status).toBe(401);
  });
});

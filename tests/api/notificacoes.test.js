// Notificações — RN15, RF11.
const { chamar, login } = require("../support/cliente");

let ana;
beforeAll(async () => { ana = (await login("ana")).token; });

const contagem = async () => (await chamar(ana, "GET", "/api/notificacoes/contagem")).body.naoLidas;

describe("Notificações (RN15, RF11)", () => {
  // No seed, a paciente Ana tem 14 notificações não lidas.
  test("RF11 · a contagem de não lidas é exposta no sino", async () => {
    const n = await contagem();
    expect(n).toBeGreaterThan(10);
  });

  // RN15: '"Marcar todas como lidas" marca TODAS as notificações do usuário'.
  test("RN15 · marcar todas como lidas zera a contagem de não lidas", async () => {
    const antes = await contagem();
    expect(antes).toBeGreaterThan(10); // garante que o caso é significativo (> limite de 10)
    const r = await chamar(ana, "PATCH", "/api/notificacoes/lidas");
    expect(r.status).toBe(200);
    const depois = await contagem();
    expect(depois).toBe(0);
  });
});

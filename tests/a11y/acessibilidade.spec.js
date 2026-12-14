const { test, expect } = require("@playwright/test");
const { AxeBuilder } = require("@axe-core/playwright");
const { LoginPage } = require("../e2e/pages/login.page");
const CONTAS = require("../e2e/support/contas");
const api = require("../e2e/support/api");

// RNF04: WCAG 2.1 AA (tags wcag2a + wcag2aa) nas telas de login, agendar consulta, notificações e
// assistente virtual, mais o uso só pelo teclado. Toda violação do axe reprova o teste (é defeito).
function resumo(violacoes) {
  return violacoes.map((v) => `${v.id}[${v.impact}]x${v.nodes.length}`).join(", ") || "nenhuma";
}

async function escanear(page, rotulo) {
  const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
  console.log(`[a11y] ${rotulo}: ${violations.length} violação(ões) — ${resumo(violations)}`);
  expect(violations.map((v) => `${v.id}[${v.impact}]`), `${rotulo}: violações WCAG 2.1 AA`).toEqual([]);
}

// Aperta Tab até o elemento em foco casar com o seletor e/ou começar com o texto.
async function tabAte(page, { seletor, texto }, maxTabs = 60) {
  for (let i = 0; i < maxTabs; i++) {
    await page.keyboard.press("Tab");
    const achou = await page.evaluate(({ seletor, texto }) => {
      const el = document.activeElement;
      if (!el || el === document.body) return false;
      if (seletor && !el.matches(seletor)) return false;
      if (texto && !el.textContent.trim().startsWith(texto)) return false;
      return true;
    }, { seletor, texto });
    if (achou) return true;
  }
  return false;
}

test("login — axe WCAG 2.1 AA", async ({ page }) => {
  await page.goto("/login");
  await page.getByRole("button", { name: "Entrar" }).waitFor();
  await escanear(page, "login");
});

test("login — navegação por teclado (Tab alcança campos e botão; Enter envia)", async ({ page }) => {
  await page.goto("/login");
  const email = page.getByLabel("E-mail", { exact: true });
  const senha = page.getByLabel("Senha", { exact: true });
  const entrar = page.getByRole("button", { name: "Entrar" });

  await page.keyboard.press("Tab");
  await expect(email, "Tab deve focar o campo E-mail").toBeFocused();
  await page.keyboard.type(CONTAS.ana.email);

  await page.keyboard.press("Tab");
  await expect(senha, "Tab deve focar o campo Senha").toBeFocused();
  await page.keyboard.type(CONTAS.ana.senha);

  await page.keyboard.press("Tab");
  await expect(entrar, "Tab deve alcançar o botão Entrar").toBeFocused();

  // Enter dentro do formulário envia o login.
  await page.keyboard.press("Enter");
  await page.waitForURL((url) => !url.pathname.startsWith("/login"));
});

test.describe("telas protegidas (login como paciente)", () => {
  test.beforeEach(async ({ page, request }) => {
    // Estado mais comum no dia a dia: nenhuma notificação não lida. É nele que o sino do topo fica sem
    // texto; com não lidas, o número do contador vira o "nome" do botão e esconde o problema (DEF-28).
    // O endpoint marca só 10 por vez (DEF-19), por isso repete até zerar.
    const token = await api.entrar(request, "ana");
    const cabecalho = { Authorization: `Bearer ${token}` };
    for (let i = 0; i < 20; i++) {
      const { naoLidas } = await (await request.get("/api/notificacoes/contagem", { headers: cabecalho })).json();
      if (naoLidas === 0) break;
      await request.patch("/api/notificacoes/lidas", { headers: cabecalho });
    }

    const login = new LoginPage(page);
    await login.ir();
    await login.entrar(CONTAS.ana.email, CONTAS.ana.senha);
  });

  test("agendar consulta — axe WCAG 2.1 AA", async ({ page }) => {
    await page.goto("/consultas/nova");
    await page.getByRole("heading", { name: "Agendar consulta" }).waitFor();
    await escanear(page, "agendar consulta");
  });

  test("notificações — axe WCAG 2.1 AA", async ({ page }) => {
    await page.goto("/notificacoes");
    await page.getByRole("heading", { name: "Notificações" }).waitFor();
    await escanear(page, "notificações");
  });

  test("assistente virtual — axe WCAG 2.1 AA", async ({ page }) => {
    await page.goto("/assistente");
    await page.getByRole("heading", { name: "Assistente virtual" }).waitFor();
    await escanear(page, "assistente virtual");
  });

  test("agendar consulta — teclado alcança os campos, escolhe o horário e chega ao Confirmar", async ({ page, request }) => {
    const token = await api.entrar(request, "joana");
    const helena = await api.medicoPorNome(request, token, "Helena");
    const slot = await api.slotLivre(request, token, helena, 2);

    await page.goto("/consultas/nova");
    await page.getByRole("heading", { name: "Agendar consulta" }).waitFor();
    for (const seletor of ["#medico", "#data", "#tipo", "#motivo"]) {
      expect(await tabAte(page, { seletor }), `Tab deve alcançar ${seletor}`).toBe(true);
    }

    // Médico e data são controles nativos (select e date); aqui só deixamos um dia com horários livres.
    // O fill deixa o foco na data, e o Tab segue dali para os horários.
    await page.selectOption("#medico", helena._id);
    await page.fill("#data", slot.ymd);
    await page.locator("button.horario").first().waitFor();
    expect(await tabAte(page, { seletor: "button.horario" }), "Tab deve alcançar os horários livres").toBe(true);
    await page.keyboard.press("Enter");
    await expect(page.locator("button.horario.escolhido"), "Enter deve escolher o horário").toHaveCount(1);
    expect(await tabAte(page, { texto: "Confirmar agendamento" }), "Tab deve alcançar o Confirmar").toBe(true);
  });

  test("notificações — teclado alcança o filtro e marca todas como lidas com Enter", async ({ page }) => {
    await page.goto("/notificacoes");
    await page.getByRole("heading", { name: "Notificações" }).waitFor();

    expect(await tabAte(page, { seletor: "input[type=checkbox]" }), "Tab deve alcançar o filtro").toBe(true);
    expect(await tabAte(page, { texto: "Marcar todas como lidas" }), "Tab deve alcançar o botão").toBe(true);
    await page.keyboard.press("Enter");
    await expect(page.getByRole("status")).toContainText("marcada(s) como lida(s)");
  });

  test("assistente virtual — pergunta digitada e enviada só pelo teclado recebe resposta", async ({ page }) => {
    await page.goto("/assistente");
    await page.getByRole("heading", { name: "Assistente virtual" }).waitFor();
    const respostas = page.locator(".balao-ASSISTENTE");
    const antes = await respostas.count();

    expect(await tabAte(page, { seletor: "form.chat-entrada input" }), "Tab deve alcançar o campo de mensagem").toBe(true);
    await page.keyboard.type("Quais convênios vocês atendem?");
    await page.keyboard.press("Enter");
    await expect(respostas.filter({ hasNotText: "Digitando" })).toHaveCount(antes + 1, { timeout: 15_000 });
  });
});

const assert = require("assert");
const { Given, When, Then, Before, setDefaultTimeout } = require("@cucumber/cucumber");
const { login, chamar, medicos, coletarSlots, criarPaciente, criarPacienteComConta } = require("../../support/cliente");
const { AGENDAS, hojeBrasilia, maisDias } = require("../../support/datas");

setDefaultTimeout(40000);

Before(async function () {
  this.admin = (await login("admin")).token;
  this.joana = (await login("joana")).token;
  this.med = await medicos(this.joana);
});

// ---------- RN09 ----------
Given("um paciente novo sem consultas", async function () {
  this.paciente = await criarPaciente(this.joana);
});

When("a recepção agenda e confirma {int} consultas futuras com a Dra. Helena", async function (n) {
  const slots = await coletarSlots(this.joana, this.med.helena._id, AGENDAS.helena.dias, n + 1);
  this.slotsRestantes = slots.slice(n); // guarda um extra para a tentativa seguinte
  for (let i = 0; i < n; i++) {
    const ag = await chamar(this.joana, "POST", "/api/consultas", { pacienteId: this.paciente._id, medicoId: this.med.helena._id, inicio: slots[i] });
    assert.strictEqual(ag.status, 201, `agendar #${i + 1}: ${ag.status}`);
    await chamar(this.joana, "PATCH", `/api/consultas/${ag.body._id}/confirmar`);
  }
});

Then("tentar agendar mais uma consulta deve ser {string}", async function (resultado) {
  const slot = this.slotsRestantes[0];
  const r = await chamar(this.joana, "POST", "/api/consultas", { pacienteId: this.paciente._id, medicoId: this.med.helena._id, inicio: slot });
  if (resultado === "aceita") assert.strictEqual(r.status, 201, `esperava aceitar, veio ${r.status}`);
  else assert.strictEqual(r.status, 422, `esperava recusar (limite de 3 ativas), veio ${r.status}`);
});

// ---------- RN08 ----------
Given("a paciente Ana autenticada no portal", async function () {
  this.ana = (await login("ana")).token;
});

When("ela tenta agendar um horário livre a menos de 2 horas", async function () {
  const hoje = maisDias(hojeBrasilia(), 0);
  const r = await chamar(this.ana, "GET", `/api/medicos/${this.med.helena._id}/horarios?data=${hoje.ymd}`);
  const agora = Date.now();
  const perto = (r.body.horarios || []).find(iso => {
    const dm = (new Date(iso).getTime() - agora) / 60000;
    return dm > 3 && dm < 118;
  });
  if (!perto) return "skipped";
  this.resp = await chamar(this.ana, "POST", "/api/consultas", { medicoId: this.med.helena._id, inicio: perto });
});

Then("o sistema deve recusar o agendamento", function () {
  if (!this.resp) return "skipped";
  assert.strictEqual(this.resp.status, 422, `esperava 422 (menos de 2h), veio ${this.resp.status}`);
});

// ---------- RN12 ----------
Given("uma consulta da paciente marcada para daqui a menos de 24 horas", async function () {
  let alvo = null;
  for (const chave of ["helena", "ricardo", "marina"]) {
    const [s] = await coletarSlots(this.joana, this.med[chave]._id, AGENDAS[chave].dias, 1, { minMin: 12 * 60 + 30, maxMin: 24 * 60 - 30 });
    if (s) { alvo = { medicoId: this.med[chave]._id, inicio: s }; break; }
  }
  if (!alvo) { this.pulou = true; return "skipped"; }
  const { ficha, token } = await criarPacienteComConta(this.admin, this.joana);
  this.pacienteToken = token;
  const ag = await chamar(this.joana, "POST", "/api/consultas", { pacienteId: ficha._id, ...alvo });
  this.consultaId = ag.body._id;
});

When("a paciente tenta cancelar a própria consulta", async function () {
  if (this.pulou) return "skipped";
  this.respCancel = await chamar(this.pacienteToken, "PATCH", `/api/consultas/${this.consultaId}/cancelar`, { motivo: "tentativa" });
});

Then("o cancelamento deve ser recusado", function () {
  if (this.pulou) return "skipped";
  assert.strictEqual(this.respCancel.status, 422, `esperava 422 (menos de 24h), veio ${this.respCancel.status}`);
});

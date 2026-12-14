// Preparação de dados (preconditions) via API, usando o mesmo caminho /api que a UI usa
// (proxy nginx em http://localhost:8080). Mantém os fluxos E2E independentes e sem datas fixas.
// Reaproveita os helpers puros de tests/support (datas.js/dados.js) — permitido pelo enunciado.
const { hojeBrasilia, maisDias } = require("../../support/datas");
const { cpfValidoUnico, uid } = require("../../support/dados");
const CONTAS = require("./contas");

const auth = (token) => ({ Authorization: `Bearer ${token}` });

async function entrar(request, conta) {
  const { email, senha } = CONTAS[conta] || conta;
  const r = await request.post("/api/auth/login", { data: { email, senha } });
  if (!r.ok()) throw new Error(`login API ${email} falhou (${r.status()})`);
  return (await r.json()).token;
}

async function medicoPorNome(request, token, nomeParcial) {
  const r = await request.get("/api/medicos", { headers: auth(token) });
  const lista = await r.json();
  const m = lista.find((x) => x.nome.includes(nomeParcial));
  if (!m) throw new Error(`médico "${nomeParcial}" não encontrado`);
  return m;
}

// Primeiro horário livre futuro do médico, a partir de hoje + minDias dias.
// minDias=2 garante folga confortável (> 24h) para regras de cancelamento do paciente.
async function slotLivre(request, token, medico, minDias = 2) {
  const dias = [...new Set(medico.agenda.map((b) => b.diaSemana))];
  const h = hojeBrasilia();
  for (let i = minDias; i < minDias + 25; i++) {
    const c = maisDias(h, i);
    if (!dias.includes(c.diaSemana)) continue;
    const r = await request.get(`/api/medicos/${medico._id}/horarios?data=${c.ymd}`, { headers: auth(token) });
    const { horarios } = await r.json();
    if (horarios && horarios.length) return { ymd: c.ymd, iso: horarios[0] };
  }
  throw new Error(`sem horário livre para ${medico.nome}`);
}

async function criarPaciente(request, token, extra = {}) {
  const corpo = {
    nome: `Paciente E2E ${uid()}`,
    cpf: cpfValidoUnico(),
    dataNascimento: "1990-01-01",
    telefone: "(83) 99999-0000",
    convenio: "Particular",
    ...extra,
  };
  const r = await request.post("/api/pacientes", { headers: auth(token), data: corpo });
  if (r.status() !== 201) throw new Error(`criar paciente falhou (${r.status()}): ${await r.text()}`);
  return await r.json();
}

// Agenda e (opcionalmente) confirma uma consulta direto pela API. Devolve o id.
async function agendarConfirmada(request, token, { pacienteId, medicoId, inicio, confirmar = true }) {
  const ag = await request.post("/api/consultas", { headers: auth(token), data: { pacienteId, medicoId, inicio, tipo: "PRIMEIRA" } });
  if (ag.status() !== 201) throw new Error(`agendar falhou (${ag.status()}): ${await ag.text()}`);
  const c = await ag.json();
  if (confirmar) {
    const cf = await request.patch(`/api/consultas/${c._id}/confirmar`, { headers: auth(token) });
    if (!cf.ok()) throw new Error(`confirmar falhou (${cf.status()}): ${await cf.text()}`);
  }
  return c._id;
}

module.exports = { entrar, medicoPorNome, slotLivre, criarPaciente, agendarConfirmada };

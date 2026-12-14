// Cliente HTTP compartilhado pelos testes de API (Jest + Supertest).
// Base configurável por ambiente: API_URL (padrão http://localhost:3000).
const request = require("supertest");

const BASE = process.env.API_URL || "http://localhost:3000";

// Contas criadas pelo seed (seção 2.2 do enunciado).
const CONTAS = {
  admin: { email: "admin@medagenda.dev", senha: "Admin@2026" },
  helena: { email: "helena.costa@medagenda.dev", senha: "Medico@2026" },
  ricardo: { email: "ricardo.alves@medagenda.dev", senha: "Medico@2026" },
  marina: { email: "marina.duarte@medagenda.dev", senha: "Medico@2026" },
  joana: { email: "joana.lima@medagenda.dev", senha: "Secretaria@2026" },
  pedro: { email: "pedro.santos@medagenda.dev", senha: "Secretaria@2026" }, // conta desativada
  ana: { email: "ana.souza@email.dev", senha: "Paciente@2026" },
  carlos: { email: "carlos.lima@email.dev", senha: "Paciente@2026" },
  fernanda: { email: "fernanda.rocha@email.dev", senha: "Paciente@2026" },
  luiza: { email: "luiza.costa@email.dev", senha: "Paciente@2026" },
};

// Faz uma requisição e devolve a resposta do supertest (await -> { status, body, headers }).
function chamar(token, metodo, caminho, corpo) {
  let r = request(BASE)[metodo.toLowerCase()](caminho);
  if (token) r = r.set("Authorization", `Bearer ${token}`);
  if (corpo !== undefined) r = r.send(corpo);
  return r;
}

async function login(apelidoOuEmail, senha) {
  const c = CONTAS[apelidoOuEmail] || { email: apelidoOuEmail, senha };
  const r = await request(BASE).post("/api/auth/login").send(c);
  if (r.status !== 200) throw new Error(`Login de ${c.email} falhou (${r.status}): ${JSON.stringify(r.body)}`);
  return { token: r.body.token, usuario: r.body.usuario };
}

// Tokens dos perfis fixos, carregados uma vez por suíte.
async function tokens() {
  const t = {};
  for (const nome of ["admin", "helena", "ricardo", "marina", "joana", "ana", "carlos", "fernanda", "luiza"]) {
    t[nome] = (await login(nome)).token;
  }
  return t;
}

// Lista os médicos (ativos) e devolve um mapa por especialidade e por nome.
async function medicos(token) {
  const r = await chamar(token, "GET", "/api/medicos");
  const lista = r.body;
  const porEsp = {};
  for (const m of lista) porEsp[m.especialidade] = m;
  return { lista, porEsp, helena: lista.find(m => m.nome.includes("Helena")), ricardo: lista.find(m => m.nome.includes("Ricardo")), marina: lista.find(m => m.nome.includes("Marina")) };
}

// Acha o _id da ficha de um paciente pelo nome (via recepção).
async function pacientePorNome(tokenRecepcao, nome) {
  const r = await chamar(tokenRecepcao, "GET", `/api/pacientes?busca=${encodeURIComponent(nome)}`);
  return (r.body && r.body[0]) || null;
}

const { proximaData } = require("./datas");

// Coleta `n` horários livres futuros de um médico, varrendo os próximos dias de atendimento.
// Opcionalmente filtra por minutos a partir de agora (min/max).
async function coletarSlots(token, medicoId, dias, n, { minMin = 0, maxMin = Infinity } = {}) {
  const slots = [];
  const agora = Date.now();
  for (let i = 0; i < 20 && slots.length < n; i++) {
    const data = proximaData(dias, i + 1);
    const r = await chamar(token, "GET", `/api/medicos/${medicoId}/horarios?data=${data.ymd}`);
    for (const iso of r.body.horarios || []) {
      const dm = (new Date(iso).getTime() - agora) / 60000;
      if (dm >= minMin && dm <= maxMin) slots.push(iso);
      if (slots.length >= n) break;
    }
  }
  return slots;
}

// Cria uma ficha de paciente nova (via recepção) e devolve o objeto criado.
async function criarPaciente(tokenRecepcao, dados = {}) {
  const { cpfValidoUnico, uid } = require("./dados");
  const corpo = {
    nome: dados.nome || `Paciente Teste ${uid()}`,
    cpf: dados.cpf || cpfValidoUnico(),
    dataNascimento: dados.dataNascimento || "1990-01-01",
    telefone: dados.telefone || "(83) 99999-0000",
    convenio: dados.convenio || "Particular",
    ...dados,
  };
  const r = await chamar(tokenRecepcao, "POST", "/api/pacientes", corpo);
  return r.body;
}

// Cria uma ficha de paciente + conta de acesso (via admin) e já loga; devolve { ficha, token, email, senha }.
async function criarPacienteComConta(adminToken, recepToken, dados = {}) {
  const { uid } = require("./dados");
  const ficha = await criarPaciente(recepToken, dados);
  const email = `pac.${uid()}@email.dev`;
  const senha = "Paciente@2026";
  const r = await chamar(adminToken, "POST", "/api/usuarios", { nome: ficha.nome, email, senha, perfil: "PACIENTE", pacienteId: ficha._id });
  if (r.status !== 201) throw new Error(`Falha ao criar conta de paciente (${r.status}): ${JSON.stringify(r.body)}`);
  const { token } = await login(email, senha);
  return { ficha, token, email, senha };
}

// Conduz uma consulta de Agendada até Realizada (usa o sistema como ele é).
// Devolve o id da consulta realizada. medicoLogin é o token do médico da consulta.
async function levarARealizada(recepToken, medicoLogin, { pacienteId, medicoId, inicio, tipo = "PRIMEIRA", diagnostico = "Diagnóstico de teste", atestadoDias = 0, prescricao = [] }) {
  const ag = await chamar(recepToken, "POST", "/api/consultas", { pacienteId, medicoId, inicio, tipo });
  if (ag.status !== 201) throw new Error(`agendar falhou (${ag.status}): ${JSON.stringify(ag.body)}`);
  const id = ag.body._id;
  await chamar(recepToken, "PATCH", `/api/consultas/${id}/confirmar`);
  await chamar(medicoLogin, "PATCH", `/api/consultas/${id}/iniciar`);
  await chamar(medicoLogin, "PUT", `/api/consultas/${id}/prontuario`, { queixa: "teste", diagnostico, atestadoDias, prescricao });
  await chamar(medicoLogin, "PATCH", `/api/consultas/${id}/finalizar`);
  return id;
}

// Médico com agenda de domingo a sábado, das 00:00 às 23:59 (via admin). As regras que dependem do relógio
// (RN08, RN12 e os lembretes da RN15) precisam de horário livre perto de agora; com ele, sempre há, em
// qualquer dia e hora em que a suíte rodar.
async function criarMedicoDiaTodo(adminToken, nome = "Dr Plantao") {
  const { uid } = require("./dados");
  const email = `dr.plantao.${uid()}@medagenda.dev`, senha = "Medico@2026";
  const r = await chamar(adminToken, "POST", "/api/usuarios", {
    nome: `${nome} ${uid()}`, email, senha, perfil: "MEDICO",
    crm: "CRM/PB 99002", especialidade: "Clínica Geral", valorConsulta: 100, duracaoConsulta: 30,
    agenda: [0, 1, 2, 3, 4, 5, 6].map(d => ({ diaSemana: d, inicio: "00:00", fim: "23:59" })),
  });
  if (r.status !== 201) throw new Error(`criar médico falhou (${r.status}): ${JSON.stringify(r.body)}`);
  return { ...r.body, email, senha };
}

// Horários livres do médico entre minMin e maxMin minutos a partir de agora (olha hoje e os dois dias seguintes).
async function horariosEntre(token, medicoId, minMin, maxMin) {
  const { hojeBrasilia, maisDias } = require("./datas");
  const agora = Date.now();
  const livres = [];
  for (let i = 0; i <= 2; i++) {
    const r = await chamar(token, "GET", `/api/medicos/${medicoId}/horarios?data=${maisDias(hojeBrasilia(), i).ymd}`);
    for (const iso of r.body.horarios || []) {
      const dm = (new Date(iso).getTime() - agora) / 60000;
      if (dm >= minMin && dm <= maxMin) livres.push(iso);
    }
  }
  return livres;
}

module.exports = { BASE, CONTAS, chamar, login, tokens, medicos, pacientePorNome, coletarSlots, criarPaciente, criarPacienteComConta, levarARealizada, criarMedicoDiaTodo, horariosEntre };

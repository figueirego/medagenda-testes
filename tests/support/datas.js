// Ajuda com datas e horários no fuso de Brasília (UTC-3, sem horário de verão desde 2019).
// As regras do MedAgenda dependem do relógio; por isso as datas são calculadas na hora de rodar
// (nunca "chumbadas" no código) e sempre com o deslocamento -03:00.
const pad = n => String(n).padStart(2, "0");

// Agendas dos médicos do seed (seção 2.2). diaSemana: 0=domingo ... 6=sábado.
const AGENDAS = {
  helena: { dias: [1, 2, 3, 4, 5], blocos: [["08:00", "12:00"], ["14:00", "18:00"]], duracao: 30 },
  ricardo: { dias: [2, 4], blocos: [["08:00", "17:00"]], duracao: 40 },
  marina: { dias: [1, 3, 5], blocos: [["13:00", "18:00"]], duracao: 20 },
};

// Data de calendário de hoje em Brasília, como {y, m, d}.
function hojeBrasilia() {
  const s = new Date().toLocaleDateString("en-CA", { timeZone: "America/Sao_Paulo" }); // YYYY-MM-DD
  const [y, m, d] = s.split("-").map(Number);
  return { y, m, d };
}

// Soma `n` dias a uma data de calendário e devolve { y, m, d, ymd, diaSemana }.
function maisDias(base, n) {
  const dt = new Date(Date.UTC(base.y, base.m - 1, base.d + n));
  return {
    y: dt.getUTCFullYear(), m: dt.getUTCMonth() + 1, d: dt.getUTCDate(),
    ymd: `${dt.getUTCFullYear()}-${pad(dt.getUTCMonth() + 1)}-${pad(dt.getUTCDate())}`,
    diaSemana: dt.getUTCDay(),
  };
}

// Próxima data (a partir de hoje + minDias) cujo dia da semana esteja em `dias`.
function proximaData(dias, minDias = 1) {
  const h = hojeBrasilia();
  for (let i = minDias; i < minDias + 28; i++) {
    const c = maisDias(h, i);
    if (dias.includes(c.diaSemana)) return c;
  }
  throw new Error("Nenhuma data encontrada para os dias " + dias);
}

// Instante ISO com o fuso de Brasília explícito (ex.: 2026-12-20T09:00:00-03:00).
function instante(ymd, hora, minuto = 0) {
  return `${ymd}T${pad(hora)}:${pad(minuto)}:00-03:00`;
}

module.exports = { AGENDAS, pad, hojeBrasilia, maisDias, proximaData, instante };

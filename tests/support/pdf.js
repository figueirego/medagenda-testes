// Download de PDFs da API e leitura do texto com pdf-parse (usado pelos testes de documentos e relatórios).
const pdfParse = require("pdf-parse");
const { chamar } = require("./cliente");

// pdf-parse (pdf.js v1.10) lança erro interno de forma intermitente; tenta algumas vezes.
async function extrairTexto(buf) {
  let ultimo;
  for (let i = 0; i < 5; i++) {
    try { return (await pdfParse(buf)).text; }
    catch (e) { ultimo = e; await new Promise(r => setTimeout(r, 80)); }
  }
  throw ultimo;
}

// Baixa um PDF (body como Buffer) e devolve { status, contentType, texto }.
async function baixarPdf(token, caminho) {
  const res = await chamar(token, "GET", caminho).responseType("blob");
  const ct = res.headers["content-type"] || "";
  if (!ct.includes("pdf")) return { status: res.status, contentType: ct, texto: "" };
  const buf = Buffer.isBuffer(res.body) ? res.body : Buffer.from(res.body);
  return { status: res.status, contentType: ct, texto: await extrairTexto(buf) };
}

module.exports = { extrairTexto, baixarPdf };

// Geração de dados fictícios para os testes (nunca dados reais de pessoas).
// CPF com dígitos verificadores corretos, igual ao algoritmo do seed do sistema.
function gerarCpf(base9) {
  const d = String(base9).padStart(9, "0").split("").map(Number);
  const dv = n => {
    const s = d.slice(0, n).reduce((a, x, i) => a + x * (n + 1 - i), 0);
    const r = (s * 10) % 11;
    return r === 10 ? 0 : r;
  };
  d.push(dv(9));
  d.push(dv(10));
  const s = d.join("");
  return `${s.slice(0, 3)}.${s.slice(3, 6)}.${s.slice(6, 9)}-${s.slice(9)}`;
}

let seqCpf = 100000000 + Math.floor(Math.random() * 800000000);
// CPF válido e (praticamente) único a cada chamada — evita depender da ordem dos testes.
const cpfValidoUnico = () => gerarCpf((seqCpf = (seqCpf + 7919) % 1000000000));

// Sufixo único para e-mails/nomes.
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

module.exports = { gerarCpf, cpfValidoUnico, uid };

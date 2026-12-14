// Teste de desempenho (RNF03): horários livres e agenda do dia com 50 usuários simultâneos.
// Metas como thresholds: p95 < 800 ms e menos de 1% de erros.
// Execução: k6 run tests/carga/horarios.js   (ou API_URL=http://localhost:3001 k6 run ...)
import http from "k6/http";
import { check } from "k6";

const BASE = __ENV.API_URL || "http://localhost:3000";

export const options = {
  scenarios: {
    carga: { executor: "constant-vus", vus: 50, duration: "30s" },
  },
  thresholds: {
    // RNF03: p95 abaixo de 800 ms e menos de 1% de erros com 50 usuários simultâneos.
    http_req_duration: ["p(95)<800"],
    http_req_failed: ["rate<0.01"],
    checks: ["rate>0.99"],
  },
};

export function setup() {
  const login = http.post(
    `${BASE}/api/auth/login`,
    JSON.stringify({ email: "joana.lima@medagenda.dev", senha: "Secretaria@2026" }),
    { headers: { "Content-Type": "application/json" } },
  );
  const token = login.json("token");
  const medicos = http.get(`${BASE}/api/medicos`, { headers: { Authorization: `Bearer ${token}` } }).json();
  const data = new Date().toISOString().slice(0, 10);
  return { token, medicoId: medicos[0]._id, data };
}

export default function (dados) {
  const h = { headers: { Authorization: `Bearer ${dados.token}` } };

  const horarios = http.get(`${BASE}/api/medicos/${dados.medicoId}/horarios?data=${dados.data}`, h);
  check(horarios, { "horários livres respondeu 200": r => r.status === 200 });

  const agenda = http.get(`${BASE}/api/consultas?data=${dados.data}`, h);
  check(agenda, { "agenda do dia respondeu 200": r => r.status === 200 });
}

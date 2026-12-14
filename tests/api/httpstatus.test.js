// Padrão de códigos HTTP da API — RNF01.
const request = require("supertest");
const { BASE, chamar, login } = require("../support/cliente");

let admin;
beforeAll(async () => { admin = (await login("admin")).token; });

describe("Padrão de status HTTP (RNF01)", () => {
  test("RNF01 · identificador malformado retorna 404", async () => {
    const r = await chamar(admin, "GET", "/api/consultas/isto-nao-e-um-id");
    expect(r.status).toBe(404);
  });

  test("RNF01 · recurso inexistente (id válido, sem registro) retorna 404", async () => {
    const r = await chamar(admin, "GET", "/api/consultas/000000000000000000000000");
    expect(r.status).toBe(404);
  });

  test("RNF01 · rota inexistente retorna 404", async () => {
    const r = await chamar(admin, "GET", "/api/rota-que-nao-existe");
    expect(r.status).toBe(404);
  });

  test("RNF01 · JSON malformado no corpo retorna 400", async () => {
    const r = await request(BASE)
      .post("/api/pacientes")
      .set("Authorization", `Bearer ${admin}`)
      .set("Content-Type", "application/json")
      .send('{"nome": "x" ');
    expect(r.status).toBe(400);
  });

  test("RNF01 · criação de recurso retorna 201", async () => {
    const { cpfValidoUnico, uid } = require("../support/dados");
    const r = await chamar(admin, "POST", "/api/pacientes", { nome: `Status ${uid()}`, cpf: cpfValidoUnico(), dataNascimento: "1990-01-01" });
    expect(r.status).toBe(201);
  });
});

describe("Dado inválido responde 400, não 500 (RNF01)", () => {
  test("RNF01 · motivo da consulta com tipo errado (número) retorna 400", async () => {
    const { medicos, coletarSlots, criarPaciente } = require("../support/cliente");
    const { AGENDAS } = require("../support/datas");
    const joana = (await login("joana")).token;
    const med = await medicos(joana);
    const p = await criarPaciente(joana);
    const [slot] = await coletarSlots(joana, med.helena._id, AGENDAS.helena.dias, 1);
    const r = await chamar(joana, "POST", "/api/consultas", { pacienteId: p._id, medicoId: med.helena._id, inicio: slot, motivo: 123 });
    expect(r.status).toBe(400);
  });

  test("RNF01 · data do relatório enviada como lista retorna 400", async () => {
    const r = await chamar(admin, "GET", "/api/relatorios/consultas?inicio[]=2026-12-01&fim=2026-12-31");
    expect(r.status).toBe(400);
  });
});

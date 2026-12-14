// Documentos em PDF — RF09, RN14, RN19.
const { chamar, login, medicos, coletarSlots, criarPaciente, levarARealizada } = require("../support/cliente");
const { AGENDAS } = require("../support/datas");
const { baixarPdf } = require("../support/pdf");

let joana, helenaTok, admin, med;
beforeAll(async () => {
  joana = (await login("joana")).token;
  helenaTok = (await login("helena")).token;
  admin = (await login("admin")).token;
  med = await medicos(joana);
});

async function agendada() {
  const p = await criarPaciente(joana, { nome: "Paciente PDF Teste" });
  const [slot] = await coletarSlots(joana, med.helena._id, AGENDAS.helena.dias, 1);
  const r = await chamar(joana, "POST", "/api/consultas", { pacienteId: p._id, medicoId: med.helena._id, inicio: slot });
  return { p, id: r.body._id, slot };
}

describe("Documentos em PDF (RF09, RN14)", () => {
  test("RN14 · comprovante está disponível para qualquer consulta e traz dados do paciente e da clínica", async () => {
    const { id } = await agendada();
    const r = await baixarPdf(admin, `/api/consultas/${id}/comprovante.pdf`);
    expect(r.status).toBe(200);
    expect(r.contentType).toContain("pdf");
    expect(r.texto).toContain("Paciente PDF Teste");
    expect(r.texto).toContain("MedAgenda");
    // RN19: data no horário de Brasília e no formato dd/mm/aaaa hh:mm (a vírgula é um desvio cosmético).
    expect(r.texto).toMatch(/\d{2}\/\d{2}\/\d{4},? \d{2}:\d{2}/);
  });

  test("RN14 · receita de consulta realizada traz o medicamento e o CRM do médico", async () => {
    const p = await criarPaciente(joana);
    const [slot] = await coletarSlots(joana, med.helena._id, AGENDAS.helena.dias, 1);
    const id = await levarARealizada(joana, helenaTok, {
      pacienteId: p._id, medicoId: med.helena._id, inicio: slot,
      diagnostico: "Cefaleia", prescricao: [{ medicamento: "Paracetamol 750 mg", posologia: "1 cp 8/8h" }],
    });
    const r = await baixarPdf(admin, `/api/consultas/${id}/receita.pdf`);
    expect(r.status).toBe(200);
    expect(r.texto).toContain("Paracetamol");
    expect(r.texto).toContain("CRM/PB");
  });

  test("RN14 · receita de consulta SEM prescrição não é emitida (404)", async () => {
    const p = await criarPaciente(joana);
    const [slot] = await coletarSlots(joana, med.helena._id, AGENDAS.helena.dias, 1);
    const id = await levarARealizada(joana, helenaTok, { pacienteId: p._id, medicoId: med.helena._id, inicio: slot, diagnostico: "Sem prescrição", prescricao: [] });
    const r = await baixarPdf(admin, `/api/consultas/${id}/receita.pdf`);
    expect(r.status).toBe(404);
  });

  test("RN14 · atestado de consulta realizada com dias de afastamento é emitido", async () => {
    const p = await criarPaciente(joana);
    const [slot] = await coletarSlots(joana, med.helena._id, AGENDAS.helena.dias, 1);
    const id = await levarARealizada(joana, helenaTok, { pacienteId: p._id, medicoId: med.helena._id, inicio: slot, diagnostico: "Virose", atestadoDias: 3 });
    const r = await baixarPdf(admin, `/api/consultas/${id}/atestado.pdf`);
    expect(r.status).toBe(200);
    expect(r.texto.toLowerCase()).toContain("atesto");
  });

  test("RN14 · receita e atestado de consulta ainda não realizada não são emitidos (422)", async () => {
    const { id } = await agendada();
    for (const doc of ["receita", "atestado"]) {
      const r = await baixarPdf(admin, `/api/consultas/${id}/${doc}.pdf`);
      expect(r.status).toBe(422);
    }
  });

  test("RN14 · secretária NÃO pode baixar documentos clínicos (403)", async () => {
    const { id } = await agendada();
    const r = await baixarPdf(joana, `/api/consultas/${id}/comprovante.pdf`);
    expect(r.status).toBe(403);
  });
});

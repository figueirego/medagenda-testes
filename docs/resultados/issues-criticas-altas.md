# Relatórios de defeito — críticos e altos (DEF-01 a DEF-13)

Relatórios completos no modelo da seção 7.2 do enunciado, idênticos às issues #1 a #13 do repositório.
Os defeitos médios e baixos (DEF-14 a DEF-29/31) estão em `issues-medias-baixas.md` e nas issues #14+.

---

## DEF-01 [Crítica] Paciente acessa consultas e PII (nome, CPF) de outro paciente via /consultas?pacienteId (issue #1)

**Requisito violado:** RNF02 (LGPD) e matriz de permissões 3.1 (paciente vê só as próprias consultas)
**Severidade / prioridade:** Crítica / Alta
**Ambiente:** MedAgenda 1.0 (medagenda.zip) em Docker; chamada via API REST; 14/12/2026. **Frequência:** reproduzível (coberto pela suíte automatizada).

**Pré-condições:** Logado como paciente (ex.: ana.souza@email.dev). Conhecer/adivinhar o id de outra ficha.

**Passos para reproduzir:**
1. Autenticar como paciente e obter o token.
2. Descobrir o pacienteId de outro paciente (ex.: Carlos).
3. GET /api/consultas?pacienteId=<id_do_outro> com o token do paciente.

**Resultado esperado:** 403, ou 200 contendo apenas as consultas do próprio paciente.

**Resultado obtido:** 200 com as consultas do outro paciente, incluindo nome e CPF (dado pessoal/sensível).

**Causa-raiz (documentação; o código da aplicação não é alterado):** `routes/consultas.js:38-46 (o filtro pacienteId não é restringido para o perfil PACIENTE; a checagem `visivel` não é aplicada à listagem)`
**Teste que reproduz:** tests/api/permissoes.test.js — 'RNF02 · paciente NÃO pode listar consultas de outro paciente'

---

## DEF-02 [Crítica] Conta desativada consegue fazer login e recebe token (issue #2)

**Requisito violado:** RN04 (conta desativada não consegue entrar no sistema)
**Severidade / prioridade:** Crítica / Alta
**Ambiente:** MedAgenda 1.0 (medagenda.zip) em Docker; chamada via API REST; 14/12/2026. **Frequência:** reproduzível (coberto pela suíte automatizada).

**Pré-condições:** Conta desativada existente no seed (pedro.santos@medagenda.dev).

**Passos para reproduzir:**
1. POST /api/auth/login com pedro.santos@medagenda.dev / Secretaria@2026.

**Resultado esperado:** 401 (login bloqueado para conta desativada).

**Resultado obtido:** 200 com token JWT válido do perfil SECRETARIA.

**Causa-raiz (documentação; o código da aplicação não é alterado):** `routes/auth.js:13-16 (o login não verifica o campo `ativo` do usuário)`
**Teste que reproduz:** tests/api/auth.test.js — 'RN04 · conta desativada NÃO consegue logar'

---

## DEF-03 [Alta] Mensagem de urgência em MAIÚSCULAS não orienta ligar para o SAMU (192) (issue #3)

**Requisito violado:** RN18 (urgência deve valer independente de maiúsculas, minúsculas ou acentos)
**Severidade / prioridade:** Alta / Alta
**Ambiente:** MedAgenda 1.0 (medagenda.zip) em Docker; chamada via API REST; 14/12/2026. **Frequência:** reproduzível (coberto pela suíte automatizada).

**Pré-condições:** Qualquer usuário autenticado (assistente local, sem IA_API_KEY).

**Passos para reproduzir:**
1. POST /api/chat com {"mensagem":"SOCORRO ESTOU COM DOR NO PEITO"}.

**Resultado esperado:** Resposta orientando ligar para o SAMU (192).

**Resultado obtido:** Resposta genérica, sem a orientação do 192.

**Causa-raiz (documentação; o código da aplicação não é alterado):** `services/assistente.js:28 (a detecção de urgência checa a mensagem crua, não a versão normalizada)`
**Teste que reproduz:** tests/api/assistente.test.js — 'RN18 · sinal de urgência em MAIÚSCULAS'

---

## DEF-04 [Alta] Receita do relatório financeiro soma consultas não realizadas (issue #4)

**Requisito violado:** RN17 (receita = soma dos valores das consultas realizadas no período)
**Severidade / prioridade:** Alta / Alta
**Ambiente:** MedAgenda 1.0 (medagenda.zip) em Docker; chamada via API REST; 14/12/2026. **Frequência:** reproduzível (coberto pela suíte automatizada).

**Pré-condições:** Admin autenticado; período com consultas realizadas, canceladas e agendadas de um médico.

**Passos para reproduzir:**
1. Criar no período 2 consultas realizadas (R$100), 1 cancelada e 1 agendada do mesmo médico.
2. GET /api/relatorios/financeiro?medicoId=<id>&inicio=...&fim=...

**Resultado esperado:** receita = R$ 200,00 e atendimentos = 2 (apenas as realizadas).

**Resultado obtido:** receita e atendimentos incluem canceladas e agendadas (tudo que não é FALTOU).

**Causa-raiz (documentação; o código da aplicação não é alterado):** `routes/relatorios.js:69 (filtra `status != FALTOU` em vez de `status == REALIZADA`)`
**Teste que reproduz:** tests/api/relatorios.test.js — 'RN17 · receita = soma apenas das consultas REALIZADAS'

---

## DEF-05 [Alta] Retorno gratuito liberado sem consulta realizada anterior (issue #5)

**Requisito violado:** RN10 (retorno gratuito só com consulta REALIZADA com o mesmo médico nos 30 dias anteriores)
**Severidade / prioridade:** Alta / Alta
**Ambiente:** MedAgenda 1.0 (medagenda.zip) em Docker; chamada via API REST; 14/12/2026. **Frequência:** reproduzível (coberto pela suíte automatizada).

**Pré-condições:** Paciente com uma consulta anterior apenas agendada/cancelada (não realizada) nos últimos 30 dias.

**Passos para reproduzir:**
1. Criar uma consulta anterior NÃO realizada do paciente com o médico, dentro de 30 dias.
2. Agendar uma nova consulta tipo RETORNO para esse paciente/médico.

**Resultado esperado:** 422 (retorno exige consulta realizada anterior).

**Resultado obtido:** 201, consulta criada como retorno gratuito (valor 0).

**Causa-raiz (documentação; o código da aplicação não é alterado):** `routes/consultas.js:95-97 (a verificação do retorno não filtra `status: REALIZADA`)`
**Teste que reproduz:** tests/api/retorno.test.js — 'RN10 · retorno após consulta anterior NÃO realizada'

---

## DEF-06 [Alta] Sobreposição parcial de horário (encaixe) não é detectada (issue #6)

**Requisito violado:** RN07 (a consulta não pode se sobrepor, nem parcialmente, a outra consulta ativa do mesmo médico)
**Severidade / prioridade:** Alta / Alta
**Ambiente:** MedAgenda 1.0 (medagenda.zip) em Docker; chamada via API REST; 14/12/2026. **Frequência:** reproduzível (coberto pela suíte automatizada).

**Pré-condições:** Médico com uma consulta ativa em um horário (ex.: Dr. Ricardo, 40 min, 08:00).

**Passos para reproduzir:**
1. Agendar consulta às 08:00 (termina 08:40).
2. Agendar um encaixe às 08:20 (sobrepõe parcialmente) para outro paciente.

**Resultado esperado:** 409 (horário em conflito).

**Resultado obtido:** 201; as duas consultas coexistem no mesmo intervalo.

**Causa-raiz (documentação; o código da aplicação não é alterado):** `services/agenda.js:26-30 (temConflito casa apenas o `inicio` exato, não a sobreposição)`
**Teste que reproduz:** tests/api/agendamento.test.js — 'RN07 · sobreposição PARCIAL (encaixe)'

---

## DEF-07 [Alta] Duplo agendamento simultâneo cria duas consultas (corrida) (issue #7)

**Requisito violado:** RNF06 (ações repetidas/duplo clique não podem gerar operações duplicadas)
**Severidade / prioridade:** Alta / Alta
**Ambiente:** MedAgenda 1.0 (medagenda.zip) em Docker; chamada via API REST; 14/12/2026. **Frequência:** reproduzível (coberto pela suíte automatizada).

**Pré-condições:** Recepção autenticada; um horário livre.

**Passos para reproduzir:**
1. Disparar dois POST /api/consultas idênticos simultaneamente para o mesmo médico/horário.

**Resultado esperado:** Apenas uma consulta é criada; a outra recebe 409.

**Resultado obtido:** As duas requisições criam consultas (duplicação).

**Causa-raiz (documentação; o código da aplicação não é alterado):** `services/agenda.js:26 + routes/consultas.js:87 (verifica-então-cria sem transação/índice único)`
**Teste que reproduz:** tests/api/agendamento.test.js — 'RNF06 · dois agendamentos idênticos simultâneos'

---

## DEF-08 [Alta] Consulta em estado final (Realizada) pode ser cancelada (issue #8)

**Requisito violado:** RN11 (Realizada, Cancelada e Faltou são estados finais: nenhuma ação os altera)
**Severidade / prioridade:** Alta / Alta
**Ambiente:** MedAgenda 1.0 (medagenda.zip) em Docker; chamada via API REST; 14/12/2026. **Frequência:** reproduzível (coberto pela suíte automatizada).

**Pré-condições:** Uma consulta no estado Realizada.

**Passos para reproduzir:**
1. Levar uma consulta até Realizada.
2. PATCH /api/consultas/<id>/cancelar.

**Resultado esperado:** 422 (não é possível alterar um estado final).

**Resultado obtido:** 200; a consulta passa para Cancelada (e some dos relatórios de realizadas).

**Causa-raiz (documentação; o código da aplicação não é alterado):** `routes/consultas.js:123-135 (cancelar não valida o status atual)`
**Teste que reproduz:** tests/api/ciclo.test.js — 'RN11 · cancelar uma consulta já Realizada'

---

## DEF-09 [Alta] Antecedência mínima do paciente é de 2 minutos em vez de 2 horas (issue #9)

**Requisito violado:** RN08 (paciente só agenda pelo portal com pelo menos 2 horas de antecedência)
**Severidade / prioridade:** Alta / Média
**Ambiente:** MedAgenda 1.0 (medagenda.zip) em Docker; chamada via API REST; 14/12/2026. **Frequência:** reproduzível (coberto pela suíte automatizada).

**Pré-condições:** Paciente autenticado; horário livre na agenda a menos de 2 horas de agora.

**Passos para reproduzir:**
1. Como paciente, agendar um horário livre que esteja a menos de 2 h (e mais de 2 min) de agora.

**Resultado esperado:** 422 (antecedência mínima de 2 horas).

**Resultado obtido:** 201; o agendamento é aceito (a mensagem de erro cita '2 horas', mas a regra usa 2 minutos).

**Causa-raiz (documentação; o código da aplicação não é alterado):** `services/agenda.js:9 (ANTECEDENCIA_MINIMA_PACIENTE = 2 * MINUTO)`
**Teste que reproduz:** tests/api/agendamento.test.js — 'RN08 · menos de 2 horas'; também no BDD (tests/bdd)

---

## DEF-10 [Alta] Paciente cancela a própria consulta com menos de 24 horas (limite é 12 h no código) (issue #10)

**Requisito violado:** RN12 (o paciente só cancela a própria consulta até 24 horas antes)
**Severidade / prioridade:** Alta / Média
**Ambiente:** MedAgenda 1.0 (medagenda.zip) em Docker; chamada via API REST; 14/12/2026. **Frequência:** reproduzível (coberto pela suíte automatizada).

**Pré-condições:** Paciente com uma consulta própria marcada para daqui a mais de 12 h e menos de 24 h.

**Passos para reproduzir:**
1. Como paciente, PATCH /api/consultas/<id>/cancelar de uma consulta a ~18 h de distância.

**Resultado esperado:** 422 (com menos de 24 h, só a recepção cancela).

**Resultado obtido:** 200; o paciente consegue cancelar.

**Causa-raiz (documentação; o código da aplicação não é alterado):** `services/agenda.js:10 (LIMITE_CANCELAMENTO_PACIENTE = 12 * HORA)`
**Teste que reproduz:** tests/api/cancelamento.test.js — 'RN12 · menos de 24 h'; também no BDD (tests/bdd)

---

## DEF-11 [Alta] Relatório de consultas não inclui o dia final do período (issue #11)

**Requisito violado:** RN16 (o período inclui o dia inicial e o dia final)
**Severidade / prioridade:** Alta / Média
**Ambiente:** MedAgenda 1.0 (medagenda.zip) em Docker; chamada via API REST; 14/12/2026. **Frequência:** reproduzível (coberto pela suíte automatizada).

**Pré-condições:** Uma consulta marcada no dia X.

**Passos para reproduzir:**
1. GET /api/relatorios/consultas?medicoId=<id>&inicio=X&fim=X (mesmo dia).

**Resultado esperado:** total >= 1 (a consulta do dia X é contabilizada).

**Resultado obtido:** total = 0; o dia final é excluído.

**Causa-raiz (documentação; o código da aplicação não é alterado):** `routes/relatorios.js:30 (usa `$lt` na data final, sem somar 1 dia)`
**Teste que reproduz:** tests/api/relatorios.test.js — 'RN16 · consulta no DIA FINAL do período'

---

## DEF-12 [Alta] Troca de senha pelo próprio usuário aceita senha fraca (issue #12)

**Requisito violado:** RN03 (senha forte também vale na troca de senha pelo próprio usuário)
**Severidade / prioridade:** Alta / Média
**Ambiente:** MedAgenda 1.0 (medagenda.zip) em Docker; chamada via API REST; 14/12/2026. **Frequência:** reproduzível (coberto pela suíte automatizada).

**Pré-condições:** Usuário autenticado que sabe a própria senha atual.

**Passos para reproduzir:**
1. PUT /api/perfil/senha com {senhaAtual: <correta>, novaSenha: "123"}.

**Resultado esperado:** 400 (senha fraca recusada).

**Resultado obtido:** 204; a senha é trocada por uma senha fraca.

**Causa-raiz (documentação; o código da aplicação não é alterado):** `routes/perfil.js:33-45 (não aplica a regra de senha forte à nova senha)`
**Teste que reproduz:** tests/api/perfil.test.js — 'RN03 · troca para senha fraca'

---

## DEF-13 [Alta] Secretária consegue criar conta de acesso de paciente (issue #13)

**Requisito violado:** RN01 e matriz 3.1 (criar contas de acesso é exclusivo do administrador)
**Severidade / prioridade:** Alta / Média
**Ambiente:** MedAgenda 1.0 (medagenda.zip) em Docker; chamada via API REST; 14/12/2026. **Frequência:** reproduzível (coberto pela suíte automatizada).

**Pré-condições:** Secretária autenticada; uma ficha de paciente existente.

**Passos para reproduzir:**
1. Como secretária, POST /api/usuarios com perfil PACIENTE e pacienteId de uma ficha.

**Resultado esperado:** 403 (apenas o administrador cria contas de acesso).

**Resultado obtido:** 201; a conta de acesso é criada pela secretária.

**Causa-raiz (documentação; o código da aplicação não é alterado):** `routes/usuarios.js:27-30 (podeCriar libera SECRETARIA quando o perfil do corpo é PACIENTE)`
**Teste que reproduz:** tests/api/usuarios.test.js — '3.1 · secretária NÃO pode criar conta de acesso de paciente'


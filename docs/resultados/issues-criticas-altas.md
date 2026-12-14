# Relatórios de defeito críticos e altos

Relatórios completos no modelo da seção 7.2 do enunciado, com o mesmo texto das issues do repositório (https://github.com/figueirego/medagenda-testes/issues). As issues #1 a #40 correspondem a DEF-01 a DEF-40. Severidade e prioridade seguem os critérios da seção 9.8 do plano.
Os médios e baixos estão em `issues-medias-baixas.md`.

---

## DEF-01 [Crítica] Paciente acessa consultas e PII (nome, CPF) de outro paciente via /consultas?pacienteId (issue #1)

**Requisito violado:** RNF02 (LGPD) e matriz de permissões 3.1 (paciente vê só as próprias consultas)
**Severidade / prioridade:** Crítica / Alta
**Ambiente:** MedAgenda 1.0 (medagenda.zip, sem alterações) em Docker Compose; macOS 26 com Docker Desktop (rodada local) e Ubuntu 26.04 (GitHub Actions); via API REST (Jest + Supertest, sem navegador); perfil paciente (Ana, do seed); 14/12/2026. **Frequência:** 4 de 4 (4 execuções da suíte em 14/12/2026: 1 no CI e 3 locais).

**Pré-condições:** Logado como paciente (ex.: ana.souza@email.dev). Conhecer/adivinhar o id de outra ficha.

**Passos para reproduzir:**
1. Autenticar como paciente e obter o token.
2. Descobrir o pacienteId de outro paciente (ex.: Carlos).
3. GET /api/consultas?pacienteId=<id_do_outro> com o token do paciente.

**Resultado esperado:** 403, ou 200 contendo apenas as consultas do próprio paciente.

**Resultado obtido:** 200 com as consultas do outro paciente, incluindo nome e CPF (dado pessoal/sensível).

**Causa-raiz (documentação; o código da aplicação não é alterado):** `routes/consultas.js:38-46 (o filtro pacienteId não é restringido para o perfil PACIENTE; a checagem `visivel` não é aplicada à listagem)`
**Teste que reproduz:** tests/api/permissoes.test.js — 'RNF02 · paciente NÃO pode listar consultas de outro paciente'
**Evidências:** saída do Jest com a falha deste teste em `docs/evidencias/ci/api-run.txt` (CI, https://github.com/figueirego/medagenda-testes/actions/runs/49400014421) e em `docs/evidencias/local/api-run.txt` (rodada local).

---

## DEF-02 [Crítica] Conta desativada consegue fazer login e recebe token (issue #2)

**Requisito violado:** RN04 (conta desativada não consegue entrar no sistema)
**Severidade / prioridade:** Crítica / Alta
**Ambiente:** MedAgenda 1.0 (medagenda.zip, sem alterações) em Docker Compose; macOS 26 com Docker Desktop (rodada local) e Ubuntu 26.04 (GitHub Actions); via API REST (Jest + Supertest, sem navegador); perfil conta desativada do seed (Pedro); 14/12/2026. **Frequência:** 4 de 4 (4 execuções da suíte em 14/12/2026: 1 no CI e 3 locais).

**Pré-condições:** Conta desativada existente no seed (pedro.santos@medagenda.dev).

**Passos para reproduzir:**
1. POST /api/auth/login com pedro.santos@medagenda.dev / Secretaria@2026.

**Resultado esperado:** 401 (login bloqueado para conta desativada).

**Resultado obtido:** 200 com token JWT válido do perfil SECRETARIA.

**Causa-raiz (documentação; o código da aplicação não é alterado):** `routes/auth.js:13-16 (o login não verifica o campo `ativo` do usuário)`
**Teste que reproduz:** tests/api/auth.test.js — 'RN04 · conta desativada NÃO consegue logar'
**Evidências:** saída do Jest com a falha deste teste em `docs/evidencias/ci/api-run.txt` (CI, https://github.com/figueirego/medagenda-testes/actions/runs/49400014421) e em `docs/evidencias/local/api-run.txt` (rodada local).

---

## DEF-03 [Crítica] Mensagem de urgência com letra maiúscula (ex.: "Dor no peito forte") não orienta ligar para o SAMU (192) (issue #3)

**Requisito violado:** RN18 (mensagens com sinais de urgência recebem a orientação de ligar para o SAMU (192), independentemente de maiúsculas, minúsculas ou acentos)
**Severidade / prioridade:** Crítica / Alta. Na Entrega 1 este defeito estava como Alta. Na versão final ele subiu para Crítica, porque basta a inicial maiúscula, que é como quase todo mundo escreve, para um paciente com dor no peito não ser mandado ao SAMU. É risco à segurança do paciente sem contorno, o critério de Crítica da seção 9.8.
**Ambiente:** MedAgenda 1.0 (medagenda.zip, sem alterações) em Docker Compose; macOS 26 com Docker Desktop (rodada local) e Ubuntu 26.04 (GitHub Actions); via API REST (Jest + Supertest, sem navegador); perfil paciente (Ana); 14/12/2026. **Frequência:** 4 de 4 (4 execuções da suíte em 14/12/2026: 1 no CI e 3 locais).

**Pré-condições:** Qualquer usuário autenticado (assistente local, sem IA_API_KEY).

**Passos para reproduzir:**
1. POST /api/chat com {"mensagem":"Dor no peito forte"}.
2. POST /api/chat com {"mensagem":"SOCORRO ESTOU COM DOR NO PEITO"}.
3. Para comparar, POST /api/chat com {"mensagem":"dor no peito forte"} (tudo em minúsculas).

**Resultado esperado:** As três respostas orientam ligar para o SAMU (192).

**Resultado obtido:** Só a do passo 3 fala do SAMU. No passo 1 a resposta é "Não entendi. Posso ajudar com: próxima consulta, agendar, cancelar...". No passo 2 vem a resposta padrão de sintomas ("Não posso avaliar sintomas..."), sem o 192.

**Causa-raiz (documentação; o código da aplicação não é alterado):** `services/assistente.js:28` (a detecção de urgência procura os sinais, escritos em minúsculas, na mensagem original; a versão normalizada da linha 26 só é usada nas outras respostas)
**Teste que reproduz:** tests/api/assistente.test.js: 'RN18 · sinal de urgência em MAIÚSCULAS também orienta ligar 192' e 'RN18 · urgência escrita com a inicial maiúscula ('Dor no peito forte') também orienta ligar 192'
**Evidências:** saída do Jest com a falha deste teste em `docs/evidencias/ci/api-run.txt` (CI, https://github.com/figueirego/medagenda-testes/actions/runs/49400014421) e em `docs/evidencias/local/api-run.txt` (rodada local).

---

## DEF-04 [Alta] Receita do relatório financeiro soma consultas não realizadas (issue #4)

**Requisito violado:** RN17 (receita = soma dos valores das consultas realizadas no período)
**Severidade / prioridade:** Alta / Alta
**Ambiente:** MedAgenda 1.0 (medagenda.zip, sem alterações) em Docker Compose; macOS 26 com Docker Desktop (rodada local) e Ubuntu 26.04 (GitHub Actions); via API REST (Jest + Supertest, sem navegador); perfil administrador; 14/12/2026. **Frequência:** 4 de 4 (4 execuções da suíte em 14/12/2026: 1 no CI e 3 locais).

**Pré-condições:** Admin autenticado; período com consultas realizadas, canceladas e agendadas de um médico.

**Passos para reproduzir:**
1. Criar no período 2 consultas realizadas (R$100), 1 cancelada e 1 agendada do mesmo médico.
2. GET /api/relatorios/financeiro?medicoId=<id>&inicio=...&fim=...

**Resultado esperado:** receita = R$ 200,00 e atendimentos = 2 (apenas as realizadas).

**Resultado obtido:** receita e atendimentos incluem canceladas e agendadas (tudo que não é FALTOU).

**Causa-raiz (documentação; o código da aplicação não é alterado):** `routes/relatorios.js:69 (filtra `status != FALTOU` em vez de `status == REALIZADA`)`
**Teste que reproduz:** tests/api/relatorios.test.js — 'RN17 · receita = soma apenas das consultas REALIZADAS'
**Evidências:** saída do Jest com a falha deste teste em `docs/evidencias/ci/api-run.txt` (CI, https://github.com/figueirego/medagenda-testes/actions/runs/49400014421) e em `docs/evidencias/local/api-run.txt` (rodada local).

---

## DEF-05 [Alta] Retorno gratuito liberado sem consulta realizada anterior (issue #5)

**Requisito violado:** RN10 (retorno gratuito só com consulta REALIZADA com o mesmo médico nos 30 dias anteriores)
**Severidade / prioridade:** Alta / Alta
**Ambiente:** MedAgenda 1.0 (medagenda.zip, sem alterações) em Docker Compose; macOS 26 com Docker Desktop (rodada local) e Ubuntu 26.04 (GitHub Actions); via API REST (Jest + Supertest, sem navegador); perfil secretária; 14/12/2026. **Frequência:** 4 de 4 (4 execuções da suíte em 14/12/2026: 1 no CI e 3 locais).

**Pré-condições:** Paciente com uma consulta anterior apenas agendada/cancelada (não realizada) nos últimos 30 dias.

**Passos para reproduzir:**
1. Criar uma consulta anterior NÃO realizada do paciente com o médico, dentro de 30 dias.
2. Agendar uma nova consulta tipo RETORNO para esse paciente/médico.

**Resultado esperado:** 422 (retorno exige consulta realizada anterior).

**Resultado obtido:** 201, consulta criada como retorno gratuito (valor 0).

**Causa-raiz (documentação; o código da aplicação não é alterado):** `routes/consultas.js:95-97 (a verificação do retorno não filtra `status: REALIZADA`)`
**Teste que reproduz:** tests/api/retorno.test.js — 'RN10 · retorno após consulta anterior NÃO realizada'
**Evidências:** saída do Jest com a falha deste teste em `docs/evidencias/ci/api-run.txt` (CI, https://github.com/figueirego/medagenda-testes/actions/runs/49400014421) e em `docs/evidencias/local/api-run.txt` (rodada local).

---

## DEF-06 [Alta] Sobreposição parcial de horário (encaixe) não é detectada (issue #6)

**Requisito violado:** RN07 (a consulta não pode se sobrepor, nem parcialmente, a outra consulta ativa do mesmo médico)
**Severidade / prioridade:** Alta / Alta
**Ambiente:** MedAgenda 1.0 (medagenda.zip, sem alterações) em Docker Compose; macOS 26 com Docker Desktop (rodada local) e Ubuntu 26.04 (GitHub Actions); via API REST (Jest + Supertest, sem navegador); perfil secretária; 14/12/2026. **Frequência:** 4 de 4 (4 execuções da suíte em 14/12/2026: 1 no CI e 3 locais).

**Pré-condições:** Médico com uma consulta ativa em um horário (ex.: Dr. Ricardo, 40 min, 08:00).

**Passos para reproduzir:**
1. Agendar consulta às 08:00 (termina 08:40).
2. Agendar um encaixe às 08:20 (sobrepõe parcialmente) para outro paciente.

**Resultado esperado:** 409 (horário em conflito).

**Resultado obtido:** 201; as duas consultas coexistem no mesmo intervalo.

**Causa-raiz (documentação; o código da aplicação não é alterado):** `services/agenda.js:26-30 (temConflito casa apenas o `inicio` exato, não a sobreposição)`
**Teste que reproduz:** tests/api/agendamento.test.js — 'RN07 · sobreposição PARCIAL (encaixe)'
**Evidências:** saída do Jest com a falha deste teste em `docs/evidencias/ci/api-run.txt` (CI, https://github.com/figueirego/medagenda-testes/actions/runs/49400014421) e em `docs/evidencias/local/api-run.txt` (rodada local).

---

## DEF-07 [Alta] Duplo agendamento simultâneo cria duas consultas (corrida) (issue #7)

**Requisito violado:** RNF06 (ações repetidas/duplo clique não podem gerar operações duplicadas)
**Severidade / prioridade:** Alta / Alta
**Ambiente:** MedAgenda 1.0 (medagenda.zip, sem alterações) em Docker Compose; macOS 26 com Docker Desktop (rodada local) e Ubuntu 26.04 (GitHub Actions); via API REST (Jest + Supertest, sem navegador); perfil secretária; 14/12/2026. **Frequência:** 4 de 4 (4 execuções da suíte em 14/12/2026: 1 no CI e 3 locais).

**Pré-condições:** Recepção autenticada; um horário livre.

**Passos para reproduzir:**
1. Disparar dois POST /api/consultas idênticos simultaneamente para o mesmo médico/horário.

**Resultado esperado:** Apenas uma consulta é criada; a outra recebe 409.

**Resultado obtido:** As duas requisições criam consultas (duplicação).

**Causa-raiz (documentação; o código da aplicação não é alterado):** `services/agenda.js:26 + routes/consultas.js:87 (verifica-então-cria sem transação/índice único)`
**Teste que reproduz:** tests/api/agendamento.test.js — 'RNF06 · dois agendamentos idênticos simultâneos'
**Evidências:** saída do Jest com a falha deste teste em `docs/evidencias/ci/api-run.txt` (CI, https://github.com/figueirego/medagenda-testes/actions/runs/49400014421) e em `docs/evidencias/local/api-run.txt` (rodada local).

---

## DEF-08 [Alta] Consulta Realizada, Cancelada, Faltou ou Em atendimento pode ser cancelada (issue #8)

**Requisito violado:** RN11 (só Agendada ou Confirmada podem ir para Cancelada; Realizada, Cancelada e Faltou são estados finais: nenhuma ação os altera)
**Severidade / prioridade:** Alta / Alta
**Ambiente:** MedAgenda 1.0 (medagenda.zip, sem alterações) em Docker Compose; macOS 26 com Docker Desktop (rodada local) e Ubuntu 26.04 (GitHub Actions); via API REST (Jest + Supertest, sem navegador); perfil secretária (cancela) e médico (atende); 14/12/2026. **Frequência:** 4 de 4 (4 execuções da suíte em 14/12/2026: 1 no CI e 3 locais).

**Pré-condições:** Uma consulta em cada situação: Realizada, Cancelada, Faltou e Em atendimento. Para as três últimas a suíte cria um médico com agenda de domingo a sábado, das 00:00 às 23:59, para o teste rodar em qualquer dia e horário.

**Passos para reproduzir:**
1. Levar uma consulta até Realizada (confirmar, iniciar, registrar o prontuário e finalizar).
2. Como secretária, PATCH /api/consultas/<id>/cancelar com um motivo.
3. Repetir o passo 2 com uma consulta já Cancelada, com uma consulta com falta registrada (Faltou) e com uma consulta Em atendimento.

**Resultado esperado:** 422 nos quatro casos, e a situação da consulta não muda.

**Resultado obtido:** 200 nos quatro. A consulta passa para Cancelada (a Realizada some do relatório de realizadas). Na que já estava cancelada, o motivo e quem cancelou são sobrescritos.

**Causa-raiz (documentação; o código da aplicação não é alterado):** `routes/consultas.js:123-135` (a rota de cancelar não confere a situação atual da consulta; só aplica a regra das 24 h quando quem cancela é o paciente)
**Teste que reproduz:** tests/api/ciclo.test.js: 'RN11 · cancelar uma consulta já Realizada deve ser recusado (422)', 'RN11 · cancelar de novo uma consulta já Cancelada é recusado (422)', 'RN11 · cancelar uma consulta com falta registrada é recusado (422)' e 'RN11 · cancelar uma consulta Em atendimento é recusado (422)'
**Evidências:** saída do Jest com a falha deste teste em `docs/evidencias/ci/api-run.txt` (CI, https://github.com/figueirego/medagenda-testes/actions/runs/49400014421) e em `docs/evidencias/local/api-run.txt` (rodada local).

---

## DEF-09 [Alta] Antecedência mínima do paciente é de 2 minutos em vez de 2 horas (issue #9)

**Requisito violado:** RN08 (paciente só agenda pelo portal com pelo menos 2 horas de antecedência)
**Severidade / prioridade:** Alta / Média
**Ambiente:** MedAgenda 1.0 (medagenda.zip, sem alterações) em Docker Compose; macOS 26 com Docker Desktop (rodada local) e Ubuntu 26.04 (GitHub Actions); via API REST (Jest + Supertest, sem navegador); perfil paciente; 14/12/2026. **Frequência:** 4 de 4 (4 execuções da suíte em 14/12/2026: 1 no CI e 3 locais).

**Pré-condições:** Paciente autenticado; horário livre na agenda a menos de 2 horas de agora.

**Passos para reproduzir:**
1. Como paciente, agendar um horário livre que esteja a menos de 2 h (e mais de 2 min) de agora.

**Resultado esperado:** 422 (antecedência mínima de 2 horas).

**Resultado obtido:** 201; o agendamento é aceito (a mensagem de erro cita '2 horas', mas a regra usa 2 minutos).

**Causa-raiz (documentação; o código da aplicação não é alterado):** `services/agenda.js:9 (ANTECEDENCIA_MINIMA_PACIENTE = 2 * MINUTO)`
**Teste que reproduz:** tests/api/agendamento.test.js — 'RN08 · menos de 2 horas'; também no BDD (tests/bdd)
**Evidências:** saída do Jest com a falha deste teste em `docs/evidencias/ci/api-run.txt` (CI, https://github.com/figueirego/medagenda-testes/actions/runs/49400014421) e em `docs/evidencias/local/api-run.txt` (rodada local).

---

## DEF-10 [Alta] Paciente cancela a própria consulta com menos de 24 horas (limite é 12 h no código) (issue #10)

**Requisito violado:** RN12 (o paciente só cancela a própria consulta até 24 horas antes)
**Severidade / prioridade:** Alta / Média
**Ambiente:** MedAgenda 1.0 (medagenda.zip, sem alterações) em Docker Compose; macOS 26 com Docker Desktop (rodada local) e Ubuntu 26.04 (GitHub Actions); via API REST (Jest + Supertest, sem navegador); perfil paciente; 14/12/2026. **Frequência:** 4 de 4 (4 execuções da suíte em 14/12/2026: 1 no CI e 3 locais).

**Pré-condições:** Paciente com uma consulta própria marcada para daqui a mais de 12 h e menos de 24 h.

**Passos para reproduzir:**
1. Como paciente, PATCH /api/consultas/<id>/cancelar de uma consulta a ~18 h de distância.

**Resultado esperado:** 422 (com menos de 24 h, só a recepção cancela).

**Resultado obtido:** 200; o paciente consegue cancelar.

**Causa-raiz (documentação; o código da aplicação não é alterado):** `services/agenda.js:10 (LIMITE_CANCELAMENTO_PACIENTE = 12 * HORA)`
**Teste que reproduz:** tests/api/cancelamento.test.js — 'RN12 · menos de 24 h'; também no BDD (tests/bdd)
**Evidências:** saída do Jest com a falha deste teste em `docs/evidencias/ci/api-run.txt` (CI, https://github.com/figueirego/medagenda-testes/actions/runs/49400014421) e em `docs/evidencias/local/api-run.txt` (rodada local).

---

## DEF-11 [Alta] Relatórios de consultas e financeiro não incluem o dia final do período (issue #11)

**Requisito violado:** RN16 (o período inclui o dia inicial e o dia final). O relatório financeiro (RN17) usa o mesmo filtro de período e tem o mesmo problema.
**Severidade / prioridade:** Alta / Média
**Ambiente:** MedAgenda 1.0 (medagenda.zip, sem alterações) em Docker Compose; macOS 26 com Docker Desktop (rodada local) e Ubuntu 26.04 (GitHub Actions); via API REST (Jest + Supertest, sem navegador); perfil secretária (relatório de consultas) e administrador (financeiro); 14/12/2026. **Frequência:** 4 de 4 (4 execuções da suíte em 14/12/2026: 1 no CI e 3 locais).

**Pré-condições:** Um médico com uma consulta marcada no dia X e uma consulta realizada no dia Y.

**Passos para reproduzir:**
1. Como secretária, GET /api/relatorios/consultas?medicoId=<id>&inicio=X&fim=X (início e fim no mesmo dia).
2. Como administrador, GET /api/relatorios/financeiro?medicoId=<id>&inicio=Y&fim=Y.

**Resultado esperado:** total >= 1 no passo 1 e atendimentos = 1 no passo 2.

**Resultado obtido:** total = 0 e atendimentos = 0. Tudo o que acontece no dia final do período fica de fora dos dois relatórios.

**Causa-raiz (documentação; o código da aplicação não é alterado):** `routes/relatorios.js:30` (o filtro usa `$lt` na data final, sem somar 1 dia; a função `periodo` serve aos dois relatórios)
**Teste que reproduz:** tests/api/relatorios.test.js: 'RN16 · consulta no DIA FINAL do período é contabilizada' e 'RN17 · relatório financeiro de um dia só (início = fim) conta a consulta realizada nesse dia'
**Evidências:** saída do Jest com a falha deste teste em `docs/evidencias/ci/api-run.txt` (CI, https://github.com/figueirego/medagenda-testes/actions/runs/49400014421) e em `docs/evidencias/local/api-run.txt` (rodada local).

---

## DEF-12 [Alta] Troca de senha pelo próprio usuário aceita senha fraca (issue #12)

**Requisito violado:** RN03 (senha forte também vale na troca de senha pelo próprio usuário)
**Severidade / prioridade:** Alta / Média
**Ambiente:** MedAgenda 1.0 (medagenda.zip, sem alterações) em Docker Compose; macOS 26 com Docker Desktop (rodada local) e Ubuntu 26.04 (GitHub Actions); via API REST (Jest + Supertest, sem navegador); perfil usuário autenticado trocando a própria senha; 14/12/2026. **Frequência:** 4 de 4 (4 execuções da suíte em 14/12/2026: 1 no CI e 3 locais).

**Pré-condições:** Usuário autenticado que sabe a própria senha atual.

**Passos para reproduzir:**
1. PUT /api/perfil/senha com {senhaAtual: <correta>, novaSenha: "123"}.

**Resultado esperado:** 400 (senha fraca recusada).

**Resultado obtido:** 204; a senha é trocada por uma senha fraca.

**Causa-raiz (documentação; o código da aplicação não é alterado):** `routes/perfil.js:33-45 (não aplica a regra de senha forte à nova senha)`
**Teste que reproduz:** tests/api/perfil.test.js — 'RN03 · troca para senha fraca'
**Evidências:** saída do Jest com a falha deste teste em `docs/evidencias/ci/api-run.txt` (CI, https://github.com/figueirego/medagenda-testes/actions/runs/49400014421) e em `docs/evidencias/local/api-run.txt` (rodada local).

---

## DEF-13 [Alta] Secretária consegue criar conta de acesso de paciente (issue #13)

**Requisito violado:** RN01 e matriz 3.1 (criar contas de acesso é exclusivo do administrador)
**Severidade / prioridade:** Alta / Média
**Ambiente:** MedAgenda 1.0 (medagenda.zip, sem alterações) em Docker Compose; macOS 26 com Docker Desktop (rodada local) e Ubuntu 26.04 (GitHub Actions); via API REST (Jest + Supertest, sem navegador); perfil secretária; 14/12/2026. **Frequência:** 4 de 4 (4 execuções da suíte em 14/12/2026: 1 no CI e 3 locais).

**Pré-condições:** Secretária autenticada; uma ficha de paciente existente.

**Passos para reproduzir:**
1. Como secretária, POST /api/usuarios com perfil PACIENTE e pacienteId de uma ficha.

**Resultado esperado:** 403 (apenas o administrador cria contas de acesso).

**Resultado obtido:** 201; a conta de acesso é criada pela secretária.

**Causa-raiz (documentação; o código da aplicação não é alterado):** `routes/usuarios.js:27-30 (podeCriar libera SECRETARIA quando o perfil do corpo é PACIENTE)`
**Teste que reproduz:** tests/api/usuarios.test.js — '3.1 · secretária NÃO pode criar conta de acesso de paciente'
**Evidências:** saída do Jest com a falha deste teste em `docs/evidencias/ci/api-run.txt` (CI, https://github.com/figueirego/medagenda-testes/actions/runs/49400014421) e em `docs/evidencias/local/api-run.txt` (rodada local).

---

## DEF-30 [Crítica] Médico grava prontuário de consulta de outro médico (issue #30)

**Requisito violado:** RN13 e matriz 3.1 (o prontuário é registrado apenas pelo médico DA consulta).
**Severidade / prioridade:** Crítica / Alta.
**Ambiente:** MedAgenda 1.0 (medagenda.zip, sem alterações) em Docker Compose; macOS 26 com Docker Desktop (rodada local) e Ubuntu 26.04 (GitHub Actions); via API REST (Jest + Supertest, sem navegador); perfil médico que não é o da consulta (Dra. Helena); 14/12/2026. **Frequência:** 4 de 4 (4 execuções da suíte em 14/12/2026: 1 no CI e 3 locais).

**Pré-condições:** uma consulta do Dr. Ricardo em atendimento (EM_ATENDIMENTO); outra médica (Dra. Helena) autenticada.

**Passos para reproduzir:**
1. Recepção agenda e confirma uma consulta para o Dr. Ricardo.
2. Dr. Ricardo inicia o atendimento (consulta fica EM_ATENDIMENTO).
3. Autenticar como Dra. Helena (que NÃO é a médica da consulta).
4. PUT /api/consultas/<id>/prontuario com um diagnóstico.

**Resultado esperado:** 403 (só o médico da consulta registra o prontuário).
**Resultado obtido:** 200 — a Dra. Helena grava/sobrescreve diagnóstico, prescrição e atestado na consulta do Dr. Ricardo.

**Causa-raiz:** `routes/consultas.js:162-179` — o `PUT .../prontuario` só valida `permitir("MEDICO")`; não chama `ehMedicoDa` (diferente de `/iniciar` e `/finalizar`).
**Teste que reproduz:** tests/api/seguranca.test.js — "RN13 · médico que não é o da consulta NÃO pode registrar o prontuário".
**Evidências:** saída do Jest com a falha deste teste em `docs/evidencias/ci/api-run.txt` (CI, https://github.com/figueirego/medagenda-testes/actions/runs/49400014421) e em `docs/evidencias/local/api-run.txt` (rodada local).

---

## DEF-31 [Crítica] Injeção de operador no filtro de consultas vaza PII de todos os pacientes (issue #31)

**Requisito violado:** RNF02 (LGPD) e matriz 3.1 (paciente vê só as próprias consultas).
**Severidade / prioridade:** Crítica / Alta.
**Ambiente:** MedAgenda 1.0 (medagenda.zip, sem alterações) em Docker Compose; macOS 26 com Docker Desktop (rodada local) e Ubuntu 26.04 (GitHub Actions); via API REST (Jest + Supertest, sem navegador); perfil paciente (Ana); 14/12/2026. **Frequência:** 4 de 4 (4 execuções da suíte em 14/12/2026: 1 no CI e 3 locais).

**Pré-condições:** logado como paciente (ex.: ana.souza@email.dev).

**Passos para reproduzir:**
1. Autenticar como paciente.
2. GET /api/consultas?pacienteId[$ne]=000000000000000000000000 (o Express interpreta como objeto {$ne: ...}).

**Resultado esperado:** 400/403, ou 200 só com as consultas do próprio paciente.
**Resultado obtido:** 200 com TODAS as consultas (ex.: 197), vazando nome, CPF, nascimento, telefone, convênio e alergias de todos os pacientes. É mais grave que o DEF-01 porque nem exige o id de um alvo.

**Causa-raiz:** `routes/consultas.js:37-46` — os parâmetros de query são atribuídos crus ao filtro; o override do perfil PACIENTE só ocorre quando não há `pacienteId`. O mesmo vetor fura os filtros `status`/`medicoId` para qualquer perfil.
**Teste que reproduz:** tests/api/seguranca.test.js — "RNF02 · paciente não consegue listar todas as consultas via operador \$ne".
**Evidências:** saída do Jest com a falha deste teste em `docs/evidencias/ci/api-run.txt` (CI, https://github.com/figueirego/medagenda-testes/actions/runs/49400014421) e em `docs/evidencias/local/api-run.txt` (rodada local).

---

## DEF-34 [Crítica] Secretária vê o prontuário completo da consulta, pela API e pela tela (issue #34)

**Requisito violado:** matriz de permissões 3.1 ("Ver prontuário": a secretária não vê) e RNF02 (LGPD: prontuário é dado sensível de saúde)
**Severidade / prioridade:** Crítica / Alta. Expõe dado sensível a um perfil sem permissão e não tem contorno, que é o critério de Crítica da seção 9.8.
**Ambiente:** MedAgenda 1.0 (medagenda.zip, sem alterações) em Docker Compose; macOS 26 com Docker Desktop (rodada local) e Ubuntu 26.04 (GitHub Actions); via API REST e via interface (Playwright no Chromium e no Firefox); perfil secretária (Joana); 14/12/2026. **Frequência:** 4 de 4 pela API e 12 de 12 na tela (4 execuções da suíte em 14/12/2026: 1 no CI e 3 locais; na tela, 3 configurações de navegador por execução).

**Pré-condições:** Seed restaurado. Existe uma consulta Realizada com prontuário (o seed já traz várias).

**Passos para reproduzir:**
1. Entrar como a secretária Joana.
2. GET /api/consultas?status=REALIZADA e pegar o id de uma consulta.
3. GET /api/consultas/<id>.
4. Na interface, abrir a mesma consulta pela Agenda.

**Resultado esperado:** A secretária vê os dados da consulta (paciente, médico, horário, situação), mas não o prontuário. A resposta da API não traz o campo `prontuario` e a tela não mostra o bloco "Prontuário".

**Resultado obtido:** A API responde 200 com o prontuário completo (anamnese, diagnóstico e prescrição), e a tela mostra o card "Prontuário" com tudo. O administrador também vê, o que está certo pela matriz.

**Causa-raiz (documentação; o código da aplicação não é alterado):** `routes/consultas.js:15-28` (`visivel` libera a consulta para a secretária e `carregar` devolve o documento inteiro, com o prontuário) e `web/src/pages/ConsultaDetalhe.jsx:169-170` (a tela mostra o card sempre que o prontuário vem na resposta)
**Teste que reproduz:** tests/api/seguranca.test.js: '3.1 · secretária vê a consulta, mas NÃO o prontuário' e tests/e2e/07-datas-e-prontuario.spec.js: '3.1 · secretária não vê o prontuário na tela de uma consulta realizada'
**Evidências:** print da tela no momento da falha e trace no relatório HTML do Playwright (artefato `relatorios` do CI, https://github.com/figueirego/medagenda-testes/actions/runs/49400014421); saída em `docs/evidencias/ci/e2e-run.txt` e `docs/evidencias/local/e2e-run.txt`; pela API, `docs/evidencias/ci/api-run.txt`.

---

## DEF-35 [Alta] Agenda e Minhas consultas mostram a hora da consulta em UTC (3 h a mais que Brasília) (issue #35)

**Requisito violado:** RN19 (datas e horas no horário de Brasília, no formato dd/mm/aaaa hh:mm, na interface)
**Severidade / prioridade:** Alta / Alta. A agenda é regra central (seção 9.8): com a hora 3 h adiantada na lista, a recepção informa o horário errado e o paciente pode perder a consulta.
**Ambiente:** MedAgenda 1.0 (medagenda.zip, sem alterações) em Docker Compose; macOS 26 com Docker Desktop (rodada local) e Ubuntu 26.04 (GitHub Actions); via interface, com Playwright no Chromium (1280 px e 390 px) e no Firefox (1280 px); perfil secretária (Joana); 14/12/2026. **Frequência:** 12 de 12 (4 execuções da suíte em 14/12/2026: 1 no CI e 3 locais; 3 configurações de navegador por execução).

**Pré-condições:** Seed restaurado. Uma consulta da Dra. Helena marcada pela recepção para daqui a 2 dias, num horário conhecido (ex.: 14:30 de Brasília).

**Passos para reproduzir:**
1. Entrar como a secretária Joana.
2. Abrir a Agenda e filtrar pela data da consulta.
3. Ler a coluna Data/hora da linha da consulta.

**Resultado esperado:** "16/12/2026 14:30" (horário de Brasília).

**Resultado obtido:** "16/12/2026 17:30", que é o horário em UTC. A mesma tela é a "Minhas consultas" do paciente, que mostra a hora do mesmo jeito.

**Causa-raiz (documentação; o código da aplicação não é alterado):** `web/src/formato.js:11-14` (`dataHoraCurta` monta o texto a partir de `toISOString()`, que é sempre UTC), usada na coluna Data/hora de `web/src/pages/Consultas.jsx:80`
**Teste que reproduz:** tests/e2e/07-datas-e-prontuario.spec.js: 'RN19 · agenda da recepção mostra a hora da consulta no horário de Brasília'
**Evidências:** print da tela no momento da falha e trace no relatório HTML do Playwright (artefato `relatorios` do CI, https://github.com/figueirego/medagenda-testes/actions/runs/49400014421); saída em `docs/evidencias/ci/e2e-run.txt` e `docs/evidencias/local/e2e-run.txt`.

---

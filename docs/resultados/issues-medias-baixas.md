# Relatórios de defeito médios e baixos

Relatórios completos no modelo da seção 7.2 do enunciado, com o mesmo texto das issues do repositório (https://github.com/figueirego/medagenda-testes/issues). As issues #1 a #40 correspondem a DEF-01 a DEF-40. Severidade e prioridade seguem os critérios da seção 9.8 do plano.
Os críticos e altos estão em `issues-criticas-altas.md`. O DEF-29 está aqui com a situação Não reproduzível.

---

## DEF-14 [Média] Consultas confirmadas não contam no limite de 3 consultas futuras (issue #14)

**Requisito violado:** RN09 (máx. 3 consultas futuras ativas — agendadas ou confirmadas)
**Severidade / prioridade:** Média / Média
**Ambiente:** MedAgenda 1.0 (medagenda.zip, sem alterações) em Docker Compose; macOS 26 com Docker Desktop (rodada local) e Ubuntu 26.04 (GitHub Actions); via API REST (Jest + Supertest, sem navegador); perfil secretária; 14/12/2026. **Frequência:** 4 de 4 (4 execuções da suíte em 14/12/2026: 1 no CI e 3 locais).

**Pré-condições:** Paciente com 3 consultas futuras já confirmadas.

**Passos para reproduzir:**
1. Agendar 3 consultas futuras para o paciente.
2. Confirmar as 3.
3. Tentar agendar a 4ª.

**Resultado esperado:** 422 (limite de 3 ativas atingido).

**Resultado obtido:** 201 — a 4ª é criada, porque o limite conta apenas `status: AGENDADA`.

**Causa-raiz (documentação; o código da aplicação não é alterado):** `routes/consultas.js:89`
**Teste que reproduz:** tests/api/agendamento.test.js; também no BDD (tests/bdd)
**Evidências:** saída do Jest com a falha deste teste em `docs/evidencias/ci/api-run.txt` (CI, https://github.com/figueirego/medagenda-testes/actions/runs/49400014421) e em `docs/evidencias/local/api-run.txt` (rodada local).

---

## DEF-15 [Média] Encaixe que termina depois do fim do bloco da agenda é aceito (issue #15)

**Requisito violado:** RN07 (início + duração ≤ fim do bloco da agenda)
**Severidade / prioridade:** Média / Média
**Ambiente:** MedAgenda 1.0 (medagenda.zip, sem alterações) em Docker Compose; macOS 26 com Docker Desktop (rodada local) e Ubuntu 26.04 (GitHub Actions); via API REST (Jest + Supertest, sem navegador); perfil secretária; 14/12/2026. **Frequência:** 4 de 4 (4 execuções da suíte em 14/12/2026: 1 no CI e 3 locais).

**Pré-condições:** Médico com bloco até 18:00 e consulta de 30 min (Dra. Helena).

**Passos para reproduzir:**
1. Agendar um encaixe às 17:45 (termina 18:15, fora do bloco).

**Resultado esperado:** 422 (horário fora da agenda do médico).

**Resultado obtido:** 201 — a consulta é criada ultrapassando o fim do bloco.

**Causa-raiz (documentação; o código da aplicação não é alterado):** `services/agenda.js:19-24`
**Teste que reproduz:** tests/api/agendamento.test.js
**Evidências:** saída do Jest com a falha deste teste em `docs/evidencias/ci/api-run.txt` (CI, https://github.com/figueirego/medagenda-testes/actions/runs/49400014421) e em `docs/evidencias/local/api-run.txt` (rodada local).

---

## DEF-16 [Média] Médico inicia atendimento de consulta de outro dia (issue #16)

**Requisito violado:** RN11 (Em atendimento: o médico da consulta, somente no dia da consulta)
**Severidade / prioridade:** Média / Média
**Ambiente:** MedAgenda 1.0 (medagenda.zip, sem alterações) em Docker Compose; macOS 26 com Docker Desktop (rodada local) e Ubuntu 26.04 (GitHub Actions); via API REST (Jest + Supertest, sem navegador); perfil médico; 14/12/2026. **Frequência:** 4 de 4 (4 execuções da suíte em 14/12/2026: 1 no CI e 3 locais).

**Pré-condições:** Consulta confirmada marcada para um dia futuro.

**Passos para reproduzir:**
1. Agendar e confirmar uma consulta futura.
2. Como o médico dela, PATCH /consultas/:id/iniciar.

**Resultado esperado:** 422 (só é possível iniciar no dia da consulta).

**Resultado obtido:** 200 — o atendimento inicia em dia diferente do agendado.

**Causa-raiz (documentação; o código da aplicação não é alterado):** `routes/consultas.js:150-160`
**Teste que reproduz:** tests/api/ciclo.test.js
**Evidências:** saída do Jest com a falha deste teste em `docs/evidencias/ci/api-run.txt` (CI, https://github.com/figueirego/medagenda-testes/actions/runs/49400014421) e em `docs/evidencias/local/api-run.txt` (rodada local).

---

## DEF-17 [Média] Taxa de faltas do relatório usa o total como denominador (issue #17)

**Requisito violado:** RN16 (taxa de faltas = faltas ÷ (realizadas + faltas))
**Severidade / prioridade:** Média / Média
**Ambiente:** MedAgenda 1.0 (medagenda.zip, sem alterações) em Docker Compose; macOS 26 com Docker Desktop (rodada local) e Ubuntu 26.04 (GitHub Actions); via API REST (Jest + Supertest, sem navegador); perfil secretária; 14/12/2026. **Frequência:** 4 de 4 (4 execuções da suíte em 14/12/2026: 1 no CI e 3 locais).

**Pré-condições:** Período de um médico com 2 realizadas, 1 falta e 1 cancelada.

**Passos para reproduzir:**
1. GET /relatorios/consultas?medicoId=&inicio=&fim= do período.

**Resultado esperado:** taxaFaltas = 1 ÷ (2 + 1) = 0,333.

**Resultado obtido:** taxaFaltas = 1 ÷ 4 = 0,25 (divide pelo total de consultas).

**Causa-raiz (documentação; o código da aplicação não é alterado):** `routes/relatorios.js:61`
**Teste que reproduz:** tests/api/relatorios.test.js
**Evidências:** saída do Jest com a falha deste teste em `docs/evidencias/ci/api-run.txt` (CI, https://github.com/figueirego/medagenda-testes/actions/runs/49400014421) e em `docs/evidencias/local/api-run.txt` (rodada local).

---

## DEF-18 [Média] Assistente retorna a consulta mais distante em 'próxima consulta' (issue #18)

**Requisito violado:** RN18 (informa a consulta ativa mais próxima do paciente)
**Severidade / prioridade:** Média / Média
**Ambiente:** MedAgenda 1.0 (medagenda.zip, sem alterações) em Docker Compose; macOS 26 com Docker Desktop (rodada local) e Ubuntu 26.04 (GitHub Actions); via API REST (Jest + Supertest, sem navegador); perfil paciente; 14/12/2026. **Frequência:** 4 de 4 (4 execuções da suíte em 14/12/2026: 1 no CI e 3 locais).

**Pré-condições:** Paciente com 2+ consultas futuras ativas em datas diferentes.

**Passos para reproduzir:**
1. POST /chat com 'qual é a minha próxima consulta?'.

**Resultado esperado:** Resposta com a consulta mais próxima no tempo.

**Resultado obtido:** Resposta com a consulta mais distante (ordenação decrescente).

**Causa-raiz (documentação; o código da aplicação não é alterado):** `services/assistente.js:21-22 (sort inicio:-1)`
**Teste que reproduz:** tests/api/assistente.test.js
**Evidências:** saída do Jest com a falha deste teste em `docs/evidencias/ci/api-run.txt` (CI, https://github.com/figueirego/medagenda-testes/actions/runs/49400014421) e em `docs/evidencias/local/api-run.txt` (rodada local).

---

## DEF-19 [Média] 'Marcar todas como lidas' marca só as 10 notificações mais recentes (issue #19)

**Requisito violado:** RN15 ('Marcar todas como lidas' marca todas as notificações do usuário)
**Severidade / prioridade:** Média / Média
**Ambiente:** MedAgenda 1.0 (medagenda.zip, sem alterações) em Docker Compose; macOS 26 com Docker Desktop (rodada local) e Ubuntu 26.04 (GitHub Actions); via API REST (Jest + Supertest, sem navegador); perfil paciente (Ana, com mais de 10 não lidas no seed); 14/12/2026. **Frequência:** 4 de 4 (4 execuções da suíte em 14/12/2026: 1 no CI e 3 locais).

**Pré-condições:** Usuário com mais de 10 notificações não lidas (a paciente Ana tem 14 no seed).

**Passos para reproduzir:**
1. Login como ana.
2. PATCH /notificacoes/lidas.
3. GET /notificacoes/contagem.

**Resultado esperado:** Contagem de não lidas = 0.

**Resultado obtido:** Contagem > 0 (sobram as que passam de 10); o sino não zera.

**Causa-raiz (documentação; o código da aplicação não é alterado):** `routes/notificacoes.js:23-28 (.limit(10))`
**Teste que reproduz:** tests/api/notificacoes.test.js
**Evidências:** saída do Jest com a falha deste teste em `docs/evidencias/ci/api-run.txt` (CI, https://github.com/figueirego/medagenda-testes/actions/runs/49400014421) e em `docs/evidencias/local/api-run.txt` (rodada local).

---

## DEF-20 [Média] CPF aceito sem validar os dígitos verificadores (issue #20)

**Requisito violado:** RN05 (CPF válido — dígitos verificadores corretos)
**Severidade / prioridade:** Média / Média
**Ambiente:** MedAgenda 1.0 (medagenda.zip, sem alterações) em Docker Compose; macOS 26 com Docker Desktop (rodada local) e Ubuntu 26.04 (GitHub Actions); via API REST (Jest + Supertest, sem navegador); perfil secretária; 14/12/2026. **Frequência:** 4 de 4 (4 execuções da suíte em 14/12/2026: 1 no CI e 3 locais).

**Pré-condições:** Recepção autenticada.

**Passos para reproduzir:**
1. POST /pacientes com cpf '111.111.111-11' (11 dígitos, DV inválido).

**Resultado esperado:** 400 (CPF inválido).

**Resultado obtido:** 201 — a ficha é criada; só se verifica a quantidade de dígitos.

**Causa-raiz (documentação; o código da aplicação não é alterado):** `services/validacoes.js:11-13`
**Teste que reproduz:** tests/api/pacientes.test.js
**Evidências:** saída do Jest com a falha deste teste em `docs/evidencias/ci/api-run.txt` (CI, https://github.com/figueirego/medagenda-testes/actions/runs/49400014421) e em `docs/evidencias/local/api-run.txt` (rodada local).

---

## DEF-21 [Média] CPF duplicado entre pacientes é aceito (issue #21)

**Requisito violado:** RN05 (CPF único entre os pacientes)
**Severidade / prioridade:** Média / Média
**Ambiente:** MedAgenda 1.0 (medagenda.zip, sem alterações) em Docker Compose; macOS 26 com Docker Desktop (rodada local) e Ubuntu 26.04 (GitHub Actions); via API REST (Jest + Supertest, sem navegador); perfil secretária; 14/12/2026. **Frequência:** 4 de 4 (4 execuções da suíte em 14/12/2026: 1 no CI e 3 locais).

**Pré-condições:** Recepção autenticada; uma ficha já com um CPF X.

**Passos para reproduzir:**
1. POST /pacientes com o mesmo CPF X de outra ficha.

**Resultado esperado:** 409 (CPF já cadastrado).

**Resultado obtido:** 201 — duas fichas com o mesmo CPF.

**Causa-raiz (documentação; o código da aplicação não é alterado):** `routes/pacientes.js:49-56 + models.js:33 (sem índice único)`
**Teste que reproduz:** tests/api/pacientes.test.js
**Evidências:** saída do Jest com a falha deste teste em `docs/evidencias/ci/api-run.txt` (CI, https://github.com/figueirego/medagenda-testes/actions/runs/49400014421) e em `docs/evidencias/local/api-run.txt` (rodada local).

---

## DEF-22 [Média] Data de nascimento no futuro é aceita (issue #22)

**Requisito violado:** RN05 (data de nascimento obrigatória e não posterior a hoje)
**Severidade / prioridade:** Média / Baixa
**Ambiente:** MedAgenda 1.0 (medagenda.zip, sem alterações) em Docker Compose; macOS 26 com Docker Desktop (rodada local) e Ubuntu 26.04 (GitHub Actions); via API REST (Jest + Supertest, sem navegador); perfil secretária; 14/12/2026. **Frequência:** 4 de 4 (4 execuções da suíte em 14/12/2026: 1 no CI e 3 locais).

**Pré-condições:** Recepção autenticada.

**Passos para reproduzir:**
1. POST /pacientes com dataNascimento de um ano no futuro.

**Resultado esperado:** 400 (data inválida).

**Resultado obtido:** 201 — a ficha é criada com nascimento no futuro.

**Causa-raiz (documentação; o código da aplicação não é alterado):** `services/validacoes.js:36-39 (só checa isNaN)`
**Teste que reproduz:** tests/api/pacientes.test.js
**Evidências:** saída do Jest com a falha deste teste em `docs/evidencias/ci/api-run.txt` (CI, https://github.com/figueirego/medagenda-testes/actions/runs/49400014421) e em `docs/evidencias/local/api-run.txt` (rodada local).

---

## DEF-23 [Baixa] Dias de atestado negativos são aceitos (issue #23)

**Requisito violado:** RN13 (dias de atestado: inteiro de 0 a 15)
**Severidade / prioridade:** Baixa / Média
**Ambiente:** MedAgenda 1.0 (medagenda.zip, sem alterações) em Docker Compose; macOS 26 com Docker Desktop (rodada local) e Ubuntu 26.04 (GitHub Actions); via API REST (Jest + Supertest, sem navegador); perfil médico; 14/12/2026. **Frequência:** 4 de 4 (4 execuções da suíte em 14/12/2026: 1 no CI e 3 locais).

**Pré-condições:** Consulta em atendimento (médico da consulta).

**Passos para reproduzir:**
1. PUT /consultas/:id/prontuario com atestadoDias = -3.

**Resultado esperado:** 400 (fora do intervalo 0–15).

**Resultado obtido:** 200 — o prontuário é salvo com dias negativos.

**Causa-raiz (documentação; o código da aplicação não é alterado):** `routes/consultas.js:170 (checa >15, não <0)`
**Teste que reproduz:** tests/api/ciclo.test.js
**Evidências:** saída do Jest com a falha deste teste em `docs/evidencias/ci/api-run.txt` (CI, https://github.com/figueirego/medagenda-testes/actions/runs/49400014421) e em `docs/evidencias/local/api-run.txt` (rodada local).

---

## DEF-24 [Média] PDF do relatório de consultas mostra a hora em UTC e sem o ano (issue #24)

**Requisito violado:** RN19 (datas no fuso de Brasília, formato dd/mm/aaaa hh:mm, inclusive nos PDFs)
**Severidade / prioridade:** Média / Média
**Ambiente:** MedAgenda 1.0 (medagenda.zip, sem alterações) em Docker Compose; macOS 26 com Docker Desktop (rodada local) e Ubuntu 26.04 (GitHub Actions); via API REST (Jest + Supertest, sem navegador); perfil secretária; 14/12/2026. **Frequência:** 4 de 4 (4 execuções da suíte em 14/12/2026: 1 no CI e 3 locais).

**Pré-condições:** Uma consulta com hora conhecida (ex.: 09:00 Brasília) no período.

**Passos para reproduzir:**
1. GET /relatorios/consultas.pdf?medicoId=&inicio=&fim= incluindo a consulta.
2. Abrir o PDF.

**Resultado esperado:** A coluna Data/hora mostra 09:00 (Brasília) e o ano.

**Resultado obtido:** Mostra 12:00 (UTC) e sem o ano (dd/mm hh:mm).

**Causa-raiz (documentação; o código da aplicação não é alterado):** `routes/relatorios.js:88-91 (horaUTC usa getUTC*)`
**Teste que reproduz:** tests/api/relatorios.test.js: 'RN19 · PDF do relatório de consultas mostra data e hora de Brasília, com o ano'
**Evidências:** saída do Jest com a falha deste teste em `docs/evidencias/ci/api-run.txt` (CI, https://github.com/figueirego/medagenda-testes/actions/runs/49400014421) e em `docs/evidencias/local/api-run.txt` (rodada local); PDF de exemplo em `docs/evidencias/relatorio-consultas-exemplo.pdf`.

---

## DEF-25 [Média] Recepção consegue agendar consulta em data/hora passada (issue #25)

**Requisito violado:** RN07 (a consulta deve ser em data e hora futuras, para qualquer perfil)
**Severidade / prioridade:** Média / Baixa
**Ambiente:** MedAgenda 1.0 (medagenda.zip, sem alterações) em Docker Compose; macOS 26 com Docker Desktop (rodada local) e Ubuntu 26.04 (GitHub Actions); via API REST (Jest + Supertest, sem navegador); perfil secretária; 14/12/2026. **Frequência:** 4 de 4 (4 execuções da suíte em 14/12/2026: 1 no CI e 3 locais).

**Pré-condições:** Recepção autenticada; um dia útil no passado do médico.

**Passos para reproduzir:**
1. POST /consultas com `inicio` em um dia/horário passado dentro da agenda do médico.

**Resultado esperado:** 422 (data/hora deve ser futura).

**Resultado obtido:** 201 — a consulta é criada no passado (a checagem de futuro só existe para o paciente).

**Causa-raiz (documentação; o código da aplicação não é alterado):** `routes/consultas.js (sem checagem geral de futuro)`
**Teste que reproduz:** tests/api/agendamento.test.js: 'RN07 · recepção NÃO agenda consulta em data/hora passada (422)'
**Evidências:** saída do Jest com a falha deste teste em `docs/evidencias/ci/api-run.txt` (CI, https://github.com/figueirego/medagenda-testes/actions/runs/49400014421) e em `docs/evidencias/local/api-run.txt` (rodada local).

---

## DEF-26 [Baixa] Datas exibidas com vírgula, fora do formato 'dd/mm/aaaa hh:mm' (issue #26)

**Requisito violado:** RN19 (formato dd/mm/aaaa hh:mm)
**Severidade / prioridade:** Baixa / Baixa
**Ambiente:** MedAgenda 1.0 (medagenda.zip, sem alterações) em Docker Compose; macOS 26 com Docker Desktop (rodada local) e Ubuntu 26.04 (GitHub Actions); via API REST (Jest + Supertest, sem navegador); perfil secretária (agenda) e paciente (lê a notificação); 14/12/2026. **Frequência:** 4 de 4 (4 execuções da suíte em 14/12/2026: 1 no CI e 3 locais).

**Pré-condições:** Qualquer tela/PDF/notificação com data.

**Passos para reproduzir:**
1. Abrir um comprovante em PDF ou uma notificação com data.

**Resultado esperado:** '16/12/2026 14:30'.

**Resultado obtido:** '16/12/2026, 14:30' (vírgula entre data e hora).

**Causa-raiz (documentação; o código da aplicação não é alterado):** `services/notificacoes.js:4 (toLocaleString)`
**Teste que reproduz:** tests/api/notificacoes.test.js: 'RN19 · notificação de consulta agendada traz a data no formato dd/mm/aaaa hh:mm'
**Evidências:** saída do Jest com a falha deste teste em `docs/evidencias/ci/api-run.txt` (CI, https://github.com/figueirego/medagenda-testes/actions/runs/49400014421) e em `docs/evidencias/local/api-run.txt` (rodada local).

---

## DEF-27 [Baixa] Médico altera o próprio valor de consulta pela página Meu perfil (issue #27)

**Requisito violado:** Matriz 3.1 (alterar valor/duração/agenda/CRM do médico é exclusivo do admin)
**Severidade / prioridade:** Baixa / Baixa
**Ambiente:** MedAgenda 1.0 (medagenda.zip, sem alterações) em Docker Compose; macOS 26 com Docker Desktop (rodada local) e Ubuntu 26.04 (GitHub Actions); via API REST (Jest + Supertest, sem navegador); perfil médico; 14/12/2026. **Frequência:** 4 de 4 (4 execuções da suíte em 14/12/2026: 1 no CI e 3 locais).

**Pré-condições:** Médico autenticado.

**Passos para reproduzir:**
1. PUT /perfil com { valorConsulta: <novo> } como médico.

**Resultado esperado:** O valor não é alterado por quem não é admin.

**Resultado obtido:** 200 — o médico altera o próprio valor de consulta.

**Causa-raiz (documentação; o código da aplicação não é alterado):** `routes/perfil.js:26 (valorConsulta entre os campos editáveis do médico)`
**Teste que reproduz:** tests/api/perfil.test.js: '3.1 · médico NÃO altera o próprio valor de consulta pelo Meu perfil'
**Evidências:** saída do Jest com a falha deste teste em `docs/evidencias/ci/api-run.txt` (CI, https://github.com/figueirego/medagenda-testes/actions/runs/49400014421) e em `docs/evidencias/local/api-run.txt` (rodada local).

---

## DEF-28 [Média] Sino de notificações sem nome acessível (button-name) (issue #28)

**Requisito violado:** RNF04 (WCAG 2.1 AA — todo botão com nome acessível)
**Severidade / prioridade:** Média / Média
**Ambiente:** MedAgenda 1.0 (medagenda.zip, sem alterações) em Docker Compose; macOS 26 com Docker Desktop (rodada local) e Ubuntu 26.04 (GitHub Actions); via interface, com Playwright no Chromium (1280 px) e axe-core (WCAG 2.1 AA); perfil paciente (Ana); 14/12/2026. **Frequência:** 4 de 4, sempre nas 3 telas internas (4 execuções da suíte em 14/12/2026: 1 no CI e 3 locais).

**Pré-condições:** Usuário autenticado (telas de agendamento, notificações e assistente).

**Passos para reproduzir:**
1. Rodar axe (WCAG 2.1 AA) nas telas internas.
2. Inspecionar o botão do sino no cabeçalho.

**Resultado esperado:** O botão tem nome acessível (ex.: aria-label 'Notificações').

**Resultado obtido:** Violação crítica `button-name` — o botão só tem um <svg>; nome acessível só aparece quando há badge de não lidas.

**Causa-raiz (documentação; o código da aplicação não é alterado):** `web/src/Layout.jsx (<button className="sino"> sem aria-label)`
**Teste que reproduz:** tests/a11y/acessibilidade.spec.js
**Evidências:** violação `button-name` listada pelo axe em `docs/evidencias/ci/a11y-run.txt` (CI, https://github.com/figueirego/medagenda-testes/actions/runs/49400014421) e em `docs/evidencias/local/a11y-run.txt`; relatório HTML na pasta `a11y` do artefato `relatorios` do CI.

---

## DEF-29 [Média] Desempenho abaixo da meta com 50 usuários simultâneos (RNF03) (issue #29)

**Situação:** Não reproduzível (fechada na versão final).
**Requisito violado:** RNF03 (p95 < 800 ms e erro < 1% com 50 usuários simultâneos)
**Severidade / prioridade:** Média / Média
**Ambiente:** MedAgenda 1.0 (medagenda.zip, sem alterações) em Docker Compose; macOS 26 com Docker Desktop (rodada local) e Ubuntu 26.04 (GitHub Actions); via API REST com k6 (50 usuários virtuais por 30 s); perfil secretária (Joana, conta usada pelo k6); 14/12/2026. **Frequência:** 0 de 2 no CI (p95 de 183,73 ms e 133,14 ms); o p95 de 8,51 s só apareceu no Docker Desktop do Mac.

**Pré-condições:** Sistema no ar; k6 com 50 VUs por 30 s nas rotas de horários livres e agenda do dia.

**Passos para reproduzir:**
1. k6 run tests/carga/horarios.js.

**Resultado esperado:** p95 < 800 ms e erros < 1%.

**Resultado obtido:** Erros 0% (ok), mas p95 ≈ 8,5 s (muito acima da meta). Caveat: medido em Docker Desktop no macOS (hop extra via host.docker.internal); reconfirmar no ambiente-alvo/CI.

**Causa-raiz (documentação; o código da aplicação não é alterado):** `consultas sem índice + geração de horários em memória por requisição`
**Teste que reproduz:** tests/carga/horarios.js
**Reteste na versão final:** no GitHub Actions (Ubuntu 26.04), o mesmo script do k6 rodou duas vezes e deu p95 = 183,73 ms e depois 133,14 ms, com 0% de erros nas duas, dentro da meta. O p95 de 8,5 s só apareceu no Docker Desktop do Mac, por isso o defeito foi classificado como Não reproduzível (ciclo de vida da seção 9.8).
**Evidências:** `docs/evidencias/ci/k6-run.txt` e `docs/evidencias/ci/k6-summary.json` (CI, https://github.com/figueirego/medagenda-testes/actions/runs/49400014421): p95 = 133,14 ms, 0% de erros e todos os limites do k6 aprovados. A medição do Mac (p95 = 8,51 s) está em `docs/evidencias/primeira-rodada/k6-run.txt`.

---

## DEF-32 [Média] Lembrete automático é enviado também para consulta cancelada (issue #32)

**Requisito violado:** RN15 (o lembrete é enviado uma única vez, cerca de 24 h antes, somente para consultas ativas) e RF12
**Severidade / prioridade:** Média / Média
**Ambiente:** MedAgenda 1.0 (medagenda.zip, sem alterações) em Docker Compose; macOS 26 com Docker Desktop (rodada local) e Ubuntu 26.04 (GitHub Actions); via API REST (Jest + Supertest, sem navegador); perfil administrador (cria o médico), secretária (agenda e cancela) e paciente (lê as notificações); 14/12/2026. **Frequência:** 4 de 4 (4 execuções da suíte em 14/12/2026: 1 no CI e 3 locais).

**Pré-condições:** Seed restaurado. Um médico com agenda de domingo a sábado, das 00:00 às 23:59 (o teste cria um). Um paciente com conta de acesso e três consultas marcadas entre 90 min e 22 h a partir da hora do teste: uma agendada, uma confirmada e uma cancelada pela recepção.

**Passos para reproduzir:**
1. Como secretária, agendar três consultas para o paciente nas próximas 24 h.
2. Confirmar uma delas e cancelar outra (PATCH /api/consultas/<id>/cancelar com motivo).
3. Esperar o próximo ciclo do job de lembretes (o sistema roda o job ao subir e a cada 5 minutos).
4. Como o paciente, GET /api/notificacoes e filtrar as do tipo LEMBRETE de cada consulta.

**Resultado esperado:** A agendada e a confirmada recebem 1 lembrete cada. A cancelada não recebe nenhum.

**Resultado obtido:** A cancelada também recebe 1 lembrete ("Você tem consulta com Dr Lembrete ... em 14/12/2026, 22:00."). As outras duas recebem 1 lembrete cada, como esperado.

**Causa-raiz (documentação; o código da aplicação não é alterado):** `services/notificacoes.js:35-38` (a busca do job filtra só pelo início nas próximas 24 h e por `lembreteEnviado: false`, sem olhar a situação da consulta)
**Teste que reproduz:** tests/api/lembretes.test.js: 'RN15 · consulta cancelada NÃO recebe lembrete'
**Evidências:** saída do Jest com a falha deste teste em `docs/evidencias/ci/api-run.txt` (CI, https://github.com/figueirego/medagenda-testes/actions/runs/49400014421) e em `docs/evidencias/local/api-run.txt` (rodada local).

---

## DEF-33 [Média] Contador do sino não atualiza ao marcar uma notificação como lida (issue #33)

**Requisito violado:** RN15 (o contador do sino reflete as não lidas imediatamente)
**Severidade / prioridade:** Média / Média. É o próprio exemplo de severidade média da seção 9.8 do plano ("contador do sino que só atualiza no F5").
**Ambiente:** MedAgenda 1.0 (medagenda.zip, sem alterações) em Docker Compose; macOS 26 com Docker Desktop (rodada local) e Ubuntu 26.04 (GitHub Actions); via interface, com Playwright no Chromium (1280 px e 390 px) e no Firefox (1280 px); perfil paciente (Ana); 14/12/2026. **Frequência:** 12 de 12 (4 execuções da suíte em 14/12/2026: 1 no CI e 3 locais; 3 configurações de navegador por execução).

**Pré-condições:** Seed restaurado. A paciente Ana tem notificações não lidas, então o sino mostra o contador (ex.: 12).

**Passos para reproduzir:**
1. Entrar como a paciente Ana.
2. Abrir Notificações e anotar o número do sino no cabeçalho (ex.: 12).
3. Clicar em "Marcar como lida" na primeira notificação (a API responde 200).
4. Olhar o sino, sem recarregar a página.

**Resultado esperado:** O contador cai para 11 na hora.

**Resultado obtido:** O contador continua em 12. Ele só muda quando a página é recarregada (F5) ou depois de até 5 minutos, quando o cabeçalho busca a contagem de novo.

**Causa-raiz (documentação; o código da aplicação não é alterado):** `web/src/Layout.jsx:24-30` (o cabeçalho busca /notificacoes/contagem só ao montar e depois a cada 5 min) e `web/src/pages/Notificacoes.jsx:14-17` (marcar como lida recarrega só a lista da página, sem avisar o cabeçalho)
**Teste que reproduz:** tests/e2e/06-sessao-e-sino.spec.js: 'RN15 · contador do sino atualiza logo depois de marcar uma notificação como lida'
**Evidências:** print da tela no momento da falha e trace no relatório HTML do Playwright (artefato `relatorios` do CI, https://github.com/figueirego/medagenda-testes/actions/runs/49400014421); saída em `docs/evidencias/ci/e2e-run.txt` e `docs/evidencias/local/e2e-run.txt`.

---

## DEF-36 [Média] Busca de ficha de paciente pelo CPF não encontra nada (issue #36)

**Requisito violado:** RF03 (busca de fichas por nome ou CPF)
**Severidade / prioridade:** Média / Média. Funcionalidade secundária com contorno simples: buscar pelo nome.
**Ambiente:** MedAgenda 1.0 (medagenda.zip, sem alterações) em Docker Compose; macOS 26 com Docker Desktop (rodada local) e Ubuntu 26.04 (GitHub Actions); via API REST (Jest + Supertest, sem navegador); perfil secretária; 14/12/2026. **Frequência:** 4 de 4 (4 execuções da suíte em 14/12/2026: 1 no CI e 3 locais).

**Pré-condições:** Seed restaurado. Uma ficha de paciente com CPF válido conhecido (o teste cadastra uma).

**Passos para reproduzir:**
1. Entrar como secretária.
2. GET /api/pacientes?busca=<CPF com pontos e traço, ex.: 529.982.247-25>.
3. GET /api/pacientes?busca=<os mesmos 11 números, ex.: 52998224725>.
4. Para comparar, GET /api/pacientes?busca=<nome da ficha>.

**Resultado esperado:** A ficha aparece nas três buscas.

**Resultado obtido:** Os passos 2 e 3 devolvem 200 com a lista vazia. Só a busca pelo nome (passo 4) encontra a ficha.

**Causa-raiz (documentação; o código da aplicação não é alterado):** `routes/pacientes.js:25-27` (a rota tira a pontuação do termo e procura só os dígitos no campo `cpf`, que fica gravado com pontos e traço; "52998224725" nunca casa com "529.982.247-25")
**Teste que reproduz:** tests/api/pacientes.test.js: 'RF03 · recepção encontra o paciente pelo CPF com pontos e traço' e 'RF03 · recepção encontra o paciente pelo CPF só com os números'
**Evidências:** saída do Jest com a falha deste teste em `docs/evidencias/ci/api-run.txt` (CI, https://github.com/figueirego/medagenda-testes/actions/runs/49400014421) e em `docs/evidencias/local/api-run.txt` (rodada local).

---

## DEF-37 [Baixa] Relatórios aceitam período de 1 ano e 2 dias (issue #37)

**Requisito violado:** RN17 (período máximo de 1 ano)
**Severidade / prioridade:** Baixa / Baixa
**Ambiente:** MedAgenda 1.0 (medagenda.zip, sem alterações) em Docker Compose; macOS 26 com Docker Desktop (rodada local) e Ubuntu 26.04 (GitHub Actions); via API REST (Jest + Supertest, sem navegador); perfil administrador; 14/12/2026. **Frequência:** 4 de 4 (4 execuções da suíte em 14/12/2026: 1 no CI e 3 locais).

**Pré-condições:** Administrador autenticado.

**Passos para reproduzir:**
1. GET /api/relatorios/financeiro?inicio=2025-01-01&fim=2025-12-31 (exatamente 1 ano).
2. GET /api/relatorios/financeiro?inicio=2025-01-01&fim=2026-01-02 (1 ano e 2 dias).

**Resultado esperado:** 200 no passo 1 e 400 ("Período máximo de 1 ano") no passo 2.

**Resultado obtido:** 200 nos dois. O 400 só aparece a partir de fim=2026-01-03.

**Causa-raiz (documentação; o código da aplicação não é alterado):** `routes/relatorios.js:29` (a conta `f - ini > 366 * DIA` deixa passar até 366 dias de diferença entre as datas)
**Teste que reproduz:** tests/api/relatorios.test.js: 'RN17 · período de 2025-01-01 a 2026-01-02 responde 400'
**Evidências:** saída do Jest com a falha deste teste em `docs/evidencias/ci/api-run.txt` (CI, https://github.com/figueirego/medagenda-testes/actions/runs/49400014421) e em `docs/evidencias/local/api-run.txt` (rodada local).

---

## DEF-38 [Baixa] Dado inválido devolve 500 em vez de 400 (issue #38)

**Requisito violado:** RNF01 (códigos HTTP coerentes: 400 para dado inválido, nunca erro interno)
**Severidade / prioridade:** Baixa / Baixa
**Ambiente:** MedAgenda 1.0 (medagenda.zip, sem alterações) em Docker Compose; macOS 26 com Docker Desktop (rodada local) e Ubuntu 26.04 (GitHub Actions); via API REST (Jest + Supertest, sem navegador); perfil secretária; 14/12/2026. **Frequência:** 4 de 4 (4 execuções da suíte em 14/12/2026: 1 no CI e 3 locais).

**Pré-condições:** Secretária autenticada; ids de um paciente e de um médico do seed e um horário livre.

**Passos para reproduzir:**
1. POST /api/consultas com {"pacienteId": "<id>", "medicoId": "<id>", "inicio": "<horário livre>", "motivo": 123} (motivo numérico).
2. GET /api/relatorios/consultas?inicio[]=2026-12-01&fim=2026-12-31 (data enviada como lista).

**Resultado esperado:** 400 com mensagem de validação nos dois casos.

**Resultado obtido:** 500 nos dois. No passo 1 a consulta não é criada.

**Causa-raiz (documentação; o código da aplicação não é alterado):** `routes/consultas.js:103` (chama `.slice` no motivo sem conferir se é texto) e `routes/relatorios.js:22-26` (a data em lista passa pela validação e quebra no `split`)
**Teste que reproduz:** tests/api/httpstatus.test.js: 'RNF01 · motivo da consulta com tipo errado (número) retorna 400' e 'RNF01 · data do relatório enviada como lista retorna 400'
**Evidências:** saída do Jest com a falha deste teste em `docs/evidencias/ci/api-run.txt` (CI, https://github.com/figueirego/medagenda-testes/actions/runs/49400014421) e em `docs/evidencias/local/api-run.txt` (rodada local).

---

## DEF-39 [Baixa] Detalhe da consulta mostra o horário de término no fuso do navegador (issue #39)

**Requisito violado:** RN19 (datas e horas no horário de Brasília, na interface)
**Severidade / prioridade:** Baixa / Baixa. Só aparece para quem usa o sistema com o computador em outro fuso, e só no término.
**Ambiente:** MedAgenda 1.0 (medagenda.zip, sem alterações) em Docker Compose; macOS 26 com Docker Desktop (rodada local) e Ubuntu 26.04 (GitHub Actions); via interface, com Playwright no Chromium (1280 px e 390 px) e no Firefox (1280 px); perfil secretária (Joana), com o navegador no fuso America/Manaus; 14/12/2026. **Frequência:** 12 de 12 (4 execuções da suíte em 14/12/2026: 1 no CI e 3 locais; 3 configurações de navegador por execução).

**Pré-condições:** Navegador no fuso America/Manaus (UTC-4). Uma consulta de 30 min da Dra. Helena às 15:00 de Brasília.

**Passos para reproduzir:**
1. Entrar como a secretária Joana.
2. Abrir o detalhe da consulta.
3. Ler o campo Horário.

**Resultado esperado:** "16/12/2026 15:00 até 15:30" (horário de Brasília).

**Resultado obtido:** "16/12/2026, 15:00 até 14:30". O início sai certo, mas o término sai no fuso de Manaus e fica antes do início. A vírgula é o DEF-26.

**Causa-raiz (documentação; o código da aplicação não é alterado):** `web/src/pages/ConsultaDetalhe.jsx:151` (o término usa `toLocaleTimeString` sem `timeZone: "America/Sao_Paulo"`, ao contrário do início)
**Teste que reproduz:** tests/e2e/07-datas-e-prontuario.spec.js: 'RN19 · detalhe da consulta mostra o horário de término no horário de Brasília' (com `timezoneId: "America/Manaus"`)
**Evidências:** print da tela no momento da falha e trace no relatório HTML do Playwright (artefato `relatorios` do CI, https://github.com/figueirego/medagenda-testes/actions/runs/49400014421); saída em `docs/evidencias/ci/e2e-run.txt` e `docs/evidencias/local/e2e-run.txt`.

---

## DEF-40 [Baixa] Retorno no 30º dia é recusado quando marcado mais tarde que o horário da consulta realizada (issue #40)

**Requisito violado:** RN10 (retorno gratuito em até 30 dias depois da consulta realizada). Pela interpretação registrada na seção 9.9 do plano, conta o dia do calendário: realizada no dia D, retorno liberado até D+30.
**Severidade / prioridade:** Baixa / Baixa
**Ambiente:** MedAgenda 1.0 (medagenda.zip, sem alterações) em Docker Compose; macOS 26 com Docker Desktop (rodada local) e Ubuntu 26.04 (GitHub Actions); via API REST (Jest + Supertest, sem navegador); perfil secretária (agenda) e médico (realiza a consulta); 14/12/2026. **Frequência:** 4 de 4 (4 execuções da suíte em 14/12/2026: 1 no CI e 3 locais).

**Pré-condições:** Uma consulta realizada com o médico A no dia D, às 09:00.

**Passos para reproduzir:**
1. Como secretária, agendar para o mesmo paciente e o mesmo médico uma consulta do tipo retorno no dia D+30, às 10:30.

**Resultado esperado:** 201 com valor 0 (retorno gratuito dentro do prazo).

**Resultado obtido:** 422 ("Retorno exige consulta realizada com o mesmo médico nos últimos 30 dias"). O retorno no 10º dia é aceito e o do 31º é recusado, como esperado.

**Causa-raiz (documentação; o código da aplicação não é alterado):** `routes/consultas.js:95-96` (o prazo é contado como 30 × 24 h a partir do horário do retorno, então a resposta depende da hora e não do dia)
**Teste que reproduz:** tests/api/retorno.test.js: 'RN10 · retorno no 30º dia é aceito mesmo em horário mais tarde que o da consulta realizada (201)'
**Evidências:** saída do Jest com a falha deste teste em `docs/evidencias/ci/api-run.txt` (CI, https://github.com/figueirego/medagenda-testes/actions/runs/49400014421) e em `docs/evidencias/local/api-run.txt` (rodada local).

---

# Catálogo de defeitos — MedAgenda

Defeitos confirmados pela execução da suíte automatizada (tests/api, tests/e2e, tests/a11y e tests/carga)
contra o sistema entregue. Cada defeito aponta a regra violada, a causa‑raiz no código da aplicação (só
para documentar, porque o código do sistema **não** é alterado) e o teste que o reproduz.

Critérios de severidade/prioridade: seção 9.8 do plano.

> **Issues:** os 40 defeitos registrados estão como issues neste repositório (modelo da seção 7.2), com o
> número da issue igual ao número do DEF: **DEF‑01→#1 … DEF‑40→#40**. Os relatórios completos dos críticos
> e altos também estão em `issues-criticas-altas.md`; os médios e baixos em `issues-medias-baixas.md`.
> O DEF‑29 foi reclassificado como **Não reproduzível** (fluxo da seção 9.8 do plano) e a issue #29 foi fechada.

| ID | Req. | Título | Sev. | Prio. | Causa‑raiz (api/src) | Teste |
|---|---|---|---|---|---|---|
| DEF-01 | RNF02 · 3.1 | Paciente lista consultas e PII (nome, CPF) de outro paciente via `GET /consultas?pacienteId=` | Crítica | Alta | `routes/consultas.js:38-46` (filtro `pacienteId` não é restringido para PACIENTE; `visivel` não se aplica à listagem) | permissoes · RNF02 |
| DEF-02 | RN04 | Conta desativada consegue fazer login e recebe token | Crítica | Alta | `routes/auth.js:13-16` (login não verifica `u.ativo`) | auth · RN04 |
| DEF-03 | RN18 | Mensagem de urgência com **qualquer letra maiúscula** ("Dor no peito forte", "DOR NO PEITO") não orienta ligar para o SAMU (192). **Reclassificado de Alta para Crítica** na versão final | Crítica | Alta | `services/assistente.js:28` (checa `mensagem` crua, não a normalizada) | assistente · RN18 maiúsculas e inicial maiúscula |
| DEF-04 | RN17 | Receita do relatório financeiro soma consultas não realizadas (agendadas/canceladas) | Alta | Alta | `routes/relatorios.js:69` (`status $ne FALTOU` em vez de `= REALIZADA`) | relatorios · RN17 |
| DEF-05 | RN10 | Retorno gratuito liberado sem consulta **realizada** anterior (basta qualquer consulta no período) | Alta | Alta | `routes/consultas.js:95-97` (não filtra `status: REALIZADA`) | retorno · RN10 |
| DEF-06 | RN07 | Sobreposição parcial de horário (encaixe) não é detectada → dois pacientes no mesmo horário | Alta | Alta | `services/agenda.js:26-30` (`temConflito` casa só `inicio` exato) | agendamento · RN07 sobreposição |
| DEF-07 | RNF06 | Dois agendamentos idênticos simultâneos criam duas consultas (sem índice único/transação) | Alta | Alta | `services/agenda.js:26` + `routes/consultas.js:87` (checa‑então‑cria, com corrida) | agendamento · RNF06 |
| DEF-08 | RN11 | Consulta Realizada, Cancelada, Faltou ou Em atendimento pode ser cancelada (só Agendada e Confirmada poderiam) | Alta | Alta | `routes/consultas.js:123-135` (cancelar sem guarda de status) | ciclo · RN11 cancelar realizada, cancelada, faltou e em atendimento |
| DEF-09 | RN08 | Antecedência mínima do paciente é de 2 **minutos** em vez de 2 **horas** | Alta | Média | `services/agenda.js:9` (`ANTECEDENCIA_MINIMA_PACIENTE = 2*MINUTO`) | agendamento · RN08 |
| DEF-10 | RN12 | Paciente cancela a própria consulta com até **12 h** de antecedência (regra é 24 h) | Alta | Média | `services/agenda.js:10` (`LIMITE_CANCELAMENTO_PACIENTE = 12*HORA`) | cancelamento · RN12 |
| DEF-11 | RN16 · RN17 | Relatórios de consultas e financeiro não incluem o **dia final** do período | Alta | Média | `routes/relatorios.js:30` (`$lt` na data final, sem +1 dia) | relatorios · RN16 dia final e RN17 um dia só |
| DEF-12 | RN03 | Troca de senha pelo próprio usuário aceita senha fraca | Alta | Média | `routes/perfil.js:33-45` (não aplica `senhaForte` na nova senha) | perfil · RN03 senha fraca |
| DEF-13 | RN01 · 3.1 | Secretária consegue criar **conta de acesso** de paciente (é exclusivo do admin) | Alta | Média | `routes/usuarios.js:27-30` (`podeCriar` permite SECRETARIA + perfil PACIENTE) | usuarios · 3.1 secretária |
| DEF-14 | RN09 | Consultas **confirmadas** não contam no limite de 3 futuras ativas | Média | Média | `routes/consultas.js:89` (conta só `status: "AGENDADA"`) | agendamento · RN09 |
| DEF-15 | RN07 | Encaixe que termina depois do fim do bloco da agenda é aceito | Média | Média | `services/agenda.js:19-24` (`dentroDaAgenda` não checa início+duração ≤ fim) | agendamento · RN07 fim do bloco |
| DEF-16 | RN11 | Médico inicia atendimento de consulta de **outro dia** (sem checagem "somente no dia") | Média | Média | `routes/consultas.js:150-160` | ciclo · RN11 iniciar outro dia |
| DEF-17 | RN16 | Taxa de faltas calculada como faltas÷total (regra: faltas÷(realizadas+faltas)) | Média | Média | `routes/relatorios.js:61` | relatorios · RN16 taxa de faltas |
| DEF-18 | RN18 | "Próxima consulta" do assistente retorna a consulta **mais distante** (ordena desc) | Média | Média | `services/assistente.js:21-22` (`sort({ inicio: -1 })`) | assistente · RN18 próxima |
| DEF-19 | RN15 | "Marcar todas como lidas" marca só as 10 mais recentes | Média | Média | `routes/notificacoes.js:23-28` (`.limit(10)`) | notificacoes · RN15 |
| DEF-20 | RN05 | CPF aceito sem validar dígitos verificadores (só confere 11 dígitos) | Média | Média | `services/validacoes.js:11-13` | pacientes · RN05 CPF DV |
| DEF-21 | RN05 | CPF duplicado é aceito (sem unicidade na ficha de paciente) | Média | Média | `routes/pacientes.js:49-56` + `models.js:33` (sem índice único) | pacientes · RN05 CPF duplicado |
| DEF-22 | RN05 | Data de nascimento no futuro é aceita | Média | Baixa | `services/validacoes.js:36-39` (só checa `isNaN`) | pacientes · RN05 nascimento futuro |
| DEF-23 | RN13 | Dias de atestado negativos são aceitos (regra: inteiro de 0 a 15) | Baixa | Média | `routes/consultas.js:170` (checa `>15`, não `<0`) | ciclo · RN13 negativo |

## Defeitos de datas, agendamento e perfil (DEF-24 a DEF-27)

Na primeira rodada estes quatro foram verificados à mão. Na versão final cada um ganhou um teste automatizado
de API, que falha enquanto o defeito existir.

| ID | Req. | Título | Sev. | Prio. | Causa‑raiz | Teste |
|---|---|---|---|---|---|---|
| DEF-24 | RN19 | Relatório de consultas em PDF mostra a hora em **UTC** e sem o ano (não no fuso de Brasília, formato dd/mm/aaaa hh:mm) | Média | Média | `routes/relatorios.js:88-91` (`horaUTC` usa `getUTC*`) | relatorios · RN19 PDF (exemplo em `docs/evidencias/`) |
| DEF-25 | RN07 | Recepção consegue agendar consulta em data/hora **passada** (regra: data e hora futuras) | Média | Baixa | `routes/consultas.js` (checagem de futuro só para PACIENTE) | agendamento · RN07 data passada |
| DEF-26 | RN19 | Datas exibidas com vírgula ("16/12/2026, 14:30") em vez de "dd/mm/aaaa hh:mm" | Baixa | Baixa | `services/notificacoes.js:4` (`toLocaleString`) | notificacoes · RN19 formato da data |
| DEF-27 | 3.1 | Médico altera o **próprio valor de consulta** pela página Meu perfil (alterar valor é exclusivo do admin) | Baixa | Baixa | `routes/perfil.js:26` (inclui `valorConsulta` para médico) | perfil · 3.1 valor da consulta |

## Defeitos não funcionais (E2E / axe / k6)

| ID | Req. | Título | Sev. | Prio. | Causa‑raiz | Como foi verificado |
|---|---|---|---|---|---|---|
| DEF-28 | RNF04 | Sino de notificações sem nome acessível (`button-name`) nas telas de agendamento, notificações e assistente | Média | Média | `web/src/Layout.jsx` (`<button className="sino">` só com `<svg>`, sem `aria-label`; nome acessível só existe quando há badge de não lidas) | axe-core (@axe-core/playwright), WCAG 2.1 AA; violação crítica do axe em 3 telas (login = 0). O teste zera as não lidas antes da varredura, então a violação aparece em toda execução |
| DEF-29 | RNF03 | Desempenho abaixo da meta: p95 ≈ 8,5 s com 50 usuários (meta < 800 ms) | Média | Média | (não confirmada) | **Não reproduzível.** O p95 de 8,5 s só apareceu no Docker Desktop do Mac. No CI (Linux), o mesmo teste do k6 deu p95 = 183,73 ms e, na execução final, 133,14 ms, com 0% de erros nas duas, dentro da meta. Issue #29 fechada com a explicação. Medição do Mac em `docs/evidencias/primeira-rodada/k6-run.txt` |

## Defeitos de controle de acesso achados na revisão (DEF-30, DEF-31)

Confirmados ao vivo na auditoria interna e reproduzidos em `tests/api/seguranca.test.js`.

| ID | Req. | Título | Sev. | Prio. | Causa‑raiz (api/src) | Teste |
|---|---|---|---|---|---|---|
| DEF-30 | RN13 · 3.1 | Médico que não é o da consulta consegue gravar o prontuário (diagnóstico, prescrição, atestado) de uma consulta em atendimento de outro médico | Crítica | Alta | `routes/consultas.js:162-179` (o `PUT .../prontuario` só valida `permitir("MEDICO")`; não chama `ehMedicoDa`, ao contrário de `/iniciar` e `/finalizar`) | seguranca · RN13 cross-médico |
| DEF-31 | RNF02 · 3.1 | Injeção de operador no filtro: `GET /consultas?pacienteId[$ne]=...` faz um paciente listar todas as consultas e a PII de todos os pacientes | Crítica | Alta | `routes/consultas.js:37-46` (query atribuída crua ao filtro; o override do paciente só vale quando não há `pacienteId`) | seguranca · $ne |

Observações de segurança de menor confiança (parte fora do escopo de infra do plano, registradas para completude): a sessão não revalida `ativo` após desativar a conta (estende DEF‑02, token vale 8 h); não há rate‑limit no `/auth/login`; `JWT_SECRET` tem fallback fraco (`config.js:4`); CORS liberado a qualquer origem (`app.js:6`).

## Defeitos achados na versão final (DEF-32 e DEF-33)

Os dois vieram dos casos novos de RN15, que cobrem o risco R10 do plano (lembrete para consulta cancelada) e
o exemplo de severidade média da seção 9.8 (contador do sino).

| ID | Req. | Título | Sev. | Prio. | Causa‑raiz | Teste |
|---|---|---|---|---|---|---|
| DEF-32 | RN15 · RF12 | Lembrete automático é enviado também para consulta **cancelada** (a regra é só para consultas ativas) | Média | Média | `services/notificacoes.js:35-38` (o job busca as consultas das próximas 24 h sem filtrar o status) | lembretes · RN15 cancelada |
| DEF-33 | RN15 | Contador do sino não atualiza ao marcar notificação como lida; só muda no F5 ou depois de até 5 min | Média | Média | `web/src/Layout.jsx:24-30` (busca a contagem só ao montar e a cada 5 min) e `web/src/pages/Notificacoes.jsx:14-17` | e2e 06 · RN15 contador do sino |

## Defeitos achados na varredura da especificação (DEF-34 a DEF-40)

Na versão final a equipe passou a especificação inteira contra o sistema, perfil por perfil e regra por
regra, pela API e pela tela. Cada achado foi reproduzido de novo antes de entrar aqui e ganhou um teste
automatizado.

| ID | Req. | Título | Sev. | Prio. | Causa‑raiz | Teste |
|---|---|---|---|---|---|---|
| DEF-34 | 3.1 · RNF02 | Secretária vê o **prontuário completo** (diagnóstico, prescrição, anamnese) no detalhe da consulta, pela API e pela tela | Crítica | Alta | `routes/consultas.js:15-28` (`visivel` libera a secretária e `carregar` devolve a consulta com o prontuário) e `web/src/pages/ConsultaDetalhe.jsx:169-170` | seguranca · 3.1 prontuário; e2e 07 |
| DEF-35 | RN19 | Agenda e "Minhas consultas" mostram a hora em **UTC** (3 h a mais que o horário de Brasília) | Alta | Alta | `web/src/formato.js:11-14` (`dataHoraCurta` usa `toISOString`), usado em `web/src/pages/Consultas.jsx:80` | e2e 07 · RN19 agenda |
| DEF-36 | RF03 | Busca de paciente pelo **CPF** não encontra nada (nem com máscara, nem só com os números) | Média | Média | `routes/pacientes.js:25-27` (procura os dígitos no CPF gravado com pontos e traço) | pacientes · RF03 busca por CPF |
| DEF-37 | RN17 | Relatórios aceitam período de **1 ano e 2 dias** (01/01/2025 a 02/01/2026); o máximo é 1 ano | Baixa | Baixa | `routes/relatorios.js:29` (`f - ini > 366 * DIA`) | relatorios · RN17 período máximo |
| DEF-38 | RNF01 | Dado inválido devolve **500** em vez de 400 (motivo numérico no agendamento, data como lista no relatório) | Baixa | Baixa | `routes/consultas.js:103` (`.slice` em número) e `routes/relatorios.js:22-26` (`split` em lista) | httpstatus · RNF01 |
| DEF-39 | RN19 | Horário de **término** no detalhe da consulta segue o fuso do navegador (em Manaus aparece "15:00 até 14:30") | Baixa | Baixa | `web/src/pages/ConsultaDetalhe.jsx:151` (`toLocaleTimeString` sem `timeZone`) | e2e 07 · RN19 término |
| DEF-40 | RN10 | Retorno no **30º dia** é recusado quando marcado mais tarde que o horário da consulta realizada (pela interpretação 9.9, o prazo vai até o dia D+30) | Baixa | Baixa | `routes/consultas.js:95-96` (conta 30 × 24 h a partir do horário, não por dia) | retorno · RN10 30º dia |

## Resumo

- **40 defeitos registrados:** 39 confirmados e em aberto, mais o DEF‑29, que ficou como não reproduzível.
- **Confirmados e em aberto por severidade:** 6 críticos, 11 altos, 15 médios e 7 baixos.
- **Confirmados pela automação de API (tests/api):** 35 (DEF‑01 a DEF‑27, DEF‑30 a DEF‑32, DEF‑34, DEF‑36, DEF‑37, DEF‑38 e DEF‑40).
- **Confirmados pela interface (tests/e2e):** DEF‑33, DEF‑35 e DEF‑39 (e o DEF‑34 também na tela). **Pela acessibilidade (tests/a11y):** DEF‑28.
- **Reproduzidos também em BDD (Cucumber):** DEF‑09 (RN08), DEF‑14 (RN09) e DEF‑10 (RN12).
- **Críticos (6):** DEF‑01 (PII de outro paciente por IDOR), DEF‑02 (login de conta desativada), DEF‑03 (urgência com maiúscula não encaminhada ao SAMU), DEF‑30 (prontuário gravado por médico de outra consulta), DEF‑31 (injeção de operador que vaza PII de todos os pacientes) e DEF‑34 (secretária lê o prontuário).
- **Impacto financeiro:** DEF‑04 (receita inflada) e DEF‑05 (retorno gratuito indevido).
- **Impacto clínico/segurança:** DEF‑03 (urgência não encaminhada ao SAMU) e DEF‑35 (hora errada na agenda; o paciente pode perder a consulta).
- Os 5 fluxos E2E obrigatórios (paciente, recepção, médico, admin e relatório) e o logout passaram em Chrome e Firefox (1280 px) e em 390 px. As funcionalidades principais funcionam pela interface; os defeitos acima estão nas regras de negócio, no controle de acesso, no contador do sino e na acessibilidade.

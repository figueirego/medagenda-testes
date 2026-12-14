# Catálogo de defeitos — MedAgenda

Defeitos confirmados pela execução da suíte automatizada (tests/api) contra o sistema entregue,
mais verificações manuais. Cada defeito aponta a regra violada, a causa‑raiz no código da aplicação
(apenas para documentação — o código do sistema **não** é alterado) e o teste que o reproduz.

Critérios de severidade/prioridade: seção 9.8 do plano.

> **Issues:** todos os 31 defeitos estão registrados como issues neste repositório (modelo da seção 7.2),
> com o número da issue igual ao número do DEF: **DEF‑01→#1 … DEF‑31→#31**. Os relatórios completos dos
> críticos e altos também estão em `issues-criticas-altas.md`; os médios/baixos em `issues-medias-baixas.md`.

| ID | Req. | Título | Sev. | Prio. | Causa‑raiz (api/src) | Teste |
|---|---|---|---|---|---|---|
| DEF-01 | RNF02 · 3.1 | Paciente lista consultas e PII (nome, CPF) de outro paciente via `GET /consultas?pacienteId=` | Crítica | Alta | `routes/consultas.js:38-46` (filtro `pacienteId` não é restringido para PACIENTE; `visivel` não se aplica à listagem) | permissoes · RNF02 |
| DEF-02 | RN04 | Conta desativada consegue fazer login e recebe token | Crítica | Alta | `routes/auth.js:13-16` (login não verifica `u.ativo`) | auth · RN04 |
| DEF-03 | RN18 | Mensagem de urgência em MAIÚSCULAS não dispara orientação do SAMU (192) | Alta | Alta | `services/assistente.js:28` (checa `mensagem` crua, não a normalizada) | assistente · RN18 maiúsculas |
| DEF-04 | RN17 | Receita do relatório financeiro soma consultas não realizadas (agendadas/canceladas) | Alta | Alta | `routes/relatorios.js:69` (`status $ne FALTOU` em vez de `= REALIZADA`) | relatorios · RN17 |
| DEF-05 | RN10 | Retorno gratuito liberado sem consulta **realizada** anterior (basta qualquer consulta no período) | Alta | Alta | `routes/consultas.js:95-97` (não filtra `status: REALIZADA`) | retorno · RN10 |
| DEF-06 | RN07 | Sobreposição parcial de horário (encaixe) não é detectada → dois pacientes no mesmo horário | Alta | Alta | `services/agenda.js:26-30` (`temConflito` casa só `inicio` exato) | agendamento · RN07 sobreposição |
| DEF-07 | RNF06 | Dois agendamentos idênticos simultâneos criam duas consultas (sem índice único/transação) | Alta | Alta | `services/agenda.js:26` + `routes/consultas.js:87` (checa‑então‑cria, com corrida) | agendamento · RNF06 |
| DEF-08 | RN11 | Consulta em estado final (Realizada) pode ser cancelada | Alta | Alta | `routes/consultas.js:123-135` (cancelar sem guarda de status) | ciclo · RN11 cancelar realizada |
| DEF-09 | RN08 | Antecedência mínima do paciente é de 2 **minutos** em vez de 2 **horas** | Alta | Média | `services/agenda.js:9` (`ANTECEDENCIA_MINIMA_PACIENTE = 2*MINUTO`) | agendamento · RN08 |
| DEF-10 | RN12 | Paciente cancela a própria consulta com até **12 h** de antecedência (regra é 24 h) | Alta | Média | `services/agenda.js:10` (`LIMITE_CANCELAMENTO_PACIENTE = 12*HORA`) | cancelamento · RN12 |
| DEF-11 | RN16 | Relatório de consultas não inclui o **dia final** do período | Alta | Média | `routes/relatorios.js:30` (`$lt` na data final, sem +1 dia) | relatorios · RN16 dia final |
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

## Defeitos adicionais (verificação manual / fora da suíte de API)

| ID | Req. | Título | Sev. | Prio. | Causa‑raiz | Como foi verificado |
|---|---|---|---|---|---|---|
| DEF-24 | RN19 | Relatório de consultas em PDF mostra a hora em **UTC** e sem o ano (não no fuso de Brasília, formato dd/mm/aaaa hh:mm) | Média | Média | `routes/relatorios.js:88-91` (`horaUTC` usa `getUTC*`) | geração manual do PDF (evidência em `docs/evidencias/`) |
| DEF-25 | RN07 | Recepção consegue agendar consulta em data/hora **passada** (regra: data e hora futuras) | Média | Baixa | `routes/consultas.js` (checagem de futuro só para PACIENTE) | manual via API |
| DEF-26 | RN19 | Datas exibidas com vírgula ("16/12/2026, 14:30") em vez de "dd/mm/aaaa hh:mm" | Baixa | Baixa | `services/notificacoes.js:4` (`toLocaleString`) | observado nos PDFs e notificações |
| DEF-27 | 3.1 | Médico altera o **próprio valor de consulta** pela página Meu perfil (alterar valor é exclusivo do admin) | Baixa | Baixa | `routes/perfil.js:26` (inclui `valorConsulta` para médico) | manual via API (confiança média) |

## Defeitos não funcionais (E2E / axe / k6)

| ID | Req. | Título | Sev. | Prio. | Causa‑raiz | Como foi verificado |
|---|---|---|---|---|---|---|
| DEF-28 | RNF04 | Sino de notificações sem nome acessível (`button-name`) — telas de agendamento, notificações e assistente | Média | Média | `web/src/Layout.jsx` (`<button className="sino">` só com `<svg>`, sem `aria-label`; nome acessível só existe quando há badge de não lidas) | axe-core (@axe-core/playwright), WCAG 2.1 AA; violação crítica do axe em 3 telas (login = 0) |
| DEF-29 | RNF03 | Desempenho abaixo da meta: p95 ≈ 8,5 s com 50 usuários (meta < 800 ms) | Média | Média | consultas sem índice nas coleções mais acessadas; `routes/consultas.js` e `services/agenda.js` | k6, 50 VUs/30 s (erros 0%, mas p95 estourou). **Caveat:** medido em Docker Desktop no Mac com hop extra via `host.docker.internal`; reconfirmar no ambiente‑alvo/CI antes de concluir |

## Defeitos de controle de acesso achados na revisão (DEF-30, DEF-31)

Confirmados ao vivo na auditoria interna e reproduzidos em `tests/api/seguranca.test.js`.

| ID | Req. | Título | Sev. | Prio. | Causa‑raiz (api/src) | Teste |
|---|---|---|---|---|---|---|
| DEF-30 | RN13 · 3.1 | Médico que não é o da consulta consegue gravar o prontuário (diagnóstico, prescrição, atestado) de uma consulta em atendimento de outro médico | Crítica | Alta | `routes/consultas.js:162-179` (o `PUT .../prontuario` só valida `permitir("MEDICO")`; não chama `ehMedicoDa`, ao contrário de `/iniciar` e `/finalizar`) | seguranca · RN13 cross-médico |
| DEF-31 | RNF02 · 3.1 | Injeção de operador no filtro: `GET /consultas?pacienteId[$ne]=...` faz um paciente listar todas as consultas e a PII de todos os pacientes | Crítica | Alta | `routes/consultas.js:37-46` (query atribuída crua ao filtro; o override do paciente só vale quando não há `pacienteId`) | seguranca · $ne |

Observações de segurança de menor confiança (parte fora do escopo de infra do plano, registradas para completude): a sessão não revalida `ativo` após desativar a conta (estende DEF‑02, token vale 8 h); não há rate‑limit no `/auth/login`; `JWT_SECRET` tem fallback fraco (`config.js:4`); CORS liberado a qualquer origem (`app.js:6`).

## Resumo

- **31 defeitos** no total.
- **Confirmados pela automação de API (tests/api):** 25 (DEF‑01 a DEF‑23 + DEF‑30 e DEF‑31).
- **Não funcionais (axe/k6):** DEF‑28 (acessibilidade) e DEF‑29 (desempenho).
- **Verificação manual complementar:** DEF‑24 a DEF‑27.
- **Reproduzidos também em BDD (Cucumber):** DEF‑09 (RN08), DEF‑14 (RN09) e DEF‑10 (RN12).
- **Críticos (4):** DEF‑01 (PII de outro paciente por IDOR), DEF‑02 (login de conta desativada), DEF‑30 (prontuário gravado por médico de outra consulta) e DEF‑31 (injeção de operador que vaza PII de todos os pacientes).
- **Impacto financeiro:** DEF‑04 (receita inflada) e DEF‑05 (retorno gratuito indevido).
- **Impacto clínico/segurança:** DEF‑03 (urgência não encaminhada ao SAMU).
- Os 5 fluxos E2E (paciente, recepção, médico, admin, relatório) passaram em Chrome e Firefox (1280 px) e em 390 px — as funcionalidades principais operam pela interface; os defeitos acima estão nas regras de negócio, no controle de acesso e nos não funcionais.

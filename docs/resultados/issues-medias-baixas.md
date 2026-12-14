# Textos prontos das issues — defeitos médios e baixos (DEF‑14 a DEF‑29)

Prontos para colar como issues no repositório (modelo da seção 7.2 do enunciado). Ambiente comum:
MedAgenda 1.0 (medagenda.zip) em Docker; chamada via API/interface; 14/12/2026; frequência: reproduzível
(coberto pela suíte automatizada, salvo onde indicado "manual").

---

## DEF‑14 [Média] Consultas confirmadas não contam no limite de 3 futuras
- **Requisito violado:** RN09 (máx. 3 consultas futuras ativas — agendadas **ou** confirmadas).
- **Severidade / prioridade:** Média / Média.
- **Pré‑condições:** paciente com 3 consultas futuras já **confirmadas**.
- **Passos:** 1) Agendar 3 consultas futuras para o paciente; 2) confirmar as 3; 3) tentar agendar a 4ª.
- **Esperado:** 422 (limite de 3 ativas atingido).
- **Obtido:** 201 — a 4ª é criada, porque o limite só conta `status: AGENDADA`.
- **Causa‑raiz:** `routes/consultas.js:89`. **Teste:** tests/api/agendamento.test.js · tests/bdd (RN09).

## DEF‑15 [Média] Encaixe que termina após o fim do bloco é aceito
- **Requisito violado:** RN07 (início + duração ≤ fim do bloco da agenda).
- **Severidade / prioridade:** Média / Média.
- **Pré‑condições:** médico com bloco até 18:00 e consulta de 30 min (Dra. Helena).
- **Passos:** 1) Agendar encaixe às 17:45 (termina 18:15, fora do bloco).
- **Esperado:** 422 (horário fora da agenda).
- **Obtido:** 201 — a consulta é criada ultrapassando o fim do bloco.
- **Causa‑raiz:** `services/agenda.js:19-24` (dentroDaAgenda não checa início+duração). **Teste:** tests/api/agendamento.test.js.

## DEF‑16 [Média] Médico inicia atendimento de consulta de outro dia
- **Requisito violado:** RN11 (Em atendimento: o médico da consulta, **somente no dia da consulta**).
- **Severidade / prioridade:** Média / Média.
- **Pré‑condições:** consulta confirmada marcada para um dia futuro.
- **Passos:** 1) Agendar e confirmar uma consulta futura; 2) como o médico dela, PATCH /consultas/:id/iniciar.
- **Esperado:** 422 (só é possível iniciar no dia da consulta).
- **Obtido:** 200 — o atendimento inicia em dia diferente do agendado.
- **Causa‑raiz:** `routes/consultas.js:150-160` (sem checagem de data). **Teste:** tests/api/ciclo.test.js.

## DEF‑17 [Média] Taxa de faltas usa o total como denominador
- **Requisito violado:** RN16 (taxa de faltas = faltas ÷ (realizadas + faltas)).
- **Severidade / prioridade:** Média / Média.
- **Pré‑condições:** período de um médico com 2 realizadas, 1 falta e 1 cancelada.
- **Passos:** 1) GET /relatorios/consultas?medicoId=&inicio=&fim= do período.
- **Esperado:** taxaFaltas = 1 ÷ (2 + 1) = 0,333.
- **Obtido:** taxaFaltas = 1 ÷ 4 = 0,25 (divide pelo total de consultas).
- **Causa‑raiz:** `routes/relatorios.js:61`. **Teste:** tests/api/relatorios.test.js.

## DEF‑18 [Média] "Próxima consulta" do assistente retorna a mais distante
- **Requisito violado:** RN18 (informa a consulta ativa **mais próxima** do paciente).
- **Severidade / prioridade:** Média / Média.
- **Pré‑condições:** paciente com 2+ consultas futuras ativas em datas diferentes.
- **Passos:** 1) POST /chat com "qual é a minha próxima consulta?".
- **Esperado:** resposta com a consulta mais próxima no tempo.
- **Obtido:** resposta com a consulta mais distante (ordenação decrescente).
- **Causa‑raiz:** `services/assistente.js:21-22` (`sort({ inicio: -1 })`). **Teste:** tests/api/assistente.test.js.

## DEF‑19 [Média] "Marcar todas como lidas" marca só as 10 mais recentes
- **Requisito violado:** RN15 ("Marcar todas como lidas" marca **todas** as notificações do usuário).
- **Severidade / prioridade:** Média / Média.
- **Pré‑condições:** usuário com mais de 10 notificações não lidas (a paciente Ana tem 14 no seed).
- **Passos:** 1) Login como ana; 2) PATCH /notificacoes/lidas; 3) GET /notificacoes/contagem.
- **Esperado:** contagem de não lidas = 0.
- **Obtido:** contagem > 0 (sobram as que passam de 10); o sino não zera.
- **Causa‑raiz:** `routes/notificacoes.js:23-28` (`.limit(10)`). **Teste:** tests/api/notificacoes.test.js.

## DEF‑20 [Média] CPF aceito sem validar os dígitos verificadores
- **Requisito violado:** RN05 (CPF válido — dígitos verificadores corretos).
- **Severidade / prioridade:** Média / Média.
- **Pré‑condições:** recepção autenticada.
- **Passos:** 1) POST /pacientes com cpf "111.111.111-11" (11 dígitos, DV inválido).
- **Esperado:** 400 (CPF inválido).
- **Obtido:** 201 — a ficha é criada; só se verifica a quantidade de dígitos.
- **Causa‑raiz:** `services/validacoes.js:11-13`. **Teste:** tests/api/pacientes.test.js.

## DEF‑21 [Média] CPF duplicado entre pacientes é aceito
- **Requisito violado:** RN05 (CPF único entre os pacientes).
- **Severidade / prioridade:** Média / Média.
- **Pré‑condições:** recepção autenticada; uma ficha já com um CPF X.
- **Passos:** 1) POST /pacientes com o mesmo CPF X de outra ficha.
- **Esperado:** 409 (CPF já cadastrado).
- **Obtido:** 201 — duas fichas com o mesmo CPF.
- **Causa‑raiz:** `routes/pacientes.js:49-56` + `models.js:33` (sem índice único). **Teste:** tests/api/pacientes.test.js.

## DEF‑22 [Média] Data de nascimento no futuro é aceita
- **Requisito violado:** RN05 (data de nascimento obrigatória e **não posterior a hoje**).
- **Severidade / prioridade:** Média / Baixa.
- **Pré‑condições:** recepção autenticada.
- **Passos:** 1) POST /pacientes com dataNascimento de um ano no futuro.
- **Esperado:** 400 (data inválida).
- **Obtido:** 201 — a ficha é criada com nascimento no futuro.
- **Causa‑raiz:** `services/validacoes.js:36-39` (só checa `isNaN`). **Teste:** tests/api/pacientes.test.js.

## DEF‑23 [Baixa] Dias de atestado negativos são aceitos
- **Requisito violado:** RN13 (dias de atestado: inteiro de 0 a 15).
- **Severidade / prioridade:** Baixa / Média.
- **Pré‑condições:** consulta em atendimento (médico da consulta).
- **Passos:** 1) PUT /consultas/:id/prontuario com atestadoDias = -3.
- **Esperado:** 400 (fora do intervalo 0–15).
- **Obtido:** 200 — o prontuário é salvo com dias negativos.
- **Causa‑raiz:** `routes/consultas.js:170` (checa `> 15`, não `< 0`). **Teste:** tests/api/ciclo.test.js.

## DEF‑24 [Média] PDF do relatório de consultas mostra a hora em UTC e sem o ano
- **Requisito violado:** RN19 (datas no fuso de Brasília, formato dd/mm/aaaa hh:mm — vale também nos PDFs).
- **Severidade / prioridade:** Média / Média.
- **Pré‑condições:** uma consulta com hora conhecida (ex.: 09:00 Brasília) no período.
- **Passos:** 1) GET /relatorios/consultas.pdf?medicoId=&inicio=&fim= incluindo a consulta; 2) abrir o PDF.
- **Esperado:** a coluna Data/hora mostra 09:00 (Brasília) e o ano.
- **Obtido:** mostra 12:00 (UTC) e sem o ano (dd/mm hh:mm).
- **Causa‑raiz:** `routes/relatorios.js:88-91` (`horaUTC` usa `getUTC*`). **Verificação:** manual (evidência: PDF gerado).

## DEF‑25 [Média] Recepção consegue agendar consulta em data/hora passada
- **Requisito violado:** RN07 (a consulta deve ser em data e hora **futuras** — para qualquer perfil).
- **Severidade / prioridade:** Média / Baixa.
- **Pré‑condições:** recepção autenticada; um dia útil no passado do médico.
- **Passos:** 1) POST /consultas com `inicio` em um dia/horário passado dentro da agenda do médico.
- **Esperado:** 422 (data/hora deve ser futura).
- **Obtido:** 201 — a consulta é criada no passado (a checagem de futuro só existe para o paciente).
- **Causa‑raiz:** `routes/consultas.js` (sem checagem geral de futuro). **Verificação:** manual via API.

## DEF‑26 [Baixa] Datas exibidas com vírgula, fora do formato "dd/mm/aaaa hh:mm"
- **Requisito violado:** RN19 (formato dd/mm/aaaa hh:mm).
- **Severidade / prioridade:** Baixa / Baixa.
- **Pré‑condições:** qualquer tela/PDF/notificação com data.
- **Passos:** 1) Abrir um comprovante em PDF ou uma notificação com data.
- **Esperado:** "16/12/2026 14:30".
- **Obtido:** "16/12/2026, 14:30" (vírgula entre data e hora).
- **Causa‑raiz:** `services/notificacoes.js:4` (`toLocaleString`). **Verificação:** observado em PDFs e notificações.

## DEF‑27 [Baixa] Médico altera o próprio valor de consulta pela página Meu perfil
- **Requisito violado:** matriz 3.1 (alterar valor/duração/agenda/CRM do médico é exclusivo do admin).
- **Severidade / prioridade:** Baixa / Baixa (confiança média).
- **Pré‑condições:** médico autenticado.
- **Passos:** 1) PUT /perfil com { valorConsulta: <novo> } como médico.
- **Esperado:** o valor não é alterado por quem não é admin.
- **Obtido:** 200 — o médico altera o próprio valor de consulta.
- **Causa‑raiz:** `routes/perfil.js:26` (inclui `valorConsulta` entre os campos editáveis do médico). **Verificação:** manual via API.

## DEF‑28 [Média] Sino de notificações sem nome acessível (button-name)
- **Requisito violado:** RNF04 (WCAG 2.1 AA — todo botão com nome acessível).
- **Severidade / prioridade:** Média / Média.
- **Pré‑condições:** usuário autenticado (telas de agendamento, notificações, assistente).
- **Passos:** 1) Rodar axe (WCAG 2.1 AA) nas telas internas; 2) inspecionar o botão do sino no cabeçalho.
- **Esperado:** o botão tem nome acessível (ex.: aria-label "Notificações").
- **Obtido:** violação crítica `button-name` — o botão só tem um `<svg>`; nome acessível só aparece quando há badge de não lidas.
- **Causa‑raiz:** `web/src/Layout.jsx` (`<button className="sino">` sem `aria-label`). **Teste:** tests/a11y/acessibilidade.spec.js.

## DEF‑29 [Média] Desempenho abaixo da meta com 50 usuários (RNF03)
- **Requisito violado:** RNF03 (p95 < 800 ms e erro < 1% com 50 usuários simultâneos).
- **Severidade / prioridade:** Média / Média.
- **Pré‑condições:** sistema no ar; k6 com 50 VUs por 30 s nas rotas de horários livres e agenda do dia.
- **Passos:** 1) `k6 run tests/carga/horarios.js`.
- **Esperado:** p95 < 800 ms e erros < 1%.
- **Obtido:** erros 0% (ok), mas p95 ≈ 8,5 s (muito acima da meta).
- **Causa‑raiz:** consultas sem índice + geração de horários em memória por requisição. **Caveat:** medido em Docker Desktop no macOS (hop extra via host.docker.internal); reconfirmar no ambiente‑alvo/CI. **Teste:** tests/carga/horarios.js.

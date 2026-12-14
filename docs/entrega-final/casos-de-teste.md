# Casos de teste, técnicas e rastreabilidade — MedAgenda

Projeto da disciplina Teste de Software (2026.2). Este documento reúne os casos de teste projetados
para validar o MedAgenda, as técnicas de caixa‑preta aplicadas, os cenários BDD, as sessões de teste
exploratório e a matriz de rastreabilidade. A situação de cada caso é o resultado **real** da execução
da suíte automatizada (ver `docs/resultados/defeitos.md` e os relatórios em `reports/`).

Legenda de situação: **Passou** = o sistema se comportou conforme a especificação; **Falhou** = o sistema
divergiu da especificação (o caso revelou o defeito indicado). Caso automatizado aponta o arquivo em `tests/`.

## 1. Técnicas de projeto aplicadas

| Técnica | Onde foi aplicada |
|---|---|
| Partição de equivalência | CPF e telefone válidos/ inválidos (RN05); ações por perfil (3.1); tipos de mensagem do assistente (RN18); dia dentro/fora da agenda (RN07) |
| Análise de valor limite | Senha de 8 caracteres (RN03); atestado 0 e 15 e fora (RN13); antecedência de 2 h (RN08) e 24 h (RN12); limite de 3 consultas futuras (RN09); início + duração no fim do bloco (RN07); dia inicial/final do período (RN16) |
| Tabela de decisão | Matriz de permissões por perfil (3.1); retorno gratuito (RN10: primeira×retorno, mesma médica, dentro/fora de 30 dias) |
| Transição de estados | Ciclo de vida da consulta (RN11): caminho válido e transições proibidas a partir de Realizada/Cancelada/Faltou |
| Suposição de erro | ID malformado na URL; duplo clique/duplo envio (RNF06); e‑mail com maiúsculas; urgência sem acento e em maiúsculas; JSON malformado |
| Teste exploratório | Duas sessões com charter (seção 4): assistente virtual; relatórios e PDFs |

## 2. Casos de teste

### 2.1 Autenticação e sessão (RF01, RN02, RN04, RNF01, RNF02)

| ID | Req. | Técnica | Título | Resultado esperado | Situação | Evidência |
|---|---|---|---|---|---|---|
| CT-001 | RF01 | — | Login com e‑mail e senha válidos | 200, retorna token JWT e perfil | Passou | tests/api/auth |
| CT-002 | RNF02 | — | Resposta do login não traz hash de senha | Sem campo `senhaHash` | Passou | tests/api/auth |
| CT-003 | RN02 | Partição | Login com e‑mail em maiúsculas | 200 (e‑mail case‑insensitive) | Passou | tests/api/auth |
| CT-004 | RNF01 | Suposição de erro | Login sem a senha | 400 | Passou | tests/api/auth |
| CT-005 | RNF01 | — | Login com senha errada | 401 | Passou | tests/api/auth |
| CT-006 | RN04 | — | Login de conta **desativada** (pedro.santos) | 401 (bloqueado) | **Falhou → DEF‑02** | tests/api/auth |
| CT-007 | RNF01 | — | Rota protegida sem token | 401 | Passou | tests/api/auth |
| CT-008 | RNF01 | — | Token inválido | 401 | Passou | tests/api/auth |

### 2.2 Fichas de paciente (RF03, RN05, 3.1)

| ID | Req. | Técnica | Título | Resultado esperado | Situação | Evidência |
|---|---|---|---|---|---|---|
| CT-009 | RN05 | Partição | Cadastro de paciente válido | 201 | Passou | tests/api/pacientes |
| CT-010 | RN05 | Valor limite | Nome com menos de 3 caracteres | 400 | Passou | tests/api/pacientes |
| CT-011 | RN05 | Partição | Telefone fora do formato | 400 | Passou | tests/api/pacientes |
| CT-012 | RN05 | Partição | CPF com dígitos verificadores inválidos | 400 (recusado) | **Falhou → DEF‑20** | tests/api/pacientes |
| CT-013 | RN05 | — | CPF duplicado entre pacientes | 409 (recusado) | **Falhou → DEF‑21** | tests/api/pacientes |
| CT-014 | RN05 | Valor limite | Data de nascimento no futuro | 400 (recusado) | **Falhou → DEF‑22** | tests/api/pacientes |
| CT-015 | 3.1 | Tabela de decisão | Paciente tenta listar todas as fichas | 403 | Passou | tests/api/pacientes |
| CT-016 | 3.1 | Tabela de decisão | Paciente tenta cadastrar ficha | 403 | Passou | tests/api/pacientes |

### 2.3 Contas de acesso (RF02, RN01–RN04, 3.1)

| ID | Req. | Técnica | Título | Resultado esperado | Situação | Evidência |
|---|---|---|---|---|---|---|
| CT-017 | RF02/RN01 | — | Admin cria conta de médico | 201 | Passou | tests/api/usuarios |
| CT-018 | RN01 | Partição | Criar outro administrador | 400 (recusado) | Passou | tests/api/usuarios |
| CT-019 | RN02 | — | E‑mail duplicado (caixa diferente) | 409 | Passou | tests/api/usuarios |
| CT-020 | RN03 | Valor limite | Senha fraca na criação | 400 | Passou | tests/api/usuarios |
| CT-021 | RN03 | — | Admin redefine senha com senha fraca | 400 | Passou | tests/api/usuarios |
| CT-022 | RN04 | — | Admin desativa a própria conta | 422 (recusado) | Passou | tests/api/usuarios |
| CT-023 | RN01/3.1 | Tabela de decisão | Secretária cria **conta de acesso** de paciente | 403 (só admin) | **Falhou → DEF‑13** | tests/api/usuarios |
| CT-024 | 3.1 | Tabela de decisão | Paciente lista contas de acesso | 403 | Passou | tests/api/usuarios |

### 2.4 Agendamento (RF04–RF06, RN07–RN09, RNF06)

| ID | Req. | Técnica | Título | Resultado esperado | Situação | Evidência |
|---|---|---|---|---|---|---|
| CT-025 | RN07 | — | Agendar em horário livre da agenda | 201 | Passou | tests/api/agendamento |
| CT-026 | RN07 | Partição | Agendar em dia fora da agenda (domingo) | 422 | Passou | tests/api/agendamento |
| CT-027 | RN07 | — | Agendar em horário exato já ocupado | 409 | Passou | tests/api/agendamento |
| CT-028 | RN07 | — | Encaixe com sobreposição parcial | 409 (recusado) | **Falhou → DEF‑06** | tests/api/agendamento |
| CT-029 | RN07 | Valor limite | Encaixe que termina após o fim do bloco | 422 (recusado) | **Falhou → DEF‑15** | tests/api/agendamento |
| CT-030 | RN08 | Valor limite | Paciente agenda com menos de 2 h | 422 (recusado) | **Falhou → DEF‑09** | tests/api/agendamento |
| CT-031 | RN09 | Valor limite | 4ª consulta futura (3 já ativas) | 422 (recusado) | **Falhou → DEF‑14** | tests/api/agendamento |
| CT-032 | RNF06 | Suposição de erro | Dois agendamentos idênticos simultâneos | Apenas 1 consulta criada | **Falhou → DEF‑07** | tests/api/agendamento |

### 2.5 Retorno e cobrança (RN10)

| ID | Req. | Técnica | Título | Resultado esperado | Situação | Evidência |
|---|---|---|---|---|---|---|
| CT-033 | RN10 | Tabela de decisão | Primeira consulta cobra valor do médico | valor = R$ 200,00 | Passou | tests/api/retorno |
| CT-034 | RN10 | Tabela de decisão | Retorno sem consulta anterior | 422 | Passou | tests/api/retorno |
| CT-035 | RN10 | Tabela de decisão | Retorno após consulta anterior **não realizada** | 422 (recusado) | **Falhou → DEF‑05** | tests/api/retorno |

### 2.6 Ciclo de vida e prontuário (RN11, RN13)

| ID | Req. | Técnica | Título | Resultado esperado | Situação | Evidência |
|---|---|---|---|---|---|---|
| CT-036 | RN11 | Transição de estados | Agendada → Confirmada → Em atendimento → Realizada | status final Realizada | Passou | tests/api/ciclo |
| CT-037 | RN11 | Transição de estados | Confirmar consulta que não está Agendada | 422 | Passou | tests/api/ciclo |
| CT-038 | RN11 | Transição de estados | Iniciar atendimento sem estar Confirmada | 422 | Passou | tests/api/ciclo |
| CT-039 | RN11 | Transição de estados | Finalizar sem prontuário com diagnóstico | 422 | Passou | tests/api/ciclo |
| CT-040 | RN11 | Transição de estados | Cancelar consulta já Realizada (estado final) | 422 (recusado) | **Falhou → DEF‑08** | tests/api/ciclo |
| CT-041 | RN11 | Transição de estados | Médico inicia atendimento de consulta de outro dia | 422 (recusado) | **Falhou → DEF‑16** | tests/api/ciclo |
| CT-042 | RN13 | — | Prontuário fora do atendimento | 422 | Passou | tests/api/ciclo |
| CT-043 | RN13 | Valor limite | Atestado com mais de 15 dias | 400 | Passou | tests/api/ciclo |
| CT-044 | RN13 | Valor limite | Atestado com dias negativos | 400 (recusado) | **Falhou → DEF‑23** | tests/api/ciclo |

### 2.7 Cancelamento (RN12)

| ID | Req. | Técnica | Título | Resultado esperado | Situação | Evidência |
|---|---|---|---|---|---|---|
| CT-045 | RN12 | — | Recepção cancela a qualquer momento | 200 | Passou | tests/api/cancelamento |
| CT-046 | RN12 | Valor limite | Paciente cancela com mais de 24 h | 200 | Passou | tests/api/cancelamento |
| CT-047 | RN12 | Valor limite | Paciente cancela com menos de 24 h | 422 (recusado) | **Falhou → DEF‑10** | tests/api/cancelamento |

### 2.8 Permissões e controle de acesso (3.1, RNF02)

| ID | Req. | Técnica | Título | Resultado esperado | Situação | Evidência |
|---|---|---|---|---|---|---|
| CT-048 | 3.1 | Tabela de decisão | Médico cria contas de acesso | 403 | Passou | tests/api/permissoes |
| CT-049 | 3.1 | Tabela de decisão | Médico acessa relatório financeiro | 403 | Passou | tests/api/permissoes |
| CT-050 | 3.1 | Tabela de decisão | Secretária acessa relatório financeiro | 403 | Passou | tests/api/permissoes |
| CT-051 | 3.1 | Tabela de decisão | Paciente acessa relatório de consultas | 403 | Passou | tests/api/permissoes |
| CT-052 | 3.1 | Tabela de decisão | Médico confirma consulta | 403 | Passou | tests/api/permissoes |
| CT-053 | 3.1 | — | Médico vê detalhe de consulta de outro médico | 403 | Passou | tests/api/permissoes |
| CT-054 | 3.1 | — | Paciente vê detalhe de consulta de outro paciente | 403 | Passou | tests/api/permissoes |
| CT-055 | RNF02/3.1 | Suposição de erro | Paciente lista consultas de outro via `?pacienteId` | 403 ou só as próprias | **Falhou → DEF‑01** | tests/api/permissoes |

### 2.9 Relatórios (RN16, RN17)

| ID | Req. | Técnica | Título | Resultado esperado | Situação | Evidência |
|---|---|---|---|---|---|---|
| CT-056 | RN16 | — | Taxa de faltas = faltas ÷ (realizadas + faltas) | 0,333 para 2 realiz. e 1 falta | **Falhou → DEF‑17** | tests/api/relatorios |
| CT-057 | RN16 | Valor limite | Consulta no dia final do período é contabilizada | total ≥ 1 | **Falhou → DEF‑11** | tests/api/relatorios |
| CT-058 | RN17 | — | Receita soma apenas consultas realizadas | receita = R$ 200,00; 2 atend. | **Falhou → DEF‑04** | tests/api/relatorios |
| CT-059 | 3.1/RN17 | Tabela de decisão | Relatório financeiro exige admin | 403 para secretária | Passou | tests/api/relatorios |

### 2.10 Notificações (RF11, RN15)

| ID | Req. | Técnica | Título | Resultado esperado | Situação | Evidência |
|---|---|---|---|---|---|---|
| CT-060 | RF11 | — | Contagem de não lidas no sino | número > 0 exposto | Passou | tests/api/notificacoes |
| CT-061 | RN15 | — | "Marcar todas como lidas" zera a contagem | contagem = 0 | **Falhou → DEF‑19** | tests/api/notificacoes |

### 2.11 Assistente virtual (RN18)

| ID | Req. | Técnica | Título | Resultado esperado | Situação | Evidência |
|---|---|---|---|---|---|---|
| CT-062 | RN18 | Partição | Urgência em minúsculas ("dor no peito") | orienta ligar 192 | Passou | tests/api/assistente |
| CT-063 | RN18 | Partição/Suposição de erro | Urgência em MAIÚSCULAS | orienta ligar 192 | **Falhou → DEF‑03** | tests/api/assistente |
| CT-064 | RN18 | Partição | Pergunta sobre medicamento | não indica diagnóstico/remédio | Passou | tests/api/assistente |
| CT-065 | RN18 | — | "Qual minha próxima consulta?" | retorna a mais próxima no tempo | **Falhou → DEF‑18** | tests/api/assistente |

### 2.12 Documentos em PDF (RF09, RN14, RN19)

| ID | Req. | Técnica | Título | Resultado esperado | Situação | Evidência |
|---|---|---|---|---|---|---|
| CT-066 | RN14/RN19 | — | Comprovante traz paciente, clínica e data (Brasília) | PDF com os dados | Passou | tests/api/pdf |
| CT-067 | RN14 | — | Receita de consulta realizada traz medicamento e CRM | PDF com medicamento + CRM | Passou | tests/api/pdf |
| CT-068 | RN14 | — | Receita de consulta sem prescrição | 404 | Passou | tests/api/pdf |
| CT-069 | RN14 | — | Atestado de consulta realizada com afastamento | PDF emitido | Passou | tests/api/pdf |
| CT-070 | RN14/3.1 | Tabela de decisão | Secretária baixa documento clínico | 403 | Passou | tests/api/pdf |
| CT-071 | RN19 | — | Relatório de consultas em PDF: hora no fuso de Brasília e com ano | dd/mm/aaaa hh:mm (Brasília) | **Falhou → DEF‑24** | manual (`docs/evidencias`) |

### 2.13 Meu perfil (RF14, RN03)

| ID | Req. | Técnica | Título | Resultado esperado | Situação | Evidência |
|---|---|---|---|---|---|---|
| CT-072 | RF14 | — | Usuário altera o próprio nome | 200 | Passou | tests/api/perfil |
| CT-073 | RN03 | — | Troca de senha com senha atual errada | 400 | Passou | tests/api/perfil |
| CT-074 | RN03 | Valor limite | Troca para senha fraca | 400 (recusado) | **Falhou → DEF‑12** | tests/api/perfil |

### 2.14 Padrão HTTP (RNF01)

| ID | Req. | Técnica | Título | Resultado esperado | Situação | Evidência |
|---|---|---|---|---|---|---|
| CT-075 | RNF01 | Suposição de erro | Identificador malformado | 404 | Passou | tests/api/httpstatus |
| CT-076 | RNF01 | — | Recurso inexistente (id válido) | 404 | Passou | tests/api/httpstatus |
| CT-077 | RNF01 | — | Rota inexistente | 404 | Passou | tests/api/httpstatus |
| CT-078 | RNF01 | Suposição de erro | JSON malformado no corpo | 400 | Passou | tests/api/httpstatus |
| CT-079 | RNF01 | — | Criação de recurso | 201 | Passou | tests/api/httpstatus |

### 2.15 Fluxos de interface (E2E) e não funcionais

| ID | Req. | Técnica | Título | Resultado esperado | Situação | Evidência |
|---|---|---|---|---|---|---|
| CT-080 | RF06/RF07 | — | E2E: paciente agenda e cancela (portal) | fluxo completo pela UI | Passou | tests/e2e |
| CT-081 | RF05/RF07 | — | E2E: recepção agenda e confirma | fluxo completo pela UI | Passou | tests/e2e |
| CT-082 | RF08/RF09 | — | E2E: médico atende e emite receita | atendimento + PDF | Passou | tests/e2e |
| CT-083 | RF02 | — | E2E: administrador cria uma conta | conta criada e listada | Passou | tests/e2e |
| CT-084 | RF15 | — | E2E: exportação de relatório em PDF | download do PDF | Passou | tests/e2e |
| CT-085 | RNF03 | — | Desempenho: horários livres e agenda do dia (50 VUs) | p95 < 800 ms, erro < 1% | **Falhou → DEF‑29** (p95 ≈ 8,5 s; erros 0%) | tests/carga |
| CT-086 | RNF04 | — | Acessibilidade (axe) nas telas de login, agendamento, notificações e assistente | WCAG 2.1 AA, sem violações sérias | **Falhou → DEF‑28** (3 telas com `button-name`; login 0) | tests/a11y |
| CT-087 | RNF04 | — | Navegação só por teclado na tela de login | campos e envio acessíveis | Passou | tests/a11y |
| CT-088 | RNF05 | — | Interface em 1280 px e 390 px (Chrome/Firefox) | layout utilizável | Passou (15/15 E2E nas 3 configs) | tests/e2e |

> Situação de CT‑080 a CT‑088 preenchida a partir dos relatórios reais de Playwright, axe e k6 (ver seção 5 do relatório final e `docs/evidencias/`). E2E: 15/15. k6: RNF03 não atingido. axe: 1 violação crítica recorrente.

### 2.16 Controle de acesso adicional e painéis (achados da revisão)

| ID | Req. | Técnica | Título | Resultado esperado | Situação | Evidência |
|---|---|---|---|---|---|---|
| CT-089 | RN13 · 3.1 | Suposição de erro | Médico que não é o da consulta tenta gravar o prontuário | 403 | **Falhou → DEF‑30** | tests/api/seguranca |
| CT-090 | RNF02 · 3.1 | Suposição de erro | Paciente lista todas as consultas via operador `?pacienteId[$ne]=` | 403/400 ou só as próprias | **Falhou → DEF‑31** | tests/api/seguranca |
| CT-091 | RF10 | Partição | Painel inicial de cada perfil (admin, secretária, médico, paciente) | 200 com dados do perfil | Passou (4/4) | tests/api/dashboard |
| CT-092 | RNF07 | — | Erro de validação traz mensagem em português no campo `erro` | 400 com mensagem clara | Passou | tests/api/dashboard |

## 3. Cenários BDD (Gherkin em português)

Arquivo `tests/bdd/features/agendamento.feature`, executável com Cucumber.js (`npm run test:bdd`).
Cobre três regras, com um **Esquema do Cenário**:

- **RN09** (Esquema do Cenário): limite de 3 consultas futuras ativas, com exemplos para 2 (aceita) e 3 (recusada).
- **RN08**: paciente agenda pelo portal com menos de 2 horas de antecedência (deve recusar).
- **RN12**: paciente tenta cancelar com menos de 24 horas (deve recusar).

## 4. Sessões de teste exploratório

### Sessão 1 — Assistente virtual (charter)
**Charter:** explorar o assistente virtual buscando respostas incorretas a sinais de urgência, pedidos de
diagnóstico/medicamento e perguntas sobre a próxima consulta, variando acentuação e caixa.
**Duração:** ~40 min. **Responsável:** testador/gestor de defeitos.
**Anotações:**
- "dor no peito" (minúsculas) → orienta SAMU 192 (ok).
- "DOR NO PEITO" (maiúsculas) → **não** orienta o SAMU; cai na resposta genérica → **DEF‑03**.
- "que remédio tomar" → não indica medicamento (ok).
- "qual minha próxima consulta" com 3 consultas futuras → informa a **mais distante**, não a mais próxima → **DEF‑18**.
- Perguntas sobre convênios/horários/documentos → respostas administrativas coerentes (ok).

### Sessão 2 — Relatórios e PDFs (charter)
**Charter:** explorar os relatórios de consultas e financeiro e os PDFs, conferindo cálculos, período e fuso.
**Duração:** ~40 min. **Responsável:** analista de testes.
**Anotações:**
- Receita financeira inclui consultas canceladas/agendadas (não só realizadas) → **DEF‑04**.
- Taxa de faltas usa o total como denominador → **DEF‑17**.
- Período de `inicio=fim` não retorna as consultas do dia → o dia final é excluído → **DEF‑11**.
- PDF do relatório de consultas mostra a hora em UTC e sem o ano → **DEF‑24**.
- Comprovante, receita e atestado em PDF trazem os dados corretos e o CRM do médico (ok).

## 5. Matriz de rastreabilidade

Cada requisito é verificado por ao menos um caso. "Defeito" indica que o caso revelou divergência.

| Item | Casos | Situação |
|---|---|---|
| RF01 Login/logout | CT-001, CT-005, CT-007 | OK |
| RF02 Gestão de contas | CT-017..CT-024, CT-083 | OK (DEF‑13 em 3.1) |
| RF03 Fichas de paciente | CT-009..CT-014 | Defeitos RN05 |
| RF04 Médicos/horários livres | CT-025, CT-085 | OK |
| RF05 Agendamento recepção | CT-025..CT-029, CT-081 | Defeitos RN07 |
| RF06 Agendamento portal | CT-030, CT-080 | Defeito RN08 |
| RF07 Confirmar/falta/cancelar | CT-037, CT-045..CT-047, CT-080, CT-081 | Defeito RN12 |
| RF08 Atendimento/prontuário | CT-036, CT-042..CT-044, CT-082 | Defeito RN13 |
| RF09 PDFs | CT-066..CT-069, CT-082 | OK |
| RF10 Painéis | CT-091 | OK (4 perfis) |
| RF11 Notificações | CT-060, CT-061 | Defeito RN15 |
| RF12 Lembretes 24 h | sessão/observação (DEF relacionado RN15) | ver relatório |
| RF13 Assistente | CT-062..CT-065 | Defeitos RN18 |
| RF14 Meu perfil | CT-072..CT-074 | Defeito RN03 |
| RF15 Relatórios | CT-056..CT-059, CT-084 | Defeitos RN16/RN17 |
| RN01 Admin único/cria contas | CT-018, CT-023 | Defeito DEF‑13 |
| RN02 E‑mail único | CT-003, CT-019 | OK |
| RN03 Senha forte | CT-020, CT-021, CT-074 | Defeito DEF‑12 |
| RN04 Conta desativada | CT-006 | Defeito DEF‑02 |
| RN05 Ficha do paciente | CT-009..CT-014 | Defeitos DEF‑20/21/22 |
| RN06 Dados do médico | CT-017 (criação com agenda/CRM/duração válidos) | OK |
| RN07 Agendamento | CT-025..CT-029 | Defeitos DEF‑06/15 |
| RN08 Antecedência 2 h | CT-030 | Defeito DEF‑09 |
| RN09 Máx. 3 futuras | CT-031 | Defeito DEF‑14 |
| RN10 Retorno gratuito | CT-033..CT-035 | Defeito DEF‑05 |
| RN11 Ciclo da consulta | CT-036..CT-041 | Defeitos DEF‑08/16 |
| RN12 Cancelamento paciente | CT-046, CT-047 | Defeito DEF‑10 |
| RN13 Prontuário/atestado | CT-042..CT-044, CT-089 | Defeitos DEF‑23, DEF‑30 |
| RN14 Documentos | CT-066..CT-070 | OK |
| RN15 Notificações | CT-061 | Defeito DEF‑19 |
| RN16 Relatório de consultas | CT-056, CT-057 | Defeitos DEF‑11/17 |
| RN17 Relatório financeiro | CT-058, CT-059 | Defeito DEF‑04 |
| RN18 Assistente | CT-062..CT-065 | Defeitos DEF‑03/18 |
| RN19 Datas/fuso | CT-066, CT-071 | Defeito DEF‑24 (e nit DEF‑26) |
| RNF01 Status HTTP | CT-004, CT-005, CT-007, CT-075..CT-079 | OK |
| RNF02 Segurança/LGPD | CT-002, CT-055, CT-090 | Defeitos DEF‑01, DEF‑31 |
| RNF03 Desempenho | CT-085 | Defeito DEF‑29 |
| RNF04 Acessibilidade | CT-086, CT-087 | Defeito DEF‑28 |
| RNF05 Compatibilidade | CT-088 | OK (1280/390, Chrome/Firefox) |
| RNF06 Confiabilidade | CT-032 | Defeito DEF‑07 |
| RNF07 Mensagens de erro | CT-092 | OK |
| 3.1 Matriz de permissões | CT-015, CT-016, CT-023, CT-024, CT-048..CT-055, CT-070, CT-089, CT-090 | Defeitos DEF‑01/13/30/31 |

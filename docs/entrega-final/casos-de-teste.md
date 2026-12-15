# Casos de teste, técnicas e rastreabilidade do MedAgenda

Projeto da disciplina Teste de Software (2026.2). Este documento reúne os casos de teste projetados
para validar o MedAgenda, as técnicas de caixa‑preta aplicadas, os cenários BDD, as sessões de teste
exploratório e a matriz de rastreabilidade. A situação de cada caso é o resultado **real** da execução
da suíte automatizada (ver `docs/resultados/defeitos.md` e os relatórios em `reports/`).

Legenda de situação: **Passou** = o sistema se comportou conforme a especificação; **Falhou** = o sistema
divergiu da especificação (o caso revelou o defeito indicado); **Bloqueado** = não deu para executar. Nenhum
caso ficou bloqueado. A coluna Evidência aponta o arquivo do teste em `tests/`.

**Data da execução:** 14/12/2026, numa rodada local (macOS com Docker Desktop) e no pipeline do GitHub Actions
(Ubuntu), sempre com o seed restaurado antes de cada frente de testes.

**Modelo 7.1:** cada linha resume um caso no modelo da seção 7.1 do enunciado (ID, requisito, técnica, título,
resultado esperado, resultado obtido, situação e evidência). As pré-condições e os passos de cada caso estão no
próprio teste automatizado indicado em Evidência: cada teste monta os seus dados pela API (paciente, médico,
consulta) e calcula as datas no fuso de Brasília na hora de rodar. Quando o caso falha, o relatório de defeito
(issue com o mesmo número do DEF) traz os passos completos para reproduzir à mão.

## 1. Técnicas de projeto aplicadas

| Técnica | Onde foi aplicada |
|---|---|
| Partição de equivalência | CPF e telefone válidos/ inválidos (RN05); ações por perfil (3.1); tipos de mensagem do assistente (RN18); dia dentro/fora da agenda (RN07); status da consulta no lembrete (RN15); busca por nome ou CPF (RF03); fuso do navegador (RN19) |
| Análise de valor limite | Senha de 7 e 8 caracteres (RN03); nome de 3, 120 e 121 caracteres (RN05); valor zero e duração fora da lista (RN06); atestado 0, 15, 2,5 e negativo (RN13); antecedência de 2 h dos dois lados (RN08) e 24 h (RN12); limite de 3 consultas futuras (RN09); início + duração no fim do bloco (RN07); 30º e 31º dia do retorno (RN10); dia inicial/final do período (RN16); período de 1 ano (RN17) |
| Tabela de decisão | Matriz de permissões por perfil (3.1, incluindo CT‑144 a CT‑159); retorno gratuito (RN10: primeira×retorno, mesmo médico×outro médico, consulta anterior realizada ou não, dentro/fora de 30 dias) |
| Transição de estados | Ciclo de vida da consulta (RN11): caminho válido e transições proibidas a partir de Realizada, Cancelada, Faltou e Em atendimento |
| Suposição de erro | ID malformado na URL; duplo clique/duplo envio (RNF06); e‑mail com maiúsculas; urgência sem acento, em maiúsculas e com a inicial maiúscula; JSON malformado; tipo errado e lista no lugar de data (RNF01); operador `$ne` no filtro (RNF02) |
| Teste exploratório | Duas sessões com charter (seção 4): assistente virtual; relatórios e PDFs |

## 2. Casos de teste

### 2.1 Autenticação e sessão (RF01, RN02, RN04, RNF01, RNF02)

| ID | Req. | Técnica | Título | Resultado esperado | Resultado obtido | Situação | Evidência |
|---|---|---|---|---|---|---|---|
| CT-001 | RF01 | — | Login com e‑mail e senha válidos | 200, retorna token JWT e perfil | Igual ao esperado | Passou | tests/api/auth |
| CT-002 | RNF02 | — | Resposta do login não traz hash de senha | Sem campo `senhaHash` | Igual ao esperado | Passou | tests/api/auth |
| CT-003 | RN02 | Partição | Login com e‑mail em maiúsculas | 200 (e‑mail case‑insensitive) | Igual ao esperado | Passou | tests/api/auth |
| CT-004 | RNF01 | Suposição de erro | Login sem a senha | 400 | Igual ao esperado | Passou | tests/api/auth |
| CT-005 | RNF01 | — | Login com senha errada | 401 | Igual ao esperado | Passou | tests/api/auth |
| CT-006 | RN04 | — | Login de conta **desativada** (pedro.santos) | 401 (bloqueado) | 200 com token | **Falhou → DEF‑02** | tests/api/auth |
| CT-007 | RNF01 | — | Rota protegida sem token | 401 | Igual ao esperado | Passou | tests/api/auth |
| CT-008 | RNF01 | — | Token inválido | 401 | Igual ao esperado | Passou | tests/api/auth |

### 2.2 Fichas de paciente (RF03, RN05, 3.1)

| ID | Req. | Técnica | Título | Resultado esperado | Resultado obtido | Situação | Evidência |
|---|---|---|---|---|---|---|---|
| CT-009 | RN05 | Partição | Cadastro de paciente válido | 201 | Igual ao esperado | Passou | tests/api/pacientes |
| CT-010 | RN05 | Valor limite | Nome com menos de 3 caracteres | 400 | Igual ao esperado | Passou | tests/api/pacientes |
| CT-011 | RN05 | Partição | Telefone fora do formato | 400 | Igual ao esperado | Passou | tests/api/pacientes |
| CT-012 | RN05 | Partição | CPF inválido (111.111.111-11, todos os dígitos iguais) | 400 (recusado) | 201 | **Falhou → DEF‑20** | tests/api/pacientes |
| CT-013 | RN05 | — | CPF duplicado entre pacientes | 409 (recusado) | 201 | **Falhou → DEF‑21** | tests/api/pacientes |
| CT-014 | RN05 | Valor limite | Data de nascimento no futuro | 400 (recusado) | 201 | **Falhou → DEF‑22** | tests/api/pacientes |
| CT-015 | 3.1 | Tabela de decisão | Paciente tenta listar todas as fichas | 403 | Igual ao esperado | Passou | tests/api/pacientes |
| CT-016 | 3.1 | Tabela de decisão | Paciente tenta cadastrar ficha | 403 | Igual ao esperado | Passou | tests/api/pacientes |

### 2.3 Contas de acesso (RF02, RN01–RN04, 3.1)

| ID | Req. | Técnica | Título | Resultado esperado | Resultado obtido | Situação | Evidência |
|---|---|---|---|---|---|---|---|
| CT-017 | RF02/RN01 | — | Admin cria conta de médico | 201 | Igual ao esperado | Passou | tests/api/usuarios |
| CT-018 | RN01 | Partição | Criar outro administrador | 400 (recusado) | Igual ao esperado | Passou | tests/api/usuarios |
| CT-019 | RN02 | — | E‑mail duplicado (caixa diferente) | 409 | Igual ao esperado | Passou | tests/api/usuarios |
| CT-020 | RN03 | Valor limite | Senha fraca na criação | 400 | Igual ao esperado | Passou | tests/api/usuarios |
| CT-021 | RN03 | — | Admin redefine senha com senha fraca | 400 | Igual ao esperado | Passou | tests/api/usuarios |
| CT-022 | RN04 | — | Admin desativa a própria conta | 422 (recusado) | Igual ao esperado | Passou | tests/api/usuarios |
| CT-023 | RN01/3.1 | Tabela de decisão | Secretária cria **conta de acesso** de paciente | 403 (só admin) | 201 (conta criada) | **Falhou → DEF‑13** | tests/api/usuarios |
| CT-024 | 3.1 | Tabela de decisão | Paciente lista contas de acesso | 403 | Igual ao esperado | Passou | tests/api/usuarios |

### 2.4 Agendamento (RF04–RF06, RN07–RN09, RNF06)

| ID | Req. | Técnica | Título | Resultado esperado | Resultado obtido | Situação | Evidência |
|---|---|---|---|---|---|---|---|
| CT-025 | RN07 | — | Agendar em horário livre da agenda | 201 | Igual ao esperado | Passou | tests/api/agendamento |
| CT-026 | RN07 | Partição | Agendar em dia fora da agenda (domingo) | 422 | Igual ao esperado | Passou | tests/api/agendamento |
| CT-027 | RN07 | — | Agendar em horário exato já ocupado | 409 | Igual ao esperado | Passou | tests/api/agendamento |
| CT-028 | RN07 | — | Encaixe com sobreposição parcial | 409 (recusado) | 201 (dois pacientes no mesmo horário) | **Falhou → DEF‑06** | tests/api/agendamento |
| CT-029 | RN07 | Valor limite | Encaixe que termina após o fim do bloco | 422 (recusado) | 201 | **Falhou → DEF‑15** | tests/api/agendamento |
| CT-030 | RN08 | Valor limite | Paciente agenda com menos de 2 h (médico de plantão, vale a qualquer hora) | 422 (recusado) | 201 (agendou com menos de 2 h) | **Falhou → DEF‑09** | tests/api/agendamento |
| CT-031 | RN09 | Valor limite | 4ª consulta futura (3 já ativas) | 422 (recusado) | 201 (4ª consulta criada) | **Falhou → DEF‑14** | tests/api/agendamento |
| CT-032 | RNF06 | Suposição de erro | Dois agendamentos idênticos simultâneos | Apenas 1 consulta criada | 2 consultas criadas | **Falhou → DEF‑07** | tests/api/agendamento |

### 2.5 Retorno e cobrança (RN10)

| ID | Req. | Técnica | Título | Resultado esperado | Resultado obtido | Situação | Evidência |
|---|---|---|---|---|---|---|---|
| CT-033 | RN10 | Tabela de decisão | Primeira consulta cobra valor do médico | valor = R$ 200,00 | Igual ao esperado | Passou | tests/api/retorno |
| CT-034 | RN10 | Tabela de decisão | Retorno sem consulta anterior | 422 | Igual ao esperado | Passou | tests/api/retorno |
| CT-035 | RN10 | Tabela de decisão | Retorno após consulta anterior **não realizada** | 422 (recusado) | 201 (retorno aceito) | **Falhou → DEF‑05** | tests/api/retorno |

### 2.6 Ciclo de vida e prontuário (RN11, RN13)

| ID | Req. | Técnica | Título | Resultado esperado | Resultado obtido | Situação | Evidência |
|---|---|---|---|---|---|---|---|
| CT-036 | RN11 | Transição de estados | Agendada → Confirmada → Em atendimento → Realizada | status final Realizada | Igual ao esperado | Passou | tests/api/ciclo |
| CT-037 | RN11 | Transição de estados | Confirmar consulta que não está Agendada | 422 | Igual ao esperado | Passou | tests/api/ciclo |
| CT-038 | RN11 | Transição de estados | Iniciar atendimento sem estar Confirmada | 422 | Igual ao esperado | Passou | tests/api/ciclo |
| CT-039 | RN11 | Transição de estados | Finalizar sem prontuário com diagnóstico | 422 | Igual ao esperado | Passou | tests/api/ciclo |
| CT-040 | RN11 | Transição de estados | Cancelar consulta já Realizada (estado final) | 422 (recusado) | 200 (cancelou a realizada) | **Falhou → DEF‑08** | tests/api/ciclo |
| CT-041 | RN11 | Transição de estados | Médico inicia atendimento de consulta de outro dia | 422 (recusado) | 200 (atendimento iniciado) | **Falhou → DEF‑16** | tests/api/ciclo |
| CT-042 | RN13 | — | Prontuário fora do atendimento | 422 | Igual ao esperado | Passou | tests/api/ciclo |
| CT-043 | RN13 | Valor limite | Atestado com mais de 15 dias | 400 | Igual ao esperado | Passou | tests/api/ciclo |
| CT-044 | RN13 | Valor limite | Atestado com dias negativos | 400 (recusado) | 200 | **Falhou → DEF‑23** | tests/api/ciclo |

### 2.7 Cancelamento (RN12)

| ID | Req. | Técnica | Título | Resultado esperado | Resultado obtido | Situação | Evidência |
|---|---|---|---|---|---|---|---|
| CT-045 | RN12 | — | Recepção cancela a qualquer momento | 200 | Igual ao esperado | Passou | tests/api/cancelamento |
| CT-046 | RN12 | Valor limite | Paciente cancela com mais de 24 h | 200 | Igual ao esperado | Passou | tests/api/cancelamento |
| CT-047 | RN12 | Valor limite | Paciente cancela com menos de 24 h | 422 (recusado) | 200 (cancelou com menos de 24 h) | **Falhou → DEF‑10** | tests/api/cancelamento |

### 2.8 Permissões e controle de acesso (3.1, RNF02)

| ID | Req. | Técnica | Título | Resultado esperado | Resultado obtido | Situação | Evidência |
|---|---|---|---|---|---|---|---|
| CT-048 | 3.1 | Tabela de decisão | Médico cria contas de acesso | 403 | Igual ao esperado | Passou | tests/api/permissoes |
| CT-049 | 3.1 | Tabela de decisão | Médico acessa relatório financeiro | 403 | Igual ao esperado | Passou | tests/api/permissoes |
| CT-050 | 3.1 | Tabela de decisão | Secretária acessa relatório financeiro | 403 | Igual ao esperado | Passou | tests/api/permissoes |
| CT-051 | 3.1 | Tabela de decisão | Paciente acessa relatório de consultas | 403 | Igual ao esperado | Passou | tests/api/permissoes |
| CT-052 | 3.1 | Tabela de decisão | Médico confirma consulta | 403 | Igual ao esperado | Passou | tests/api/permissoes |
| CT-053 | 3.1 | — | Médico vê detalhe de consulta de outro médico | 403 | Igual ao esperado | Passou | tests/api/permissoes |
| CT-054 | 3.1 | — | Paciente vê detalhe de consulta de outro paciente | 403 | Igual ao esperado | Passou | tests/api/permissoes |
| CT-055 | RNF02/3.1 | Suposição de erro | Paciente lista consultas de outro via `?pacienteId` | 403 ou só as próprias | 200 com consultas, nome e CPF de outro paciente | **Falhou → DEF‑01** | tests/api/permissoes |

### 2.9 Relatórios (RN16, RN17)

| ID | Req. | Técnica | Título | Resultado esperado | Resultado obtido | Situação | Evidência |
|---|---|---|---|---|---|---|---|
| CT-056 | RN16 | — | Taxa de faltas = faltas ÷ (realizadas + faltas) | 0,333 para 2 realiz. e 1 falta | 0,25 (dividiu pelo total) | **Falhou → DEF‑17** | tests/api/relatorios |
| CT-057 | RN16 | Valor limite | Consulta no dia final do período é contabilizada | total ≥ 1 | total = 0 | **Falhou → DEF‑11** | tests/api/relatorios |
| CT-058 | RN17 | — | Receita soma apenas consultas realizadas | receita = R$ 200,00; 2 atend. | 4 atendimentos em vez de 2 (soma as não realizadas) | **Falhou → DEF‑04** | tests/api/relatorios |
| CT-059 | 3.1/RN17 | Tabela de decisão | Relatório financeiro exige admin | 403 para secretária | Igual ao esperado | Passou | tests/api/relatorios |

### 2.10 Notificações (RF11, RN15)

| ID | Req. | Técnica | Título | Resultado esperado | Resultado obtido | Situação | Evidência |
|---|---|---|---|---|---|---|---|
| CT-060 | RF11 | — | Contagem de não lidas no sino | número > 0 exposto | Igual ao esperado | Passou | tests/api/notificacoes |
| CT-061 | RN15 | — | "Marcar todas como lidas" zera a contagem | contagem = 0 | sobram não lidas (marca só 10) | **Falhou → DEF‑19** | tests/api/notificacoes |

### 2.11 Assistente virtual (RN18)

| ID | Req. | Técnica | Título | Resultado esperado | Resultado obtido | Situação | Evidência |
|---|---|---|---|---|---|---|---|
| CT-062 | RN18 | Partição | Urgência em minúsculas ("dor no peito") | orienta ligar 192 | Igual ao esperado | Passou | tests/api/assistente |
| CT-063 | RN18 | Partição/Suposição de erro | Urgência em MAIÚSCULAS | orienta ligar 192 | resposta genérica, sem o 192 | **Falhou → DEF‑03** | tests/api/assistente |
| CT-064 | RN18 | Partição | Pergunta sobre medicamento | não indica diagnóstico/remédio | Igual ao esperado | Passou | tests/api/assistente |
| CT-065 | RN18 | — | "Qual minha próxima consulta?" | retorna a mais próxima no tempo | informou a consulta mais distante | **Falhou → DEF‑18** | tests/api/assistente |

### 2.12 Documentos em PDF (RF09, RN14, RN19)

| ID | Req. | Técnica | Título | Resultado esperado | Resultado obtido | Situação | Evidência |
|---|---|---|---|---|---|---|---|
| CT-066 | RN14/RN19 | — | Comprovante traz paciente, clínica e data (Brasília) | PDF com os dados | Igual ao esperado | Passou | tests/api/pdf |
| CT-067 | RN14 | — | Receita de consulta realizada traz medicamento e CRM | PDF com medicamento + CRM | Igual ao esperado | Passou | tests/api/pdf |
| CT-068 | RN14 | — | Receita de consulta sem prescrição | 404 | Igual ao esperado | Passou | tests/api/pdf |
| CT-069 | RN14 | — | Atestado de consulta realizada com afastamento | PDF emitido | Igual ao esperado | Passou | tests/api/pdf |
| CT-070 | RN14/3.1 | Tabela de decisão | Secretária baixa documento clínico | 403 | Igual ao esperado | Passou | tests/api/pdf |
| CT-071 | RN19 | — | Relatório de consultas em PDF: hora no fuso de Brasília e com ano | dd/mm/aaaa hh:mm (Brasília) | hora em UTC e sem o ano (ex.: 09/12 12:00) | **Falhou → DEF‑24** | tests/api/relatorios |

### 2.13 Meu perfil (RF14, RN03)

| ID | Req. | Técnica | Título | Resultado esperado | Resultado obtido | Situação | Evidência |
|---|---|---|---|---|---|---|---|
| CT-072 | RF14 | — | Usuário altera o próprio nome | 200 | Igual ao esperado | Passou | tests/api/perfil |
| CT-073 | RN03 | — | Troca de senha com senha atual errada | 400 | Igual ao esperado | Passou | tests/api/perfil |
| CT-074 | RN03 | Valor limite | Troca para senha fraca | 400 (recusado) | 204 (aceitou a senha fraca) | **Falhou → DEF‑12** | tests/api/perfil |

### 2.14 Padrão HTTP (RNF01)

| ID | Req. | Técnica | Título | Resultado esperado | Resultado obtido | Situação | Evidência |
|---|---|---|---|---|---|---|---|
| CT-075 | RNF01 | Suposição de erro | Identificador malformado | 404 | Igual ao esperado | Passou | tests/api/httpstatus |
| CT-076 | RNF01 | — | Recurso inexistente (id válido) | 404 | Igual ao esperado | Passou | tests/api/httpstatus |
| CT-077 | RNF01 | — | Rota inexistente | 404 | Igual ao esperado | Passou | tests/api/httpstatus |
| CT-078 | RNF01 | Suposição de erro | JSON malformado no corpo | 400 | Igual ao esperado | Passou | tests/api/httpstatus |
| CT-079 | RNF01 | — | Criação de recurso | 201 | Igual ao esperado | Passou | tests/api/httpstatus |

### 2.15 Fluxos de interface (E2E) e não funcionais

| ID | Req. | Técnica | Título | Resultado esperado | Resultado obtido | Situação | Evidência |
|---|---|---|---|---|---|---|---|
| CT-080 | RF06/RF07 | — | E2E: paciente agenda e cancela (portal) | fluxo completo pela UI | Igual ao esperado | Passou | tests/e2e |
| CT-081 | RF05/RF07 | — | E2E: recepção agenda e confirma | fluxo completo pela UI | Igual ao esperado | Passou | tests/e2e |
| CT-082 | RF08/RF09 | — | E2E: médico atende e emite receita | atendimento + PDF | Igual ao esperado | Passou | tests/e2e |
| CT-083 | RF02 | — | E2E: administrador cria uma conta | conta criada e listada | Igual ao esperado | Passou | tests/e2e |
| CT-084 | RF15 | — | E2E: exportação de relatório em PDF | download do PDF | Igual ao esperado | Passou | tests/e2e |
| CT-085 | RNF03 | — | Desempenho: horários livres e agenda do dia (50 VUs) | p95 < 800 ms, erro < 1% | no CI: p95 = 133,14 ms e 0% de erros (na execução anterior do CI, 183,73 ms) | Passou no CI (no Mac deu p95 ≈ 8,5 s; o DEF‑29 ficou como não reproduzível) | tests/carga |
| CT-086 | RNF04 | — | Acessibilidade (axe) nas telas de login, agendamento, notificações e assistente | WCAG 2.1 AA, sem violações sérias | `button-name` (crítica) em 3 telas | **Falhou → DEF‑28** (3 telas com `button-name`; login 0) | tests/a11y |
| CT-087 | RNF04 | — | Navegação só por teclado na tela de login | campos e envio acessíveis | Igual ao esperado | Passou | tests/a11y |
| CT-088 | RNF05 | — | Interface em 1280 px e 390 px (Chrome/Firefox) | layout utilizável | Igual ao esperado | Passou (os testes E2E rodam nas 3 configurações; as falhas, DEF‑33, DEF‑34, DEF‑35 e DEF‑39, acontecem iguais nas três) | tests/e2e |

> Situação de CT‑080 a CT‑088 preenchida a partir dos relatórios reais de Playwright, axe e k6 (ver seção 5 do relatório final e `docs/evidencias/`). Os 5 fluxos obrigatórios passaram nas 3 configurações. k6: RNF03 atendido no CI. axe: 1 violação crítica que se repete.

### 2.16 Controle de acesso adicional e painéis (achados da revisão)

| ID | Req. | Técnica | Título | Resultado esperado | Resultado obtido | Situação | Evidência |
|---|---|---|---|---|---|---|---|
| CT-089 | RN13 · 3.1 | Suposição de erro | Médico que não é o da consulta tenta gravar o prontuário | 403 | 200 (prontuário gravado) | **Falhou → DEF‑30** | tests/api/seguranca |
| CT-090 | RNF02 · 3.1 | Suposição de erro | Paciente lista todas as consultas via operador `?pacienteId[$ne]=` | 403/400 ou só as próprias | 200 com as consultas de todos os pacientes | **Falhou → DEF‑31** | tests/api/seguranca |
| CT-091 | RF10 | Partição | Painel inicial de cada perfil (admin, secretária, médico, paciente) | 200 com dados do perfil | Igual ao esperado | Passou (4/4) | tests/api/dashboard |
| CT-092 | RNF07 | — | Erro de validação traz mensagem em português no campo `erro` | 400 com mensagem clara | Igual ao esperado | Passou | tests/api/dashboard |

### 2.17 Casos acrescentados na versão final

Vieram de três fontes: valores limite que faltavam (RN03, RN05, RN06, RN08, RN10, RN13 e RN17), os riscos do
plano que ainda não tinham caso (R10, lembrete para consulta cancelada) e uma varredura da especificação contra
o sistema, perfil por perfil, que achou os DEF‑34 a DEF‑40. As linhas CT‑144 a CT‑159 completam a tabela de
decisão da matriz 3.1.

| ID | Req. | Técnica | Título | Resultado esperado | Resultado obtido | Situação | Evidência |
|---|---|---|---|---|---|---|---|
| CT-093 | RF01 | — | E2E: usuário sai do sistema e as telas protegidas voltam para o login | redireciona para /login | Igual ao esperado | Passou (3/3 configs) | tests/e2e/06 |
| CT-094 | RN15 | — | E2E: contador do sino cai logo depois de marcar uma notificação como lida | contador cai 1 na hora | contador não muda até o F5 | **Falhou → DEF‑33** (3/3 configs) | tests/e2e/06 |
| CT-095 | RF12/RN15 | Partição | Lembrete de consulta **agendada** nas próximas 24 h | 1 lembrete, uma vez só | Igual ao esperado | Passou | tests/api/lembretes |
| CT-096 | RF12/RN15 | Partição | Lembrete de consulta **confirmada** nas próximas 24 h | 1 lembrete, uma vez só | Igual ao esperado | Passou | tests/api/lembretes |
| CT-097 | RN15 | Partição | Lembrete de consulta **cancelada** nas próximas 24 h | nenhum lembrete | 1 lembrete enviado | **Falhou → DEF‑32** | tests/api/lembretes |
| CT-098 | RN07 | Valor limite | Recepção agenda consulta em data e hora passadas | 422 (recusado) | 201 | **Falhou → DEF‑25** | tests/api/agendamento |
| CT-099 | RN08 | Valor limite | Paciente agenda com pouco mais de 2 h (lado válido do limite) | 201 | Igual ao esperado | Passou | tests/api/agendamento |
| CT-100 | RN19 | — | Notificação de consulta agendada traz a data em dd/mm/aaaa hh:mm | "15/12/2026 11:00" | 15/12/2026, 11:00 (com vírgula) | **Falhou → DEF‑26** | tests/api/notificacoes |
| CT-101 | 3.1 | Tabela de decisão | Médico altera o próprio valor de consulta pelo Meu perfil | valor continua R$ 300,00 | valor mudou para R$ 1,00 | **Falhou → DEF‑27** | tests/api/perfil |
| CT-102 | RN17 | — | PDF do relatório financeiro traz os mesmos números da tela | atendimentos, receita e ticket iguais | Igual ao esperado | Passou | tests/api/relatorios |
| CT-103 | RN06 | Partição | Médico com CRM fora do formato "CRM/UF 12345" | 400 | Igual ao esperado | Passou | tests/api/usuarios |
| CT-104 | RN06 | Valor limite | Médico com valor de consulta igual a zero | 400 | Igual ao esperado | Passou | tests/api/usuarios |
| CT-105 | RN06 | Partição | Médico com duração de 25 min (fora de 15, 20, 30, 40 e 60) | 400 | Igual ao esperado | Passou | tests/api/usuarios |
| CT-106 | RN03 | Valor limite | Senha com 7 caracteres (um abaixo do mínimo) | 400 | Igual ao esperado | Passou | tests/api/usuarios |
| CT-107 | RN03 | Valor limite | Senha com exatamente 8 caracteres | 201 | Igual ao esperado | Passou | tests/api/usuarios |
| CT-108 | RN05 | Valor limite | Nome com exatamente 3 caracteres | 201 | Igual ao esperado | Passou | tests/api/pacientes |
| CT-109 | RN05 | Valor limite | Nome com 120 caracteres | 201 | Igual ao esperado | Passou | tests/api/pacientes |
| CT-110 | RN05 | Valor limite | Nome com 121 caracteres | 400 | Igual ao esperado | Passou | tests/api/pacientes |
| CT-111 | RN13 | Valor limite | Atestado de 0 dia | 200 | Igual ao esperado | Passou | tests/api/ciclo |
| CT-112 | RN13 | Valor limite | Atestado de 15 dias | 200 | Igual ao esperado | Passou | tests/api/ciclo |
| CT-113 | RN13 | Partição | Atestado com valor não inteiro (2,5 dias) | 400 | Igual ao esperado | Passou | tests/api/ciclo |
| CT-114 | RNF02 | — | Token de sessão expira em 8 horas | exp − iat = 28.800 s | Igual ao esperado | Passou | tests/api/auth |
| CT-115 | RNF04 | — | Teclado na tela de agendar: Tab alcança médico, data, tipo, motivo e horários; Enter escolhe o horário; Tab chega ao Confirmar | tudo alcançável pelo teclado | Igual ao esperado | Passou | tests/a11y |
| CT-116 | RNF04 | — | Teclado nas notificações: filtro e "Marcar todas como lidas" com Enter | tudo alcançável pelo teclado | Igual ao esperado | Passou | tests/a11y |
| CT-117 | RNF04 | — | Teclado no assistente: pergunta digitada e enviada só pelo teclado | resposta exibida | Igual ao esperado | Passou | tests/a11y |
| CT-118 | 3.1/RNF02 | Tabela de decisão | Secretária abre o detalhe de uma consulta realizada (API) | 200 sem o prontuário | 200 com o prontuário completo | **Falhou → DEF‑34** | tests/api/seguranca |
| CT-119 | 3.1 | Tabela de decisão | Admin abre o detalhe de uma consulta realizada (API) | 200 com o prontuário | Igual ao esperado | Passou | tests/api/seguranca |
| CT-120 | 3.1/RNF02 | Tabela de decisão | E2E: secretária abre uma consulta realizada | tela sem o cartão Prontuário | cartão Prontuário aparece | **Falhou → DEF‑34** (3/3 configs) | tests/e2e/07 |
| CT-121 | RN19 | — | E2E: agenda da recepção mostra a hora da consulta | hora de Brasília (ex.: 14:30) | 3 h a mais (ex.: 17:30) | **Falhou → DEF‑35** (3/3 configs) | tests/e2e/07 |
| CT-122 | RN19 | Partição | E2E: detalhe da consulta com o navegador no fuso de Manaus | término no horário de Brasília (ex.: até 15:30) | "15:00 até 14:30" | **Falhou → DEF‑39** (3/3 configs) | tests/e2e/07 |
| CT-123 | RF03 | Partição | Recepção busca paciente pelo nome | ficha encontrada | Igual ao esperado | Passou | tests/api/pacientes |
| CT-124 | RF03 | Partição | Recepção busca paciente pelo CPF com pontos e traço | ficha encontrada | nenhuma ficha | **Falhou → DEF‑36** | tests/api/pacientes |
| CT-125 | RF03 | Partição | Recepção busca paciente pelo CPF só com os números | ficha encontrada | nenhuma ficha | **Falhou → DEF‑36** | tests/api/pacientes |
| CT-126 | RN17 | Valor limite | Relatório financeiro de um dia só (início = fim) | 1 atendimento | 0 atendimento | **Falhou → DEF‑11** | tests/api/relatorios |
| CT-127 | RN16 | — | Taxa de cancelamento = canceladas ÷ total do período | fórmula da RN16 | Igual ao esperado | Passou | tests/api/relatorios |
| CT-128 | RN17 | Valor limite | Período de exatamente 1 ano (01/01/2025 a 31/12/2025) | 200 | Igual ao esperado | Passou | tests/api/relatorios |
| CT-129 | RN17 | Valor limite | Período de 1 ano e 2 dias (01/01/2025 a 02/01/2026) | 400 (recusado) | 200 | **Falhou → DEF‑37** | tests/api/relatorios |
| CT-130 | RNF01 | Suposição de erro | Agendamento com motivo numérico (tipo errado) | 400 | 500 | **Falhou → DEF‑38** | tests/api/httpstatus |
| CT-131 | RNF01 | Suposição de erro | Relatório com a data enviada como lista (`inicio[]=`) | 400 | 500 | **Falhou → DEF‑38** | tests/api/httpstatus |
| CT-132 | RN18 | Partição/Suposição de erro | Urgência com só a inicial maiúscula ("Dor no peito forte") | orienta ligar 192 | resposta genérica, sem o 192 | **Falhou → DEF‑03** | tests/api/assistente |
| CT-133 | RN11 | Transição de estados | Cancelar de novo uma consulta já Cancelada | 422 (recusado) | 200 | **Falhou → DEF‑08** | tests/api/ciclo |
| CT-134 | RN11 | Transição de estados | Cancelar uma consulta com falta registrada (Faltou) | 422 (recusado) | 200 | **Falhou → DEF‑08** | tests/api/ciclo |
| CT-135 | RN11 | Transição de estados | Cancelar uma consulta Em atendimento | 422 (recusado) | 200 | **Falhou → DEF‑08** | tests/api/ciclo |
| CT-136 | RN10 | Tabela de decisão | Retorno no 10º dia, mesmo médico, consulta anterior realizada | 201, valor R$ 0,00 | Igual ao esperado | Passou | tests/api/retorno |
| CT-137 | RN10 | Tabela de decisão | Retorno com outro médico | 422 | Igual ao esperado | Passou | tests/api/retorno |
| CT-138 | RN10 | Valor limite | Retorno no 31º dia depois da consulta realizada | 422 | Igual ao esperado | Passou | tests/api/retorno |
| CT-139 | RN10 | Valor limite | Retorno no 30º dia, em horário mais tarde que o da consulta realizada (interpretação 9.9) | 201 | 422 | **Falhou → DEF‑40** | tests/api/retorno |
| CT-140 | RN14 | — | Receita e atestado de consulta ainda não realizada | 422 (não emite) | Igual ao esperado | Passou | tests/api/pdf |
| CT-141 | RN07 | — | Horário cancelado volta a ficar livre e é agendado de novo | 201 | Igual ao esperado | Passou | tests/api/agendamento |
| CT-142 | RN15 | — | Avisos de agendamento, confirmação e cancelamento (paciente) e de agendamento e cancelamento (médico) | todos os avisos criados | Igual ao esperado | Passou | tests/api/notificacoes |
| CT-143 | RN15 | — | Aviso ao paciente quando a consulta é realizada | aviso "Atendimento concluído" | Igual ao esperado | Passou | tests/api/notificacoes |
| CT-144 | 3.1 | Tabela de decisão | Médico agenda consulta | 403 | Igual ao esperado | Passou | tests/api/permissoes |
| CT-145 | 3.1 | Tabela de decisão | Paciente confirma consulta | 403 | Igual ao esperado | Passou | tests/api/permissoes |
| CT-146 | 3.1 | Tabela de decisão | Paciente registra falta | 403 | Igual ao esperado | Passou | tests/api/permissoes |
| CT-147 | 3.1 | Tabela de decisão | Médico registra falta | 403 | Igual ao esperado | Passou | tests/api/permissoes |
| CT-148 | 3.1 | Tabela de decisão | Médico cancela consulta | 403 | Igual ao esperado | Passou | tests/api/permissoes |
| CT-149 | 3.1 | Tabela de decisão | Admin inicia atendimento | 403 | Igual ao esperado | Passou | tests/api/permissoes |
| CT-150 | 3.1 | Tabela de decisão | Secretária registra prontuário | 403 | Igual ao esperado | Passou | tests/api/permissoes |
| CT-151 | 3.1 | Tabela de decisão | Paciente registra prontuário | 403 | Igual ao esperado | Passou | tests/api/permissoes |
| CT-152 | 3.1 | Tabela de decisão | Secretária edita conta de acesso | 403 | Igual ao esperado | Passou | tests/api/permissoes |
| CT-153 | 3.1 | Tabela de decisão | Secretária ativa ou desativa conta | 403 | Igual ao esperado | Passou | tests/api/permissoes |
| CT-154 | 3.1 | Tabela de decisão | Médico redefine senha de outra conta | 403 | Igual ao esperado | Passou | tests/api/permissoes |
| CT-155 | 3.1 | Tabela de decisão | Médico cadastra ficha de paciente | 403 | Igual ao esperado | Passou | tests/api/permissoes |
| CT-156 | 3.1 | Tabela de decisão | Médico vê ficha de paciente que não é dele | 403 | Igual ao esperado | Passou | tests/api/permissoes |
| CT-157 | 3.1 | Tabela de decisão | Paciente vê ficha de outro paciente | 403 | Igual ao esperado | Passou | tests/api/permissoes |
| CT-158 | 3.1 | Tabela de decisão | Médico vê ficha de paciente dele | 200 | Igual ao esperado | Passou | tests/api/permissoes |
| CT-159 | 3.1 | Tabela de decisão | Paciente vê a própria ficha (Meu perfil) | 200 | Igual ao esperado | Passou | tests/api/permissoes |

## 3. Cenários BDD (Gherkin em português)

Arquivo `tests/bdd/features/agendamento.feature`, executável com Cucumber.js (`npm run test:bdd`).
Cobre três regras, com um **Esquema do Cenário**:

- **RN09** (Esquema do Cenário): limite de 3 consultas futuras ativas, com exemplos para 2 (aceita) e 3 (recusada).
- **RN08**: paciente agenda pelo portal com menos de 2 horas de antecedência (deve recusar).
- **RN12**: paciente tenta cancelar com menos de 24 horas (deve recusar).

Resultado: 1 cenário passou (RN09 com 2 ativas) e 3 reproduzem defeitos (DEF‑14, DEF‑09 e DEF‑10). Os
cenários de RN08 e RN12 usam um médico criado pelo próprio teste, com agenda o dia todo, então rodam em
qualquer dia e hora (na primeira versão eles eram pulados à noite e no fim de semana).

## 4. Sessões de teste exploratório

### Sessão 1: assistente virtual (charter)
**Charter:** explorar o assistente virtual buscando respostas incorretas a sinais de urgência, pedidos de
diagnóstico/medicamento e perguntas sobre a próxima consulta, variando acentuação e caixa.
**Duração:** ~40 min. **Responsável:** testador/gestor de defeitos.
**Anotações:**
- "dor no peito" (minúsculas) → orienta SAMU 192 (ok).
- "DOR NO PEITO" (maiúsculas) → **não** orienta o SAMU; cai na resposta genérica → **DEF‑03**.
- "que remédio tomar" → não indica medicamento (ok).
- "qual minha próxima consulta" com 3 consultas futuras → informa a **mais distante**, não a mais próxima → **DEF‑18**.
- Perguntas sobre convênios/horários/documentos → respostas administrativas coerentes (ok).

### Sessão 2: relatórios e PDFs (charter)
**Charter:** explorar os relatórios de consultas e financeiro e os PDFs, conferindo cálculos, período e fuso.
**Duração:** ~40 min. **Responsável:** analista de testes.
**Anotações:**
- Receita financeira inclui consultas canceladas/agendadas (não só realizadas) → **DEF‑04**.
- Taxa de faltas usa o total como denominador → **DEF‑17**.
- Período de `inicio=fim` não retorna as consultas do dia → o dia final é excluído → **DEF‑11**.
- PDF do relatório de consultas mostra a hora em UTC e sem o ano → **DEF‑24**.
- Comprovante, receita e atestado em PDF trazem os dados corretos e o CRM do médico (ok).

## 5. Matriz de rastreabilidade

Cada requisito é verificado por ao menos um caso. "Defeito" indica que algum caso revelou divergência.

| Item | Casos | Situação |
|---|---|---|
| RF01 Login/logout | CT-001, CT-005, CT-007, CT-093 | OK |
| RF02 Gestão de contas | CT-017..CT-024, CT-083, CT-152..CT-154 | OK (DEF‑13 em 3.1) |
| RF03 Fichas de paciente | CT-009..CT-014, CT-123..CT-125 | Defeitos RN05 e DEF‑36 (busca por CPF) |
| RF04 Médicos/horários livres | CT-025, CT-085 | OK |
| RF05 Agendamento recepção | CT-025..CT-029, CT-081, CT-098, CT-141 | Defeitos RN07 |
| RF06 Agendamento portal | CT-030, CT-080, CT-099 | Defeito RN08 |
| RF07 Confirmar/falta/cancelar | CT-037, CT-045..CT-047, CT-080, CT-081, CT-133..CT-135 | Defeitos RN11 e RN12 |
| RF08 Atendimento/prontuário | CT-036, CT-042..CT-044, CT-082, CT-111..CT-113 | Defeito RN13 |
| RF09 PDFs | CT-066..CT-069, CT-082, CT-140 | OK |
| RF10 Painéis | CT-091 | OK (4 perfis) |
| RF11 Notificações | CT-060, CT-061, CT-094 | Defeitos RN15 |
| RF12 Lembretes 24 h | CT-095..CT-097 | Defeito DEF‑32 |
| RF13 Assistente | CT-062..CT-065, CT-132 | Defeitos RN18 |
| RF14 Meu perfil | CT-072..CT-074, CT-101 | Defeitos DEF‑12 e DEF‑27 |
| RF15 Relatórios | CT-056..CT-059, CT-084, CT-102, CT-126..CT-129 | Defeitos RN16/RN17 |
| RN01 Admin único/cria contas | CT-018, CT-023 | Defeito DEF‑13 |
| RN02 E‑mail único | CT-003, CT-019 | OK |
| RN03 Senha forte | CT-020, CT-021, CT-074, CT-106, CT-107 | Defeito DEF‑12 |
| RN04 Conta desativada | CT-006, CT-022 | Defeito DEF‑02 |
| RN05 Ficha do paciente | CT-009..CT-014, CT-108..CT-110 | Defeitos DEF‑20/21/22 |
| RN06 Dados do médico | CT-017, CT-103..CT-105 | OK |
| RN07 Agendamento | CT-025..CT-029, CT-098, CT-141 | Defeitos DEF‑06/15/25 |
| RN08 Antecedência 2 h | CT-030, CT-099 | Defeito DEF‑09 |
| RN09 Máx. 3 futuras | CT-031 | Defeito DEF‑14 |
| RN10 Retorno gratuito | CT-033..CT-035, CT-136..CT-139 | Defeitos DEF‑05 e DEF‑40 |
| RN11 Ciclo da consulta | CT-036..CT-041, CT-133..CT-135 | Defeitos DEF‑08/16 |
| RN12 Cancelamento paciente | CT-046, CT-047 | Defeito DEF‑10 |
| RN13 Prontuário/atestado | CT-042..CT-044, CT-089, CT-111..CT-113 | Defeitos DEF‑23, DEF‑30 |
| RN14 Documentos | CT-066..CT-070, CT-140 | OK |
| RN15 Notificações | CT-061, CT-094..CT-097, CT-142, CT-143 | Defeitos DEF‑19, DEF‑32 e DEF‑33 |
| RN16 Relatório de consultas | CT-056, CT-057, CT-127 | Defeitos DEF‑11/17 |
| RN17 Relatório financeiro | CT-058, CT-059, CT-102, CT-126, CT-128, CT-129 | Defeitos DEF‑04, DEF‑11 e DEF‑37 |
| RN18 Assistente | CT-062..CT-065, CT-132 | Defeitos DEF‑03/18 |
| RN19 Datas/fuso | CT-066, CT-071, CT-100, CT-121, CT-122 | Defeitos DEF‑24, DEF‑26, DEF‑35 e DEF‑39 |
| RNF01 Status HTTP | CT-004, CT-005, CT-007, CT-008, CT-075..CT-079, CT-130, CT-131 | Defeito DEF‑38 |
| RNF02 Segurança/LGPD | CT-002, CT-055, CT-090, CT-114, CT-118, CT-120 | Defeitos DEF‑01, DEF‑31 e DEF‑34 |
| RNF03 Desempenho | CT-085 | OK no CI (DEF‑29 não reproduzível) |
| RNF04 Acessibilidade | CT-086, CT-087, CT-115..CT-117 | Defeito DEF‑28 |
| RNF05 Compatibilidade | CT-088 | OK (1280/390, Chrome/Firefox) |
| RNF06 Confiabilidade | CT-032 | Defeito DEF‑07 |
| RNF07 Mensagens de erro | CT-092 | OK |
| 3.1 Matriz de permissões | CT-015, CT-016, CT-023, CT-024, CT-048..CT-055, CT-070, CT-089, CT-090, CT-101, CT-118..CT-120, CT-144..CT-159 | Defeitos DEF‑01/13/27/30/31/34 |

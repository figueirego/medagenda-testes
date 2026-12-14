# Relatório final e parecer de validação do MedAgenda

Disciplina Teste de Software (2026.2), Ciências da Computação, Unifacisa. Prof. Bruno Rafael Araújo Vasconcelos.
Equipe de qualidade: João Matheus de Figueirêdo Tavares, Pedro Henrique de Paula Cabral, Gabriel Arthur Gomes dos Santos e Saniel Martins Nóbrega.

## 1. Introdução e resumo executivo

Validamos o sistema MedAgenda (React, Node.js/Express e MongoDB, rodando em Docker) comparando o
comportamento dele com a especificação de requisitos (RF01 a RF15, RN01 a RN19, RNF01 a RNF07 e a matriz de
permissões da seção 3.1). Testamos o sistema do jeito que foi entregue, sem mexer no código da aplicação. Todo
o código que escrevemos fica na pasta `tests/` do repositório.

Testamos login e permissões por perfil, cadastro de pacientes e de contas, agendamento, confirmação, falta e
cancelamento, o ciclo de vida da consulta e o prontuário, retorno e cobrança, os relatórios de consultas e
financeiro, notificações e lembretes, assistente virtual e a emissão de PDFs. Também olhamos os requisitos não
funcionais: códigos HTTP, segurança e LGPD, desempenho, acessibilidade, compatibilidade e confiabilidade.

Resumo dos números da versão final (execução de 14/12/2026, no GitHub Actions e na rodada local):

- 159 casos de teste documentados (CT-001 a CT-159): 112 passaram, 47 falharam e nenhum ficou bloqueado.
  Todos os RF, RN e RNF e a matriz 3.1 têm pelo menos um caso.
- API (Jest + Supertest): 145 testes. 103 passaram e 42 falharam, e cada falha reproduz um defeito registrado.
- Interface (Playwright): 10 testes em 3 configurações (Chromium 1280 px, Chromium 390 px e Firefox 1280 px),
  30 execuções. 18 passaram e 12 falharam (4 defeitos de tela, iguais nas três configurações). Os 5 fluxos
  obrigatórios passaram nas três.
- BDD (Cucumber): 4 cenários. 1 passou e 3 reproduzem defeitos (RN08, RN09 e RN12).
- Acessibilidade (axe e teclado): 8 testes. 5 passaram e 3 falharam, todos pelo mesmo defeito (o sino sem
  nome acessível).
- Desempenho (k6, 50 usuários por 30 s): p95 de 133,14 ms e 0% de erros no CI, dentro da meta do RNF03.
- Defeitos: 40 registrados como issues. 39 estão confirmados e em aberto (6 críticos, 11 altos, 15 médios e 7
  baixos) e 1 ficou como não reproduzível (DEF-29).
- O CI e a rodada local deram exatamente os mesmos números. A suíte ainda foi repetida para medir a
  frequência de cada defeito: foram 4 execuções (o CI, a rodada local e 2 repetições locais, sempre com o seed restaurado) e os 39 defeitos confirmados apareceram em todas: 4 de 4 nos testes de API e de acessibilidade e 12 de 12 nos de interface (4 execuções × 3 configurações de navegador). Os totais foram idênticos nas 4 (detalhe em `docs/evidencias/frequencia.md`).

Parecer, em uma frase: **não recomendamos liberar o MedAgenda** para uso com pacientes reais nesta versão. Há
6 defeitos críticos, 4 deles expondo dados de pacientes, e 11 altos em regras centrais de agenda, cobrança e
ciclo da consulta. Isso contraria o critério de saída do próprio plano (seção 9.5), que pede nenhum defeito
crítico ou alto em aberto. O detalhamento está na seção 8.

## 2. Plano de testes (versão final)

O plano completo está na seção 9 do documento (versão 2.0) e foi seguido aqui. Em resumo, a abordagem que
aplicamos de fato foi:

- Níveis: teste de sistema (caixa-preta na API e na interface) e aceitação (seguindo a rotina dos quatro
  perfis da clínica).
- Técnicas: partição de equivalência, análise de valor limite, tabela de decisão e transição de estados. Além
  dessas, usamos suposição de erro e duas sessões exploratórias (ver `casos-de-teste.md`).
- Ferramentas: Jest + Supertest na API, Playwright com Page Objects no E2E e na compatibilidade, Cucumber.js
  no BDD em português, k6 no desempenho, @axe-core/playwright mais teclado na acessibilidade, pdf-parse para
  conferir os PDFs e GitHub Actions (Ubuntu 26.04) no CI.
- Critérios de saída e liberação: 100% dos casos executados com evidência; todos os RF, RN, RNF e a matriz
  3.1 cobertos; e, para liberar, nenhum defeito crítico ou alto em aberto, no máximo 3 médios com contorno, e
  as metas de RNF03 e RNF04 atendidas.

### 2.1 O que mudou desde a Entrega 1 e por quê

| O que mudou | Por quê |
|---|---|
| Saiu do documento o texto de instrução que tinha sobrado do modelo (o parágrafo de apresentação do projeto e o parágrafo sobre o que o grupo entrega). | Foi apontado na correção da Entrega 1. |
| A seção 9.4 Abordagem ganhou o título, que estava grudado no fim do parágrafo de impacto da 9.3. | Apontado na correção. |
| Corrigimos a palavra "Cobre" na frase sobre transição de estados (9.4), que estava com um "o" a mais. | Erro de digitação apontado na correção. |
| A entrega passou a ser o link do documento (e não de uma pasta), com acesso de Editor ou Comentarista para o professor, e os quatro integrantes enviam o link no Canvas. | Apontado na correção: a Entrega 1 foi enviada como link de pasta e só por um integrante. |
| A matriz de riscos saiu de dentro da 9.2 (Escopo) e foi para a 9.3 (Análise de riscos). A 9.5 virou título de seção, o sobrenome "Cabral" ganhou a inicial maiúscula na capa e títulos vazios que apareciam no sumário viraram texto comum. | Erros de formatação que achamos ao revisar o documento para a versão final. |
| A seção 9 virou a versão final do plano (2.0, de 15/12/2026). As referências saíram da antiga seção 10 e foram para o fim do documento, completas, com título e URL. | O enunciado pede o documento da Primeira Entrega atualizado e as referências completas. |
| Dados de teste (9.6): os testes criam um "médico de plantão", com agenda de domingo a sábado das 00:00 às 23:59, para as regras que dependem do relógio (RN08, RN11, RN12 e RN15). | Na primeira rodada, os casos de RN08 e RN12 só achavam horário livre perto de agora em horário comercial. À noite e no fim de semana o teste de API passava sem conferir nada e o BDD ficava como "pulado". O plano e o enunciado pedem testes que funcionem em qualquer dia. |
| O seed passou a rodar antes de cada frente da suíte (API, BDD, E2E e acessibilidade), e não só no começo. | As frentes usam as mesmas contas do seed (as notificações da Ana, por exemplo) e uma frente mudava o estado que a outra esperava. |
| Os casos de RN10, RN16 e RN17 usam consultas realizadas em dias passados. | O plano previa realizar uma consulta "hoje", mas assim não dá para testar o 10º, o 30º e o 31º dia do retorno nem os períodos dos relatórios. A limitação desse caminho está na seção 9. |
| A navegação por teclado (RNF04), que o plano previa manual, virou teste automatizado nas quatro telas. A varredura do axe passou a reprovar o teste quando encontra violação. | Assim ela roda igual no CI e em qualquer máquina, e o resultado fica registrado. |
| Os casos de teste foram de 92 (primeira rodada) para 159. Entraram valores limite (senha com 7 e 8 caracteres; nome com 3, 120 e 121; atestado com 0, 15 e 2,5 dias; período de 1 ano), mais linhas da matriz 3.1, a tabela de decisão do RN10, os estados finais do RN11, os avisos do RN15, o RN19 na interface e a busca por CPF do RF03. | Passamos a especificação inteira contra o sistema, regra por regra e perfil por perfil, e cobrimos o que ainda não tinha caso. Daí saíram os defeitos DEF-32 a DEF-40. |
| O DEF-03 passou de Alta para Crítica, e o DEF-29 ficou como Não reproduzível. | DEF-03: a falha vale para qualquer letra maiúscula ("Dor no peito forte"), então é risco ao paciente sem contorno. DEF-29: no CI o p95 deu 183,73 ms e 133,14 ms; os 8,5 s só apareceram no Docker Desktop do Mac. |
| Os relatórios de defeito ganharam Ambiente completo (SO, navegador ou API, perfil), Frequência medida e Evidências. | São campos do modelo 7.2 que estavam incompletos. A frequência vem da repetição da suíte com o seed restaurado, que a seção 9.8 já previa. |

## 3. Casos de teste e matriz de rastreabilidade

Estão em `docs/entrega-final/casos-de-teste.md` (no documento, seção 10): 159 casos (CT-001 a CT-159), cada um
com requisito, técnica, resultado esperado, resultado obtido, situação e evidência, no modelo 7.1. O
documento traz também as técnicas obrigatórias, os cenários BDD (com Esquema do Cenário), as duas sessões
exploratórias com charter e anotações, e a matriz de rastreabilidade, que liga cada requisito aos casos que o
verificam. Pré-condições e passos de cada caso automatizado estão no próprio teste, e os casos que falharam
apontam para a issue do defeito, onde os passos estão escritos por extenso.

## 4. Automação e CI

| Frente | Ferramenta | Pasta | Como executar |
|---|---|---|---|
| API, regras e permissões | Jest + Supertest | `tests/api` (17 arquivos, 145 testes) | `npm run test:api` |
| Interface: 5 fluxos E2E, sessão e sino, datas e prontuário (Page Objects) | Playwright | `tests/e2e` (10 testes, 3 configurações) | `npm run test:e2e` |
| BDD (RN08, RN09, RN12) | Cucumber.js | `tests/bdd` (4 cenários) | `npm run test:bdd` |
| Desempenho (RNF03) | k6 | `tests/carga` | `npm run test:carga` |
| Acessibilidade (RNF04) | axe + teclado | `tests/a11y` (8 testes) | `npm run test:a11y` |
| PDFs (RN14, RN17, RN19) | pdf-parse | `tests/api/pdf.test.js` e `tests/api/relatorios.test.js` | junto do `test:api` |

Cada teste prepara os próprios dados pela API e calcula as datas no fuso de Brasília na hora de rodar
(`tests/support/datas.js`), sem data fixa no código. Para as regras que dependem do relógio, o teste cria um
médico de plantão (`criarMedicoDiaTodo`, em `tests/support/cliente.js`), que sempre tem horário livre perto de
agora. Com isso a suíte funciona em qualquer dia da semana e em qualquer horário. A base da API é
configurável pela variável `API_URL` (padrão `http://localhost:3000`), para rodar igual no CI e na máquina do
professor.

O pipeline está em `.github/workflows/ci.yml` e roda a cada push. Ele sobe o MedAgenda com Docker Compose,
espera o `/api/saude` responder, restaura o seed e roda as frentes em sequência (API, BDD, E2E, acessibilidade
e k6), restaurando o seed antes de cada uma. No fim publica tudo como o artefato `relatorios`: as saídas de
cada frente, os relatórios HTML do Playwright e do axe (com print e trace de cada falha) e o resumo do k6. O
código do sistema fica na pasta `medagenda/` do repositório exatamente como o professor entregou, sem nenhuma
alteração, só para o pipeline conseguir subir o sistema.

Os passos de teste usam `continue-on-error`. As falhas da suíte são os defeitos documentados, então o pipeline
termina e publica os relatórios mesmo com testes vermelhos. O resultado de cada frente fica no log do passo e
no artefato.

Evidência do pipeline: a execução usada neste relatório é a
[run 49400014421](https://github.com/figueirego/medagenda-testes/actions/runs/49400014421) (commit `d4e59b4`,
14/12/2026, das 18:42 às 18:51, horário de Brasília). Tempo de cada frente: API 5 min 14 s, BDD 3 s, E2E
2 min 23 s, acessibilidade 9 s e k6 31 s. As saídas dessa execução estão copiadas em `docs/evidencias/ci/`.

## 5. Resultados da execução

### 5.1 Quando e onde a suíte rodou

| Execução | Quando (horário de Brasília) | Ambiente |
|---|---|---|
| CI, run 49400014421 | 14/12/2026, 18:42 às 18:51 | GitHub Actions, Ubuntu 26.04, Node 20, Chromium e Firefox do Playwright |
| Rodada local | 14/12/2026, 18:50:56 às 18:57:49 | macOS 26 (Apple Silicon) com Docker Desktop; API publicada na porta 3001 (`API_URL=http://localhost:3001`) |
| Repetições locais (2) | 14/12/2026, 18:58:20 às 19:07:23 e 19:07:23 às 19:14:34 | o mesmo da rodada local |

As saídas estão em `docs/evidencias/ci/` e `docs/evidencias/local/`, com o horário de cada rodada.

### 5.2 Resumo por frente

| Frente | Executados | Passou | Falhou | Bloqueado |
|---|---|---|---|---|
| API (Jest + Supertest) | 145 | 103 | 42 | 0 |
| Interface (Playwright, 10 testes × 3 configurações) | 30 | 18 | 12 | 0 |
| BDD (Cucumber) | 4 cenários | 1 | 3 | 0 |
| Acessibilidade (axe + teclado) | 8 | 5 | 3 | 0 |
| Desempenho (k6) | 1 cenário, 3 limites | 3 limites atingidos | 0 | 0 |

Os números foram iguais no CI e na rodada local, teste por teste. Nenhum caso ficou bloqueado: o ambiente
subiu, o seed rodou e o login dos quatro perfis funcionou, que são os critérios de entrada do plano (9.5).

### 5.3 Resultados por requisito

Contagem dos casos de teste (CT) ligados a cada item na matriz de rastreabilidade. Um caso pode valer para
mais de um item.

| Requisito | Casos executados | Passou | Falhou | Bloqueado | Defeitos ligados |
|---|---|---|---|---|---|
| RF01 Login/logout | 4 | 4 | 0 | 0 | - |
| RF02 Gestão de contas | 12 | 11 | 1 | 0 | DEF-13 |
| RF03 Fichas de paciente | 9 | 4 | 5 | 0 | DEF-20, DEF-21, DEF-22, DEF-36 |
| RF04 Médicos/horários livres | 2 | 2 | 0 | 0 | - |
| RF05 Agendamento recepção | 8 | 5 | 3 | 0 | DEF-06, DEF-15, DEF-25 |
| RF06 Agendamento portal | 3 | 2 | 1 | 0 | DEF-09 |
| RF07 Confirmar/falta/cancelar | 9 | 5 | 4 | 0 | DEF-08, DEF-10 |
| RF08 Atendimento/prontuário | 8 | 7 | 1 | 0 | DEF-23 |
| RF09 PDFs | 6 | 6 | 0 | 0 | - |
| RF10 Painéis | 1 | 1 | 0 | 0 | - |
| RF11 Notificações | 3 | 1 | 2 | 0 | DEF-19, DEF-33 |
| RF12 Lembretes 24 h | 3 | 2 | 1 | 0 | DEF-32 |
| RF13 Assistente | 5 | 2 | 3 | 0 | DEF-03, DEF-18 |
| RF14 Meu perfil | 4 | 2 | 2 | 0 | DEF-12, DEF-27 |
| RF15 Relatórios | 10 | 5 | 5 | 0 | DEF-04, DEF-11, DEF-17, DEF-37 |
| RN01 Admin único/cria contas | 2 | 1 | 1 | 0 | DEF-13 |
| RN02 E‑mail único | 2 | 2 | 0 | 0 | - |
| RN03 Senha forte | 5 | 4 | 1 | 0 | DEF-12 |
| RN04 Conta desativada | 2 | 1 | 1 | 0 | DEF-02 |
| RN05 Ficha do paciente | 9 | 6 | 3 | 0 | DEF-20, DEF-21, DEF-22 |
| RN06 Dados do médico | 4 | 4 | 0 | 0 | - |
| RN07 Agendamento | 7 | 4 | 3 | 0 | DEF-06, DEF-15, DEF-25 |
| RN08 Antecedência 2 h | 2 | 1 | 1 | 0 | DEF-09 |
| RN09 Máx. 3 futuras | 1 | 0 | 1 | 0 | DEF-14 |
| RN10 Retorno gratuito | 7 | 5 | 2 | 0 | DEF-05, DEF-40 |
| RN11 Ciclo da consulta | 9 | 4 | 5 | 0 | DEF-08, DEF-16 |
| RN12 Cancelamento paciente | 2 | 1 | 1 | 0 | DEF-10 |
| RN13 Prontuário/atestado | 7 | 5 | 2 | 0 | DEF-23, DEF-30 |
| RN14 Documentos | 6 | 6 | 0 | 0 | - |
| RN15 Notificações | 7 | 4 | 3 | 0 | DEF-19, DEF-32, DEF-33 |
| RN16 Relatório de consultas | 3 | 1 | 2 | 0 | DEF-11, DEF-17 |
| RN17 Relatório financeiro | 6 | 3 | 3 | 0 | DEF-04, DEF-11, DEF-37 |
| RN18 Assistente | 5 | 2 | 3 | 0 | DEF-03, DEF-18 |
| RN19 Datas/fuso | 5 | 1 | 4 | 0 | DEF-24, DEF-26, DEF-35, DEF-39 |
| RNF01 Status HTTP | 11 | 9 | 2 | 0 | DEF-38 |
| RNF02 Segurança/LGPD | 6 | 2 | 4 | 0 | DEF-01, DEF-31, DEF-34 |
| RNF03 Desempenho | 1 | 1 | 0 | 0 | - |
| RNF04 Acessibilidade | 5 | 4 | 1 | 0 | DEF-28 |
| RNF05 Compatibilidade | 1 | 1 | 0 | 0 | - |
| RNF06 Confiabilidade | 1 | 0 | 1 | 0 | DEF-07 |
| RNF07 Mensagens de erro | 1 | 1 | 0 | 0 | - |
| 3.1 Matriz de permissões | 35 | 28 | 7 | 0 | DEF-01, DEF-13, DEF-27, DEF-30, DEF-31, DEF-34 |

Total: 159 casos, 112 passaram, 47 falharam e 0 ficaram bloqueados. No RNF03, o DEF-29 da primeira rodada
ficou como não reproduzível (ver 5.5).

### 5.4 Interface (E2E) e compatibilidade (Playwright)

Os testes usam Page Objects e rodam em três configurações: Chromium 1280 px, Chromium 390 px (mobile) e
Firefox 1280 px.

| Teste | Resultado nas 3 configurações |
|---|---|
| Paciente agenda e cancela (portal) | Passou |
| Recepção agenda e confirma | Passou |
| Médico atende e emite receita (PDF) | Passou (download do `%PDF-` conferido) |
| Administrador cria uma conta | Passou (a conta aparece na lista) |
| Exportação de relatório (PDF) | Passou (download do `%PDF-` conferido) |
| RF01: sair do sistema bloqueia as telas protegidas | Passou |
| RN15: contador do sino cai ao marcar uma notificação como lida | Falhou (DEF-33) |
| RN19: agenda da recepção mostra a hora de Brasília | Falhou (DEF-35: mostra a hora em UTC) |
| RN19: término da consulta no horário de Brasília, com o navegador em Manaus | Falhou (DEF-39) |
| 3.1: secretária não vê o prontuário na tela | Falhou (DEF-34) |

As funcionalidades principais funcionam de ponta a ponta pela interface, em Chromium e Firefox e nas duas
larguras (RNF05). As falhas não dependem do navegador nem da largura: aparecem iguais nas três configurações.
O relatório HTML, com print e trace de cada falha, fica no artefato do CI.

### 5.5 Desempenho (k6, RNF03)

Carga de 50 usuários simultâneos por 30 s nas rotas de horários livres (`GET /medicos/:id/horarios`) e da
agenda do dia (`GET /consultas?data=`), com a conta da secretária:

| Métrica | Medido no CI | Meta (RNF03) | Situação |
|---|---|---|---|
| Erros (`http_req_failed`) | 0,00% | < 1% | Atingiu |
| p95 do tempo de resposta | 133,14 ms | < 800 ms | Atingiu |
| Mediana / máximo | 101,79 ms / 764,66 ms | - | - |
| Requisições / checks aprovados | 14.396 / 100% de 14.394 | - | - |

Na execução anterior do CI o p95 foi 183,73 ms, também dentro da meta. Na Entrega 1 tínhamos medido
p95 de cerca de 8,5 s no Docker Desktop do Mac e registrado o DEF-29, com a ressalva de reconfirmar no
ambiente-alvo. No Linux do CI a meta foi atingida nas duas vezes, então o DEF-29 foi classificado como Não
reproduzível e a issue #29 foi fechada. Saída completa em `docs/evidencias/ci/k6-run.txt`.

### 5.6 Acessibilidade (axe + teclado, RNF04)

| Tela | axe (WCAG 2.1 AA) | Teclado |
|---|---|---|
| Login | 0 violações | Passou (Tab passa por E-mail, Senha e Entrar; Enter envia) |
| Agendar consulta | 1 crítica (`button-name`) | Passou (Tab alcança médico, data, tipo, motivo, horários e Confirmar; Enter escolhe o horário) |
| Notificações | 1 crítica (`button-name`) | Passou (Tab alcança o filtro e "Marcar todas como lidas"; Enter marca) |
| Assistente virtual | 1 crítica (`button-name`) | Passou (pergunta digitada e enviada só pelo teclado recebe resposta) |

A violação é o sino de notificações no cabeçalho (`web/src/Layout.jsx`): o botão só tem um `<svg>` dentro e
não tem `aria-label`, então um leitor de tela não diz o que ele faz (DEF-28). O teste zera as notificações
não lidas antes de varrer, que é o estado mais comum no dia a dia. Com não lidas, o número do contador vira o
nome do botão e esconde o problema.

### 5.7 Resultados por perfil

Testamos cada funcionalidade com os quatro perfis, pela API (matriz 3.1, com 35 casos) e pela interface
(fluxos E2E).

| Perfil | O que passou | Defeitos ligados ao perfil |
|---|---|---|
| Administrador | cria contas, define valor e duração do médico, vê relatórios e painel, emite PDF do financeiro | DEF-04, DEF-11 e DEF-37 (relatórios); DEF-02 (conta desativada continua entrando) |
| Secretária | agenda, confirma, registra falta, cadastra paciente e busca pelo nome, vê o relatório de consultas | DEF-34 (vê o prontuário), DEF-13 (cria conta de acesso), DEF-35 (hora errada na agenda), DEF-36 (busca por CPF), DEF-06, DEF-07 e DEF-25 (agenda) |
| Médico | atende, registra prontuário, emite receita e atestado, vê só os próprios pacientes | DEF-30 (grava prontuário de consulta de outro médico), DEF-16 (inicia em outro dia), DEF-27 (muda o próprio valor) |
| Paciente | agenda e cancela as próprias consultas, recebe notificações e lembretes, usa o assistente | DEF-01 e DEF-31 (vê dados de outros pacientes), DEF-03 (urgência sem SAMU), DEF-09 e DEF-10 (prazos), DEF-32 e DEF-33 (lembrete e sino) |

## 6. Defeitos encontrados

Registramos 40 defeitos, cada um como issue no repositório (DEF-NN corresponde à issue #NN), com os campos do
modelo 7.2. A tabela completa, com severidade, prioridade, causa-raiz e teste, está em
`docs/resultados/defeitos.md`, e os relatórios completos estão em `docs/resultados/issues-criticas-altas.md`
e `docs/resultados/issues-medias-baixas.md` (no documento, Apêndice A).

| Severidade | Confirmados e em aberto | Exemplos |
|---|---|---|
| Crítica | 6 | DEF-01, DEF-02, DEF-03, DEF-30, DEF-31, DEF-34 |
| Alta | 11 | DEF-04 a DEF-13 e DEF-35 |
| Média | 15 | DEF-14 a DEF-22, DEF-24, DEF-25, DEF-28, DEF-32, DEF-33, DEF-36 |
| Baixa | 7 | DEF-23, DEF-26, DEF-27, DEF-37 a DEF-40 |
| Não reproduzível | 1 | DEF-29 (desempenho; ver 5.5) |

Frequência: foram 4 execuções (o CI, a rodada local e 2 repetições locais, sempre com o seed restaurado) e os 39 defeitos confirmados apareceram em todas: 4 de 4 nos testes de API e de acessibilidade e 12 de 12 nos de interface (4 execuções × 3 configurações de navegador). Os totais foram idênticos nas 4 (detalhe em `docs/evidencias/frequencia.md`).

Críticos e altos:

| ID | Req. | Defeito | Severidade |
|---|---|---|---|
| DEF-01 | RNF02 e 3.1 | Paciente acessa consultas e dados (nome, CPF) de outro paciente via `?pacienteId` | Crítica |
| DEF-02 | RN04 | Conta desativada faz login e recebe token | Crítica |
| DEF-03 | RN18 | Urgência escrita com letra maiúscula ("Dor no peito forte") não orienta ligar para o SAMU | Crítica |
| DEF-30 | RN13 e 3.1 | Médico grava o prontuário de uma consulta de outro médico | Crítica |
| DEF-31 | RNF02 e 3.1 | Injeção de operador no filtro (`?pacienteId[$ne]=`) vaza a PII de todos os pacientes | Crítica |
| DEF-34 | 3.1 e RNF02 | Secretária vê o prontuário completo, pela API e pela tela | Crítica |
| DEF-04 | RN17 | Receita do financeiro soma consultas não realizadas | Alta |
| DEF-05 | RN10 | Retorno gratuito sem consulta realizada anterior | Alta |
| DEF-06 | RN07 | Sobreposição parcial de horário aceita (dois pacientes no mesmo horário) | Alta |
| DEF-07 | RNF06 | Dois agendamentos iguais e simultâneos criam duas consultas | Alta |
| DEF-08 | RN11 | Consulta Realizada, Cancelada, Faltou ou Em atendimento pode ser cancelada | Alta |
| DEF-09 | RN08 | Antecedência mínima de 2 min em vez de 2 h | Alta |
| DEF-10 | RN12 | Paciente cancela com até 12 h (a regra é 24 h) | Alta |
| DEF-11 | RN16 e RN17 | Relatórios de consultas e financeiro não incluem o dia final do período | Alta |
| DEF-12 | RN03 | Troca de senha aceita senha fraca | Alta |
| DEF-13 | RN01 e 3.1 | Secretária cria conta de acesso de paciente | Alta |
| DEF-35 | RN19 | Agenda e Minhas consultas mostram a hora em UTC (3 h a mais) | Alta |

Os médios e baixos tratam de limite de consultas (DEF-14), encaixe fora do bloco (DEF-15), início de
atendimento em outro dia (DEF-16), taxa de faltas (DEF-17), "próxima consulta" do assistente (DEF-18),
"marcar todas como lidas" (DEF-19), validação da ficha (DEF-20 a DEF-22), atestado negativo (DEF-23), datas
e fuso (DEF-24, DEF-26 e DEF-39), agendamento no passado (DEF-25), valor da consulta (DEF-27), acessibilidade
(DEF-28), lembretes e sino (DEF-32 e DEF-33), busca por CPF (DEF-36), período do relatório (DEF-37), erro 500
com dado inválido (DEF-38) e o prazo do retorno (DEF-40).

## 7. Testes não funcionais

- **Segurança e privacidade (RNF02, LGPD):** foram os problemas mais graves. O DEF-01 expõe dados de um
  paciente para outro, e o DEF-31 é pior: com `?pacienteId[$ne]=...` um paciente lista todas as consultas e
  a PII de todos os pacientes de uma vez. O DEF-34 mostra o prontuário (diagnóstico, prescrição) para a
  secretária, que pela matriz não pode ver. O DEF-30 deixa um médico gravar o prontuário de uma consulta de
  outro médico, e o DEF-02 deixa uma conta desativada continuar entrando. Do lado bom, as senhas são guardadas
  como hash e não voltam na resposta do login, e o token expira em 8 h (conferido no teste).
- **Códigos HTTP (RNF01):** os códigos 201, 400, 401, 403, 404 e 422 aparecem onde a especificação pede,
  menos em dois dados inválidos que derrubam a rota com 500 (DEF-38).
- **Desempenho (RNF03):** atingido no CI (p95 de 133,14 ms e 0% de erros). Ver 5.5.
- **Acessibilidade (RNF04):** o teclado funcionou nas quatro telas. O axe acusa uma violação crítica
  (`button-name`) em três delas, sempre o sino (DEF-28). Ver 5.6.
- **Compatibilidade (RNF05):** os fluxos passaram em Chromium e Firefox, em 1280 px e em 390 px.
- **Confiabilidade (RNF06):** dois pedidos iguais e simultâneos criam duas consultas (DEF-07).
- **Mensagens de erro (RNF07):** as mensagens de validação vêm em português, no campo `erro` da resposta
  (CT-092).

Também anotamos, como observação fora do escopo de infraestrutura do plano: a sessão não é revalidada quando
a conta é desativada (vale até o token expirar), não há limite de tentativas no login, o `JWT_SECRET` tem um
valor padrão fraco no código e o CORS está liberado para qualquer origem.

## 8. Parecer de validação e riscos remanescentes

**Parecer: não liberar o MedAgenda para uso com pacientes reais nesta versão.**

Conferindo os critérios de saída do plano (9.5):

| Critério | Situação |
|---|---|
| 100% dos casos planejados executados, com status e evidência | Atendido (159 de 159; 0 bloqueados) |
| Todos os RF, RN, RNF e a matriz 3.1 cobertos na matriz de rastreabilidade | Atendido |
| Nenhum defeito crítico ou alto aberto | **Não atendido** (6 críticos e 11 altos) |
| No máximo 3 defeitos médios abertos, com contorno | **Não atendido** (15 médios) |
| RNF03 no k6 (p95 < 800 ms, erro < 1%) | Atendido no CI |
| RNF04 aprovado no axe e no teclado nas 4 telas | **Não atendido** (DEF-28 em 3 telas) |

Justificativa, com base nos riscos para o paciente e na severidade dos defeitos em aberto:

1. Privacidade (LGPD): o DEF-01, o DEF-31 e o DEF-34 expõem dados pessoais e de saúde a quem não deveria
   ver. O DEF-31 entrega a base inteira de pacientes para qualquer paciente logado. É um risco legal e ético
   grave, sem contorno do lado da aplicação.
2. Controle de acesso: o DEF-02 (conta desativada entra), o DEF-13 (secretária cria contas) e o DEF-30
   (médico grava prontuário de consulta de outro médico) furam as permissões previstas.
3. Segurança clínica: o DEF-03 deixa de mandar ligar para o SAMU quando a mensagem tem letra maiúscula, que é
   como as pessoas escrevem. O DEF-35 mostra a hora da consulta 3 h adiantada na agenda e em "Minhas
   consultas", e o paciente pode perder o atendimento.
4. Dinheiro: o DEF-04 (receita contando consultas não realizadas), o DEF-05 (retorno gratuito indevido) e o
   DEF-11 (relatórios sem o último dia) atrapalham o faturamento e o fechamento da clínica.
5. Agenda e atendimento: o DEF-06 e o DEF-07 deixam dois pacientes no mesmo horário; o DEF-08 e o DEF-16
   quebram o ciclo da consulta; o DEF-09 e o DEF-10 afrouxam os prazos de agendamento e de cancelamento.

Riscos que continuam caso a clínica use a versão atual: exposição de dados de pacientes, cobrança errada,
choque de horário na agenda, horário errado na tela e falha em orientar uma urgência. Recomendamos corrigir
pelo menos os críticos e os altos e rodar a suíte de novo antes de qualquer liberação. Ela já reproduz todos
eles e serve de teste de regressão.

## 9. Lições aprendidas

- Testar a API direto, e não só a interface, fez diferença. Os defeitos mais graves (DEF-01, DEF-31, DEF-34)
  só aparecem quando a gente chama a API com o token de um perfil que a tela esconderia.
- Teste que depende do relógio precisa de dados pensados para isso. Na primeira rodada, RN08 e RN12 passavam
  sem conferir nada à noite. Com o médico de plantão, eles reproduzem o DEF-09 e o DEF-10 a qualquer hora.
- Rodar a suíte em outro ambiente muda conclusões. O DEF-29 (p95 de 8,5 s) era do Docker Desktop do Mac, e
  só deu para ver isso porque o pipeline roda o mesmo teste no Linux.
- A interface também precisa ser testada em outro fuso. O DEF-35 e o DEF-39 só aparecem comparando a hora da
  tela com a hora de Brasília, e o Playwright permite trocar o fuso do navegador no teste.
- Uma limitação que fica registrada: para ter consultas realizadas em dias passados (RN10, RN16 e RN17), a
  preparação agenda pela recepção no passado e deixa o médico iniciar o atendimento fora do dia. Isso só
  funciona por causa do DEF-25 e do DEF-16. Quando esses defeitos forem corrigidos, esses testes vão precisar
  de consultas realizadas vindas do seed.
- Partir das técnicas (valor limite, tabela de decisão, transição de estados) levou direto à maioria dos
  defeitos, e conferir os PDFs e as contas dos relatórios por código pegou erros que passam batido no olho.

## 10. Como executar a suíte

O passo a passo completo está no `README.md` do repositório. Resumo:

```bash
# 1. Suba o MedAgenda (código do professor, sem alterações) e restaure o seed
cd medagenda && docker compose up --build -d && docker compose exec api npm run seed && cd ..
# 2. Instale as dependências dos testes e os navegadores do Playwright
npm install && npx playwright install chromium firefox
# 3. Rode as frentes (o seed antes de cada uma deixa o resultado igual ao do CI)
npm run test:api        # Jest + Supertest (API)
npm run test:bdd        # Cucumber (BDD)
npm run test:e2e        # Playwright (interface)
npm run test:a11y       # axe e teclado (acessibilidade)
npm run test:carga      # k6 (desempenho), precisa do k6 instalado
```

A base da API pode ser trocada com `API_URL` (por exemplo, `API_URL=http://localhost:3001 npm run test:api`).

## 11. Conclusão

**O que funcionou.** A suíte automatizada cobre toda a especificação e roda sozinha no GitHub Actions a cada
push, com o mesmo resultado na máquina local. Os 159 casos foram executados e nenhum ficou bloqueado. Os
fluxos principais do MedAgenda funcionam pela interface nos dois navegadores e nas duas larguras, e o
desempenho ficou dentro da meta no CI. Os 39 defeitos confirmados têm teste que os reproduz, issue com os
campos do modelo 7.2 e frequência medida, então servem de regressão para quando o sistema for corrigido.

**Dificuldades.** As regras que dependem do relógio (antecedência de 2 h, cancelamento até 24 h, lembrete
de 24 h, atendimento só no dia) deram mais trabalho, porque os testes precisam funcionar a qualquer hora.
O lembrete exige esperar um ciclo do job de 5 minutos. A medição de desempenho no Docker Desktop do Mac
levou a um falso defeito, que só foi desfeito no CI. E como não podíamos mexer no código, alguns cenários
dependem de caminhos que são defeitos (seção 9).

**Trabalhos futuros.** Rodar a suíte de novo quando os defeitos forem corrigidos e trocar a preparação de
consultas passadas por dados do seed; levar o teste de carga para um ambiente igual ao de produção, com mais
tempo e mais usuários; cobrir as observações de segurança fora do escopo (limite de tentativas no login,
revalidação da sessão, CORS) e repetir a varredura do axe em todas as telas, não só nas quatro do RNF04.

## 12. Referências e links

Projeto e material da disciplina:

- **Repositório do grupo (código dos testes, README e evidências):** https://github.com/figueirego/medagenda-testes
- **Issues com os relatórios de defeito DEF-01 a DEF-40:** https://github.com/figueirego/medagenda-testes/issues
- **Execução do pipeline usada no relatório (GitHub Actions, run 49400014421):** https://github.com/figueirego/medagenda-testes/actions/runs/49400014421
- **Enunciado do projeto, Guia de execução e código do MedAgenda (medagenda.zip):** material do Prof. Bruno Vasconcelos, disponível no Canvas da disciplina (sem endereço público).
- **ISO/IEC/IEEE 29119-3:2021, Software and systems engineering, Software testing, Part 3: Test documentation:** https://www.iso.org/standard/79429.html

Ferramentas e bibliotecas:

- **Docker Compose (documentação):** https://docs.docker.com/compose/
- **Jest, Getting Started:** https://jestjs.io/docs/getting-started
- **Supertest:** https://github.com/forwardemail/supertest
- **Playwright, Getting started:** https://playwright.dev/docs/intro
- **Playwright, Page object models:** https://playwright.dev/docs/pom
- **Playwright, Emulation (fuso horário do navegador com timezoneId):** https://playwright.dev/docs/emulation
- **Playwright, Accessibility testing:** https://playwright.dev/docs/accessibility-testing
- **axe-core (Deque):** https://github.com/dequelabs/axe-core
- **@axe-core/playwright:** https://www.npmjs.com/package/@axe-core/playwright
- **Cucumber.js:** https://github.com/cucumber/cucumber-js
- **Gherkin Reference (palavras-chave em português):** https://cucumber.io/docs/gherkin/reference/
- **Grafana k6, documentação:** https://grafana.com/docs/k6/latest/
- **Grafana k6, Thresholds:** https://grafana.com/docs/k6/latest/using-k6/thresholds/
- **pdf-parse:** https://www.npmjs.com/package/pdf-parse
- **GitHub Actions, documentação:** https://docs.github.com/en/actions
- **actions/upload-artifact:** https://github.com/actions/upload-artifact
- **grafana/setup-k6-action:** https://github.com/grafana/setup-k6-action

Normas e referências técnicas usadas na análise dos defeitos:

- **WCAG 2.1 (W3C):** https://www.w3.org/TR/WCAG21/
- **Lei Geral de Proteção de Dados (Lei nº 13.709/2018):** https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm
- **OWASP API Security Top 10 (2023), API1: Broken Object Level Authorization:** https://owasp.org/API-Security/editions/2023/en/0xa1-broken-object-level-authorization/
- **OWASP Web Security Testing Guide, Testing for NoSQL Injection:** https://owasp.org/www-project-web-security-testing-guide/latest/4-Web_Application_Security_Testing/07-Input_Validation_Testing/05.6-Testing_for_NoSQL_Injection
- **MongoDB, operador $ne:** https://www.mongodb.com/docs/manual/reference/operator/query/ne/
- **MDN, Date.prototype.toISOString() (sempre em UTC):** https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Date/toISOString
- **MDN, Date.prototype.toLocaleString() (opção timeZone):** https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Date/toLocaleString

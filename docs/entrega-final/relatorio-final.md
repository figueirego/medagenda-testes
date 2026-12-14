# Relatório final e parecer de validação — MedAgenda

Disciplina Teste de Software (2026.2) · Ciências da Computação · Unifacisa · Prof. Bruno Rafael Araújo Vasconcelos.
Equipe de qualidade: João Matheus de Figueirêdo Tavares, Pedro Henrique de Paula Cabral, Gabriel Arthur Gomes dos Santos, Saniel Martins Nóbrega.

## 1. Introdução e resumo executivo

Validamos o sistema MedAgenda (React + Node.js/Express + MongoDB, em Docker) contra a especificação de
requisitos (RF01–RF15, RN01–RN19, RNF01–RNF07 e a matriz de permissões 3.1). Testamos o sistema **como foi
entregue**, sem alterar o código da aplicação; todo o código do grupo está em `tests/`.

**O que foi testado:** autenticação e permissões por perfil; cadastro de pacientes e contas; agendamento,
confirmação, falta e cancelamento; ciclo de vida da consulta e prontuário; retorno e cobrança; relatórios de
consultas e financeiro; notificações e assistente virtual; emissão de PDFs; além dos não funcionais de status
HTTP, segurança/LGPD, desempenho e acessibilidade.

**Principais números (execução automatizada de API):**
- 78 casos automatizados de API executados — **55 passaram, 23 falharam**.
- **27 defeitos** documentados no total (23 pela automação + 4 por verificação manual).
- **2 defeitos críticos**, cerca de **11 altos**, o restante médios/baixos.

**Parecer (resumo):** **NÃO recomendamos a liberação do MedAgenda** para uso com pacientes reais nesta
versão. Há defeitos críticos de segurança/privacidade e defeitos altos em regras centrais de agenda, cobrança
e ciclo da consulta que violam os critérios de saída do plano (seção 9.5): existem defeitos críticos e altos
em aberto. O detalhamento está na seção 7.

## 2. Plano de testes (versão final)

O plano completo está na Entrega 1 (seção 9 do documento), mantido e seguido nesta entrega. Resumo da
abordagem efetivamente aplicada:
- **Níveis:** teste de sistema (caixa‑preta na API e na interface) e aceitação (rotina dos quatro perfis).
- **Técnicas:** partição de equivalência, análise de valor limite, tabela de decisão e transição de estados,
  complementadas por suposição de erro e duas sessões exploratórias (ver `casos-de-teste.md`).
- **Ferramentas:** Jest + Supertest (API, regras e status HTTP), Playwright com Page Objects (E2E e
  compatibilidade), Cucumber.js (BDD em português), k6 (desempenho), @axe-core/playwright + teclado
  (acessibilidade), pdf‑parse (conteúdo dos PDFs) e GitHub Actions (CI).
- **Critérios de saída/liberação:** 100% dos casos executados com evidência; cobertura de todos os RF/RN/RNF e
  da matriz 3.1; e, para liberar, **nenhum defeito crítico ou alto em aberto** e metas de RNF03/RNF04 atingidas.

### Alterações em relação à Entrega 1 (o que mudou e por quê)
- Correções de forma apontadas no retorno da Entrega 1: removido o texto de instrução do modelo; incluído o
  título da seção **9.4 Abordagem**; corrigida a palavra "Cobre" (antes "Coobre").
- O documento passou a ser enviado como **link do documento online** (não de pasta), com acesso liberado ao
  professor, e cada integrante faz o seu envio no Canvas.
- As interpretações registradas em 9.9 foram mantidas (ex.: taxa de faltas 100% quando só há faltas; janela de
  24 h do lembrete). Elas guiaram os casos de RN10, RN11, RN15 e RN16/RN17.

## 3. Casos de teste e matriz de rastreabilidade

Ver `docs/entrega-final/casos-de-teste.md`: 88 casos (CT‑001 a CT‑088) cobrindo RN01–RN19, a matriz de
permissões 3.1 e os RNF, com as técnicas obrigatórias, os cenários BDD, as duas sessões exploratórias e a
matriz de rastreabilidade ligando cada requisito aos casos que o verificam.

## 4. Automação e CI

| Frente | Ferramenta | Pasta | Como executar |
|---|---|---|---|
| API, regras e permissões | Jest + Supertest | `tests/api` | `npm run test:api` |
| Interface (5 fluxos E2E, POM) | Playwright | `tests/e2e` | `npm run test:e2e` |
| BDD (RN08, RN09, RN12) | Cucumber.js | `tests/bdd` | `npm run test:bdd` |
| Desempenho (RNF03) | k6 | `tests/carga` | `npm run test:carga` |
| Acessibilidade (RNF04) | axe + teclado | `tests/a11y` | `npm run test:a11y` |
| PDFs (RN14) | pdf-parse | `tests/api/pdf.test.js` | incluído no `test:api` |

- Cada teste prepara os próprios dados e calcula datas no fuso de Brasília em tempo de execução (nunca
  "chumbadas"), de modo a funcionar em qualquer dia da semana.
- A base da API é configurável por `API_URL` (padrão `http://localhost:3000`), para rodar igual no CI e na
  máquina do professor.
- Pipeline em `.github/workflows/ci.yml`: sobe o MedAgenda com Docker Compose, aguarda `/api/saude`, executa a
  suíte a cada push e guarda os relatórios como artefatos. O código do sistema não é versionado aqui; o
  workflow obtém o `medagenda.zip` a partir do secret `MEDAGENDA_ZIP_URL`.

## 5. Resultados da execução

### 5.1 API (Jest + Supertest)
78 casos — 55 passaram, 23 falharam. As 23 falhas correspondem a 23 defeitos (DEF‑01 a DEF‑23). Relatório
bruto em `reports/api-run.txt`.

Por requisito (defeitos encontrados): RN03, RN04, RN05 (3), RN07 (2), RN08, RN09, RN10, RN11 (2), RN12, RN13,
RN15, RN16 (2), RN17, RN18 (2), RNF02, RNF06 e a matriz 3.1.

### 5.2 Interface (E2E) e compatibilidade — Playwright
_(consolidar com `reports/playwright`)_ Cinco fluxos: paciente agenda e cancela; recepção agenda e confirma;
médico atende e emite receita; admin cria conta; exportação de relatório. Executados em 1280 px e 390 px.

### 5.3 Desempenho — k6 (RNF03)
_(consolidar com o relatório do k6)_ Carga de 50 usuários simultâneos nas rotas de horários livres e agenda
do dia, com thresholds p95 < 800 ms e erro < 1%.

### 5.4 Acessibilidade — axe + teclado (RNF04)
_(consolidar com `reports/a11y`)_ Varredura WCAG 2.1 AA nas telas de login, agendamento, notificações e
assistente; navegação manual por teclado na tela de login.

## 6. Defeitos encontrados

Tabela completa (27 defeitos, severidade, prioridade, causa‑raiz e caso) em `docs/resultados/defeitos.md`.
Cada defeito é registrado como issue no repositório, no modelo da seção 7.2 do enunciado. Destaques:

| ID | Req. | Defeito | Severidade |
|---|---|---|---|
| DEF‑01 | RNF02/3.1 | Paciente acessa consultas e PII (nome, CPF) de outro paciente via `?pacienteId` | Crítica |
| DEF‑02 | RN04 | Conta desativada faz login e recebe token | Crítica |
| DEF‑03 | RN18 | Urgência em maiúsculas não encaminha ao SAMU | Alta |
| DEF‑04 | RN17 | Receita do financeiro soma consultas não realizadas | Alta |
| DEF‑05 | RN10 | Retorno gratuito sem consulta realizada anterior | Alta |
| DEF‑06 | RN07 | Sobreposição parcial de horário aceita (dois pacientes no mesmo horário) | Alta |
| DEF‑07 | RNF06 | Duplo agendamento simultâneo cria duas consultas | Alta |
| DEF‑08 | RN11 | Cancelamento de consulta já realizada (estado final alterado) | Alta |
| DEF‑09 | RN08 | Antecedência mínima de 2 min em vez de 2 h | Alta |
| DEF‑10 | RN12 | Paciente cancela com até 12 h (regra é 24 h) | Alta |
| DEF‑11 | RN16 | Relatório não inclui o dia final do período | Alta |
| DEF‑12 | RN03 | Troca de senha aceita senha fraca | Alta |
| DEF‑13 | RN01/3.1 | Secretária cria conta de acesso de paciente | Alta |
| DEF‑14..27 | vários | RN09, RN07 (bloco), RN11 (iniciar), RN16 (taxa), RN18 (próxima), RN15, RN05 (3), RN13, RN19 (2), RN07 (passado), 3.1 (valor) | Média/Baixa |

## 7. Testes não funcionais: desempenho, acessibilidade, segurança e privacidade

- **Segurança/privacidade (RNF02 — LGPD):** o defeito crítico **DEF‑01** expõe dados sensíveis (nome, CPF,
  histórico de consultas) de qualquer paciente a outro paciente autenticado, por falta de verificação de
  propriedade na listagem de consultas. Senhas são guardadas como hash e não retornam no login (ok); o token
  expira em 8 h (ok). **DEF‑02** permite que uma conta desativada continue acessando o sistema.
- **Desempenho (RNF03):** ver seção 5.3.
- **Acessibilidade (RNF04):** ver seção 5.4.

## 8. Parecer de validação e riscos remanescentes

**Parecer: NÃO LIBERAR o MedAgenda para uso com pacientes reais nesta versão.**

Justificativa, com base nos critérios de saída do plano (9.5), nos riscos para o paciente e na severidade dos
defeitos em aberto:

1. **Critério de liberação não atendido.** O plano exige "nenhum defeito crítico ou alto em aberto". Há **2
   críticos** e cerca de **11 altos** em aberto. Como o enunciado proíbe alterar o código, nenhum foi corrigido.
2. **Privacidade (LGPD).** DEF‑01 vaza dados pessoais e de saúde entre pacientes — risco legal e ético grave,
   sem contorno pela aplicação.
3. **Segurança de acesso.** DEF‑02 (conta desativada entra) e DEF‑13 (secretária cria contas) quebram o
   controle de acesso previsto.
4. **Dinheiro.** DEF‑04 (receita inflada por consultas não realizadas) e DEF‑05 (retorno gratuito indevido)
   comprometem o faturamento da clínica.
5. **Segurança clínica.** DEF‑03 não encaminha ao SAMU mensagens de urgência em maiúsculas.
6. **Agenda e atendimento.** DEF‑06/07 permitem dois pacientes no mesmo horário; DEF‑08/16 quebram o ciclo da
   consulta; DEF‑09/10 afrouxam prazos de agendamento e cancelamento.

**Riscos remanescentes** caso a clínica insista em usar a versão atual: exposição de dados de pacientes,
cobrança incorreta, choques de agenda e falhas de orientação em urgências. Recomendamos corrigir no mínimo os
críticos e altos e reexecutar a suíte (que já reproduz todos eles) antes de qualquer liberação.

## 9. Lições aprendidas

- Testar a API diretamente, além da interface, foi decisivo: o defeito mais grave (DEF‑01) só aparece quando
  se chama a rota de listagem com um `pacienteId` de outra pessoa — a interface esconde a opção, mas a API não
  barra.
- Regras que dependem de relógio (RN08, RN12) exigem calcular datas em tempo de execução; "chumbar" datas
  tornaria os testes frágeis.
- Projetar os casos a partir das técnicas (valor limite, tabela de decisão, transição de estados) guiou
  diretamente à maioria dos defeitos.
- Automatizar a verificação de PDFs e dos cálculos dos relatórios revelou erros que passam despercebidos na
  conferência visual.

## 10. Como executar a suíte

```bash
# 1. Suba o MedAgenda (código do professor) em ./medagenda
cd medagenda && docker compose up --build -d && cd ..
# 2. Instale as dependências dos testes
npm install
# 3. Rode as frentes
npm run test:api        # Jest + Supertest (API)
npm run test:e2e        # Playwright (interface)
npm run test:bdd        # Cucumber (BDD)
npm run test:a11y       # axe (acessibilidade)
npm run test:carga      # k6 (desempenho)   — requer k6 instalado
```
A base da API pode ser trocada com `API_URL` (ex.: `API_URL=http://localhost:3001 npm run test:api`).

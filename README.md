# MedAgenda – Plano de Testes e Validação

Projeto da disciplina **Teste de Software (2026.2)**, Ciências da Computação – Unifacisa.
Prof. Bruno Rafael Araújo Vasconcelos.

A equipe faz o papel de time de qualidade contratado pela Clínica MedAgenda para validar o sistema de agendamento e atendimento médico (React, Node.js, MongoDB e Docker) antes do uso com pacientes reais.

## Equipe

| Integrante | Papel |
|---|---|
| João Matheus de Figueirêdo Tavares | Líder de testes |
| Pedro Henrique de Paula Cabral | Analista de testes |
| Gabriel Arthur Gomes dos Santos | Engenheiro de automação |
| Saniel Martins Nóbrega | Testador e gestor de defeitos |

## Entregas

| Entrega | Data | Conteúdo | Situação |
|---|---|---|---|
| Entrega 1 | 19/11 | Plano de testes | Entregue |
| Entrega 2 (final) | 15/12 | Plano revisado, casos de teste (Parte A), sessões exploratórias (Parte B), matriz de rastreabilidade (Parte C), testes de carga e stress no JMeter (Parte D), suíte automatizada, defeitos e parecer | Concluída (`docs/entrega-final/` e `jmeter/`) |

O documento de cada entrega é enviado pelo Canvas. Este repositório guarda o sistema testado, o código dos testes, os resultados e as issues de defeito.

## Estrutura

```
medagenda/            sistema MedAgenda, exatamente como o professor entregou (medagenda.zip)
tests/api/            Jest + Supertest: regras de negócio, permissões, códigos HTTP e PDFs
tests/e2e/            Playwright com Page Objects: fluxos completos pela interface
tests/bdd/            Cucumber.js: cenários Gherkin em português
tests/carga/          k6: checagem rápida de desempenho no CI (50 usuários por 30 s)
jmeter/               JMeter (Parte D): carga.jmx, stress.jmx, usuarios.csv, resultados .jtl e relatórios HTML
tests/a11y/           axe-core e teclado: telas de login, agendamento, notificações e assistente
docs/entrega-final/   relatório final com o parecer, casos de teste e guia de entrega
docs/evidencias/exploratorio/  logs das sessões exploratórias SE-01 e SE-02
docs/resultados/      catálogo de defeitos, resultados da execução e relatórios de defeito
docs/evidencias/      saídas reais das execuções
docs/demos/           demonstração do DEF-31 usada no vídeo
docs/diagramas/       diagramas do plano (arquitetura, estados da consulta e modelo de dados)
.github/workflows/    pipeline do GitHub Actions
```

O código do MedAgenda fica em `medagenda/` sem nenhuma alteração (o enunciado proíbe mexer na aplicação). Ele está versionado só para o GitHub Actions conseguir subir o sistema a cada push. Todo o código do grupo fica em `tests/`.

## Como subir o sistema

Pré-requisito: Docker com Compose.

```bash
cd medagenda
docker compose up --build -d
```

- Saúde da API: `http://localhost:3000/api/saude` deve devolver `{"status":"ok","servico":"medagenda-api"}`.
- Interface: `http://localhost:8080`.
- Antes de cada rodada de testes, restaure os dados (dentro de `medagenda/`): `docker compose exec api npm run seed`.

Os detalhes de instalação estão no Guia de execução do MedAgenda (material do professor).

## Como rodar os testes

Pré-requisitos: Node.js 20 e o sistema no ar (seção anterior). O k6 precisa estar instalado para o teste de carga.

```bash
npm ci                                       # dependências dos testes
npx playwright install chromium firefox      # navegadores do E2E e da acessibilidade
npm run test:api     # Jest + Supertest (API, regras, permissões, PDFs)
npm run test:bdd     # Cucumber (cenários Gherkin)
npm run test:e2e     # Playwright (10 testes em Chromium 1280 px, 390 px e Firefox 1280 px)
npm run test:a11y    # axe + navegação por teclado (RNF04)
npm run test:carga   # k6 (checagem rápida de RNF03 no CI), 50 usuários por 30 s
```

Os testes de carga e de stress com o JMeter (Parte D) estão em `jmeter/`, com o passo a passo em `jmeter/README.md`.

A API testada é `http://localhost:3000` por padrão. Para outra porta, use `API_URL`, por exemplo `API_URL=http://localhost:3001 npm run test:api`. Os relatórios HTML e as saídas ficam em `reports/` (fora do git).

Para ter o mesmo resultado do CI, rode o seed (`docker compose exec api npm run seed`, dentro de `medagenda/`) antes de cada frente. Os testes calculam as datas na hora, no fuso de Brasília, e as regras que dependem do relógio usam um médico criado pelo próprio teste com agenda de domingo a sábado, das 00:00 às 23:59. Por isso a suíte roda em qualquer dia e horário.

Os testes que falham são os que reproduzem defeitos do sistema: cada falha está catalogada em `docs/resultados/defeitos.md` e aberta como issue. Resultado da execução final (14/12/2026, igual no CI e na máquina local):

| Frente | Executados | Passou | Falhou |
|---|---|---|---|
| API (Jest + Supertest) | 145 | 103 | 42 |
| Interface (Playwright, 10 testes × 3 configurações) | 30 | 18 | 12 |
| BDD (Cucumber) | 4 cenários | 1 | 3 |
| Acessibilidade (axe + teclado) | 8 | 5 | 3 |
| Desempenho, teste de carga no JMeter (50 usuários, 5 min) | p95 = 73,4 ms (horários livres) e 64,15 ms (agenda do dia), 0% de erros | RNF03 atendido | - |
| Desempenho, teste de stress no JMeter (50 a 800 usuários, execução oficial) | p95 = 456 ms com 400 usuários e 892 ms com 600, 0% de erros até 800, recuperação com p95 = 17 ms | RNF03 atendido até 400 usuários | - |
| Desempenho no CI (k6, 50 usuários, 30 s) | p95 = 133,14 ms, 0% de erros | meta atingida | - |

## Pipeline (GitHub Actions)

`.github/workflows/ci.yml` roda a cada push: sobe o MedAgenda com Docker Compose, espera o `/api/saude`, restaura o seed antes de cada frente, executa API, BDD, E2E, acessibilidade e k6 e publica a pasta `reports/` como artefato (`relatorios`), com os relatórios HTML e o print e o trace de cada falha. Os passos de teste usam `continue-on-error`, porque as falhas são os defeitos documentados: o pipeline termina e publica os relatórios mesmo com testes vermelhos. As execuções ficam na aba **Actions** do repositório.

## Resultados e defeitos

- Relatório final e parecer de validação: `docs/entrega-final/relatorio-final.md`
- Casos de teste e matriz de rastreabilidade: `docs/entrega-final/casos-de-teste.md`
- Resultados da execução: `docs/resultados/execucao.md` e `docs/evidencias/`
- Catálogo de defeitos: `docs/resultados/defeitos.md`. Cada defeito é uma issue (DEF-NN corresponde à issue #NN, de #1 a #40), com os campos do modelo de relatório de defeito (Apêndice A do documento final; seção 7.2 do enunciado) e labels de severidade, prioridade e requisito. Os textos completos também estão em `docs/resultados/issues-criticas-altas.md` e `docs/resultados/issues-medias-baixas.md`.

## Diagramas

![Figura 1 – Arquitetura do ambiente de teste](docs/diagramas/figura1-arquitetura.png)

![Figura 2 – Estados da consulta (RN11)](docs/diagramas/figura2-estados-consulta.png)

![Figura 3 – Modelo de dados do MedAgenda](docs/diagramas/figura3-modelo-dados.png)

# Resultados da execução do MedAgenda

Execução final em 14/12/2026, com o sistema no Docker Compose e o seed restaurado antes de cada frente
(API, BDD, E2E e acessibilidade). Os testes usam a variável `API_URL` (padrão `http://localhost:3000`).

| Execução | Quando (horário de Brasília) | Ambiente |
|---|---|---|
| CI, run [49400014421](https://github.com/figueirego/medagenda-testes/actions/runs/49400014421) (commit `d4e59b4`) | 14/12/2026, 18:42 às 18:51 | GitHub Actions, Ubuntu 26.04 |
| Rodada local | 14/12/2026, 18:50:56 às 18:57:49 | macOS 26 (Apple Silicon) com Docker Desktop; API em `http://localhost:3001` |
| 2 repetições locais | 14/12/2026, 18:58:20 às 19:07:23 e 19:07:23 às 19:14:34 | o mesmo da rodada local |

As saídas de cada execução estão em `docs/evidencias/` (ver o README de lá). O CI e a rodada local deram os
mesmos números, teste por teste.

## API (Jest + Supertest)

- 145 testes em 17 arquivos: **103 passaram e 42 falharam**. Cada falha reproduz um defeito registrado.
- 35 defeitos são confirmados pela API: DEF-01 a DEF-27, DEF-30 a DEF-32, DEF-34, DEF-36, DEF-37, DEF-38 e
  DEF-40.
- As regras que dependem do relógio (RN08, RN11, RN12 e RN15) usam um médico de plantão, com agenda de
  domingo a sábado das 00:00 às 23:59, e por isso rodam em qualquer dia e horário. O lembrete (RF12) espera
  um ciclo do job de 5 minutos.

## Interface (Playwright, Page Objects)

- 10 testes em 3 configurações (Chromium 1280 px, Chromium 390 px e Firefox 1280 px), 30 execuções: **18
  passaram e 12 falharam**.
- Passaram nas três: os 5 fluxos obrigatórios (paciente agenda e cancela; recepção agenda e confirma; médico
  atende e emite receita; admin cria conta; exportação de relatório em PDF) e o logout (RF01). Os downloads
  de PDF são conferidos pelo cabeçalho `%PDF-`.
- Falharam nas três: contador do sino (DEF-33), hora em UTC na agenda (DEF-35), término no fuso do navegador
  (DEF-39) e secretária vendo o prontuário (DEF-34).

## BDD (Cucumber.js, Gherkin em português)

- **4 cenários: 1 passou e 3 falharam**, reproduzindo defeitos:
  - RN09 (Esquema do Cenário): com 2 consultas ativas aceita (passou); com 3 confirmadas deveria recusar,
    mas aceitou (DEF-14).
  - RN08: paciente agenda com menos de 2 h; deveria recusar, mas aceitou (DEF-09).
  - RN12: paciente cancela com menos de 24 h; deveria recusar, mas aceitou (DEF-10).

## Acessibilidade (axe + teclado, RNF04)

- **8 testes: 5 passaram e 3 falharam.** Login sem violações. Agendar consulta, Notificações e Assistente
  com 1 violação crítica cada: `button-name` no sino sem `aria-label` (DEF-28).
- A navegação só pelo teclado funcionou nas quatro telas.

## Desempenho (k6, RNF03)

- 50 usuários virtuais por 30 s nas rotas de horários livres e agenda do dia (só no CI).
- **p95 = 133,14 ms e 0,00% de erros**, com 14.396 requisições e 100% dos checks aprovados. Meta atingida.
- Na execução anterior do CI o p95 foi 183,73 ms. O p95 de 8,51 s da primeira rodada foi medido no Docker
  Desktop do Mac (`docs/evidencias/primeira-rodada/k6-run.txt`), por isso o DEF-29 ficou como não
  reproduzível.

## Consolidado

- 159 casos de teste: 112 passaram, 47 falharam e 0 ficaram bloqueados.
- 40 defeitos registrados: 39 confirmados e em aberto (6 críticos, 11 altos, 15 médios e 7 baixos) e 1 não
  reproduzível (DEF-29). Frequência de cada um em `docs/evidencias/frequencia.md`.
- Critério de saída para liberação (nenhum crítico ou alto em aberto) **não atendido**. Parecer: **não
  liberar**.

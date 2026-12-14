# Evidências de execução

Saídas reais das rodadas de teste, para comprovar os resultados do relatório final. A pasta `reports/`
(relatórios HTML do Playwright e do axe, gerados ao rodar a suíte) fica fora do git por ser volumosa; aqui
guardamos as evidências em texto e um PDF de exemplo. Execução de 14/12/2026, sistema no Docker Compose.

| Arquivo | O que mostra |
|---|---|
| `api-run.txt` | Saída do `npm run test:api` (Jest + Supertest): 85 casos; nesta rodada 62 passaram e 23 falharam. Ao todo 25 casos apontam defeito (DEF-01..23, DEF-30, DEF-31); RN08 e RNF06 só disparam em horário comercial/concorrência, por isso 23 nesta rodada. |
| `k6-run.txt` | Saída do k6 (RNF03): 50 usuários por 30 s, 0% de erros e p95 ≈ 8,5 s (acima da meta de 800 ms). |
| `relatorio-consultas-exemplo.pdf` | Relatório de consultas em PDF. Evidência do DEF-24: a coluna de data/hora sai no fuso UTC e sem o ano, em vez do horário de Brasília no formato dd/mm/aaaa hh:mm (RN19). |

## E2E (Playwright) e acessibilidade (axe)

Rodados com `npm run test:e2e` e `npm run test:a11y` (relatórios HTML em `reports/playwright` e `reports/a11y`
ao executar localmente).

- E2E: 5 fluxos em 3 configurações (Chrome 1280 px, mobile 390 px, Firefox 1280 px), 15 de 15 passaram.
  Fluxos: paciente agenda e cancela; recepção agenda e confirma; médico atende e emite receita (PDF);
  admin cria conta; exportação de relatório (PDF). Os dois downloads de PDF foram conferidos pelo cabeçalho `%PDF-`.
- axe (WCAG 2.1 AA): login sem violações; agendamento, notificações e assistente com 1 violação crítica
  (`button-name`, o sino sem `aria-label`, DEF-28). Navegação só por teclado no login funcionou.

## Como reproduzir

Suba o MedAgenda, restaure o seed e rode as frentes (ver seção 10 do relatório final). Cada teste prepara os
próprios dados; antes de uma rodada manual, rode `docker compose exec api npm run seed`.

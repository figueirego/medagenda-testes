# Evidências de execução

Saídas reais das execuções da suíte, para comprovar os números do relatório final. Os relatórios HTML do
Playwright e do axe (com print e trace de cada falha) são grandes e ficam no artefato `relatorios` de cada
execução do CI, em https://github.com/figueirego/medagenda-testes/actions. Aqui guardamos as saídas em texto.

| Pasta ou arquivo | O que tem |
|---|---|
| `ci/` | Execução final do CI ([run 49400014421](https://github.com/figueirego/medagenda-testes/actions/runs/49400014421), 14/12/2026, 18:42 às 18:51): `api-run.txt`, `bdd-run.txt`, `e2e-run.txt`, `a11y-run.txt`, `k6-run.txt` e `k6-summary.json`. |
| `local/` | Rodada local final (14/12/2026, 18:50:56 às 18:57:49, macOS com Docker Desktop): as mesmas saídas, menos o k6, e `tempos.txt` com o horário e o código de saída de cada frente. |
| `local/repeticoes/` | As 2 repetições da suíte usadas para medir a frequência dos defeitos, cada uma com o seu `tempos.txt`. |
| `frequencia.md` | Totais de cada execução e em quantas delas cada defeito apareceu. |
| `primeira-rodada/` | Saídas da primeira rodada, antes da versão final: `api-run.txt` (85 testes, 62 passaram e 23 falharam) e `k6-run.txt` (p95 de 8,51 s no Docker Desktop do Mac, que gerou o DEF-29). |
| `relatorio-consultas-exemplo.pdf` | Relatório de consultas em PDF. Evidência do DEF-24: a coluna de data e hora sai em UTC e sem o ano, em vez do horário de Brasília no formato dd/mm/aaaa hh:mm (RN19). |

Resumo da execução final (CI e local deram o mesmo resultado):

| Frente | Executados | Passou | Falhou |
|---|---|---|---|
| API (Jest + Supertest) | 145 | 103 | 42 |
| Interface (Playwright, 10 testes × 3 configurações) | 30 | 18 | 12 |
| BDD (Cucumber) | 4 cenários | 1 | 3 |
| Acessibilidade (axe + teclado) | 8 | 5 | 3 |
| Desempenho (k6, só no CI) | p95 = 133,14 ms; 0% de erros | meta atingida | - |

Nas saídas locais, o caminho da pasta do repositório na máquina foi trocado por `./`.

## Como reproduzir

Suba o MedAgenda, restaure o seed e rode as frentes como no `README.md` da raiz. Cada teste prepara os
próprios dados. Para ter o mesmo resultado do CI, rode `docker compose exec api npm run seed` antes de cada
frente.

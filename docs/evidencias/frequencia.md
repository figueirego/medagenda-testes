# Frequência dos defeitos

Cada execução roda a suíte inteira com o seed restaurado antes de cada frente (seção 9.8 do plano).
`ci` é a run 49400014421 do GitHub Actions; `local` é a rodada local final; `rodada-N` são as repetições locais.
Um defeito conta numa execução quando todos os testes que o reproduzem falharam nela. Na interface, cada
execução roda o teste em 3 configurações de navegador.

| Execução | API (Jest) | E2E (Playwright) | Acessibilidade |
|---|---|---|---|
| `ci` | 42 failed, 103 passed, 145 total | 12 failed, 18 passed | 3 failed, 5 passed |
| `local` | 42 failed, 103 passed, 145 total | 12 failed, 18 passed | 3 failed, 5 passed |
| `rodada-1` | 42 failed, 103 passed, 145 total | 12 failed, 18 passed | 3 failed, 5 passed |
| `rodada-2` | 42 failed, 103 passed, 145 total | 12 failed, 18 passed | 3 failed, 5 passed |

| Defeito | Frequência | Onde |
|---|---|---|
| DEF-01 | 4 de 4 | API |
| DEF-02 | 4 de 4 | API |
| DEF-03 | 4 de 4 | API |
| DEF-04 | 4 de 4 | API |
| DEF-05 | 4 de 4 | API |
| DEF-06 | 4 de 4 | API |
| DEF-07 | 4 de 4 | API |
| DEF-08 | 4 de 4 | API |
| DEF-09 | 4 de 4 | API |
| DEF-10 | 4 de 4 | API |
| DEF-11 | 4 de 4 | API |
| DEF-12 | 4 de 4 | API |
| DEF-13 | 4 de 4 | API |
| DEF-14 | 4 de 4 | API |
| DEF-15 | 4 de 4 | API |
| DEF-16 | 4 de 4 | API |
| DEF-17 | 4 de 4 | API |
| DEF-18 | 4 de 4 | API |
| DEF-19 | 4 de 4 | API |
| DEF-20 | 4 de 4 | API |
| DEF-21 | 4 de 4 | API |
| DEF-22 | 4 de 4 | API |
| DEF-23 | 4 de 4 | API |
| DEF-24 | 4 de 4 | API |
| DEF-25 | 4 de 4 | API |
| DEF-26 | 4 de 4 | API |
| DEF-27 | 4 de 4 | API |
| DEF-28 | 4 de 4 | acessibilidade |
| DEF-29 | 0 de 2 no CI | carga (k6) |
| DEF-30 | 4 de 4 | API |
| DEF-31 | 4 de 4 | API |
| DEF-32 | 4 de 4 | API |
| DEF-33 | 12 de 12 | interface |
| DEF-34 | API 4 de 4; tela 12 de 12 | API e interface |
| DEF-35 | 12 de 12 | interface |
| DEF-36 | 4 de 4 | API |
| DEF-37 | 4 de 4 | API |
| DEF-38 | 4 de 4 | API |
| DEF-39 | 12 de 12 | interface |
| DEF-40 | 4 de 4 | API |

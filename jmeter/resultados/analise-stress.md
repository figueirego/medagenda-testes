## Teste de carga (50 usuários, 5 min)

| Requisição | Usuários | Amostras | Média (ms) | p95 (ms) | Erros (%) | Vazão (req/s) | RNF03 |
|---|---|---|---|---|---|---|---|
| 01 Login | 50 | 50 | 262,56 | 1.526,00 | 0,00 | 0,84 | - |
| 02 Painel inicial | 50 | 1334 | 46,00 | 119,25 | 0,00 | 4,50 | - |
| 03 Notificações não lidas | 50 | 1327 | 20,64 | 73,60 | 0,00 | 4,51 | - |
| 04 Médicos ativos | 50 | 1317 | 21,06 | 50,10 | 0,00 | 4,51 | - |
| 05 Horários livres (RNF03) | 50 | 1305 | 24,10 | 73,40 | 0,00 | 4,50 | Atende |
| 06 Agenda do dia (RNF03) | 50 | 1296 | 20,82 | 64,15 | 0,00 | 4,50 | Atende |
| Total | 50 | 6629 | 28,37 | 93,00 | 0,00 | 22,26 | - |

## Teste de stress (uma linha por degrau)

| Degrau | Usuários | Amostras | p95 horários livres (ms) | p95 agenda do dia (ms) | p95 geral (ms) | Erros (%) | Vazão (req/s) | Máx. ativos | RNF03 |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 50 | 2763 | 19 | 22 | 42 | 0,00 | 23,0 | 56 | Atende |
| 2 | 100 | 5781 | 35 | 23 | 44 | 0,00 | 48,2 | 111 | Atende |
| 3 | 200 | 11388 | 99 | 88 | 122 | 0,00 | 94,9 | 228 | Atende |
| 4 | 400 | 20646 | 456 | 413 | 597 | 0,00 | 172,1 | 428 | Atende |
| 5 | 600 | 27286 | 892 | 770 | 1.061 | 0,00 | 227,4 | 620 | Não atende |
| 6 | 800 | 37125 | 734 | 607 | 792 | 0,00 | 309,4 | 800 | Atende |
| Recuperação | 50 | 4439 | 17 | 18 | 22 | 0,00 | 24,7 | 50 | Atende |

## Erros do stress

| Requisição | Código | Mensagem | Degrau | Quantidade |
|---|---|---|---|---|
| - | - | - | - | 0 |

## p95 por requisição: degrau 1 x degrau 6

| Requisição | p95 degrau 1 (ms) | p95 degrau 6 (ms) |
|---|---|---|
| 01 Login | 317 | 24.264 |
| 02 Painel inicial | 36 | 1.194 |
| 03 Notificações não lidas | 15 | 476 |
| 04 Médicos ativos | 23 | 485 |
| 05 Horários livres (RNF03) | 19 | 734 |
| 06 Agenda do dia (RNF03) | 22 | 607 |

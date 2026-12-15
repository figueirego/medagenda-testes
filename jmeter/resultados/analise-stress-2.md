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
| 1 | 50 | 1379 | 10.622 | 7.447 | 8.766 | 5,37 | 11,5 | 67 | Não atende |
| 2 | 100 | 1360 | 30.335 | 30.492 | 30.379 | 30,51 | 11,3 | 123 | Não atende |
| 3 | 200 | 2726 | 26.871 | 25.471 | 30.003 | 39,33 | 22,7 | 400 | Não atende |
| 4 | 400 | 3398 | 30.009 | 30.013 | 30.027 | 67,48 | 28,3 | 536 | Não atende |
| 5 | 600 | 20985 | 4.525 | 4.818 | 6.558 | 56,45 | 174,9 | 654 | Não atende |
| 6 | 800 | 42011 | 424 | 383 | 442 | 42,18 | 350,1 | 800 | Não atende |
| Recuperação | 50 | 4342 | 22 | 21 | 25 | 0,00 | 24,1 | 50 | Atende |

## Erros do stress

| Requisição | Código | Mensagem | Degrau | Quantidade |
|---|---|---|---|---|
| 06 Agenda do dia (RNF03) | 401 | Unauthorized | 6 | 3558 |
| 02 Painel inicial | 401 | Unauthorized | 6 | 3557 |
| 05 Horários livres (RNF03) | 401 | Unauthorized | 6 | 3542 |
| 03 Notificações não lidas | 401 | Unauthorized | 6 | 3534 |
| 04 Médicos ativos | 401 | Unauthorized | 6 | 3530 |
| 02 Painel inicial | 401 | Unauthorized | 5 | 2338 |
| 03 Notificações não lidas | 401 | Unauthorized | 5 | 2306 |
| 04 Médicos ativos | 401 | Unauthorized | 5 | 2268 |
| 05 Horários livres (RNF03) | 401 | Unauthorized | 5 | 2221 |
| 06 Agenda do dia (RNF03) | 401 | Unauthorized | 5 | 2194 |
| 05 Horários livres (RNF03) | 401 | Unauthorized | 4 | 252 |
| 06 Agenda do dia (RNF03) | 401 | Unauthorized | 4 | 245 |
| 02 Painel inicial | Non HTTP response code: java.net.SocketTimeoutException | Non HTTP response message: Read timed out | 4 | 232 |
| 03 Notificações não lidas | Non HTTP response code: java.net.SocketException | Non HTTP response message: Connection reset | 4 | 200 |
| 04 Médicos ativos | Non HTTP response code: java.net.SocketException | Non HTTP response message: Connection reset | 4 | 189 |

## p95 por requisição: degrau 1 x degrau 6

| Requisição | p95 degrau 1 (ms) | p95 degrau 6 (ms) |
|---|---|---|
| 01 Login | 4.382 | 15.940 |
| 02 Painel inicial | 10.834 | 792 |
| 03 Notificações não lidas | 7.055 | 318 |
| 04 Médicos ativos | 7.728 | 325 |
| 05 Horários livres (RNF03) | 10.622 | 424 |
| 06 Agenda do dia (RNF03) | 7.447 | 383 |

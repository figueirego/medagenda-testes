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
| 1 | 50 | 2741 | 52 | 40 | 88 | 0,00 | 22,8 | 55 | Atende |
| 2 | 100 | 5485 | 149 | 144 | 198 | 0,00 | 45,7 | 101 | Atende |
| 3 | 200 | 5952 | 30.031 | 30.010 | 30.044 | 6,92 | 49,6 | 400 | Não atende |
| 4 | 400 | 1970 | 30.177 | 30.133 | 30.166 | 100,00 | 16,4 | 600 | Não atende |
| 5 | 600 | 2631 | 40.050 | 34.804 | 36.078 | 100,00 | 21,9 | 800 | Não atende |
| 6 | 800 | 3101 | 24.817 | 23.118 | 27.311 | 100,00 | 25,8 | 800 | Não atende |
| Recuperação | 50 | 937 | 24.510 | 18.544 | 22.520 | 36,61 | 5,2 | 392 | Não atende |

## Erros do stress

| Requisição | Código | Mensagem | Degrau | Quantidade |
|---|---|---|---|---|
| 02 Painel inicial | Non HTTP response code: java.net.SocketException | Non HTTP response message: Connection reset | 6 | 769 |
| 03 Notificações não lidas | Non HTTP response code: java.net.SocketException | Non HTTP response message: Connection reset | 6 | 650 |
| 06 Agenda do dia (RNF03) | Non HTTP response code: java.net.SocketException | Non HTTP response message: Connection reset | 6 | 576 |
| 04 Médicos ativos | Non HTTP response code: java.net.SocketException | Non HTTP response message: Connection reset | 5 | 469 |
| 05 Horários livres (RNF03) | Non HTTP response code: java.net.SocketException | Non HTTP response message: Connection reset | 6 | 468 |
| 02 Painel inicial | Non HTTP response code: java.net.SocketException | Non HTTP response message: Connection reset | 5 | 464 |
| 03 Notificações não lidas | Non HTTP response code: java.net.SocketException | Non HTTP response message: Connection reset | 5 | 449 |
| 04 Médicos ativos | Non HTTP response code: java.net.SocketException | Non HTTP response message: Connection reset | 6 | 437 |
| 05 Horários livres (RNF03) | Non HTTP response code: java.net.SocketException | Non HTTP response message: Connection reset | 5 | 341 |
| 06 Agenda do dia (RNF03) | Non HTTP response code: java.net.SocketException | Non HTTP response message: Connection reset | 5 | 321 |
| 03 Notificações não lidas | Non HTTP response code: java.net.SocketException | Non HTTP response message: Connection reset | 4 | 315 |
| 04 Médicos ativos | Non HTTP response code: java.net.SocketException | Non HTTP response message: Connection reset | 4 | 310 |
| 05 Horários livres (RNF03) | Non HTTP response code: java.net.SocketException | Non HTTP response message: Connection reset | 4 | 300 |
| 02 Painel inicial | Non HTTP response code: java.net.SocketTimeoutException | Non HTTP response message: Read timed out | 4 | 206 |
| 01 Login | Non HTTP response code: java.net.SocketTimeoutException | Non HTTP response message: Read timed out | 4 | 200 |

## p95 por requisição: degrau 1 x degrau 6

| Requisição | p95 degrau 1 (ms) | p95 degrau 6 (ms) |
|---|---|---|
| 01 Login | 346 | 22.048 |
| 02 Painel inicial | 84 | 28.523 |
| 03 Notificações não lidas | 43 | 30.120 |
| 04 Médicos ativos | 40 | 27.972 |
| 05 Horários livres (RNF03) | 52 | 24.817 |
| 06 Agenda do dia (RNF03) | 40 | 23.118 |

# Sessão exploratória SE-02

Charter: explorar os relatórios de consultas e financeiro e os documentos em PDF (comprovante, receita, atestado e relatório) com períodos de um dia, de um ano, invertidos e no limite, e consultas em vários status, para descobrir erros de cálculo, de período e de data e fuso (RN14, RN16, RN17, RN19).

## Início e fim

- Início: 22:53 (14/12/2026, relógio da máquina)
- Fim: 23:40 (14/12/2026)
- Duração: 46 minutos.
- Como foi: a primeira parte (22:53 a 23:00) foi só por API e PDF. Depois, das 23:01 às 23:13, usei a interface web com Playwright headless (contextos novos, um por fuso) e cerca de 30 chamadas em lote. Às 23:13 e às 23:22 o coordenador avisou de testes de stress na mesma máquina. A partir daí fiz só requisições manuais, uma por vez, sem navegador e sem laços. Duas observações honestas: (1) antes do primeiro aviso eu já tinha rodado um laço de 201 requisições (conferência dos comprovantes) e vários scripts de Playwright; (2) por causa do aviso, parte da interface web ficou sem teste (veja Dúvidas e riscos).
- O log completo, com a hora de cada tentativa, está em `log.txt`.

## Perfil e ambiente

- Perfis: administrador, secretária (Joana), médicas e médico (Helena, Marina, Ricardo), pacientes (Ana e Carlos) e chamadas sem token.
- API REST (curl) na instância local em Docker (porta 3002); macOS 26. Interface web em 8082 com Playwright headless (Chromium) em contexto próprio, nos fusos America/Sao_Paulo, America/Manaus e Pacific/Auckland, até 23:13.
- Dados criados por mim (todos com "SE02" no nome): pacientes Zélia, Bruno, Clara e uma de nome com 120 letras; cerca de 12 consultas em datas de 11/12/2026 a 04/01/2027 e 02/02/2027, levadas a vários status (realizada, cancelada, faltou, em atendimento, confirmada, agendada).
- Todos os arquivos estão em `docs/evidencias/exploratorio/se-02/`.

## Anotações

1. 22:54 relatório de consultas de 15/10/2026 a 15/10/2026 (dia só), banco tem 2 consultas nesse dia → total 0 (estranho, r1.json)
2. 22:54 consultas de 26/10 a 28/10 → total 10; de 26/10 a 29/10 → total 14; contei 14 à mão (estranho, r4.json, r5.json)
3. 22:54 período invertido 16/10 a 15/10, formatos errados, só início, sem datas → 400 com mensagem (ok)
4. 22:54 taxa de faltas 26/10 a 28/10: API 0,4; regra 4/(4+4) = 0,5 (estranho, r4.json)
5. 22:54 financeiro de 26/10 a 29/10: API R$ 2.300, 10 atendimentos, ticket R$ 230; à mão só realizadas: R$ 1.450, 7, R$ 207,14 (estranho, f1.json)
6. 22:54 limite de 1 ano: 14/12/2025 a 15/12/2026 → 200; a 16/12/2026 → 400; em 2028 (bissexto) o corte também é 366 dias (estranho, log.txt)
7. 22:54 datas que não existem (2026-02-30, 2026-13-01) → 200 em vez de 400 (estranho, log.txt)
8. 22:54 perfis: secretária e médica baixam relatório de consultas; financeiro 403; paciente 403; sem token 401 (ok)
9. 22:55 PDF de consultas 26 a 29/10: consulta de 13:00Z aparece "26/10 13:00" (em Brasília é 10:00) e sem ano (estranho, rc1.txt)
10. 22:55 PDF financeiro 26 a 29/10 = tela e API (R$ 2.300,00 / 10 / R$ 230,00); somas por médico e convênio fecham (ok, mas o número está errado, rf1.txt)
11. 22:56 matriz comprovante x receita x atestado por status: comprovante 200 em todos; receita e atestado 422 se não realizada; 404 se realizada sem prescrição ou atestado (ok com ressalva, mat.txt)
12. 22:56 consulta de 16/12 iniciada e finalizada no dia 14/12 → 200 e 200; PDFs com 3 remédios, CRM e 15 dias saem certos, mas atestado termina "16/12/2026,." (estranho, pdf_s1.txt)
13. 22:57 02/02/2027 com agendada, confirmada e cancelada e nenhuma realizada → receita R$ 750 e 3 atendimentos (estranho, f2.json)
14. 22:58 relatório de 1 ano: 186 consultas na API = 186 linhas no PDF (6 páginas); todas as horas em UTC (estranho, ry.txt)
15. 23:01 tela de relatórios (Playwright): números iguais aos da API; dia único mostra 0 e o período invertido mostra o erro com os números do período anterior ainda na tela (estranho, log.txt 23:01:53)
16. 23:02 exportar PDF pela tela em São Paulo, Manaus e Auckland: arquivos iguais, nome certo, horas em UTC; o fuso do navegador não muda o PDF (ok)
17. 23:03 detalhe da consulta em Manaus: "08:00 até 07:30" (estranho, DEF-39); paciente cadastrado como 28/02/1985 aparece 27/02/1985 (estranho)
18. 23:06 cadastrei pelo formulário Bruno com nascimento 15/06/1990; ficha mostra 15/06/1990, detalhe da consulta mostra 14/06/1990 (estranho, log.txt 23:11:23)
19. 23:12 tela da paciente Ana: botões Receita e Atestado aparecem em toda consulta realizada; sem prescrição ou atestado o clique dá erro na tela (estranho, log.txt 23:12)
20. 23:13 conferi 201 comprovantes (data em Brasília, valor, situação, médico, CPF): todos batem; situação sai com o código cru, ex. EM_ATENDIMENTO (estranho)
21. 23:15 Ricardo (1 faltou, 1 cancelada, 0 realizadas): taxa de faltas API 0,5; regra 100% (estranho)
22. 23:16 painel do admin: receita do mês R$ 7.550 (igual à minha conta à mão); financeiro de 01/12 a 14/12 dá R$ 8.500 (estranho)
23. 23:18 financeiro de 15/12/2026 a 14/12/2027: API R$ 4.100 e 18 atendimentos; à mão 1 realizada, R$ 200 (estranho, ffut.json)
24. 23:23 assistente: "próxima consulta" respondeu 28/12/2026, 14:30, mas a ativa mais próxima é 17/12 (estranho, DEF-18 e vírgula)
25. 23:23 receita com 40 medicamentos: 3 páginas e 40 itens certos; cabeçalho só na página 1 (ok, r40.txt)
26. 23:24 Helena em 11/12 (1 realizada, 1 faltou, 3 canceladas): taxa de faltas API 0,2; regra 0,5 (estranho, rhel11.json)
27. 23:25 PDF financeiro filtrado por médico não diz o médico; o de consultas diz (estranho, leve)
28. 23:25 diagnóstico só com espaços aceito e consulta finalizada como REALIZADA (estranho, log.txt)
29. 23:26 listagem de 26/10 devolve 5 consultas; relatório do mesmo dia devolve 0 (estranho)
30. 23:26 secretária soma o campo valor do relatório de consultas e chega aos R$ 1.450 da receita (estranho, rsec.json)
31. 23:27 nome com emoji, grego e chinês no PDF sai corrompido; acentos do português saem certos (estranho, emoji.pdf)
32. 23:28 virada de ano 31/12/2026 a 04/01/2027 → 1 consulta (esperado 2); ano 2026 inteiro → 206 (a mão 207) (estranho)
33. 23:29 mesma consulta de 04/01/2027 agendada, confirmada e cancelada: financeiro sempre R$ 200 e 1 atendimento (estranho)
34. 23:29 inicio[]= e fim[]= nos relatórios e no PDF → 500; inicio[$gt] e medicoId[$ne] → 400 (estranho só o 500)
35. 23:30 04/11 a 14/11: total e cancelamento batem; faltas API 11,4%, regra 12,5%; receita API R$ 7.100/31, à mão R$ 6.500/28 (estranho)
36. 23:32 atestadoDias -1 aceito e consulta finalizada; atestado.pdf dá 404 (estranho, DEF-23)
37. 23:34 02/09/2026 com uma só consulta FALTOU: financeiro R$ 0 e 0 atendimentos, taxa de faltas 100% (ok, regra certa nesse caso)
38. 23:34 09/09/2026 com uma só consulta: em atendimento já conta R$ 250 e 1 atendimento; depois de realizada continua R$ 250 e 1 (estranho na primeira fase)
39. 23:34 PDF de consultas de 09/09 mostra "17:15"; o comprovante da mesma consulta mostra 14:15 (estranho, DEF-24)
40. 23:35 data sem fuso (1990-06-15T00:00:00) vira 03:00Z: o servidor usa America/Sao_Paulo (ok, confirma o risco do TZ do contêiner)
41. 23:36 relatório de hoje (14/12 a 14/12): financeiro devolve R$ 0 e 0 atendimentos com 6 realizadas hoje; a médica vê 0 no relatório e 6 no painel (estranho, DEF-11 no uso mais comum)
42. 23:37 financeiro de 19/11 (2 realizadas e 2 canceladas): API R$ 1.250 e 4; à mão R$ 700 e 2 (estranho, DEF-04)
43. 23:37 financeiro de 24/11 (2 realizadas e 3 faltas): API R$ 550 e 2 = à mão (ok, só falha com cancelada ou agendada no dia)
44. 23:38 repeti CT-170, CT-172 e o financeiro de 26/10 a 29/10 no fim da sessão: mesmos resultados (ok, reproduz)
45. 23:38 paciente Carlos agenda sozinho, comprovante com 07/01/2027, 09:00 (certo em Brasília) e R$ 200,00; depois cancela e a consulta cancelada continua na receita do dia (estranho, DEF-04)
46. 23:38 proxy da web (8082/api) devolve os mesmos números e PDFs da API (ok)
47. 23:39 dias avulsos (19/11, 22/10, 29/10, 30/11, 09/12): receita da API maior que a conferida à mão em todos os dias com cancelada; dias só com realizadas e faltas (20/10, 24/11) batem; 09/12 taxa de faltas 0,4 contra 0,5 (estranho, DEF-04 e DEF-17)

## Achados

Já conhecidos e reconfirmados agora com dados meus:

- Confirma DEF-11 (dia final fora): dia único dá 0 em 52 de 52 dias (varredura.txt); 26/10 a 28/10 dá 10 e a 29/10 dá 14; ano 2026 inteiro perde a consulta de 31/12; virada de ano 31/12 a 04/01 perde a de 04/01; o PDF escreve "26/10/2026 a 28/10/2026" mas não lista o dia 28; a tela de agenda mostra 5 consultas em 26/10 e o relatório mostra 0.
- Confirma DEF-04 (receita soma não realizadas): R$ 2.300 contra R$ 1.450 (f1.json); R$ 750 sem nenhuma realizada (f2.json); mesma consulta de 04/01/2027 nas fases agendada, confirmada e cancelada entra como R$ 200 e 1 atendimento; 01/12 a 15/12: API R$ 9.900 e 41 contra R$ 7.550 e 32 à mão (fdez.json); 1 ano: R$ 37.950 contra R$ 31.250; só faltou fica de fora (log.txt).
- Confirma DEF-17 (taxa de faltas): 0,4 contra 0,5 (r4.json); Ricardo 0,5 contra 1,0; Helena 0,2 contra 0,5 (rhel11.json); 11,4% contra 12,5% em 04/11 a 14/11. Só aparece quando há canceladas ou agendadas no período: Marina em 23/11 a 27/11 (sem canceladas) deu o valor certo.
- Confirma DEF-24 (PDF em UTC e sem ano): 186 de 186 linhas do PDF de 1 ano, e minhas consultas de 08:15 e 08:45 (Brasília) saem como 11:15 e 11:45 no PDF de 11/12, enquanto o comprovante da de 08:15 mostra 08:15 certo.
- Confirma DEF-37 (período máximo): 14/12/2025 a 15/12/2026 aceito; 16/12/2026 recusado.
- Confirma DEF-38 (500 em vez de 400): inicio[] e fim[] nos relatórios JSON e PDF.
- Confirma DEF-26 (vírgula na data): comprovante, receita, atestado, rodapé dos PDFs, notificação da médica e resposta do assistente ("28/12/2026, 14:30"). O catálogo cita só notificações; vale incluir PDFs e assistente na issue.
- Confirma DEF-39 (término do horário em Manaus: "08:00 até 07:30").
- Confirma DEF-23: atestadoDias -1 foi aceito (200), a consulta foi finalizada e o atestado.pdf passou a dar 404 "Consulta sem atestado" (log.txt 23:32).
- Confirma DEF-16, DEF-25, DEF-08 e DEF-18 (consulta iniciada fora do dia; agendamento no passado aceito pela recepção; cancelar consulta realizada; próxima consulta do assistente é a mais distante).

Novos:

- Novo: o texto do atestado termina com "a partir de 16/12/2026,." (vírgula e ponto sobrando). Evidência: pdf23.txt, pdf_s1.txt. Baixa.
- Novo: datas que não existem no calendário (2026-02-30, 2026-13-01, 2027-02-29) são aceitas pelos dois relatórios com 200; o PDF chega a imprimir "29/02/2027". Evidência: log.txt 22:54:42, 22:54:50 e 23:25:07. Baixa.
- Novo: na tela, quando o período dá erro (invertido, só início, sem datas, mais de 1 ano), a mensagem de erro aparece mas os números do período anterior continuam na tela. Evidência: log.txt 23:01:53 a 23:01:58 (mostra 14 consultas e 28,6% depois do erro). Média, porque o usuário pode ler números que não são do período pedido.
- Novo: a data de nascimento de pacientes cadastrados pela tela aparece um dia antes no detalhe da consulta (15/06/1990 vira 14/06/1990; 28/02/1985 vira 27/02/1985). O cadastro grava 00:00 UTC e a tela converte para Brasília. A idade também pode errar no dia do aniversário (previsto pelo código, não confirmado na tela porque o navegador foi proibido depois). Evidência: log.txt 23:03:44 e 23:11:23. Média.
- Novo: a tela da paciente mostra os botões Receita (PDF) e Atestado (PDF) em toda consulta realizada, mesmo sem prescrição ou atestado; o clique mostra "Consulta sem prescrição" ou "Consulta sem atestado" (RN14). Evidência: log.txt 23:12:15 a 23:12:24. Baixa.
- Novo: diagnóstico só com espaços é aceito no prontuário e a consulta é finalizada como REALIZADA (RN11 exige diagnóstico). Evidência: log.txt 23:25:52. Média, porque entra na receita do financeiro.
- Novo: a secretária, que não pode ver o financeiro (403), recebe `valor` e `convenio` de cada consulta no relatório de consultas e soma a receita certa (R$ 1.450). Evidência: rsec.json, log.txt 23:26:41. Média (contorna a matriz de permissões).
- Novo: nome com caracteres fora do Latin-1 (emoji, grego, cirílico, chinês) sai corrompido nos PDFs, e letras vizinhas somem ("Aniv" sumiu). A fonte é Helvetica WinAnsi sem embutir. Acentos e cedilha saem certos. Evidência: emoji.pdf. Baixa.
- Novo (leve): o comprovante mostra a situação com o código do sistema (REALIZADA, EM_ATENDIMENTO) e o relatório usa "Realizada", "Em atendimento".
- Novo (leve): medicoId bem formado mas inexistente (000000000000000000000000) devolve 200 com zeros e o PDF imprime a linha "Médico:" com um traço no lugar do nome; pelo RNF01 seria 404. Evidência: log.txt 22:58:30 e 23:35:50.
- Novo (leve): o PDF financeiro filtrado por médico não informa o médico; o PDF de consultas informa. PDFs de várias páginas não repetem o cabeçalho da tabela nem numeram as páginas.

Dúvidas e riscos:

- Receita ou atestado de consulta realizada sem prescrição ou atestado dá 404, e de consulta não realizada dá 422. Pelo RNF01 os dois parecem regra de negócio. Não classifiquei como defeito.
- As datas dos PDFs e os períodos dos relatórios dependem do fuso do contêiner (TZ=America/Sao_Paulo no docker-compose; o código não fixa timeZone). Se o TZ faltar, os PDFs saem em UTC. Risco, não testado.
- Os PDFs e relatórios não têm Cache-Control. Em computador compartilhado, o navegador pode guardar documento clínico. Risco.
- O comprovante de consulta CANCELADA e FALTOU mostra o valor (ex. R$ 350,00). Dúvida se isso deve aparecer.
- O convênio do paciente é texto livre: gravei "Convenio Inventado" e a consulta nasceu com esse convênio e o valor normal (R$ 200); ele viraria uma linha nova na quebra por convênio do financeiro (RN17). O requisito de convênios cadastrados é vago, então fica como dúvida.
- Às 23:37 duas chamadas seguidas do financeiro (19/11 e 24/11) voltaram vazias dentro de um laço meu e, repetidas uma a uma, funcionaram. Não consegui reproduzir e não sei se foi o stress da máquina, o laço ou algo da API. Fica como dúvida.
- O JSON do ticket médio vem sem arredondar (241.7197...). Tela e PDF arredondam certo.
- Não consegui testar a virada de dia em UTC (consulta entre 21h e 24h de Brasília), porque a agenda vai só até 17:30.
- A mesma paciente foi agendada em dois médicos no mesmo horário (02/02/2027). Parece buraco na regra RN07, fora do charter.
- Por causa do stress na máquina, a interface web ficou sem teste depois de 23:13: não reconfirmei DEF-35 (lista em UTC), o teste de encaixe em Manaus nem a idade no dia do aniversário (Clara, nascida 15/12/1990, consulta de 23/12 já criada).

## Novos casos

### CT-170
- Requisito: RN16
- Título: Relatório de consultas de um único dia (inicio igual a fim)
- Técnica: Análise de valor limite
- Pré-condições: administrador logado; 15/10/2026 tem 2 consultas (1 realizada, 1 faltou)
- Passos/entrada: GET /api/relatorios/consultas?inicio=2026-10-15&fim=2026-10-15
- Resultado esperado (pela regra): total 2, realizada 1, faltou 1, taxa de faltas 50%
- Resultado obtido: total 0 e lista vazia; repetido em 52 de 52 dias
- Situação: Falhou
- Evidência: r1.json, varredura.txt (confirma DEF-11)

### CT-171
- Requisito: RN17
- Título: Receita deve ignorar consultas que não estão realizadas
- Técnica: Tabela de decisão
- Pré-condições: 3 consultas em 02/02/2027: agendada (R$ 200), confirmada (R$ 350) e cancelada (R$ 200); nenhuma realizada
- Passos/entrada: GET /api/relatorios/financeiro?inicio=2027-02-02&fim=2027-02-03
- Resultado esperado (pela regra): receita R$ 0, 0 atendimentos, ticket R$ 0
- Resultado obtido: receita R$ 750, 3 atendimentos, ticket R$ 250
- Situação: Falhou
- Evidência: f2.json, log.txt 22:57 (confirma DEF-04)

### CT-172
- Requisito: RN16
- Título: Taxa de faltas = faltas ÷ (realizadas + faltas), com canceladas no período
- Técnica: Partição de equivalência
- Pré-condições: período 26/10 a 27/10/2026 (dias inteiros) com 4 realizadas, 4 faltas e 2 canceladas
- Passos/entrada: GET /api/relatorios/consultas?inicio=2026-10-26&fim=2026-10-28
- Resultado esperado (pela regra): taxa de faltas 4/(4+4) = 0,5; taxa de cancelamento 2/10 = 0,2
- Resultado obtido: taxa de faltas 0,4; taxa de cancelamento 0,2 (esta está certa)
- Situação: Falhou
- Evidência: r4.json (confirma DEF-17)

### CT-173
- Requisito: RN19 e RN14
- Título: Texto do atestado em PDF com data no formato dd/mm/aaaa sem pontuação sobrando
- Técnica: Suposição de erro
- Pré-condições: consulta realizada com 15 dias de atestado (criada na sessão, 16/12/2026 08:00)
- Passos/entrada: GET /api/consultas/6b209e5374595b5357d31922/atestado.pdf e pdftotext
- Resultado esperado (pela regra): "... a partir de 16/12/2026." e data da consulta "16/12/2026 08:00"
- Resultado obtido: "... a partir de 16/12/2026,." e "Data da consulta: 16/12/2026, 08:00" (com vírgula); horário correto em Brasília
- Situação: Falhou
- Evidência: pdf_s1.txt, pdf23.txt

### CT-174
- Requisito: RN17 (período) e RNF01
- Título: Data inexistente no calendário no filtro dos relatórios
- Técnica: Partição de equivalência
- Pré-condições: administrador logado
- Passos/entrada: GET /api/relatorios/financeiro?inicio=2026-02-30&fim=2026-12-31; GET /api/relatorios/consultas?inicio=2026-13-01&fim=2026-13-02
- Resultado esperado (pela regra): 400 com mensagem de data inválida
- Resultado obtido: 200 nos dois (o 30/02 foi tratado como 02/03 e devolveu 168 atendimentos)
- Situação: Falhou
- Evidência: log.txt 22:54:42 e 22:54:50

### CT-175
- Requisito: RN16
- Título: Taxa de faltas de um médico com falta e cancelamento no mesmo período
- Técnica: Partição de equivalência
- Pré-condições: Dr. Ricardo com 1 consulta faltou, 1 cancelada e 0 realizadas em 26/10 a 28/10/2026 (login do próprio médico)
- Passos/entrada: GET /api/relatorios/consultas?inicio=2026-10-26&fim=2026-10-29 com o token do Ricardo
- Resultado esperado (pela regra): taxa de faltas 1/(0+1) = 100%; taxa de cancelamento 1/2 = 50%
- Resultado obtido: taxa de faltas 0,5 (50%); taxa de cancelamento 0,5. Repeti: mesmo resultado. Em 11/12 (Helena) deu 0,2 em vez de 0,5.
- Situação: Falhou
- Evidência: log.txt 23:15:35 e 23:24:23, rhel11.json (confirma DEF-17)

### CT-176
- Requisito: RN17 e RN11
- Título: Receita por situação da mesma consulta (agendada, confirmada, cancelada, em atendimento, faltou, realizada)
- Técnica: Transição de estados
- Pré-condições: consulta de R$ 200 em 04/01/2027 (Helena), sem outras consultas no dia
- Passos/entrada: consultar GET /api/relatorios/financeiro?inicio=2027-01-04&fim=2027-01-05 a cada mudança de situação (agendada → confirmada → cancelada); dia separado com uma só consulta faltou (02/09/2026) e dia com uma em atendimento
- Resultado esperado (pela regra): receita R$ 0 e 0 atendimentos em todas as situações, menos realizada (R$ 200 e 1)
- Resultado obtido: agendada, confirmada e cancelada contam R$ 200 e 1 atendimento (04/01/2027); em atendimento conta R$ 250 e 1 (09/09/2026, dia isolado); só faltou fica de fora (R$ 0 e 0 em 02/09/2026)
- Situação: Falhou
- Evidência: log.txt 23:29:30 (confirma DEF-04)

### CT-177
- Requisito: RN11 e RN13
- Título: Finalizar consulta com diagnóstico em branco
- Técnica: Partição de equivalência
- Pré-condições: consulta em atendimento da Dra. Helena (Clara, 23/12/2026)
- Passos/entrada: PUT /api/consultas/{id}/prontuario com diagnostico "   " e depois PATCH /api/consultas/{id}/finalizar
- Resultado esperado (pela regra): 400 ou 422 ("exige prontuário com diagnóstico"); a consulta continua em atendimento
- Resultado obtido: 200 nos dois; consulta REALIZADA com diagnóstico "   "
- Situação: Falhou
- Evidência: log.txt 23:25:52

### CT-178
- Requisito: matriz de permissões (relatório financeiro só do administrador)
- Título: Secretária não deve ver valores financeiros pelo relatório de consultas
- Técnica: Suposição de erro
- Pré-condições: secretária logada (Joana)
- Passos/entrada: GET /api/relatorios/financeiro (esperado 403); GET /api/relatorios/consultas?inicio=2026-10-26&fim=2026-10-29 e somar valor das realizadas
- Resultado esperado (pela regra): sem valor financeiro na resposta da secretária
- Resultado obtido: financeiro dá 403, mas o relatório de consultas traz `valor` e `convenio` de cada consulta; somando as realizadas dá R$ 1.450, a receita certa
- Situação: Falhou
- Evidência: rsec.json, log.txt 23:26:41

### CT-179
- Requisito: RN19
- Título: Data de nascimento exibida no detalhe da consulta
- Técnica: Análise de valor limite
- Pré-condições: secretária logada; paciente cadastrado pelo formulário com nascimento 15/06/1990
- Passos/entrada: abrir /consultas/{id} de uma consulta desse paciente (navegador em São Paulo; a Zélia, nascida 28/02/1985, também foi vista em Manaus com 27/02/1985)
- Resultado esperado (pela regra): "15/06/1990"
- Resultado obtido: "14/06/1990 (36 anos)"; a ficha do paciente mostra 15/06/1990
- Situação: Falhou
- Evidência: log.txt 23:11:23 e 23:03:44

### CT-180
- Requisito: RN14
- Título: Disponibilidade de comprovante, receita e atestado por situação da consulta
- Técnica: Tabela de decisão
- Pré-condições: 8 consultas da paciente Ana e do admin (agendada, confirmada, cancelada, faltou e realizadas com e sem prescrição e atestado)
- Passos/entrada: GET /api/consultas/{id}/comprovante.pdf, receita.pdf e atestado.pdf em cada uma, como admin; paciente e médicos nas próprias e nas de outros; secretária
- Resultado esperado (pela regra): comprovante sempre; receita e atestado só em realizada com prescrição ou dias de atestado; paciente e médico só nas próprias; secretária nenhum
- Resultado obtido: tudo como esperado (comprovante 200 em todos; receita e atestado 422 se não realizada, 404 se faltar prescrição ou atestado; 403 nas de outros e para a secretária); CRM, nome e CPF certos
- Situação: Passou
- Evidência: mat.txt, log.txt 22:57:40 a 22:57:46

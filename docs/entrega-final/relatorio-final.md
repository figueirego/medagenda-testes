# Relatório final e parecer de validação do MedAgenda

Disciplina Teste de Software (2026.2), Ciências da Computação, Unifacisa. Prof. Bruno Rafael Araújo Vasconcelos.
Equipe de qualidade: João Matheus de Figueirêdo Tavares, Pedro Henrique de Paula Cabral, Gabriel Arthur Gomes dos Santos e Saniel Martins Nóbrega.

## 1. Introdução e resumo executivo

Validamos o sistema MedAgenda (React, Node.js/Express e MongoDB, rodando em Docker) comparando o
comportamento dele com a especificação de requisitos (RF01 a RF15, RN01 a RN19, RNF01 a RNF07 e a matriz de
permissões da seção 3.1). Testamos o sistema do jeito que foi entregue, sem mexer no código da aplicação. Todo
o código que escrevemos fica na pasta `tests/`.

Testamos login e permissões por perfil, cadastro de pacientes e de contas, agendamento, confirmação, falta e
cancelamento, o ciclo de vida da consulta e o prontuário, retorno e cobrança, os relatórios de consultas e
financeiro, notificações, assistente virtual e a emissão de PDFs. Também olhamos os requisitos não funcionais:
códigos HTTP, segurança e LGPD, desempenho e acessibilidade.

Resumo dos números:

- API (Jest + Supertest): 85 casos; na rodada de evidência salva, 62 passaram e 23 falharam (ver a nota na
  seção 5.1 sobre duas verificações sensíveis a horário/concorrência).
- E2E (Playwright): 5 fluxos em 3 configurações (Chrome 1280 px, 390 px e Firefox 1280 px), 15 de 15 passaram.
- BDD (Cucumber): 4 cenários, 1 passou e 3 reproduzem defeitos (RN08, RN09 e RN12).
- Desempenho (k6): 0% de erros, mas p95 de cerca de 8,5 s (a meta é menos de 800 ms), então o RNF03 não foi
  atingido no nosso ambiente de teste.
- Acessibilidade (axe): uma violação crítica que se repete (o sino sem nome acessível); a tela de login não
  teve violações.
- 31 defeitos no total: 25 pela automação de API, 2 nos não funcionais e 4 por verificação manual.
- Sendo 4 críticos e cerca de 11 altos; o resto é médio ou baixo.

Parecer, em uma frase: **não recomendamos liberar o MedAgenda** para uso com pacientes reais nesta versão. Há
defeitos críticos de segurança e privacidade, e defeitos altos em regras centrais de agenda, cobrança e ciclo
da consulta. Isso contraria o critério de saída do próprio plano (seção 9.5), que pede nenhum defeito crítico
ou alto em aberto. O detalhamento está na seção 8.

## 2. Plano de testes (versão final)

O plano completo está na Entrega 1 (seção 9 do documento) e foi mantido e seguido aqui. Em resumo, a
abordagem que aplicamos de fato foi:

- Níveis: teste de sistema (caixa-preta na API e na interface) e aceitação (seguindo a rotina dos quatro
  perfis da clínica).
- Técnicas: partição de equivalência, análise de valor limite, tabela de decisão e transição de estados. Além
  dessas, usamos suposição de erro e duas sessões exploratórias (ver `casos-de-teste.md`).
- Ferramentas: Jest + Supertest na API, Playwright com Page Objects no E2E e na compatibilidade, Cucumber.js
  no BDD em português, k6 no desempenho, @axe-core/playwright mais teclado na acessibilidade, pdf-parse para
  conferir os PDFs e GitHub Actions no CI.
- Critérios de saída e liberação: 100% dos casos executados com evidência; todos os RF, RN, RNF e a matriz
  3.1 cobertos; e, para liberar, nenhum defeito crítico ou alto em aberto, com as metas de RNF03 e RNF04
  atendidas.

### Alterações em relação à Entrega 1 (o que mudou e por quê)

- Arrumamos as correções de forma que o professor apontou: tiramos o texto de instrução do modelo, colocamos o
  título da seção 9.4 Abordagem e corrigimos "Cobre" (estava "Coobre").
- O documento agora vai como link do documento online (não mais da pasta), com acesso liberado ao professor, e
  cada integrante faz o próprio envio no Canvas.
- Mantivemos as interpretações que registramos em 9.9 (por exemplo, taxa de faltas de 100% quando só há
  faltas, e a janela de 24 h do lembrete). Elas guiaram os casos de RN10, RN11, RN15, RN16 e RN17.

## 3. Casos de teste e matriz de rastreabilidade

Estão em `docs/entrega-final/casos-de-teste.md`: são 92 casos (CT-001 a CT-092) cobrindo RN01 a RN19, a matriz
de permissões 3.1 e os RNF. O documento traz as técnicas obrigatórias, os cenários BDD, as duas sessões
exploratórias e a matriz de rastreabilidade, que liga cada requisito aos casos que o verificam.

## 4. Automação e CI

| Frente | Ferramenta | Pasta | Como executar |
|---|---|---|---|
| API, regras e permissões | Jest + Supertest | `tests/api` | `npm run test:api` |
| Interface (5 fluxos E2E, POM) | Playwright | `tests/e2e` | `npm run test:e2e` |
| BDD (RN08, RN09, RN12) | Cucumber.js | `tests/bdd` | `npm run test:bdd` |
| Desempenho (RNF03) | k6 | `tests/carga` | `npm run test:carga` |
| Acessibilidade (RNF04) | axe + teclado | `tests/a11y` | `npm run test:a11y` |
| PDFs (RN14) | pdf-parse | `tests/api/pdf.test.js` | junto do `test:api` |

Cada teste prepara os próprios dados e calcula as datas no fuso de Brasília na hora de rodar (nada de data
fixa no código), para funcionar em qualquer dia da semana. A base da API é configurável pela variável
`API_URL` (padrão `http://localhost:3000`), para rodar igual no CI e na máquina do professor.

O pipeline está em `.github/workflows/ci.yml`: ele sobe o MedAgenda com Docker Compose, espera o
`/api/saude` responder, restaura o seed, roda a suíte a cada push e guarda os relatórios como artefatos. O
código do sistema fica na pasta `medagenda/` do repositório exatamente como o professor entregou, sem
nenhuma alteração, só para o pipeline conseguir subir o sistema.

## 5. Resultados da execução

### 5.1 API (Jest + Supertest)

A suíte tem 85 casos. Na rodada de evidência salva (`docs/evidencias/api-run.txt`), 62 passaram e 23
falharam. Cada falha corresponde a um defeito. Ao todo, 25 casos de API apontam defeito (DEF-01 a DEF-23 mais
DEF-30 e DEF-31, os dois achados na revisão interna). Duas dessas verificações dependem do contexto e podem
não disparar fora dele: a de RN08 precisa de um horário livre a menos de 2 h (só existe em horário comercial)
e a de RNF06 depende de uma corrida entre dois pedidos simultâneos. Nesta rodada (à noite) elas não
dispararam, por isso 23 e não 25. Os dois defeitos (DEF-09 e DEF-07) estão confirmados mesmo assim: pela
causa-raiz no código, pelo catálogo e, no caso de RN08, também pelo cenário BDD. Os requisitos com defeito
foram: RN03, RN04, RN05 (3), RN07 (2), RN08, RN09, RN10, RN11 (2), RN12, RN13 (2), RN15, RN16 (2), RN17,
RN18 (2), RNF02 (2), RNF06 e a matriz 3.1.

### 5.2 Interface (E2E) e compatibilidade (Playwright)

Cinco fluxos com Page Objects, rodados em três configurações (Chrome 1280 px, mobile 390 px e Firefox 1280 px).
Passaram os 15:

| Fluxo | Resultado |
|---|---|
| Paciente agenda e cancela (portal) | Passou |
| Recepção agenda e confirma | Passou |
| Médico atende e emite receita (PDF) | Passou (download do `%PDF-` conferido) |
| Administrador cria uma conta | Passou (a conta aparece na lista) |
| Exportação de relatório (PDF) | Passou (download do `%PDF-` conferido) |

As funcionalidades principais funcionam de ponta a ponta pela interface, em Chrome e Firefox e nas duas
larguras (RNF05). Nenhum defeito de aplicação impediu os fluxos. Os defeitos que achamos estão nas regras, no
controle de acesso (que só dá para ver chamando a API) e nos não funcionais. O relatório HTML fica em
`reports/playwright`.

### 5.3 Desempenho (k6, RNF03)

Carga de 50 usuários simultâneos por 30 s nas rotas de horários livres (`GET /medicos/:id/horarios`) e da
agenda do dia (`GET /consultas?data=`):

| Métrica | Medido | Meta (RNF03) | Situação |
|---|---|---|---|
| Erros | 0,00% | < 1% | Atingiu |
| p95 do tempo de resposta | ≈ 8,5 s | < 800 ms | Não atingiu |

Conclusão: o RNF03 não foi atendido no nosso ambiente. Vale uma ressalva importante: medimos em Docker Desktop
no macOS, com um salto de rede a mais (`host.docker.internal`), então recomendamos rodar de novo no
ambiente-alvo ou no CI (Linux) antes de cravar que o gargalo é da aplicação. Mesmo assim, como as coleções
mais acessadas não têm índice e os horários livres são calculados em memória a cada requisição, achamos que
tem problema na aplicação também. O relatório fica em `docs/evidencias/k6-run.txt`.

### 5.4 Acessibilidade (axe + teclado, RNF04)

Varredura WCAG 2.1 AA (@axe-core/playwright, tags wcag2a e wcag2aa):

| Tela | Violações |
|---|---|
| Login | 0 |
| Agendar consulta | 1 crítica (`button-name`) |
| Notificações | 1 crítica (`button-name`) |
| Assistente virtual | 1 crítica (`button-name`) |

A violação é o sino de notificações no cabeçalho (`web/src/Layout.jsx`). O botão só tem um `<svg>` dentro e
não tem `aria-label`, então um leitor de tela não consegue dizer o que ele faz (DEF-28). Ela é intermitente,
porque o botão só ganha um nome acessível quando aparece o contador de não lidas. A navegação só com teclado
na tela de login funcionou (o Tab passa por E-mail, Senha e Entrar, e o Enter envia). O relatório fica em
`reports/a11y`.

### 5.5 Resultados por perfil

Testamos cada funcionalidade com os quatro perfis, pela API (matriz de permissões) e pela interface (fluxos
E2E). Nenhum caso ficou bloqueado (0 bloqueados): o ambiente subiu e o login dos quatro perfis funcionou, que
são os critérios de entrada do plano. Resumo por perfil:

| Perfil | O que passou | Principais defeitos ligados ao perfil |
|---|---|---|
| Administrador | cria contas, vê relatórios e painel | DEF-04 e DEF-11 (relatórios), DEF-02 (login de desativado vale para todos) |
| Secretária | agenda e confirma, cadastra paciente, painel | DEF-13 (cria conta de acesso, que é só do admin), DEF-06 e DEF-07 (agenda) |
| Médico | atende, registra prontuário, emite PDF, painel | DEF-16 (inicia em outro dia), DEF-30 (grava prontuário de consulta de outro médico) |
| Paciente | agenda e cancela as próprias, usa assistente, painel | DEF-01 e DEF-31 (vê dados de outros pacientes), DEF-09 e DEF-10 (prazos), DEF-18 (assistente) |

## 6. Defeitos encontrados

A tabela completa, com os 31 defeitos, severidade, prioridade, causa-raiz e caso, está em
`docs/resultados/defeitos.md`. Os relatórios completos no modelo 7.2 estão em `docs/resultados/` (críticos e
altos em `issues-criticas-altas.md`, médios e baixos em `issues-medias-baixas.md`) e cada defeito virou uma
issue no repositório (DEF-NN corresponde à issue #NN). Os principais:

| ID | Req. | Defeito | Severidade |
|---|---|---|---|
| DEF-01 | RNF02 e 3.1 | Paciente acessa consultas e dados (nome, CPF) de outro paciente via `?pacienteId` | Crítica |
| DEF-02 | RN04 | Conta desativada faz login e recebe token | Crítica |
| DEF-30 | RN13 e 3.1 | Médico grava o prontuário de uma consulta de outro médico | Crítica |
| DEF-31 | RNF02 e 3.1 | Injeção de operador no filtro (`?pacienteId[$ne]=`) vaza a PII de todos os pacientes | Crítica |
| DEF-03 | RN18 | Urgência em maiúsculas não encaminha ao SAMU | Alta |
| DEF-04 | RN17 | Receita do financeiro soma consultas não realizadas | Alta |
| DEF-05 | RN10 | Retorno gratuito sem consulta realizada anterior | Alta |
| DEF-06 | RN07 | Sobreposição parcial de horário aceita (dois pacientes no mesmo horário) | Alta |
| DEF-07 | RNF06 | Duplo agendamento simultâneo cria duas consultas | Alta |
| DEF-08 | RN11 | Cancelamento de consulta já realizada (estado final alterado) | Alta |
| DEF-09 | RN08 | Antecedência mínima de 2 min em vez de 2 h | Alta |
| DEF-10 | RN12 | Paciente cancela com até 12 h (a regra é 24 h) | Alta |
| DEF-11 | RN16 | Relatório não inclui o dia final do período | Alta |
| DEF-12 | RN03 | Troca de senha aceita senha fraca | Alta |
| DEF-13 | RN01 e 3.1 | Secretária cria conta de acesso de paciente | Alta |
| DEF-14 a DEF-27 | vários | RN09, RN07 (bloco), RN11 (iniciar), RN16 (taxa), RN18 (próxima), RN15, RN05 (3), RN13, RN19 (2), RN07 (passado) e 3.1 (valor) | Média/Baixa |
| DEF-28 | RNF04 | Sino de notificações sem nome acessível (`button-name`) | Média |
| DEF-29 | RNF03 | Desempenho abaixo da meta (p95 ≈ 8,5 s com 50 usuários) | Média |

## 7. Testes não funcionais: desempenho, acessibilidade, segurança e privacidade

Segurança e privacidade (RNF02 e LGPD): foram os problemas mais graves. O DEF-01 expõe dados sensíveis (nome,
CPF e histórico) de um paciente para outro, e o DEF-31 é pior, porque com `?pacienteId[$ne]=...` um paciente
lista todas as consultas e a PII de todos os pacientes de uma vez. O DEF-30 deixa um médico gravar o
prontuário de uma consulta de outro médico, e o DEF-02 deixa uma conta desativada continuar entrando. Do lado
bom, as senhas são guardadas como hash e não voltam na resposta do login, e o token expira em 8 h. Ainda como
observação (parte fora do escopo de infra do plano): a sessão não é revalidada quando a conta é desativada
(vale até o token expirar), não há rate-limit no login, o `JWT_SECRET` tem um fallback fraco no código e o
CORS está liberado para qualquer origem.

Desempenho (RNF03): não foi atingido no nosso ambiente (p95 de cerca de 8,5 s para a meta de 800 ms, com 0%
de erros). É o DEF-29, que precisa ser reconfirmado no ambiente-alvo. Ver a seção 5.3.

Acessibilidade (RNF04): as telas de agendamento, notificações e assistente têm uma violação crítica de
`button-name` (o sino sem `aria-label`), que é o DEF-28. A tela de login não teve violações e a navegação por
teclado funcionou. Ver a seção 5.4.

## 8. Parecer de validação e riscos remanescentes

**Parecer: não liberar o MedAgenda para uso com pacientes reais nesta versão.**

Justificativa, com base nos critérios de saída do plano (9.5), nos riscos para o paciente e na severidade dos
defeitos em aberto:

1. O critério de liberação não foi atendido. O plano pede nenhum defeito crítico ou alto em aberto, e temos 4
   críticos e cerca de 11 altos. Como o enunciado proíbe mexer no código, nenhum foi corrigido.
2. Privacidade (LGPD): o DEF-01 e, pior, o DEF-31 vazam dados pessoais e de saúde entre pacientes (o DEF-31
   despeja a base inteira). É um risco legal e ético grave, sem contorno do lado da aplicação.
3. Controle de acesso: o DEF-02 (conta desativada entra), o DEF-13 (secretária cria contas) e o DEF-30
   (médico grava prontuário de consulta de outro médico) furam as permissões previstas.
4. Dinheiro: o DEF-04 (receita contando consultas não realizadas) e o DEF-05 (retorno gratuito indevido)
   atrapalham o faturamento da clínica.
5. Segurança clínica: o DEF-03 não manda ligar para o SAMU quando a mensagem de urgência vem em maiúsculas.
6. Agenda e atendimento: o DEF-06 e o DEF-07 deixam dois pacientes no mesmo horário; o DEF-08 e o DEF-16
   quebram o ciclo da consulta; o DEF-09 e o DEF-10 afrouxam os prazos de agendamento e de cancelamento.

Riscos que continuam caso a clínica use a versão atual: exposição de dados de pacientes, cobrança errada,
choque de horário na agenda e falha em orientar uma urgência. Recomendamos corrigir pelo menos os críticos e
os altos e rodar a suíte de novo (ela já reproduz todos eles) antes de qualquer liberação.

## 9. Lições aprendidas

- Testar a API direto, e não só a interface, fez diferença. O defeito mais grave (DEF-01) só aparece quando a
  gente chama a listagem com o `pacienteId` de outra pessoa; a tela esconde a opção, mas a API deixa passar.
- Regras que dependem do relógio (RN08, RN12) só ficam confiáveis se a data for calculada na hora de rodar.
  Se tivéssemos fixado datas no código, os testes quebrariam sozinhos em outro dia.
- Partir das técnicas (valor limite, tabela de decisão, transição de estados) levou direto à maioria dos
  defeitos.
- Automatizar a conferência dos PDFs e das contas dos relatórios pegou erros que passam batido quando a gente
  só confere no olho.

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
npm run test:carga      # k6 (desempenho), precisa do k6 instalado
```

A base da API pode ser trocada com `API_URL` (por exemplo, `API_URL=http://localhost:3001 npm run test:api`).

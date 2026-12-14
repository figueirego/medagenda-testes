# Guia da entrega final (passo a passo)

Objetivo: enviar no Canvas o **link do documento online** da versão final, com o repositório, o vídeo e o
parecer, sem repetir os erros da Entrega 1. Prazo: terça, 15/12/2026, antes da aula.

## A. O que já está pronto

- `MedAgenda-Entrega-Final.docx` (nesta pasta): cópia do documento da Entrega 1 com as correções do feedback
  e as seções novas. Ele já tem:
  - o texto de instrução do modelo apagado, o título "9.4 Abordagem", "Cobre" no lugar de "Coobre" e as
    outras correções da tabela 9.10 ("O que mudou desde a Entrega 1 e por quê");
  - a seção 9 como versão final do plano (2.0), a seção 10 com os 159 casos de teste e a matriz de
    rastreabilidade, a seção 11 com o relatório final e o parecer, a 12 com a conclusão, a 13 com as
    referências (título e URL) e o Apêndice A com os 40 relatórios de defeito;
  - os diagramas e os prints da execução (pipeline, relatório do Playwright, issues e telas com defeito).
- Repositório público: https://github.com/figueirego/medagenda-testes, com README de como executar, a
  suíte, o pipeline, as evidências e as 40 issues de defeito (#1 a #40).

## B. Subir o documento e deixar online

O enunciado pede uma **cópia** do documento da Entrega 1, completada, com um **link novo**. O `.docx` já é
essa cópia (o documento original da Entrega 1 não foi alterado).

1. No Google Drive: **Novo → Upload de arquivo** → `MedAgenda-Entrega-Final.docx`.
2. Abra o arquivo e use **Arquivo → Salvar como Documentos Google**. Trabalhe nessa versão.
3. Na capa, troque o texto marcado em amarelo `[COLE AQUI O LINK DO VÍDEO]` pelo link do vídeo (seção D) e
   tire o destaque amarelo.
4. Confira o sumário (clique nele e em **Atualizar**) e dê uma olhada geral nas tabelas.

## C. Liberar acesso e enviar no Canvas

1. No documento: **Compartilhar** → adicione `bruno.vasconcelos@maisunifacisa.com.br` como **Editor** ou
   **Comentarista** → **Enviar**.
2. **Copiar link**. É o link do DOCUMENTO, não da pasta do Drive (foi o erro da Entrega 1).
3. Teste o link numa janela anônima: precisa pedir login do Google e não pode aparecer "Você precisa de
   acesso" para o e-mail do professor.
4. No Canvas → tarefa **Segunda Entrega** → **Iniciar tarefa** → aba **URL do site** → cole o link →
   **Enviar tarefa**. Confira se aparece a data e a hora do envio.
5. **Os quatro integrantes enviam**, cada um na própria conta (na Entrega 1 só apareceu um envio).

## D. Vídeo (até 5 minutos)

Roteiro sugerido, com os números da execução final:

1. (0:00 a 0:30) Equipe, o MedAgenda e o nosso papel de time de qualidade.
2. (0:30 a 1:15) O plano em uma tela: riscos priorizados pelo impacto no paciente e critérios de saída.
3. (1:15 a 2:30) A suíte: abrir a execução do GitHub Actions
   (https://github.com/figueirego/medagenda-testes/actions/runs/49400014421) e mostrar as frentes. Na API
   são 145 testes: 103 passam e 42 falham, e cada falha é um defeito registrado. Abrir o relatório do
   Playwright com o print de uma falha (a agenda mostrando a hora em UTC, DEF-35).
4. (2:30 a 4:00) Defeito crítico ao vivo, o DEF-31: com o sistema no ar, rodar
   `bash docs/demos/def-31-vazamento.sh` (ou `API_URL=http://localhost:3001 bash docs/demos/def-31-vazamento.sh`
   se a API estiver em outra porta). A paciente Ana vê só as próprias consultas no pedido normal e, com
   `?pacienteId[$ne]=...`, recebe as consultas e o CPF de todos os pacientes.
5. (4:00 a 5:00) Parecer: não liberar, com 6 críticos e 11 altos em aberto, e o que fica como risco.

Suba no YouTube como "Não listado" e cole o link na capa do documento (seção B, passo 3).

## E. Apresentação (15 minutos, todos os integrantes)

Sugestão de divisão pelos papéis do plano (9.7), para cada um falar da parte que é sua:

| Tempo | Assunto | Papel no plano |
|---|---|---|
| 3 min | Contexto, plano, riscos e critérios de saída | Líder de testes |
| 4 min | Casos de teste, técnicas, BDD e matriz de rastreabilidade | Analista de testes |
| 4 min | Automação, pipeline e demonstração (DEF-31 ou DEF-35) | Engenheiro de automação |
| 4 min | Defeitos (severidade, frequência, issues) e parecer | Testador e gestor de defeitos |

## F. Conferência final antes de enviar

- [ ] Link do vídeo na capa, sem o destaque amarelo.
- [ ] Professor com acesso de Editor ou Comentarista; link testado em janela anônima.
- [ ] Link do documento (não da pasta) enviado no Canvas pelos quatro integrantes.
- [ ] Repositório público abrindo: https://github.com/figueirego/medagenda-testes

# Guia da 2ª entrega — o que fazer (passo a passo)

Objetivo: enviar no Canvas o **link do documento online** da versão final, com o repositório, o vídeo e o
parecer, sem repetir os erros da 1ª entrega.

## A. Corrigir os erros apontados na 1ª entrega (feedback do professor)

Na **cópia** do documento (ver seção B), antes de enviar:
1. **Apagar o texto de instrução do modelo.** Remova as frases do enunciado que sobraram, em especial
   "Em grupos de 3 a 4 pessoas, vocês atuarão como a equipe de qualidade contratada...". O documento entregue
   deve conter só o conteúdo do grupo (identificação + plano + casos + resultados + parecer), não o enunciado.
2. **Dar título à seção 9.4.** Garanta que "9.4 Abordagem" apareça como **título** (estilo de cabeçalho),
   separado do parágrafo anterior (na 1ª entrega ele ficou grudado no fim de 9.3).
3. **Corrigir o typo:** trocar "Coobre" por **"Cobre"** (na frase sobre transição de estados em 9.4).
4. **Enviar o link do DOCUMENTO, não da pasta** (ver seção D) — foi o que custou −0,5.
5. **Todos os 4 integrantes enviam** a tarefa no Canvas (na 1ª entrega só apareceu 1 envio).

## B. Montar o documento final (versão 2)

O enunciado manda: "Faça uma **cópia** do documento da Primeira Entrega, complete essa cópia e envie o novo
link." Então:
1. Abra o Google Doc da 1ª entrega → **Arquivo → Fazer uma cópia** → nomeie "MedAgenda – Entrega Final".
2. Aplique as correções da seção A.
3. **Acrescente** as novas seções, coladas a partir dos arquivos deste repositório (em `docs/entrega-final/`):
   - `relatorio-final.md` → vira as seções novas: resumo executivo, automação e CI, resultados da execução,
     defeitos, não funcionais, **parecer de validação** e lições aprendidas.
   - `casos-de-teste.md` → a tabela de casos (CT‑001..CT‑088), as técnicas, os cenários BDD, as sessões
     exploratórias e a matriz de rastreabilidade.
   - `../resultados/defeitos.md` → a tabela completa de defeitos (pode ir como anexo).
   > Dica para colar no Google Docs: cole como texto; as tabelas em Markdown podem precisar virar tabelas do
   > Docs (ou cole no Word Online, que converte melhor). Se preferir, uso um `.docx` — é só pedir.
4. Atualize os dois links no topo do documento:
   - Repositório: `https://github.com/figueirego/medagenda-testes`
   - Vídeo: o link do YouTube (seção E).

## C. Repositório (já preparado neste worktree)

O repositório tem a suíte automatizada (`tests/api`, `tests/e2e`, `tests/bdd`, `tests/carga`, `tests/a11y`),
o pipeline (`.github/workflows/ci.yml`), os documentos (`docs/entrega-final/`), o catálogo de defeitos
(`docs/resultados/defeitos.md`) e as evidências de execução (`docs/evidencias/`). Os 31 defeitos estão
abertos como issues (#1 a #31), com labels de severidade, prioridade e requisito.

## D. Liberar acesso e enviar no Canvas

1. No Google Docs do documento final: **Compartilhar** → adicione `bruno.vasconcelos@maisunifacisa.com.br`
   como **Editor** ou **Comentarista** → **Enviar**.
2. **Copiar link** (o link do DOCUMENTO, não da pasta do Drive).
3. No Canvas → tarefa **Segunda Entrega** → **Iniciar tarefa** → aba **URL do site** → cole o link →
   **Enviar tarefa**. Confirme que aparece data e hora.
4. Confirme que o repositório está **público** (está) ou adicione o professor como colaborador.
5. **Cada integrante** repete o envio (ou confirme com o professor se é um envio por grupo).

## E. Vídeo (até 5 minutos) — roteiro

1. (0:00–0:30) Apresentação: equipe, o MedAgenda e o papel de time de qualidade.
2. (0:30–1:30) Plano em uma tela: escopo, riscos priorizados pelo impacto no paciente e critérios de saída.
3. (1:30–3:00) Suíte rodando: `npm run test:api` mostrando 55 verdes e 23 vermelhos; abrir 1–2 testes que
   falham (ex.: login de conta desativada e o IDOR do `?pacienteId`).
4. (3:00–4:00) Demonstração ao vivo de 1 defeito crítico: logar como a paciente Ana e puxar as consultas do
   Carlos pela API (DEF‑01); e login do pedro.santos desativado (DEF‑02).
5. (4:00–5:00) Parecer: por que **não** liberar (críticos + altos em aberto), e CI/automação.

## F. Issues de defeito (abrir no GitHub, modelo da seção 7.2)

Os 31 defeitos já estão abertos como issues (#1 a #31) no modelo da seção 7.2, cada uma com requisito
violado, severidade/prioridade, ambiente, pré‑condições, passos, resultado esperado e obtido, frequência e
evidência. Os textos completos também estão em `docs/resultados/issues-criticas-altas.md` (DEF‑01..13 e os
críticos novos) e `docs/resultados/issues-medias-baixas.md` (DEF‑14..29). Filtro rápido no GitHub, por
exemplo: `label:"severidade: crítica"` para os críticos.

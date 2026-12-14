# Resultados da execução — MedAgenda

Execução realizada em 14/12/2026, com o sistema no Docker Compose (seed restaurado antes de cada rodada).
Ambiente: macOS (Apple Silicon) + Docker Desktop; API em `http://localhost:3001` neste ambiente
(os testes usam `API_URL`, padrão `http://localhost:3000`). Os relatórios brutos ficam em `reports/`
(não versionados, conforme `.gitignore`).

## API — Jest + Supertest
- **85 casos.** Na rodada de evidência salva (`docs/evidencias/api-run.txt`): **62 passaram · 23 falharam.**
  Ao todo, 25 casos de API apontam defeito (DEF‑01 a DEF‑23 mais DEF‑30 e DEF‑31 em `defeitos.md`); duas
  verificações (RN08, por depender de horário livre, e RNF06, por depender de concorrência) só disparam em
  horário comercial, por isso nesta rodada caíram 23 e não 25.
- Requisitos com defeito: RN03, RN04, RN05 (×3), RN07 (×2), RN08, RN09, RN10, RN11 (×2), RN12, RN13 (×2),
  RN15, RN16 (×2), RN17, RN18 (×2), RNF02 (×2), RNF06 e a matriz 3.1.

## E2E — Playwright (Page Objects)
- **5 fluxos × 3 configurações (Chrome 1280, mobile 390, Firefox 1280) = 15/15 passaram.**
- Fluxos: paciente agenda e cancela; recepção agenda e confirma; médico atende e emite receita (PDF);
  admin cria conta; exportação de relatório (PDF). Downloads de PDF verificados pelo cabeçalho `%PDF-`.
- Nenhum defeito de aplicação bloqueou os fluxos (compatibilidade RNF05 ok).

## BDD — Cucumber.js (Gherkin em português)
- **4 cenários · 1 passou · 3 falharam** (reproduzindo os defeitos):
  - RN09 (Esquema do Cenário): 2 ativas → aceita (passou); 3 ativas → deveria recusar, mas aceitou (**DEF‑14**).
  - RN08: paciente agenda com < 2 h → deveria recusar, mas aceitou (**DEF‑09**).
  - RN12: paciente cancela com < 24 h → deveria recusar, mas aceitou (**DEF‑10**).

## Desempenho — k6 (RNF03)
- 50 VUs por 30 s nas rotas de horários livres e agenda do dia.
- **Erros: 0,00%** (meta < 1% — ok). **p95 ≈ 8,5 s** (meta < 800 ms — **não atingiu**) → **DEF‑29**.
- Caveat: medido em Docker Desktop no Mac via `host.docker.internal`; reconfirmar no ambiente‑alvo/CI.

## Acessibilidade — axe (@axe-core/playwright) + teclado (RNF04)
- Login: **0 violações**. Agendar consulta, Notificações, Assistente: **1 violação crítica cada** —
  `button-name` no sino de notificações sem `aria-label` (**DEF‑28**).
- Navegação só por teclado na tela de login: **funciona** (Tab e Enter).

## Consolidado
- 31 defeitos documentados (4 críticos, ~11 altos, demais médios/baixos). Inclui DEF‑30 (prontuário gravado
  por médico de outra consulta) e DEF‑31 (injeção de operador no filtro que vaza PII de todos os pacientes).
- Critério de saída para liberação (nenhum crítico/alto em aberto) **não atendido** → parecer: **não liberar**.

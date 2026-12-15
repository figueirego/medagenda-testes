"""Lê os resultados do JMeter e gera as tabelas do capítulo 3 (jmeter/resultados/analise.md e analise.json).

Carga: números da tabela Statistics do relatório HTML (relatorios/carga/statistics.json).
Stress: uma linha por degrau, calculada do stress.jtl pela janela de tempo de cada degrau (2 min cada; a
recuperação são os 3 min finais). p95 pelo método do posto mais próximo.
"""
import csv
import json
import math
import pathlib
import sys
from collections import defaultdict

J = pathlib.Path(sys.argv[1])
STRESS = sys.argv[2] if len(sys.argv) > 2 else "stress"  # ex.: stress-1, stress-2
RNF = ("05 Horários livres (RNF03)", "06 Agenda do dia (RNF03)")


def br(x, casas=2):
    return f"{x:,.{casas}f}".replace(",", "X").replace(".", ",").replace("X", ".")


def p95(v):
    v = sorted(v)
    return v[max(0, math.ceil(0.95 * len(v)) - 1)] if v else float("nan")


saida = {"carga": {}, "stress": []}
md = ["## Teste de carga (50 usuários, 5 min)", "",
      "| Requisição | Usuários | Amostras | Média (ms) | p95 (ms) | Erros (%) | Vazão (req/s) | RNF03 |",
      "|---|---|---|---|---|---|---|---|"]
est = json.loads((J / "relatorios/carga/statistics.json").read_text())
for nome, s in sorted(est.items(), key=lambda kv: (kv[0] == "Total", kv[0])):
    atende = "-"
    if nome in RNF:
        atende = "Atende" if s["pct2ResTime"] < 800 and s["errorPct"] < 1 else "Não atende"
    saida["carga"][nome] = s
    md.append(f"| {nome} | 50 | {s['sampleCount']} | {br(s['meanResTime'])} | {br(s['pct2ResTime'])} | "
              f"{br(s['errorPct'])} | {br(s['throughput'])} | {atende} |")

linhas = list(csv.DictReader(open(J / f"resultados/{STRESS}.jtl", newline="")))
t0 = min(int(r["timeStamp"]) for r in linhas)
JANELAS = [("1", 50, 0, 120), ("2", 100, 120, 240), ("3", 200, 240, 360), ("4", 400, 360, 480),
           ("5", 600, 480, 600), ("6", 800, 600, 720), ("Recuperação", 50, 720, 900)]
md += ["", "## Teste de stress (uma linha por degrau)", "",
       "| Degrau | Usuários | Amostras | p95 horários livres (ms) | p95 agenda do dia (ms) | p95 geral (ms) | Erros (%) | Vazão (req/s) | Máx. ativos | RNF03 |",
       "|---|---|---|---|---|---|---|---|---|---|"]
for nome, usuarios, ini, fim in JANELAS:
    j = [r for r in linhas if ini <= (int(r["timeStamp"]) - t0) / 1000 < fim]
    por = defaultdict(list)
    for r in j:
        por[r["label"]].append(int(r["elapsed"]))
    erros = sum(r["success"] != "true" for r in j)
    pct_erro = 100 * erros / len(j) if j else 0
    a, b = p95(por[RNF[0]]), p95(por[RNF[1]])
    erros_rnf = sum(r["success"] != "true" for r in j if r["label"] in RNF)
    tot_rnf = sum(r["label"] in RNF for r in j)
    atende = "Atende" if max(a, b) < 800 and (100 * erros_rnf / max(tot_rnf, 1)) < 1 else "Não atende"
    item = {"degrau": nome, "usuarios": usuarios, "amostras": len(j), "p95_05": a, "p95_06": b,
            "p95_geral": p95([int(r["elapsed"]) for r in j]), "erros_pct": pct_erro,
            "erros_rnf_pct": 100 * erros_rnf / max(tot_rnf, 1), "vazao": len(j) / (fim - ini),
            "max_ativos": max((int(r["allThreads"]) for r in j), default=0), "rnf03": atende}
    saida["stress"].append(item)
    md.append(f"| {nome} | {usuarios} | {len(j)} | {br(a, 0)} | {br(b, 0)} | {br(item['p95_geral'], 0)} | "
              f"{br(pct_erro)} | {br(item['vazao'], 1)} | {item['max_ativos']} | {atende} |")

# Erros do stress por tipo, requisição e degrau
tipos = defaultdict(int)
for r in linhas:
    if r["success"] != "true":
        deg = next((n for n, _, i, f in JANELAS if i <= (int(r["timeStamp"]) - t0) / 1000 < f), "Recuperação")
        tipos[(r["label"], r["responseCode"], (r["responseMessage"] or r["failureMessage"])[:60], deg)] += 1
saida["erros_stress"] = [list(k) + [v] for k, v in sorted(tipos.items(), key=lambda kv: -kv[1])]
md += ["", "## Erros do stress", "", "| Requisição | Código | Mensagem | Degrau | Quantidade |", "|---|---|---|---|---|"]
md += [f"| {a} | {b} | {c} | {d} | {n} |" for a, b, c, d, n in saida["erros_stress"][:15]] or ["| - | - | - | - | 0 |"]

# Requisição que mais piora do degrau 1 ao 6 (p95 por rótulo)
piora = {}
for rot in sorted({r["label"] for r in linhas}):
    v1 = [int(r["elapsed"]) for r in linhas if r["label"] == rot and (int(r["timeStamp"]) - t0) / 1000 < 120]
    v6 = [int(r["elapsed"]) for r in linhas if r["label"] == rot and 600 <= (int(r["timeStamp"]) - t0) / 1000 < 720]
    piora[rot] = (p95(v1), p95(v6))
saida["piora"] = piora
md += ["", "## p95 por requisição: degrau 1 x degrau 6", "", "| Requisição | p95 degrau 1 (ms) | p95 degrau 6 (ms) |", "|---|---|---|"]
md += [f"| {k} | {br(a, 0)} | {br(b, 0)} |" for k, (a, b) in piora.items()]

(J / f"resultados/analise-{STRESS}.json").write_text(json.dumps(saida, ensure_ascii=False, indent=1, default=str))
(J / f"resultados/analise-{STRESS}.md").write_text("\n".join(md) + "\n")
print("\n".join(md))

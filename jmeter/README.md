# Testes de carga e stress com o JMeter (Parte D)

Planos montados seguindo, passo a passo, o guia da seção 3.6 do enunciado.

```
jmeter/
├── usuarios.csv          contas do seed usadas pelos usuários virtuais (passo 4)
├── carga.jmx             teste de carga: 50 usuários, ramp-up 60 s, 5 min (passo 5)
├── stress.jmx            teste de stress: degraus de 50, 100, 200, 400, 600 e 800 usuários a cada 2 min
│                         e 3 min finais com 50 usuários (recuperação) (passo 9)
├── analise.py            tabela por degrau do stress, calculada do .jtl
├── resultados/
│   ├── carga.jtl, carga-terminal.txt
│   ├── stress.jtl, stress-terminal.txt, docker-stats.txt, analise-stress.md/.json, execucao.log  (oficial, 3ª execução)
│   ├── stress-1.jtl, stress-1-terminal.txt, docker-stats-1.txt, analise-stress-1.md/.json   (1ª execução)
│   └── stress-2.jtl, stress-2-terminal.txt, docker-stats-2.txt, analise-stress-2.md/.json   (2ª execução)
└── relatorios/
    ├── carga/index.html     relatório HTML do teste de carga
    ├── stress/index.html    relatório HTML do stress oficial
    ├── stress-1/index.html  relatório HTML da 1ª execução
    └── stress-2/index.html  relatório HTML da 2ª execução
```

Cada usuário virtual faz login uma vez (01) e depois repete, com pausa de 1 a 3 s antes de cada requisição:
painel (02), notificações não lidas (03), médicos ativos (04, sorteia um médico), horários livres de amanhã
(05, RNF03) e agenda do dia (06, RNF03). Qualquer resposta diferente de 200 conta como erro.

## Como executar

Pré-requisitos: Java 21 ou mais novo e o Apache JMeter 5.6.3 (por exemplo em `~/ferramentas/apache-jmeter-5.6.3`),
e o MedAgenda no ar com `docker compose up --build`.

```bash
cd jmeter
docker compose exec api npm run seed        # na pasta do MedAgenda, antes de cada execução
~/ferramentas/apache-jmeter-5.6.3/bin/jmeter -n -t carga.jmx -l resultados/carga.jtl -e -o relatorios/carga \
  -Jjmeter.reportgenerator.overall_granularity=5000
docker compose exec api npm run seed
docker stats                                # em outro terminal, durante o stress
~/ferramentas/apache-jmeter-5.6.3/bin/jmeter -n -t stress.jmx -l resultados/stress.jtl -e -o relatorios/stress \
  -Jjmeter.reportgenerator.overall_granularity=10000
```

A porta da API vem da variável `PORTA` do Test Plan, que vale 3000 como no guia. Na nossa máquina a API estava
publicada na porta 3001, então rodamos com `-JPORTA=3001` no fim de cada comando.

Antes de rodar de novo, apaguem o `.jtl` e a pasta do relatório (ou usem `-f`). No JMeter 5.6.3, o `-f` deu erro
quando o arquivo ainda não existia ("Could not delete results file"), por isso apagamos à mão.

`resultados/analise-stress.md` tem a tabela por degrau do stress, calculada do `stress.jtl` pela janela de tempo de cada
degrau (script `analise.py`).

## Resultados

- Carga (50 usuários, 5 min): p95 de 73,4 ms em horários livres (05) e 64,15 ms na agenda do dia (06), 0% de erros. RNF03 atende.
- Stress oficial (3ª execução, 23:28 a 23:43 de 14/12/2026, máquina limpa): RNF03 atendido até 400 usuários (p95 456 ms).
  Com 600 usuários o p95 foi 892 ms. Sem ruptura até 800 usuários (0% de erros). Na recuperação com 50 usuários o p95 voltou a 17 ms.
- As execuções 1 e 2 rodaram com a máquina carregada por outros processos e quebraram antes (200 e 50 usuários).
  Ficam em `stress-1` e `stress-2` só como registro.
- O relatório HTML do stress foi gerado com `-g`, desviando os gráficos `latencyVsRequest` e `responseTimeVsRequest`,
  porque o JMeter 5.6.3 com Java 25 falhava ao gerar esses dois (arquivo temporário não encontrado).

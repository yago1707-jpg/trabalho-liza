## trabalho-liza

Testes de carga, estresse, integração e regressão com **Grafana k6** em um site de Lista de Tarefas (HTML, CSS e JavaScript), com os resultados enviados ao **Grafana Cloud**.

## Estrutura

```
trabalho-liza/
├── site/                  # site testado
│   ├── index.html
│   ├── style.css
│   └── script.js
├── tests/k6/
│   ├── load_test.js       # teste de carga
│   ├── stress_test.js     # teste de estresse
│   └── integration_test.js # teste de integração
├── resultados/            # prints do terminal e do Grafana
└── README.md
```

## Funcionalidades em JavaScript

1. Adicionar tarefa, com validação (mínimo de 3 caracteres).
2. Marcar tarefa como concluída e remover tarefa.
3. Filtrar (todas, pendentes, concluídas) com contador de pendentes.
4. Limpar tarefas concluídas (adicionada na entrega 2, para o teste de regressão).

## Como rodar

1. Ligar o site, na pasta do projeto (fica em `http://localhost:8080`):

```
py -m http.server 8080 --directory site
```

2. Em outra janela, rodar os testes:

```
k6 run tests\k6\load_test.js
k6 run tests\k6\stress_test.js
k6 run tests\k6\integration_test.js
```

3. Para enviar os resultados ao Grafana Cloud (após `k6 cloud login`):

```
k6 cloud run --local-execution tests\k6\load_test.js
k6 cloud run --local-execution tests\k6\stress_test.js
k6 cloud run --local-execution tests\k6\integration_test.js
```

## Testes

- **Carga:** 50 usuários virtuais, com subida de 10 s, 30 s mantendo e 5 s de descida. Metas: menos de 1% de erro e p95 abaixo de 500 ms.
- **Estresse:** degraus de 25, 50, 75 e 100 usuários (30 s cada) e descida, com pausa de 0,2 s entre requisições. Metas: menos de 5% de erro e p95 abaixo de 1 s. O teto de 100 usuários é o limite do projeto no Grafana Cloud.
- **Integração:** 1 usuário virtual, 10 repetições. Confere se a página principal carrega e referencia o CSS e o JavaScript, se os dois arquivos são entregues e se uma página inexistente devolve 404. Metas: 100% dos checks e menos de 1% de falha.

## Resultados (entrega 1)

| Teste | Execução no Grafana | Requisições | Erros | p95 |
|---|---|---|---|---|
| Carga (50 usuários) | 9045242 | 1.893 | 0,00% | 6,22 ms |
| Estresse (até 100 usuários) | 9045309 | 32.767 | 44,79% | 25 ms |

- **Carga:** todas as metas foram atingidas.
- **Estresse:** o tempo de resposta ficou dentro da meta, mas a taxa de erro passou de 5%. Os erros começaram em cerca de 80 a 90 usuários simultâneos (em torno de 300 requisições por segundo). Segundo o log do k6, as 14.678 falhas foram de conexão (927 recusadas e 13.751 por esgotamento de portas do Windows), não de lentidão. Esse limite vale para este ambiente (servidor simples do Python e k6 no mesmo computador).

A primeira rodada de carga, com os 50 usuários entrando de uma vez, deu 7,69% de erro por conexões recusadas no primeiro segundo. O script foi ajustado para subir os usuários aos poucos.

Os prints do terminal e dos gráficos do Grafana estão em `resultados/`.

## Entrega 2: integração e regressão

Mudança feita no site para o teste de regressão: botão **"Limpar concluídas"**, que remove todas as tarefas já concluídas (`index.html` e `script.js`).

**Integração:**

| Execução | Quando | Checks | Falhas |
|---|---|---|---|
| 9095399 | antes da mudança | 90/90 | 0% |
| 9095416 | depois da mudança | 90/90 | 0% |

**Regressão de desempenho:** o teste de carga foi repetido com o site alterado e comparado com a referência da entrega 1.

| Rodada | Site | Onde | Requisições | Erros | p95 |
|---|---|---|---|---|---|
| 9045242 (referência) | original | Grafana | 1.893 | 0,00% | 6,22 ms |
| 1ª | original | local | 1.857 | 1,29% | 26,96 ms |
| 2ª | original | local | 1.882 | 0,37% | 19,12 ms |
| 9095473 | novo | Grafana | 1.880 | 0,15% | 26,8 ms |
| 9095476 | novo | Grafana | 1.686 | 4,27% | 71,1 ms |
| 3ª | novo | local | 1.877 | 0,42% | 26,22 ms |
| 4ª | novo | local | 1.883 | 0,10% | 19,51 ms |

Na primeira comparação com o Grafana, o site novo ficou pior que a referência (execução 9095476 com 4,27% de erro, acima da meta de 1%). Para saber se a causa era a mudança, o teste foi repetido localmente com o site original e com o novo, nas mesmas condições. Os dois oscilaram na mesma faixa: o original entre 0,37% e 1,29% e o novo entre 0,10% e 0,42%. Todas as falhas foram de conexão recusada, concentradas na subida dos usuários. A conclusão é que não há evidência de regressão causada pela mudança, e a variação vem do ambiente (servidor simples do Python e k6 no mesmo computador). São poucas rodadas, então o resultado não é definitivo.
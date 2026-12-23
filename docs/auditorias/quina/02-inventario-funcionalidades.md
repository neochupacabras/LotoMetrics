# 02 — Inventário das funcionalidades da Quina

Fase 1 · 22/12/2026 · `a6cf1cc`

As páginas de `app/[loteria]/…` são compartilhadas. Arquivos e algoritmos de
cada uma: `../lotofacil/02-inventario-funcionalidades.md`, seção 2. Aqui fica o
que muda para a Quina. Nada está aprovado: a validação é da Fase 2.

## 1. Parâmetros

| Item | Onde | Valor | Contra a ficha |
|---|---|---|---|
| Tabela `loteria` | banco, id 3 | 1–80, 5 sorteadas, 10 colunas | Confere |
| Faixas | `lib/probabilidades.ts:64` | [2,3,4,5] | Confere hoje; o duque só vale desde o 4085 |
| Preço atual | `lib/probabilidades.ts`, `PARAMS_LOTERIA.quina` | R$ 3,00 | Confere |
| `ticketsMedios` | idem | 40.000.000 | **Mediana real: 3,2 milhões** (QN-03) |
| Preço por período | `lib/precos-loteria.ts`, `ERAS_PRECO` | Ausente | QN-02 |
| Dezenas da aposta | `lib/format.ts` | 5, máximo 15 | Confere |
| Agenda | `lib/calendario.ts:39` | seg–sex 21h, dom 11h | Confere |
| Fechamento | `lib/fechamento-config.ts:26` | pool 6–17, garantias 2, 3 e 4 | Validar na Fase 2 |
| Tabela de bolões | `lib/bolao-opcoes.ts:72` | 36 opções, de 3 a 562 jogos | Regenerar e verificar |
| Exemplo de fechamento | `app/[loteria]/fechamentos/page.tsx:37` | pool 8, 56 jogos | C(8,5) = 56 confere |
| Total de combinações | `app/[loteria]/equilibrio/page.tsx:59` | 24.040.016 | Confere |
| Faixa típica da soma | `components/AnalisadorClient.tsx:16` | 152–253 | Confere (média ± 1 desvio, 67,9%) |
| Total de concursos | `app/[loteria]/simulador/page.tsx:100` | "6.400+" | Desatualizado (QN-08) |
| Calculadora de custo | `custo-aposta-multipla/CalcClient.tsx:18` | 5–15, R$ 3,00 | Confere |
| Calculadora de probabilidade | `probabilidade-loteria/CalcClient.tsx:10` | 80, 5, faixas 5 a 2 | Confere |
| Foto do bilhete | `lib/ocr-bilhete.ts:29` | 1–80, 5 | Confere |
| Imposto | `lib/imposto-premio.ts` | 30% do excedente de R$ 2.428,80 | **Contradiz os dados** (QN-01) |

## 2. Ferramentas e o que a Fase 2 deve verificar

| Ferramenta | Pontos da Quina |
|---|---|
| Resultados e resumo | 4 faixas; especiais misturados no ranking; duque anterior ao 4085 |
| Tabelas (13) | Grade 8×10; trincas com 0,88 saída esperada; atraso em dias com 6 sorteios por semana, contra 2 e 3 no passado |
| Destaques | Fração de concursos "incomuns" com N = 80 |
| Heatmap | Desenho 8×10; esperado de 1/16 |
| Inéditas | 7.192 de 24 milhões de combinações |
| Recordes | São João e Friday junto dos concursos comuns |
| Acúmulos | Sequências de até 28; especiais que não acumulam |
| Probabilidades | 44 células da tabela oficial |
| Projeção | Volume, final 5, especiais, fator de +20%; backtest |
| Gerador e Data da sorte | Uniformidade em 1–80; filtros para 5 dezenas |
| Fechamentos | Garantias por verificação exaustiva; probabilidade da condição |
| Bolão | Limites oficiais (R19) contra planos de até 562 jogos |
| Conferidor | Só apostas de 5; prêmio líquido apresentado como bruto |
| Simulador e comparador | Preço único; duque fantasma; São João; retorno de referência |
| Analisador e Equilíbrio | Distribuições contra a ficha 3.4; correção compartilhada, só conferir |
| Carteira, alertas e push | Prêmio e retorno por concurso |
| Relatório PDF | Só cobre Lotofácil e Mega-Sena (QN-10) |
| Calculadoras | Imposto, rendimento e rateio de bolão herdam QN-01 |
| Textos | `app/dicas/quina`, 3 artigos em `lib/analises.ts`, `lib/artigos.ts:204`, Quiz, glossário |

## 3. Implementações duplicadas

| Regra | Onde |
|---|---|
| Preço | `PARAMS_LOTERIA`, calculadora de custo, textos, `lib/relatorio-pdf.ts:325` |
| Probabilidades | `calcularProbabilidades`, calculadora, `probAcertos` do simulador, textos (já divergem: QN-07) |
| Faixa por acertos | regex em `lib/conferencia.ts`, `mapaFaixas` no simulador |
| Frequência de sorteios | `lib/calendario.ts` e textos (já divergem: QN-06) |

## 4. Riscos para outras loterias (registrar, não corrigir)

- **QN-01 vale para todas**: a regra do imposto e a premissa "valor anunciado é
  bruto" vêm da correção MS-28.
- **Repasse de 41,68% desde 13/12/2026**: visto também na Mega-Sena e na Dupla
  Sena; afeta textos e retorno esperado.
- **`lib/relatorio-pdf.ts:325`** ainda usa R$ 3,00 e R$ 5,00 fixos: sobra do
  MS-04, afeta Lotofácil e Mega-Sena em produção.
- Faixas gravadas com zero antes de existirem podem ocorrer em outras loterias.
- Quem tiver aposta múltipla deve checar se a regra de prêmio único valia
  antes de 2016.

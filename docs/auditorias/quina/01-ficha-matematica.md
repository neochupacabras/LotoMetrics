# 01 — Ficha matemática da Quina

Modalidade: **Quina** · Fase 1 · 22/12/2026 · código em `a6cf1cc`

Referência para validar as ferramentas nas próximas fases. "Deduzido" quer
dizer calculado a partir dos dados da Caixa no banco, sem norma que o diga.
Itens **PENDENTE** não podem ser usados como verdade.

## 1. Fontes

| ID | Fonte | Tipo |
|---|---|---|
| F1 | [Página oficial da Quina](https://loterias.caixa.gov.br/Paginas/Quina.aspx), lida em 22/12/2026 | Oficial |
| F2 | [Portaria SEAE/ME 8.427/2022](https://bnldata.com.br/legislacao/portaria-seae-me-no-8-427-de-18-de-outubro-de-2022-disciplina-a-operacao-de-modalidades-lotericas-que-especifica-e-da-outras-providencias/), arts. 73–85 | Norma, em reprodução. Não foi verificado se há norma posterior |
| F3 | Banco de produção, só leitura, 22/12/2026 | Dados da Caixa |
| F4 | [Volante no banner da página oficial](https://loterias.caixa.gov.br/PublishingImages/banners/quina.png) | Oficial (imagem) |
| F5 | [Portaria SEAE 51/2008](https://www.normasbrasil.com.br/norma/portaria-51-2008_205199.html) e [37/2010](https://www.normasbrasil.com.br/norma/portaria-37-2010_221082.html) | Norma, em reprodução |
| F6 | [Portaria SEAE 46/2014](https://www.normasbrasil.com.br/norma/portaria-46-2014_269237.html), [74/2015](https://www.normasbrasil.com.br/norma/portaria-74-2015_283972.html), [SECAP 8.061/2019](https://bnldata.com.br/legislacao/portaria-secap-no-8061-de-29-de-outubro-de-2019/) | Preços, em reprodução |
| F7 | [Circular Caixa 878/2019](https://bnldata.com.br/legislacao/circular-no-878-de-7-de-novembro-de-2019-regulacao-das-loterias-de-numeros-loto-iii-quina-loto-v-mega-sena-loto-viii-lotomania-loto-ix-dupla-sena-loto-xii-lotofacil-loto-xiv-di/) | Norma da Caixa, em reprodução |
| F8 | Notícias: [mudanças de 2016](https://monitormercantil.com.br/caixa-altera-lotomania-dupla-sena-e-quina/), [final 5 em 2021](https://bnldata.com.br/?p=94146), [preço em 2023](https://bpmoney.com.br/politica/lotericas-apostas-ficam-rusd-0-50-mais-caras-no-fim-de-abril), [preço em 2025](https://bnldata.com.br/caixa-aumenta-preco-das-loterias-em-2167-a-partir-de-9-de-julho/) | Não oficial |

## 2. Regras vigentes

| # | Regra | Valor | Fonte | Consequência |
|---|---|---|---|---|
| R1 | Universo | 01 a 80 | F1, F2 | N = 80, sem zero |
| R2 | Sorteadas | 5 | F1, F2 | m = 5 |
| R3 | Números por aposta | 5 a 15 | F1, F2 | b ∈ {5,…,15} |
| R4 | Elementos especiais | Nenhum | F1 | Só a interseção decide |
| R5 | Faixas | 5 (quina), 4 (quadra), 3 (terno), 2 (duque) | F1, F2 | 0 e 1 acerto não pagam |
| R6 | Prêmios fixos | Nenhum | F1 | Tudo é rateio |
| R7 | Aposta múltipla | C(b,5) apostas simples; paga todas as faixas em proporção | F2, arts. 76 e 82 §3º | Ver 3.3 |
| R8 | Preço | R$ 3,00 × C(b,5) | F1 | 15 números = R$ 9.009,00 |
| R9 | Prêmio bruto | 43,79% da arrecadação | F1 | **Desde 13/12/2026 os dados mostram 41,68%** (seção 4.2) |
| R10 | Rateio regular | 35% quina, 15% quadra, 10% terno, 10% duque, 15% reserva do final 5, 15% reserva do concurso especial | F1, F2 art. 83 | 70% do bruto é pago ou acumula no concurso; 30% vai para reservas |
| R11 | Final 5 | Recebe a reserva de 15% desde o final 5 anterior | F1, F2 | **Só final 5**, não final 0 como na Mega-Sena |
| R12 | Sem ganhador, concurso regular | O valor vai para a 1ª faixa do concurso seguinte | F2 art. 83, par. único | F1 diz "nas respectivas faixas" num trecho. Sem efeito prático: quadra, terno e duque nunca ficaram sem ganhador (F3) |
| R13 | Quina de São João | Anual, em junho: 65/15/10/10, mais as duas reservas e o acumulado | F1, F2 art. 84 | **Não acumula**: sem quina, o prêmio desce para a quadra. Ocorreu no 5002 (2019): quadra de R$ 97.451,78 |
| R14 | Quina Friday | Concurso 7173 (29/11/2026), aposta a R$ 2,50, rateio 65/15/10/10, não acumula | F1 | Exceção de preço e de rateio num único concurso |
| R15 | Imposto | 30% sobre o prêmio, retido na fonte | F7, item 7.1.1 | Os valores publicados já são **líquidos** (seção 4.3) |
| R16 | Sorteios | 6 por semana: segunda a sexta às 21h, domingo às 11h | F1 | `lib/calendario.ts` confere |
| R17 | Volante | 8 linhas × 10 colunas, 01–10 na primeira linha | F4 | `grid_colunas = 10` **confere**; moldura com 32 dezenas, centro com 48 |
| R18 | Surpresinha e Teimosinha | Teimosinha de 3, 6, 12, 18 ou 24 concursos | F1 | Não mudam a chance por concurso |
| R19 | Bolão | 2 a 50 cotas (5 números: máx. 7; 6 números: máx. 25); até 10 apostas de mesmo tamanho; mínimo R$ 15; cota mínima R$ 4; tarifa de até 35% | F1 | Limita os planos do organizador |
| R20 | Prescrição | 90 dias | F1 | Só texto |

## 3. Fórmulas de referência

Script independente: `evidencias/fase1/qn-ref.py`.

### 3.1 Aposta simples

Espaço amostral: C(80,5) = **24.040.016**. O modelo é o hipergeométrico,
porque o sorteio é sem reposição:
P(K = k) = C(5,k) · C(75, b−k) / C(80,b).

| Acertos | Favoráveis | Probabilidade | 1 em |
|---|---|---|---|
| 5 | 1 | 4,16×10⁻⁸ | 24.040.016 |
| 4 | 375 | 0,00156% | 64.106,7 |
| 3 | 27.750 | 0,11543% | 866,3 |
| 2 | 675.250 | 2,80886% | 35,6 |
| qualquer prêmio | 703.376 | 2,92585% | 34,2 |
| 1 (não paga) | 6.077.250 | 25,27973% | 3,96 |
| 0 (não paga) | 17.259.390 | 71,79442% | 1,39 |

Média de acertos: 5 · 5/80 = 0,3125.

### 3.2 Tabela oficial (F1, "1 em N")

| Números | Preço | Quina | Quadra | Terno | Duque |
|---|---|---|---|---|---|
| 5 | R$ 3,00 | 24.040.016 | 64.106 | 866 | 36 |
| 6 | R$ 18,00 | 4.006.669 | 21.658 | 445 | 25 |
| 7 | R$ 63,00 | 1.144.763 | 9.409 | 261 | 18 |
| 8 | R$ 168,00 | 429.286 | 4.770 | 168 | 14 |
| 9 | R$ 378,00 | 190.794 | 2.687 | 115 | 12 |
| 10 | R$ 756,00 | 95.396 | 1.635 | 82 | 9 |
| 11 | R$ 1.386,00 | 52.035 | 1.056 | 62 | 8 |
| 12 | R$ 2.376,00 | 30.354 | 714 | 48 | 7 |
| 13 | R$ 3.861,00 | 18.679 | 502 | 38 | 6 |
| 14 | R$ 6.006,00 | 12.008 | 364 | 31 | 5,8 |
| 15 | R$ 9.009,00 | 8.005 | 271 | 25 | 5,2 |

As 44 células batem com a fórmula. Em quatro delas a Caixa truncou em vez de
arredondar: quadra com 5 números (64.106,7), e quina, terno e duque com 10
(95.396,9; 82,95; 9,76). O site arredonda, e isso não é erro.

### 3.3 Prêmios de uma aposta múltipla

Com k acertos em b números: C(k,j) · C(b−k, 5−j) prêmios na faixa j. Exemplo:
7 números com 5 acertos = 1 quina + 10 quadras + 10 ternos. Confere com a
tabela de prêmios de F1.

### 3.4 Propriedades do volante (% das combinações)

| x | Pares (40) | Primos (22) | Fibonacci (9) | Múlt. 3 (26) | Moldura (32) |
|---|---|---|---|---|---|
| 0 | 2,737 | 19,060 | 54,159 | 13,155 | 7,123 |
| 1 | 15,206 | 38,827 | 36,376 | 34,203 | 25,901 |
| 2 | 32,057 | 29,649 | 8,559 | 33,533 | 35,686 |
| 3 | 32,057 | 10,589 | 0,868 | 15,477 | 23,273 |
| 4 | 15,206 | 1,765 | 0,037 | 3,358 | 7,180 |
| 5 | 2,737 | 0,110 | 0,001 | 0,274 | 0,838 |

- Maior sequência: 1 → 76,850%; 2 → 22,225%; 3 → 0,901%; 4 → 0,0237%;
  5 → 0,0003%.
- Soma: 15 a 390, média 202,5, desvio 50,31. Percentis 5/10/25/50/75/90/95:
  119, 137, 168, 202, 237, 268, 286. Faixa 152–253: 67,90%.

### 3.5 Entre concursos (sorteio justo)

- Cada dezena sai com probabilidade 1/16 = 6,25%. Em 7.192 concursos:
  449,5 ± 20,5 vezes.
- Atraso: P(≥ g) = (15/16)^g. Atraso ≥ 50: 4,0% por dezena.
- Repetidas do concurso anterior: a mesma distribuição de 3.1.
- Duque específico no sorteio: 1 em 316. Trinca específica: 1 em 8.216, ou
  0,88 saída esperada no histórico. **Ranking de trincas é ruído.**
- Ciclo (saírem as 80 dezenas): 77,8 concursos em média.

### 3.6 Fechamentos

Garantia "k se k" depende de haver k sorteadas no pool. Para pool v:
P = Σ_{j≥k} C(5,j) · C(75, v−j) / C(80, v). Sem essa condição, a garantia não
vale. Nenhum fechamento muda a chance das dezenas.

### 3.7 Retorno esperado

Teto de 43,79% bruto. No concurso regular, 30,65% da arrecadação é pago ou
acumula; o resto forma as reservas. O retorno líquido é menor, por causa do IR.

## 4. Mudanças ao longo do tempo

N, m e a chance de 5, 4 e 3 acertos nunca mudaram: as estatísticas de dezenas
valem para o histórico inteiro. **Tudo o que envolve dinheiro precisa ser
tratado por período.**

### 4.1 Preço da aposta simples

| A partir de | Preço | Evidência |
|---|---|---|
| 1 (13/03/1994) | **PENDENTE** | Sem arrecadação no banco |
| 2057 (26/05/2009) | R$ 0,50 | Deduzido: as 443 arrecadações são múltiplas de R$ 0,50 |
| 2508 ou 2509 (27–28/01/2011) | R$ 0,75 | Deduzido; o valor de R$ 0,75 antes de 2014 é citado em notícia |
| 3486 (12/05/2014) | R$ 1,00 | F6 |
| 3796 (25/05/2015) | R$ 1,50 | F6 (a partir de 24/05/2015) |
| 5119 (11/11/2019) | R$ 2,00 | F6, F7 e dados |
| 6138 (02/05/2023) | R$ 2,50 | F8 e dados |
| 6770 (10/07/2025) | R$ 3,00 | F8 e dados |
| só 7173 (29/11/2026) | R$ 2,50 | F1 (Quina Friday) |

### 4.2 Rateio efetivo

| Período | Prêmio bruto | Quina/quadra/terno/duque/especial/final 5 | Evidência |
|---|---|---|---|
| 2057–2112 | 44,02% | ?/30/40/–/?/– | Deduzido |
| 2113–2362 | 44,02% | ?/30/30/–/?/– | Deduzido |
| 2363–3974 (04/08/2010) | 44,02% | 35/25/25/–/15/– | F5 (37/2010) e dados |
| 3975–4084 (04/01/2016) | 43,35% | 35/25/25/–/15/– | Dados |
| 4085–5695 (16/05/2016) | 43,35% | 35/19/20/11/15/– | F7 e dados |
| 5696–6595 (03/11/2021) | 43,35% | 35/15/10/10/15/15 | F8 e dados |
| 6596–7184 (02/12/2024) | 43,79% | igual | F1 e dados |
| 7185 em diante (13/12/2026) | **41,68%** | igual | **Só dados** |

A última linha contradiz a página da Caixa, que ainda diz 43,79%. A queda
ocorre na mesma data na Mega-Sena e na Dupla Sena, então não é erro da Quina
nem do importador para uma loteria. **Causa encontrada na Fase 6:** MP 1.407/2026,
de 10/12/2026, que reduziu a parcela de prêmios e IR ([Senado](https://www12.senado.leg.br/noticias/materias/2026/12/11/mp-amplia-recursos-de-loterias-para-esporte-e-destina-parcela-a-embratur)).
Texto oficial não lido; a MP ainda depende do Congresso.

### 4.3 Prêmios publicados são líquidos

Comparei o rateio oficial da quadra com o valor publicado, desde 2009
(`saida-precos-e-imposto.txt`):

- quadra bruta abaixo do limite de isenção: publicado ÷ bruto = **1,000**;
- quadra bruta acima do limite: publicado ÷ bruto = **0,700** sobre o prêmio
  **inteiro**. Exemplo: 7170, bruto R$ 3.172,14, publicado R$ 2.220,50. Com
  30% só sobre o excedente de R$ 2.428,80 seriam R$ 2.949,14;
- o acumulado cresce 10,73% da arrecadação = 35% × 43,79% × 0,70;
- o prêmio principal pago ÷ estimativa anunciada antes do sorteio tem mediana
  0,994 (120 concursos desde 2024): **a estimativa também é líquida**.

A quina da Mega-Sena mostra o mesmo: 3,065% = 10% × 43,79% × 0,70. Na Fase 6,
confirmado em 280 concursos, com razão 0,7000 em todos (`evidencias/fase6/`).

### 4.4 Outras mudanças

| Mudança | Quando | Efeito |
|---|---|---|
| Duque passa a pagar | 16/05/2016, concurso 4085 | Antes, 2 acertos não pagavam |
| Máximo de 7 para 15 números | 16/05/2016 | Textos e simulações do passado |
| Múltipla paga em proporção | 16/05/2016 | Antes, um bilhete recebia só a maior faixa (F5, art. 12), e o preço não era C(b,5) × simples (2015: 6 números R$ 7,50; 7 números R$ 20,00). Arrecadação ÷ preço só estima apostas a partir do 4085 |
| Concurso especial de junho | 1º identificado: 2627 (24/06/2011) | Tratar à parte em acúmulos e projeção |
| Reserva do final 5 | 03/11/2021, concurso 5696 | Idem |
| Sorteios por semana | 2 (1994–97), 3 (1998–2008), 6 (desde 2009–10) | Conversão de concursos em dias |
| Sábado para domingo, 11h | Julho de 2026 | Textos |
| Moeda | Concursos 1–28 em cruzeiros reais, já convertidos (PR anterior) | Nenhum |

## 5. Situação dos dados (F3)

- 7.192 concursos, 1 a 7192, sem lacunas; todos com 5 dezenas válidas e
  distintas, e com premiação.
- Arrecadação ausente nos concursos 1–2056 (só o 184 tem valor).
- Faixa "2 acertos" gravada com zero ganhadores em 3677–4084, antes de o duque
  existir (QN-04).
- 12 datas com mais de um concurso (ex.: 25/11/2009, concursos 2153 a 2155).
  Conferência com a Caixa seria trabalho da Fase 3.
- O concurso 7193, de 22/12/2026, já estava na página da Caixa e ainda não no
  banco na hora da consulta.

# 16 — Preço da aposta por período (Etapa 0.2)

12/12/2026, branch `fix/mega-sena-precos` (sobre `fix/mega-sena-ajustes`).
Refina o MS-03, corrigido na Etapa 2 com R$ 2,50 como teto até 23/05/2015.

## O que foi encontrado

| Período | Preço | Fonte | Concurso |
|---|---|---|---|
| 1996 a set/2009 | **R$ 1,75 no fim do período**, menos antes | Agência Brasil, 12/08/2009: "o preço antigo ... R$ 1,75 para a Mega-Sena". R$ 1,00 (1996) e R$ 1,50 (2003) aparecem só em fontes secundárias, sem data | 1 a 1107 (teto R$ 1,75) |
| set/2009 a 10/05/2014 | R$ 2,00 | Agência Brasil (12/08/2009); a Caixa cita o reajuste de "setembro de 2009" (Correio do Estado, 2014) | 1108 a 1598 |
| 11/05/2014 a 23/05/2015 | R$ 2,50 | Notícias de 2014 (portaria publicada no DOU de 17/04/2014; vale "a partir do concurso 1.599") | 1599 a 1707 |
| 24/05/2015 em diante | sem mudança | Etapa 2 | 1708… |

**Fronteira de 2009.** A data exata diverge: a notícia é de 12/08/2009, mas
a Caixa e a Wikipédia falam em setembro. A Lotofácil foi reajustada no mesmo
ato (R$ 1,00 → R$ 1,25), e o prêmio fixo de 11 acertos dela (2 × o preço)
muda no concurso 460, de 10/09/2009. O concurso 1108 (12/09/2009) é a
primeira Mega-Sena sorteada depois disso. A fronteira é dedução; o preço
é confirmado.

**Fronteira de 2014.** A notícia dá o concurso 1599 (14/05/2014), e a
Lotofácil muda no 1054 (12/05/2014), o que confirma a data.

## O que mudou

- `ERAS_PRECO.megasena`: R$ 1,75 (teto) até o 1107, R$ 2,00 do 1108, R$ 2,50
  do 1599; o resto igual.
- Nota do simulador: tirada do código da página para `NOTA_PRECO_TETO`; agora
  diz "antes de setembro de 2009 ... R$ 1,75".
- Testes de fronteira para 1107/1108 e 1598/1599.

## Efeito no retorno

`evidencias/fase2/sim-precos.mjs` (dados de produção até o concurso 3084):

| Período | Etapa 2 (teto R$ 2,50) | Etapa 0.2 |
|---|---|---|
| Histórico completo | 16,8% | 18,8% |
| Até 23/05/2015 | 13,3% | 17,7% |
| set/2009 a mai/2015 | 18,6% | 22,2% |

Até set/2009 o retorno continua sendo um limite inferior.

## Pendente

- Preços e datas antes de set/2009. Para fechar isso, seria preciso consultar
  o Diário Oficial ou pedir o histórico à Caixa.

Fontes: [Jornal da Paraíba / Agência Brasil, 2009](https://jornaldaparaiba.com.br/cotidiano/vidaurbana/caixa-economica-reajusta-precos-de-loterias),
[Correio do Estado, 2014](https://correiodoestado.com.br/economia/caixa-aumenta-preco-da-aposta-da-mega-sena/215988/),
[GCN, 2014](https://sampi.net.br/franca/noticias/1532041/brasil-e-mundo/2014/05/aposta-da-megasena-aumenta-a-partir-deste-domingo).

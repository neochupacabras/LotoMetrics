# 17 — Imposto sobre prêmios (Etapa 0.3)

> **Revisto em 23/12/2026** pela auditoria da Quina (QN-01): o valor divulgado pela
> Caixa já é líquido e os 30% incidem sobre o prêmio inteiro. A premissa e a regra
> abaixo não valem mais; ver `../quina/09-correcoes-etapa1-imposto.md`.

12/12/2026, branch `fix/mega-sena-imposto` (sobre `fix/mega-sena-precos`).
Item MS-28.

## Regra (fonte oficial)

- **Lei 4.506/1964, art. 14:** 30% de imposto, descontado na fonte, sobre
  "os lucros decorrentes de prêmios em dinheiro obtidos em loterias".
- **Lei 11.941/2009, art. 56:** desde 1º/1/2008, o imposto "incidirá apenas
  sobre o valor do prêmio em dinheiro que exceder ao valor da primeira
  faixa" da tabela mensal do IRPF.
- **Primeira faixa em 2026:** até R$ 2.428,80 (Receita Federal, "Tabelas
  2026", Lei 15.191/2025). A redução da Lei 15.270/2025 (rendas até
  R$ 5.000) é um redutor do imposto mensal; não muda a primeira faixa.

Portanto: prêmio até R$ 2.428,80 é isento; acima disso, 30% **sobre o
excedente**. Num prêmio de R$ 1 bilhão, o imposto é R$ 728,64 menor que
30% do total — irrelevante; numa quadra de R$ 1.500, é a diferença entre
R$ 450 de imposto e nenhum.

O site estava errado nos dois sentidos: a calculadora dizia "30%, sem faixa
de isenção" sobre o prêmio inteiro, e dois artigos falavam em isenção até
R$ 2.280 (valor antigo) com 30% sobre o prêmio inteiro acima disso.

## O que mudou

- `lib/imposto-premio.ts`: fonte única (`ALIQUOTA_IR_PREMIO`,
  `LIMITE_ISENCAO_PREMIO`, `impostoSobrePremio`, `premioLiquido`).
- Calculadora de imposto: usa a regra; diz quando o prêmio é isento e qual
  fração do prêmio o imposto representa; texto explicativo com as duas leis.
- Calculadora "quanto rende" e página de imprensa: o líquido vem da mesma
  função.
- Artigos "Como os prêmios são calculados" e "Retorno ao apostador",
  descrição da calculadora e FAQ: R$ 2.428,80 e "30% sobre o excedente". A
  FAQ dizia que não era preciso declarar; agora diz que o prêmio entra na
  declaração anual como rendimento de tributação exclusiva.

## Bruto ou líquido?

O site trata o prêmio anunciado pela Caixa como **bruto** (antes do
imposto), como as notícias ("R$ 1 bi vira R$ 700 mi"). Não achei texto
oficial da Caixa que diga isso; fica como premissa declarada.

## Manutenção

`LIMITE_ISENCAO_PREMIO` precisa acompanhar a tabela mensal do IRPF
(mudou em 2023, 2024 e 2025).

## Verificação

643 testes passando (10 todo), `tsc` limpo, lint sem avisos novos. Novo
`lib/auditoria/mega-sena/imposto.test.ts`.

Fontes: [Lei 4.506/1964](https://www.planalto.gov.br/ccivil_03/leis/l4506.htm),
[Lei 11.941/2009](https://www.planalto.gov.br/ccivil_03/_ato2007-2010/2009/lei/l11941.htm),
[Receita Federal — Tabelas 2026](https://www.gov.br/receitafederal/pt-br/assuntos/meu-imposto-de-renda/tabelas/2026).

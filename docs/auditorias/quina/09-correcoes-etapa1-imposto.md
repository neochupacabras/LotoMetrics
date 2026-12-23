# 09 — Correções: Etapa 1, imposto (QN-01)

23/12/2026, branch `fix/quina-etapa1-imposto`. Vale para todas as loterias. Decisão
D1 aceita: o valor anunciado é tratado como o que a pessoa recebe.

## O que mudou

- **Regra** (`lib/imposto-premio.ts`): 30% sobre o prêmio bruto inteiro quando passa
  de R$ 2.428,80 (antes, só sobre o excedente). Nova função
  `origemDoPremioDivulgado`: do valor divulgado ao bruto.
- **Calculadora de imposto:** agora parte do valor divulgado e mostra o bruto e o
  imposto já retido. Entre R$ 1.700,16 e R$ 2.428,80 avisa que o prêmio pode ter
  sido isento ou tributado. Valores grandes não estouram mais a caixa no celular.
- **Calculadora de rendimento:** não desconta mais 30%, e a escolha "anunciado ou
  recebido" saiu. R$ 1 bilhão na poupança: R$ 6,7 milhões por mês (taxa de 22/12).
- **Bolão** (página, WhatsApp, e-mail e card): sai o rótulo "(bruto)"; o aviso diz que
  o valor já vem sem o imposto.
- **Textos:** imprensa, Mega da Virada, perguntas frequentes, rateio de bolão,
  Conferidor, duas dicas, valor esperado, artigos, novidades e kit de imprensa.

## Provas

- `evidencias/fase6/saida-imposto.txt`: 280 concursos da Mega-Sena e 585 da Quina.
- `evidencias/fase6/saida-limite.txt`: a sena paga é, na mediana, 0,99 da estimativa
  anunciada (42 concursos), logo as duas estão na mesma base. Na Virada de 2025, a
  sena publicada (R$ 1,091 bilhão) é menor que os 90% brutos do próprio concurso
  (R$ 1,203 bilhão), o que só é possível se já estiver líquida.
- Testes: o `it.fails` do QN-01 virou `it`; `lib/auditoria/mega-sena/imposto.test.ts`
  foi revisto (confirmava a regra antiga) e agora barra a volta dos textos antigos.
- Telas conferidas em servidor local sem banco: as duas calculadoras (computador e
  celular) e os textos de Virada, perguntas frequentes, rateio, dicas e valor esperado.

## Limites

- Não vistas na tela, por dependerem do banco: `/imprensa`, página do bolão e e-mail.
- Nenhum documento da Caixa afirma que o valor anunciado é líquido. A leitura da Lei
  11.941/2009 não foi resolvida; o site descreve o que é pago.
- O limite exato da isenção não aparece nos dados: há um prêmio isento de
  R$ 2.113,14 e nenhum entre esse valor e R$ 2.900.

## Fora desta etapa

Percentuais de repasse (43,79%, 43%, 45%): Etapa 3, QN-12.

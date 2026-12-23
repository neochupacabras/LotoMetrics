# 13 — Correções: Etapa 5, projeção do próximo concurso

23/12/2026, branch `fix/quina-etapa5-projecao`. QN-03, QN-14 e QN-16. Sem migração.

## O que mudou na Quina

| Situação | Antes | Agora |
|---|---|---|
| São João e Quina Friday | Volume de concurso comum | Arrecadação de 1,7 vez o prêmio anunciado; o cartão diz que não acumula |
| Concurso seguinte ao especial | Volume do especial | Parte do concurso anterior ao especial |
| Final 5 | Ignorado | +18% após acúmulo, +50% após ganhador |
| Seguinte ao final 5, com ganhador | Ignorado | -20% |
| Crescimento por acúmulo (QN-14) | +20% por concurso | Tabela medida (+14% no 1º; 2,37 vezes no 10º) |
| Sem arrecadação | Base de 40 milhões | Base de 2,0 milhões, vezes o crescimento |
| Sem base confiável | Mostrava uma chance | Não mostra |
| Acumulado maior que a estimativa (QN-16) | "Mínimo" acima da estimativa | Ver abaixo |

## Teste no histórico

Função do site, um concurso à frente, do 4086 ao 7193
(`evidencias/etapa5/saida-backtest.txt`; antes: `fase2/saida-proj.txt`).

| Grupo | n | Chance prevista, antes | Agora | Houve ganhador |
|---|---|---|---|---|
| Especiais | 12 | 17,6% | 95,4% | 91,7% |
| Seguintes ao especial | 12 | 92,9% | 12,2% | 16,7% |
| Final 5 | 149 | 15,2% | 17,9% | 22,1% (± 3,4) |
| Regulares | 3.084 | 17,8% | 18,0% | 16,9% (± 0,7) |
| Regulares, 6700 em diante (fora da calibração) | 488 | 13,2% | 13,3% | 13,3% (± 1,5) |

- Erro mediano do volume nos regulares: de 6% para 5%. O Brier ficou igual
  (0,1370 e 0,1371): o ganho está nos especiais e nos seguintes.
- A tabela de crescimento e os fatores do final 5 vêm dos concursos 4086 a 6699.
- A razão de 1,7 dos especiais usou os próprios 12 casos do teste: ela **não** foi
  validada fora da amostra. O volume real passou do previsto em até 1,7 vez.

## Diferenças em relação ao plano

- **D2, volume do especial.** O plano usava as vendas da edição anterior. Foi
  trocado pela razão entre arrecadação e prêmio anunciado das edições anteriores.
  Motivo: a edição anterior à Quina Friday é o São João, que vendeu 148 milhões de
  apostas; a Friday vendeu 34. A razão previu 28.
- **Base sem arrecadação.** O plano dizia 3,2 milhões, a mediana de todos os
  concursos. A função multiplica a base pelo crescimento, então ela precisa ser a de
  um concurso sem acúmulo: 2,0 milhões.

## Como o especial é reconhecido

O banco não marca os especiais. A regra usa o que a Caixa anuncia: intervalo de 5
dias ou mais **e** estimativa de R$ 10 milhões ou mais por concurso da série. Desde
o concurso 3000 (dados em `dados.sql`), os 15 especiais tiveram 6 dias ou mais e
nenhum comum chegou a 5. No teste: 12 de 12 reconhecidos, nenhum falso.

Se só o intervalo for longo (um recesso, por exemplo), a chance não aparece. Uma
mudança no calendário da Caixa pode exigir rever a regra.

## QN-16, em todas as loterias

- **Sem ganhador no último concurso:** o acumulado é real, e a estimativa sobe até
  ele. O 7172 informou R$ 62,2 milhões e estimou R$ 50 milhões; o 7173 pagou
  R$ 79,3 milhões.
- **Com ganhador:** o valor não é do prêmio principal e deixa de aparecer como
  mínimo. O 7159 informou R$ 2,3 milhões, e o 7160 terminou acumulado em R$ 0,6 milhão.

São 6 concursos no banco inteiro (`saida-minimo.txt`): três da Quina, um da
Mega-Sena, um da Super Sete e um da Timemania. O restante da projeção das outras
loterias não mudou.

## Mega da Virada em 1º de janeiro (achado na prévia, corrigido junto)

A Caixa marcou a Virada de 2026 (3100) para 01/01/2027, às 11h. O código só a
reconhecia em 31/12, e o cartão mostrava 7,7% de chance de ganhador.

- **Projeção:** reconhece também 1º de janeiro, com estimativa de R$ 100 milhões ou mais.
- **Acúmulos:** a série que terminar em 01/01 também recebe a marca de Virada.

Pendente, fora desta etapa:

- A página `/mega-da-virada` e outros textos dizem "31 de dezembro".
- O concurso seguinte à Virada parte do volume dela: com os dados das duas últimas
  edições, a página mostraria 98% a 99% de chance de ganhador num concurso comum.

## Verificação

- 862 testes passando (489 em `lib/auditoria`, 373 nos demais); `tsc` limpo.
- Os 6 `it.fails` da projeção viraram `it`. `etapa5.test.ts` confere os textos do cartão.
- Um teste antigo usava R$ 450 milhões como volume comum; o limite passou a R$ 75
  milhões. O teste do 7193 passou de 11,3% para 10,7%, pela tabela nova.
- A consulta nova rodou em produção, só leitura (`saida-anterior.txt`).
- Conferidas na prévia as páginas da Quina, da Mega-Sena e da Lotofácil.

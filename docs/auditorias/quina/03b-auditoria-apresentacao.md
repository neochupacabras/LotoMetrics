# 03b — Auditoria funcional e da apresentação (Fase 5)

22/12/2026. Telas lidas no site publicado (lotoanalitica.com.br, dados até o
concurso 7192), sem login, só leitura. Ferramentas usadas na tela com jogos
cujo resultado foi calculado à parte. Artigos e dicas lidos no código, que é o
mesmo publicado (`a6cf1cc`). Scripts e saídas em `evidencias/fase5/`.

**Conclusão:** os números das tabelas, dos recordes e das ferramentas testadas
conferem. Os erros estão nos textos: três artigos e uma dica da Quina com afirmações
falsas, e frases compartilhadas que não valem para o caso mostrado.

## 1. Telas das ferramentas

| Tela | O que foi verificado | Situação |
|---|---|---|
| Probabilidades | 1 / 375 / 27.750 / 675.250 combinações; 77.051 anos; próximo concurso 11,3% com 2,9 mi de apostas (5,8% e 16,4% com ±50%) | Certo. "Crescem cerca de 20%": QN-14. A projeção não reconhece especiais: QN-03 |
| Destaques | Dezena 73 há 64 concursos, recorde 81; 7192 com 4 primos: 1,9% das combinações têm 4 ou mais, 1,7% do histórico | Certo |
| Heatmap | 80 frequências, média 450, 75 de 80 a até ±41, desenho em 8 × 10 (computador e celular) | Certo. "6% dos sorteios" é 6,25%: QN-27 |
| Gerador (simples) | Um jogo gerado: 12-16-43-56-63 | Segue os filtros: tem atrasadas (12, 43, 56), sem as 2 mais frequentes; soma 190 e 3 pares conferem |
| Simulador | 04-26-44-49-52 nos últimos 100: gasto R$ 300, ganho R$ 3,64, saldo −R$ 296,36, maior seca de 94 concursos, média geral 17,0% | Números certos. Diz "desde sempre" para 100 concursos: **QN-21**. "6.400+": QN-08 |
| Conferidor | Mesmo jogo: 11 ternos, 234 duques, 1.983 e 4.964; com R$ 3,00, gasto R$ 21.576,00 e ganho R$ 1.308,52 | Contagem certa. Conta como premiados 122 duques de antes do 4085 e diz que "ninguém ganhou aquela faixa": QN-04 confirmado na tela |
| Fechamentos | 8 dezenas, garantia de 3: 8 jogos, mínimo 7, chance 1 em 162 | Certo; os 8 jogos cobrem as 56 trincas |
| Bolão | R$ 100 a R$ 3,00 por jogo: 23 planos | Todos os planos que cabem aparecem, com custo certo. Não gerei o PDF |
| Analisador | 10-20-30-35-40 e 01-02-03-04-05, 14 percentuais | Certos pela enumeração. Rótulos: **QN-25** |
| Equilíbrio | 10-20-30-35-40: nota 58 | Certo (57,67). Legenda: **QN-25** |
| Acúmulos | 2.654 / 844 / 258 séries, recorde de 29 sorteios, média 2,7 | Contas certas. Chama de "acúmulo" o que não acumulou: **QN-23** |
| Recordes | 76.638.821,73 (6462); 250.247.082,54 (6760); 24 ganhadores (211); 28 sem ganhador; total R$ 8.169.997.254,00 | Todos conferem |
| Inéditas | 58,3% de 82.160 trincas; 34.281 inéditas | Confere (47.879 já saíram; ao acaso, 47.925) |
| Data da sorte | 15/08/1990 → 06-32-46-57-75 | Jogo válido; aviso adequado |
| Ao vivo, Calendário, Comparador | Segunda a sexta às 21h, domingo às 11h; próximo em 22/12; R$ 3,0 mi | Certo (contradiz os artigos: QN-06) |
| Resultado 7192 e outros 17 | Rateio, repetidas, somas, faixas do histórico | Números certos. Textos: **QN-19**, **QN-20**, **QN-24** e QN-13 (5003 e 5007) |
| Calculadora de probabilidade | 5 e 15 dezenas | Chances certas. Frase falsa: **QN-26** |
| Calculadora de custo | 15 dezenas: 3.003 jogos, R$ 9.009 | Certo |

## 2. Tabelas estatísticas (13 categorias)

Todos os textos de destaque conferem com a Fase 2.

| Tabela | Texto conferido |
|---|---|
| Frequência | Dezena 04, 512 vezes, 14% acima das demais |
| Atraso | 73 há 64 concursos, 85 dias corridos (27/09 a 21/12) |
| Ciclos | Faltam 12; média 78,7 em 91 ciclos; esperado 77,8 |
| Sequências | Maior de 3 dezenas, 0,85% (61 concursos) |
| Pares/ímpares | 3 pares e 2 ímpares, 32,7% |
| Primos, Fibonacci, múltiplos de 3 | 27,36%, 11,05% e 32,49% |
| Soma | 41 a 369, média 201,97, mediana 202 |
| Repetidas | Nenhuma em 72,08% |
| Moldura/centro | 32 de 80, esperado 40,0%, observado 39,81% |
| Linhas/colunas | Linha 6 (+1,1 dp) e coluna 4 (+2,2 dp), com a ressalva certa |
| Duques/trincas | 09-24, 39 vezes, esperado 22,8 |

Os percentuais das tabelas ainda usam ponto decimal ("0.85 %"): **QN-27**.

## 3. Artigos, dicas e Quiz

| ID | Onde | Afirmação | Correto |
|---|---|---|---|
| QN-05 | `lib/analises.ts:2264`, `:1882`, `:2904`; `app/dicas/quina` | "A Quina acumula pouco"; "na maioria dos concursos, pelo menos um bilhete acerte"; sequências longas "bem mais raras que na Mega-Sena" | 63,1% sem ganhador; 86,1% desde 2024. A maior sequência da Quina tem 28 concursos; a da Mega-Sena, 17 |
| QN-22 | `lib/analises.ts:2264`, no título | "mesmo sendo **mais difícil** de ganhar sozinha" que a Mega-Sena | É cerca de 2 vezes mais fácil (24.040.016 contra 50.063.860). O próprio artigo se corrige no meio da frase |
| QN-22 | `app/dicas/quina` | "Diferente da maioria das loterias", apostar o mínimo já concorre a todas as faixas | Vale também na Mega-Sena, na Lotofácil, na Dupla Sena e no Dia de Sorte |
| QN-06 | Os três artigos, a dica e `lib/artigos.ts:204` | 5 por semana, segunda a sábado, 20h ou 21h; "a mais frequente"; "a segunda, atrás da Lotofácil" | 6 por semana, empatada com a Lotofácil. A dica diz "cinco" e "seis" no mesmo texto |
| QN-07 | `lib/analises.ts:1841`, Quiz, `app/dicas/dia-de-sorte` | Quadra 1 em 65.000; duque 1 em 37 | 64.107 e 35,6 |
| QN-08 | Simulador, artigo, dica | "6.400+"; "quase 6.900" | 7.192 |
| QN-09 | Artigos, dica, `lib/artigos.ts`, Quiz | Duque é a faixa mais acessível | Lotofácil, 11 acertos: 1 em 11,4. Timemania, 3 acertos: 1 em 28,9 |
| QN-09 | `lib/analises.ts:1841` | Prêmio "raramente" passa de R$ 10–15 mi em concurso normal; duque a cada 7–8 semanas | Desde 2024, 54 de 116 prêmios comuns passaram de R$ 10 mi; cerca de 6 semanas |

Conferidos e corretos: tabela de probabilidades de dois artigos e da dica;
aposta de R$ 3,00 e 5 a 15 números; "86 saídas a cada 1.376 concursos";
"terno a cada cerca de 3 anos" (2,8); total de combinações em
`matematica/combinatoria`; glossário; Imprensa (recorde e conversão do cruzeiro
real). Duque "geralmente R$ 4 a R$ 6": 64% dos concursos desde 2024, aceitável.

Fora do escopo, para a Lotofácil e a Mega-Sena: `app/matematica/porcentagem`
diz que o repasse é de 45% na Mega-Sena e 55% na Lotofácil; a regra é 43,79%.

## 4. O que não foi verificado

- **Exige login ou Premium:** modo avançado do gerador, heatmap por período,
  simulador completo, foto do bilhete, exportação CSV, carteira, organizador de
  bolão e PDF. As regras de cálculo dessas partes foram vistas na Fase 2, no
  código.
- **Ao vivo** no momento de um sorteio.
- Largura no celular (375 px): 4 telas medidas, sem rolagem lateral (heatmap,
  atraso, acúmulos e resultado); as demais, não.
- Páginas de resultado: 18 de 7.192, escolhidas nas mudanças de regra.

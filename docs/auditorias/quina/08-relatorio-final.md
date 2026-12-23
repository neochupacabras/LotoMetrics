# 08 — Relatório final: auditoria da Quina

LotoAnalítica · 22/12/2026 · código `origin/main` em `a6cf1cc` · histórico até o
concurso 7192 (21/12/2026)

## A. Resumo executivo

**Situação geral.** O núcleo matemático da Quina está certo: probabilidades,
estatísticas, ciclo, Analisador, Equilíbrio, Destaques, gerador e fechamentos
passaram em verificações independentes. Os erros estão onde entra **dinheiro ou
regra que muda no tempo** (imposto, preço, duque, concursos especiais) e **nos
textos**.

| Medida | Quantidade |
|---|---|
| Ferramentas auditadas | 19 grupos, mais 13 tabelas, 15 telas, 18 páginas de resultado, artigos, dicas e Quiz |
| Verificações principais | 44 probabilidades contra a Caixa · 411 valores do Analisador · 21 estatísticas e 33 funções SQL · 36 fechamentos, exaustivamente · 2.654 séries · 3.107 concursos na projeção · prêmio médio exato do simulador |
| Enumeração completa | 24.040.016 combinações |
| Testes automáticos | 159 passando (24 deles registram erros conhecidos) e 5 pendentes |

| Gravidade | Quantidade | Itens |
|---|---|---|
| CRÍTICO | 1 | QN-01 |
| ALTO | 3 | QN-02, QN-03, QN-05 |
| MÉDIO | 5 | QN-04, QN-06, QN-09, QN-19, QN-22 |
| BAIXO | 14 | QN-07, QN-08, QN-12 a QN-16, QN-20, QN-21, QN-23 a QN-27 |
| INFORMATIVO | 4 | QN-10, QN-11, QN-17, QN-18 |
| **Total** | **27** | |

**Principais riscos**

1. **Imposto (QN-01), em todas as loterias.** O site desconta 30% de um valor que
   já é líquido. A página de imprensa afirma que R$ 1 bilhão vira R$ 700 milhões, a
   poucos dias da Mega da Virada.
2. **Simulador (QN-02).** Cobra R$ 3,00 desde 1994. O retorno médio desde 2009
   aparece como 11,3%; com o preço da época, 21,4%. No plano grátis, quase não muda.
3. **Projeção (QN-03).** Boa no dia comum; falha nos especiais e no seguinte: 93%
   previstos, 2 ganhadores em 12.
4. **Artigos (QN-05, QN-22).** Dizem que a Quina acumula pouco e é mais difícil que
   a Mega-Sena. As duas coisas são falsas.

**Confiabilidade:** alta para dezenas e probabilidades; baixa para imposto,
histórico financeiro completo, concursos especiais e artigos.

## B. Ficha matemática

`01-ficha-matematica.md`. Resumo: 5 dezenas de 1 a 80; aposta de 5 a 15; faixas de
5, 4, 3 e 2 acertos, todas por rateio; C(80,5) = 24.040.016; R$ 3,00; sorteios de
segunda a sexta às 21h e domingo às 11h; São João e Quina Friday não acumulam;
volante 8 × 10. Prêmio bruto de 41,68% da arrecadação desde a MP 1.407/2026
(antes, 43,79%).

## C. Inventário

`02-inventario-funcionalidades.md`; telas em `03b-auditoria-apresentacao.md`.

## D. Resultados por funcionalidade

Método e fórmulas em `03-auditoria-matematica.md`.

| Ferramenta | Como foi verificado | Status |
|---|---|---|
| Probabilidades | 44 células contra a conta exata e a Caixa; tela | APROVADO |
| Projeção de acúmulo | 3.107 concursos | REPROVADO (QN-03, QN-14, QN-16) |
| Tabelas estatísticas e heatmap | Reconstrução, SQL e 13 telas | APROVADO COM RESSALVAS (QN-27) |
| Ciclo | Esperado exato por dois métodos | APROVADO |
| Analisador | Enumeração; 2 jogos na tela | APROVADO COM RESSALVAS (QN-25, rótulos) |
| Equilíbrio | Enumeração; 1 jogo na tela | APROVADO COM RESSALVAS (QN-25, legenda) |
| Destaques | Regra aplicada ao histórico; tela | APROVADO |
| Gerador, modo simples | 330 mil jogos; 1 na tela | APROVADO |
| Gerador, modo avançado | Filtros executados no código; tela não vista | APROVADO COM RESSALVAS |
| Data da sorte | 32.873 datas | APROVADO |
| Fechamentos | 36 planos; 1 na tela | APROVADO COM RESSALVAS (QN-15) |
| Bolão: planos | Tabela regenerada; 23 planos na tela | APROVADO |
| Bolão: PDF e organizador | Exigem login | PENDENTE |
| Simulador | Prêmio médio exato; 1 jogo na tela | REPROVADO (QN-02, QN-04, QN-21) |
| Conferidor | Contagem e retorno; 1 jogo na tela | REPROVADO (QN-02, QN-04) |
| Conferência por foto | Só parâmetros e testes gerais | PENDENTE |
| Acúmulos | 2.654 séries | APROVADO COM RESSALVAS (QN-13, QN-23, QN-27) |
| Recordes e inéditas | Todos os números contra o banco | APROVADO |
| Páginas de resultado | 18 páginas | REPROVADO nos textos (QN-13, QN-19, QN-20, QN-24) |
| Calculadora de probabilidade | 5 e 15 números | APROVADO COM RESSALVAS (QN-18, QN-26) |
| Calculadora de aposta múltipla | Preços; tela | APROVADO |
| Calculadoras de imposto e rendimento | 865 concursos | REPROVADO (QN-01) |
| Artigos, dicas e Quiz | Todas as menções à Quina | REPROVADO (QN-05 a QN-09, QN-22) |
| Calendário, Comparador e Ao vivo | Agenda e dados do 7193 | APROVADO (Ao vivo não visto durante um sorteio) |
| Carteira | Só leitura do código | PENDENTE |
| Relatório mensal | Não cobre a Quina | NÃO APLICÁVEL (QN-10) |
| Transições (Markov) | Fora do ar | NÃO APLICÁVEL (QN-17) |

## E. Registro de problemas

`06-problemas-encontrados.md`, com gravidade final, origem e teste de cada item.

## F. Plano de correção

`07-plano-de-correcao.md`: seis etapas e quatro decisões. A Etapa 1 (imposto) é
urgente.

## G. Testes e evidências

`05-testes-evidencias.md` e `evidencias/`. Na Fase 6, o QN-01 foi provado de novo
por outro caminho (`evidencias/fase6/`): na Mega-Sena, a quina publicada é
**70,00%** da parte bruta da faixa em 280 de 280 concursos, sob quatro rateios
diferentes, inclusive na Virada de 2025; a quadra, abaixo da isenção, é 100,00%.
Na Quina, o mesmo em 585 e 586 concursos.

## H. Limitações

- **Histórico não conferido com a Caixa** (Fase 3 pulada). Ficam por explicar a
  dezena 22 sem sair por 247 concursos e 12 datas com mais de um concurso.
- **Preços:** desconhecidos antes de 26/05/2009; em parte deduzidos até 2014.
- **MP 1.407/2026:** lida em notícia do Senado e em outra reportagem, não no texto
  oficial. Depende de aprovação do Congresso; o percentual pode mudar de novo.
- **Imposto:** os dados mostram o que a Caixa publica. Não há parecer jurídico
  sobre a Lei 11.941/2009, nem documento da Caixa dizendo que o anunciado é líquido;
  duas reportagens afirmam isso.
- **Login e Premium:** telas não vistas (lista em `03b`, seção 4).
- **Volante:** conferido na imagem oficial, não num volante físico.

## I. Parecer final

- **A matemática está correta?** Sim no que trata de dezenas e chances. Não na
  projeção em concursos especiais, no custo histórico e no imposto.
- **As ferramentas respeitam as particularidades da Quina?** Em parte. Faltam as
  mudanças de preço, o início do duque em 2016 e os especiais que não acumulam.
- **Os dados históricos são confiáveis?** São íntegros e coerentes entre si.
  Contra a Caixa, não foram conferidos.
- **Há informações incorretas sendo exibidas?** Sim: 1 crítica, 3 altas e 5 médias.
- **A modalidade está validada?** Ainda não.
- **O que resolver antes?** Etapas 1 e 2 inteiras, itens 4.1 e 4.2 e a Etapa 5.

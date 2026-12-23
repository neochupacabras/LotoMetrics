// Preço da aposta simples por período, para custear corretamente simulações
// sobre o histórico. Antes, o simulador cobrava o preço atual em todos os
// concursos desde 2003, contra prêmios nominais da época — o retorno médio
// mostrado no histórico completo da Lotofácil caía de ~40% para ~25%
// (auditoria da Lotofácil, LF-04; docs/auditorias/lotofacil).
//
// Lotofácil: o prêmio fixo de 11 acertos sempre foi exatamente 2 × o preço
// da aposta, e muda nos mesmos concursos em que o preço muda. As eras abaixo
// saem dessa série (dados oficiais da Caixa no banco). As quatro mais
// recentes foram confirmadas por notícias dos reajustes; as três primeiras
// são só deduzidas da série de prêmios.
//
// Mega-Sena: sem prêmio fixo, o preço não pode ser deduzido dos prêmios.
// As eras vêm de notícias dos reajustes (auditoria da Mega-Sena, MS-03 e
// Etapa 0.2; docs/auditorias/mega-sena/16-correcoes-etapa0-precos.md); o
// concurso é o primeiro sorteado depois da data do reajuste.
// - set/2009, R$ 1,75 → R$ 2,00 (Agência Brasil, 12/08/2009; a Caixa cita
//   "setembro de 2009"). O concurso vem da Lotofácil, reajustada junto: o
//   prêmio fixo dela muda no concurso 460, de 10/09/2009.
// - 11/05/2014, R$ 2,00 → R$ 2,50, a partir do concurso 1599 (notícias).
// Antes de set/2009 só se sabe que a aposta custava R$ 1,75 no fim do
// período (e menos antes: R$ 1,00 a R$ 1,50 segundo fontes secundárias, sem
// datas). R$ 1,75 entra como teto — o custo desse período fica
// superestimado e o retorno calculado é um limite inferior.
//
// Quina: sem prêmio fixo, mas a arrecadação de cada concurso (no banco desde o
// 2057, de 26/05/2009) é múltipla do preço, o que revela os dois primeiros
// períodos; os demais reajustes vêm de notícias (auditoria da Quina, QN-02;
// docs/auditorias/quina/01-ficha-matematica.md, 4.1, e
// 12-correcoes-etapa4-simulador.md). O 2508 é compatível com os dois preços;
// a tabela muda no 2509, o primeiro que só fecha com R$ 0,75. A Quina Friday
// (7173) teve preço próprio, R$ 2,50. Antes do 2057 não há fonte: R$ 0,50, o
// preço de maio de 2009, entra como teto.
//
// Loterias sem tabela aqui usam o preço atual (PARAMS_LOTERIA) em todo o
// histórico, como antes.

import { PARAMS_LOTERIA } from "./probabilidades";

export interface EraPreco {
  aPartirDoConcurso: number;
  preco: number;
  // confirmado = notícia do reajuste; deduzido = série de prêmios fixos;
  // teto = preço máximo do período (o real pode ter sido menor).
  fonte: "confirmado" | "deduzido" | "teto";
}

export const ERAS_PRECO: Partial<Record<string, EraPreco[]>> = {
  lotofacil: [
    { aPartirDoConcurso: 1, preco: 1.0, fonte: "deduzido" },
    { aPartirDoConcurso: 460, preco: 1.25, fonte: "deduzido" },
    { aPartirDoConcurso: 1054, preco: 1.5, fonte: "deduzido" },
    { aPartirDoConcurso: 1213, preco: 2.0, fonte: "confirmado" }, // vendas a partir de 23/05/2015
    { aPartirDoConcurso: 1889, preco: 2.5, fonte: "confirmado" }, // 11/11/2019
    { aPartirDoConcurso: 2801, preco: 3.0, fonte: "confirmado" }, // 30/04/2023
    { aPartirDoConcurso: 3439, preco: 3.5, fonte: "confirmado" }, // 09/07/2025
  ],
  megasena: [
    { aPartirDoConcurso: 1, preco: 1.75, fonte: "teto" }, // 1996 a set/2009: R$ 1,75 ou menos
    { aPartirDoConcurso: 1108, preco: 2.0, fonte: "confirmado" }, // set/2009 (concurso pela Lotofácil)
    { aPartirDoConcurso: 1599, preco: 2.5, fonte: "confirmado" }, // 11/05/2014
    { aPartirDoConcurso: 1708, preco: 3.5, fonte: "confirmado" }, // 24/05/2015
    { aPartirDoConcurso: 2207, preco: 4.5, fonte: "confirmado" }, // 10/11/2019
    { aPartirDoConcurso: 2588, preco: 5.0, fonte: "confirmado" }, // 30/04/2023
    { aPartirDoConcurso: 2886, preco: 6.0, fonte: "confirmado" }, // 09/07/2025
  ],
  quina: [
    { aPartirDoConcurso: 1, preco: 0.5, fonte: "teto" }, // 1994 a mai/2009: sem fonte
    { aPartirDoConcurso: 2057, preco: 0.5, fonte: "deduzido" }, // 26/05/2009
    { aPartirDoConcurso: 2509, preco: 0.75, fonte: "deduzido" }, // 28/01/2011
    { aPartirDoConcurso: 3486, preco: 1.0, fonte: "confirmado" }, // 12/05/2014
    { aPartirDoConcurso: 3796, preco: 1.5, fonte: "confirmado" }, // 25/05/2015
    { aPartirDoConcurso: 5119, preco: 2.0, fonte: "confirmado" }, // 11/11/2019
    { aPartirDoConcurso: 6138, preco: 2.5, fonte: "confirmado" }, // 02/05/2023
    { aPartirDoConcurso: 6770, preco: 3.0, fonte: "confirmado" }, // 10/07/2025
    { aPartirDoConcurso: 7173, preco: 2.5, fonte: "confirmado" }, // Quina Friday, 29/11/2026
    { aPartirDoConcurso: 7174, preco: 3.0, fonte: "confirmado" },
  ],
};

// Texto para a tela do simulador: qual período usa preço-teto e qual valor.
export const NOTA_PRECO_TETO: Partial<Record<string, string>> = {
  megasena:
    "Antes de setembro de 2009 não há tabela oficial de preços: o simulador usa R$ 1,75, o preço do fim desse período (antes disso a aposta custava menos), então o custo ali pode estar um pouco acima do real e o retorno, um pouco abaixo.",
  quina:
    "Antes de maio de 2009 não há fonte do preço: o simulador usa R$ 0,50, o valor daquele mês. Se a aposta custava menos antes disso, o custo ali está um pouco acima do real e o retorno, um pouco abaixo. Até dezembro de 2026, esta página cobrava R$ 3,00 em todos os concursos da Quina, o que mostrava um prejuízo maior que o real; por isso o resultado do histórico completo mudou.",
};

// Verdadeiro quando algum período usa um preço-teto: o custo ali está
// superestimado e o retorno exibido é um limite inferior.
export function temPrecoTeto(codigoLoteria: string): boolean {
  return ERAS_PRECO[codigoLoteria]?.some((e) => e.fonte === "teto") ?? false;
}

export function precoAtual(codigoLoteria: string): number {
  const params = (PARAMS_LOTERIA as Record<string, { precoAposta: number }>)[codigoLoteria];
  return params?.precoAposta ?? 3.5;
}

// Preço da aposta simples vigente no concurso informado.
export function precoApostaNoConcurso(codigoLoteria: string, numeroConcurso: number): number {
  const eras = ERAS_PRECO[codigoLoteria];
  if (!eras) return precoAtual(codigoLoteria);
  let preco = eras[0].preco;
  for (const era of eras) {
    if (numeroConcurso >= era.aPartirDoConcurso) preco = era.preco;
  }
  return preco;
}

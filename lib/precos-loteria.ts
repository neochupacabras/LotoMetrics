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
// As quatro eras desde 2015 vêm de notícias dos reajustes (auditoria da
// Mega-Sena, MS-03; ficha matemática, seção 4); o concurso é o primeiro
// sorteado depois da data do reajuste. Antes de 24/05/2015 o preço oficial
// por período não foi encontrado: a aposta custava R$ 2,50 ou menos, então
// R$ 2,50 entra como teto — o custo desse período fica superestimado e o
// retorno calculado é um limite inferior.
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
    { aPartirDoConcurso: 1, preco: 2.5, fonte: "teto" }, // 1996 a 23/05/2015: R$ 2,50 ou menos
    { aPartirDoConcurso: 1708, preco: 3.5, fonte: "confirmado" }, // 24/05/2015
    { aPartirDoConcurso: 2207, preco: 4.5, fonte: "confirmado" }, // 10/11/2019
    { aPartirDoConcurso: 2588, preco: 5.0, fonte: "confirmado" }, // 30/04/2023
    { aPartirDoConcurso: 2886, preco: 6.0, fonte: "confirmado" }, // 09/07/2025
  ],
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

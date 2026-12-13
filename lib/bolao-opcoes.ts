// Tabela de quantos jogos cada combinação (tamanho do pool × garantia)
// produz, usada pelo otimizador de bolão para responder instantaneamente
// a um orçamento sem rodar o algoritmo de fechamento reduzido a cada
// carregamento de página (rodar tudo de uma vez leva ~12s no total, o
// que é rápido para uma checagem pontual mas inviável a cada visita).
//
// IMPORTANTE: estes números são a saída real e já verificada de
// gerarFechamentoReduzido() para cada combinação permitida em
// fechamento-config.ts — não foram estimados. Validado: o total de
// jogos depende apenas do TAMANHO do pool, não de quais dezenas
// especificamente o compõem (mesmo pool de 18 dezenas com conteúdos
// diferentes gerou exatamente o mesmo total nos dois casos testados).
//
// Regenerada em 12/12/2026 (auditoria da Mega-Sena, MS-20, Etapa 3.5) com o
// algoritmo que também tenta a cobertura gulosa completa; script em
// docs/auditorias/mega-sena/evidencias/fase2/fech-tabela.ts.
//
// Se fechamento.ts (o algoritmo) ou fechamento-config.ts (quais
// combinações são permitidas) mudarem, esta tabela precisa ser
// regenerada rodando gerarFechamentoReduzido(pool, qtdDezenasSorteadas, k)
// para cada combinação e atualizando os valores abaixo.

export interface OpcaoBolao {
  tamanhoPool: number;
  garantia: number;
  totalJogos: number;
}

export const OPCOES_BOLAO: Record<string, OpcaoBolao[]> = {
  lotofacil: [
    { tamanhoPool: 16, garantia: 11, totalJogos: 12 },
    { tamanhoPool: 16, garantia: 12, totalJogos: 13 },
    { tamanhoPool: 16, garantia: 13, totalJogos: 14 },
    { tamanhoPool: 16, garantia: 14, totalJogos: 15 },
    { tamanhoPool: 17, garantia: 11, totalJogos: 21 },
    { tamanhoPool: 17, garantia: 12, totalJogos: 28 },
    { tamanhoPool: 17, garantia: 13, totalJogos: 40 },
    { tamanhoPool: 17, garantia: 14, totalJogos: 64 },
    { tamanhoPool: 18, garantia: 11, totalJogos: 89 },
    { tamanhoPool: 18, garantia: 12, totalJogos: 139 },
    { tamanhoPool: 18, garantia: 13, totalJogos: 226 },
    { tamanhoPool: 18, garantia: 14, totalJogos: 393 },
    { tamanhoPool: 19, garantia: 11, totalJogos: 276 },
    { tamanhoPool: 19, garantia: 12, totalJogos: 473 },
    { tamanhoPool: 19, garantia: 13, totalJogos: 684 },
    { tamanhoPool: 19, garantia: 14, totalJogos: 1438 },
    { tamanhoPool: 20, garantia: 11, totalJogos: 721 },
    { tamanhoPool: 20, garantia: 12, totalJogos: 1490 },
  ],
  megasena: [
    { tamanhoPool: 7, garantia: 4, totalJogos: 5 },
    { tamanhoPool: 7, garantia: 5, totalJogos: 6 },
    { tamanhoPool: 8, garantia: 4, totalJogos: 7 },
    { tamanhoPool: 8, garantia: 5, totalJogos: 12 },
    { tamanhoPool: 9, garantia: 4, totalJogos: 12 },
    { tamanhoPool: 9, garantia: 5, totalJogos: 34 },
    { tamanhoPool: 10, garantia: 4, totalJogos: 23 },
    { tamanhoPool: 10, garantia: 5, totalJogos: 56 },
    { tamanhoPool: 11, garantia: 4, totalJogos: 37 },
    { tamanhoPool: 11, garantia: 5, totalJogos: 110 },
    { tamanhoPool: 12, garantia: 4, totalJogos: 51 },
    { tamanhoPool: 12, garantia: 5, totalJogos: 172 },
    { tamanhoPool: 13, garantia: 4, totalJogos: 79 },
    { tamanhoPool: 13, garantia: 5, totalJogos: 305 },
    { tamanhoPool: 14, garantia: 4, totalJogos: 107 },
    { tamanhoPool: 14, garantia: 5, totalJogos: 457 },
    { tamanhoPool: 15, garantia: 4, totalJogos: 145 },
    { tamanhoPool: 15, garantia: 5, totalJogos: 704 },
    { tamanhoPool: 16, garantia: 4, totalJogos: 192 },
    { tamanhoPool: 16, garantia: 5, totalJogos: 840 },
  ],
  quina: [
    { tamanhoPool: 6, garantia: 2, totalJogos: 3 },
    { tamanhoPool: 6, garantia: 3, totalJogos: 4 },
    { tamanhoPool: 6, garantia: 4, totalJogos: 5 },
    { tamanhoPool: 7, garantia: 2, totalJogos: 3 },
    { tamanhoPool: 7, garantia: 3, totalJogos: 5 },
    { tamanhoPool: 7, garantia: 4, totalJogos: 9 },
    { tamanhoPool: 8, garantia: 2, totalJogos: 4 },
    { tamanhoPool: 8, garantia: 3, totalJogos: 8 },
    { tamanhoPool: 8, garantia: 4, totalJogos: 22 },
    { tamanhoPool: 9, garantia: 2, totalJogos: 5 },
    { tamanhoPool: 9, garantia: 3, totalJogos: 12 },
    { tamanhoPool: 9, garantia: 4, totalJogos: 32 },
    { tamanhoPool: 10, garantia: 2, totalJogos: 7 },
    { tamanhoPool: 10, garantia: 3, totalJogos: 19 },
    { tamanhoPool: 10, garantia: 4, totalJogos: 53 },
    { tamanhoPool: 11, garantia: 2, totalJogos: 8 },
    { tamanhoPool: 11, garantia: 3, totalJogos: 22 },
    { tamanhoPool: 11, garantia: 4, totalJogos: 86 },
    { tamanhoPool: 12, garantia: 2, totalJogos: 9 },
    { tamanhoPool: 12, garantia: 3, totalJogos: 33 },
    { tamanhoPool: 12, garantia: 4, totalJogos: 132 },
    { tamanhoPool: 13, garantia: 2, totalJogos: 10 },
    { tamanhoPool: 13, garantia: 3, totalJogos: 36 },
    { tamanhoPool: 13, garantia: 4, totalJogos: 195 },
    { tamanhoPool: 14, garantia: 2, totalJogos: 12 },
    { tamanhoPool: 14, garantia: 3, totalJogos: 49 },
    { tamanhoPool: 14, garantia: 4, totalJogos: 255 },
    { tamanhoPool: 15, garantia: 2, totalJogos: 15 },
    { tamanhoPool: 15, garantia: 3, totalJogos: 62 },
    { tamanhoPool: 15, garantia: 4, totalJogos: 303 },
    { tamanhoPool: 16, garantia: 2, totalJogos: 17 },
    { tamanhoPool: 16, garantia: 3, totalJogos: 74 },
    { tamanhoPool: 16, garantia: 4, totalJogos: 443 },
    { tamanhoPool: 17, garantia: 2, totalJogos: 17 },
    { tamanhoPool: 17, garantia: 3, totalJogos: 90 },
    { tamanhoPool: 17, garantia: 4, totalJogos: 562 },
  ],
  diadesorte: [
    { tamanhoPool: 8, garantia: 4, totalJogos: 5 },
    { tamanhoPool: 8, garantia: 5, totalJogos: 6 },
    { tamanhoPool: 8, garantia: 6, totalJogos: 7 },
    { tamanhoPool: 9, garantia: 4, totalJogos: 6 },
    { tamanhoPool: 9, garantia: 5, totalJogos: 9 },
    { tamanhoPool: 9, garantia: 6, totalJogos: 16 },
    { tamanhoPool: 10, garantia: 4, totalJogos: 12 },
    { tamanhoPool: 10, garantia: 5, totalJogos: 23 },
    { tamanhoPool: 10, garantia: 6, totalJogos: 51 },
    { tamanhoPool: 11, garantia: 4, totalJogos: 18 },
    { tamanhoPool: 11, garantia: 5, totalJogos: 38 },
    { tamanhoPool: 11, garantia: 6, totalJogos: 90 },
    { tamanhoPool: 12, garantia: 4, totalJogos: 27 },
    { tamanhoPool: 12, garantia: 5, totalJogos: 69 },
    { tamanhoPool: 12, garantia: 6, totalJogos: 205 },
    { tamanhoPool: 13, garantia: 4, totalJogos: 37 },
    { tamanhoPool: 13, garantia: 5, totalJogos: 110 },
    { tamanhoPool: 13, garantia: 6, totalJogos: 318 },
    { tamanhoPool: 14, garantia: 4, totalJogos: 51 },
    { tamanhoPool: 14, garantia: 5, totalJogos: 170 },
    { tamanhoPool: 14, garantia: 6, totalJogos: 638 },
    { tamanhoPool: 15, garantia: 4, totalJogos: 63 },
    { tamanhoPool: 15, garantia: 5, totalJogos: 254 },
    { tamanhoPool: 15, garantia: 6, totalJogos: 1089 },
  ],
  maismilionaria: [
    { tamanhoPool: 7, garantia: 4, totalJogos: 5 },
    { tamanhoPool: 7, garantia: 5, totalJogos: 6 },
    { tamanhoPool: 8, garantia: 4, totalJogos: 7 },
    { tamanhoPool: 8, garantia: 5, totalJogos: 12 },
    { tamanhoPool: 9, garantia: 4, totalJogos: 12 },
    { tamanhoPool: 9, garantia: 5, totalJogos: 34 },
    { tamanhoPool: 10, garantia: 4, totalJogos: 23 },
    { tamanhoPool: 10, garantia: 5, totalJogos: 56 },
    { tamanhoPool: 11, garantia: 4, totalJogos: 37 },
    { tamanhoPool: 11, garantia: 5, totalJogos: 110 },
    { tamanhoPool: 12, garantia: 4, totalJogos: 51 },
    { tamanhoPool: 12, garantia: 5, totalJogos: 172 },
    { tamanhoPool: 13, garantia: 4, totalJogos: 79 },
    { tamanhoPool: 13, garantia: 5, totalJogos: 305 },
    { tamanhoPool: 14, garantia: 4, totalJogos: 107 },
    { tamanhoPool: 14, garantia: 5, totalJogos: 457 },
    { tamanhoPool: 15, garantia: 4, totalJogos: 145 },
    { tamanhoPool: 15, garantia: 5, totalJogos: 704 },
    { tamanhoPool: 16, garantia: 4, totalJogos: 192 },
    { tamanhoPool: 16, garantia: 5, totalJogos: 840 },
  ],
  timemania: [
    { tamanhoPool: 11, garantia: 3, totalJogos: 8 },
    { tamanhoPool: 11, garantia: 4, totalJogos: 18 },
    { tamanhoPool: 11, garantia: 5, totalJogos: 38 },
    { tamanhoPool: 11, garantia: 6, totalJogos: 90 },
    { tamanhoPool: 12, garantia: 3, totalJogos: 11 },
    { tamanhoPool: 12, garantia: 4, totalJogos: 27 },
    { tamanhoPool: 12, garantia: 5, totalJogos: 69 },
    { tamanhoPool: 12, garantia: 6, totalJogos: 205 },
    { tamanhoPool: 13, garantia: 3, totalJogos: 16 },
    { tamanhoPool: 13, garantia: 4, totalJogos: 37 },
    { tamanhoPool: 13, garantia: 5, totalJogos: 110 },
    { tamanhoPool: 13, garantia: 6, totalJogos: 318 },
    { tamanhoPool: 14, garantia: 3, totalJogos: 19 },
    { tamanhoPool: 14, garantia: 4, totalJogos: 51 },
    { tamanhoPool: 14, garantia: 5, totalJogos: 170 },
    { tamanhoPool: 14, garantia: 6, totalJogos: 638 },
    { tamanhoPool: 15, garantia: 3, totalJogos: 20 },
    { tamanhoPool: 15, garantia: 4, totalJogos: 63 },
    { tamanhoPool: 15, garantia: 5, totalJogos: 254 },
    { tamanhoPool: 15, garantia: 6, totalJogos: 1089 },
  ],
  duplasena: [
    { tamanhoPool: 7, garantia: 3, totalJogos: 4 },
    { tamanhoPool: 7, garantia: 4, totalJogos: 5 },
    { tamanhoPool: 7, garantia: 5, totalJogos: 6 },
    { tamanhoPool: 8, garantia: 3, totalJogos: 4 },
    { tamanhoPool: 8, garantia: 4, totalJogos: 7 },
    { tamanhoPool: 8, garantia: 5, totalJogos: 12 },
    { tamanhoPool: 9, garantia: 3, totalJogos: 7 },
    { tamanhoPool: 9, garantia: 4, totalJogos: 12 },
    { tamanhoPool: 9, garantia: 5, totalJogos: 34 },
    { tamanhoPool: 10, garantia: 3, totalJogos: 10 },
    { tamanhoPool: 10, garantia: 4, totalJogos: 23 },
    { tamanhoPool: 10, garantia: 5, totalJogos: 56 },
    { tamanhoPool: 11, garantia: 3, totalJogos: 15 },
    { tamanhoPool: 11, garantia: 4, totalJogos: 37 },
    { tamanhoPool: 11, garantia: 5, totalJogos: 110 },
    { tamanhoPool: 12, garantia: 3, totalJogos: 15 },
    { tamanhoPool: 12, garantia: 4, totalJogos: 51 },
    { tamanhoPool: 12, garantia: 5, totalJogos: 172 },
    { tamanhoPool: 13, garantia: 3, totalJogos: 24 },
    { tamanhoPool: 13, garantia: 4, totalJogos: 79 },
    { tamanhoPool: 13, garantia: 5, totalJogos: 305 },
    { tamanhoPool: 14, garantia: 3, totalJogos: 26 },
    { tamanhoPool: 14, garantia: 4, totalJogos: 107 },
    { tamanhoPool: 14, garantia: 5, totalJogos: 457 },
    { tamanhoPool: 15, garantia: 3, totalJogos: 33 },
    { tamanhoPool: 15, garantia: 4, totalJogos: 145 },
    { tamanhoPool: 15, garantia: 5, totalJogos: 704 },
    { tamanhoPool: 16, garantia: 3, totalJogos: 43 },
    { tamanhoPool: 16, garantia: 4, totalJogos: 192 },
    { tamanhoPool: 16, garantia: 5, totalJogos: 840 },
  ],
};

// Loterias com fechamento pré-computado disponível para o otimizador de
// bolão. Ausente para Lotomania (aposta fixa de 50 dezenas) e Super Sete
// (mecânica de colunas) — nenhuma das duas se encaixa no modelo de
// fechamento "escolha mais dezenas que o mínimo" (ver lib/fechamento-config.ts).
export function temOpcoesBolao(codigoLoteria: string): boolean {
  return codigoLoteria in OPCOES_BOLAO;
}

// Exemplo para o texto explicativo do bolão: o pool do meio da faixa
// oferecida e a menor garantia disponível nele (o plano mais barato desse
// pool). Lido da tabela para que cada loteria mostre números que o
// otimizador realmente gera — o texto fixo da Lotofácil ("18 dezenas,
// garantia de 13") aparecia na página da Mega-Sena (auditoria, MS-23).
export function exemploBolao(codigoLoteria: string): OpcaoBolao | null {
  const opcoes = OPCOES_BOLAO[codigoLoteria];
  if (!opcoes?.length) return null;
  const pools = [...new Set(opcoes.map((o) => o.tamanhoPool))].sort((a, b) => a - b);
  const pool = pools[Math.floor((pools.length - 1) / 2)];
  return opcoes
    .filter((o) => o.tamanhoPool === pool)
    .reduce((menor, o) => (o.garantia < menor.garantia ? o : menor));
}

export interface PlanoBolao extends OpcaoBolao {
  custoTotal: number;
}

// Dado um orçamento e preço por jogo, retorna os planos que cabem,
// ordenados do melhor para o pior (maior garantia primeiro; entre
// garantias iguais, maior pool primeiro — mais cobertura pelo mesmo
// nível de garantia).
export function planosViaveis(
  codigoLoteria: string,
  orcamento: number,
  precoAposta: number
): PlanoBolao[] {
  const opcoes = OPCOES_BOLAO[codigoLoteria] ?? [];
  if (precoAposta <= 0) return [];
  const jogosMax = Math.floor(orcamento / precoAposta);

  return opcoes
    .filter((o) => o.totalJogos <= jogosMax)
    .map((o) => ({ ...o, custoTotal: Math.round(o.totalJogos * precoAposta * 100) / 100 }))
    .sort((a, b) => b.garantia - a.garantia || b.tamanhoPool - a.tamanhoPool);
}

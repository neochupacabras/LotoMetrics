// Retorno médio de TODAS as combinações possíveis no mesmo período do
// simulador histórico: Σ concursos Σ acertos P(acertos) · prêmio pago na
// faixa ÷ Σ preço da aposta. É a régua honesta para dizer se um jogo foi
// "acima" ou "abaixo da média".
//
// Antes, a tela comparava com "~43% para qualquer combinação" (a fatia da
// arrecadação que vira prêmio). Na Mega-Sena a média real de todas as
// combinações é 9,5% com o preço atual em todo o histórico e ≥ 16,8% com o
// preço da época, porque 25% do prêmio vai para concursos de final 0/5, 15%
// para a Virada e a sena acumula em ~78% dos concursos (auditoria da
// Mega-Sena, MS-13; evidencias/fase2/sim.mjs).
//
// Usa as mesmas regras de faixa que pontuarDraw; faixa acumulada (valor 0)
// conta como 0, como no simulador.

import type { ConcessaoSimulacao } from "@/lib/queries";
import type { ContextoPontuacao } from "@/lib/simulador-pontuacao";
import { FAIXAS_MILIONARIA, FAIXAS_DUPLASENA_POR_SORTEIO, faixaLotomania } from "@/lib/probabilidades";

function comb(n: number, k: number): number {
  if (k < 0 || k > n) return 0;
  let r = 1;
  for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i;
  return r;
}

// P(k acertos) de uma aposta de `aposta` dezenas quando `sorteadas` de
// `universo` são sorteadas.
export function probAcertos(universo: number, sorteadas: number, aposta: number): number[] {
  const total = comb(universo, aposta);
  return Array.from({ length: Math.min(sorteadas, aposta) + 1 }, (_, k) =>
    (comb(sorteadas, k) * comb(universo - sorteadas, aposta - k)) / total
  );
}

export interface ParametrosReferencia {
  universo: number;   // dezenas possíveis (dezenaMax − dezenaMin + 1)
  sorteadas: number;  // dezenas sorteadas por concurso
  aposta: number;     // dezenas do jogo simulado
}

// Valor esperado do prêmio de uma combinação qualquer em um concurso.
export function premioEsperadoNoConcurso(
  draw: ConcessaoSimulacao,
  contexto: ContextoPontuacao,
  p: ParametrosReferencia
): number {
  const premio = (faixa: number | undefined) => (faixa !== undefined ? draw.premios[faixa] ?? 0 : 0);

  if (contexto.tipo === "supersete") {
    // 7 colunas independentes, cada uma com 10 dígitos.
    let e = 0;
    for (let k = 0; k <= 7; k++) e += comb(7, k) * 0.1 ** k * 0.9 ** (7 - k) * premio(contexto.mapaFaixas[k]);
    return e;
  }

  const pk = probAcertos(p.universo, p.sorteadas, p.aposta);

  if (contexto.tipo === "duplasena") {
    let e = 0;
    for (const sorteio of [1, 2] as const) {
      pk.forEach((prob, k) => { e += prob * premio(FAIXAS_DUPLASENA_POR_SORTEIO[sorteio][k]); });
    }
    return e;
  }
  if (contexto.tipo === "lotomania") {
    const temFaixa7 = draw.premios[7] !== undefined;
    return pk.reduce((e, prob, k) => e + prob * premio(faixaLotomania(k, temFaixa7)), 0);
  }
  if (contexto.tipo === "milionaria") {
    // Trevos: 2 sorteados de 6; o jogo simulado marca 2.
    const pt = probAcertos(6, 2, 2);
    let e = 0;
    pk.forEach((probK, k) => pt.forEach((probT, t) => { e += probK * probT * premio(FAIXAS_MILIONARIA[`${k},${t}`]); }));
    return e;
  }
  return pk.reduce((e, prob, k) => e + prob * premio(contexto.mapaFaixas[k]), 0);
}

// Retorno médio (%) de todas as combinações no período, com o mesmo preço
// por concurso que o simulador cobra do jogo.
export function retornoMedioReferencia(
  draws: ConcessaoSimulacao[],
  contexto: ContextoPontuacao,
  p: ParametrosReferencia,
  precoDoConcurso: (numero: number) => number
): number | null {
  let premios = 0;
  let custo = 0;
  for (const d of draws) {
    premios += premioEsperadoNoConcurso(d, contexto, p);
    custo += precoDoConcurso(d.numero);
  }
  return custo > 0 ? (100 * premios) / custo : null;
}

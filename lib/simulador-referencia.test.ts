import { describe, expect, it } from "vitest";
import type { ConcessaoSimulacao } from "@/lib/queries";
import { pontuarDraw, type ContextoPontuacao } from "@/lib/simulador-pontuacao";
import { premioEsperadoNoConcurso, probAcertos, retornoMedioReferencia } from "@/lib/simulador-referencia";

function combinacoesDe(n: number[], k: number): number[][] {
  if (k === 0) return [[]];
  if (n.length < k) return [];
  const [x, ...resto] = n;
  return [...combinacoesDe(resto, k - 1).map((c) => [x, ...c]), ...combinacoesDe(resto, k)];
}

const draw = (over: Partial<ConcessaoSimulacao>): ConcessaoSimulacao => ({
  numero: 1,
  dataSorteio: "2026-01-01",
  dezenas: [],
  dezenasSegundoSorteio: null,
  trevos: null,
  premios: {},
  ...over,
});

// Média de todas as apostas pelo próprio pontuarDraw (força bruta).
function mediaForcaBruta(d: ConcessaoSimulacao, ctx: ContextoPontuacao, universo: number, aposta: number): number {
  const jogos = combinacoesDe(Array.from({ length: universo }, (_, i) => i + 1), aposta);
  let soma = 0;
  for (const j of jogos) for (const p of pontuarDraw(d, j, ctx)) soma += p.premio;
  return soma / jogos.length;
}

describe("referência de retorno do simulador (MS-13)", () => {
  it("P(acertos) soma 1 e é a hipergeométrica", () => {
    const p = probAcertos(60, 6, 6);
    expect(p.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 12);
    expect(1 / p[6]).toBeCloseTo(50_063_860, 0);
  });

  it("loteria padrão: fórmula = média de todas as apostas (força bruta)", () => {
    // 12 dezenas, 4 sorteadas, aposta de 4; faixa 1 = 4 acertos, 2 = 3, 3 = 2.
    const ctx: ContextoPontuacao = { tipo: "padrao", codigoLoteria: "megasena", mapaFaixas: { 4: 1, 3: 2, 2: 3 } };
    const d = draw({ dezenas: [2, 5, 7, 11], premios: { 1: 0, 2: 300, 3: 12 } }); // faixa 1 acumulou
    const formula = premioEsperadoNoConcurso(d, ctx, { universo: 12, sorteadas: 4, aposta: 4 });
    expect(formula).toBeCloseTo(mediaForcaBruta(d, ctx, 12, 4), 9);
  });

  it("Dupla Sena: os dois sorteios somam (força bruta)", () => {
    const ctx: ContextoPontuacao = { tipo: "duplasena" };
    const d = draw({
      dezenas: [1, 2, 3, 4, 5, 6],
      dezenasSegundoSorteio: [3, 6, 9, 10, 11, 12],
      premios: { 1: 1000, 2: 100, 3: 10, 4: 1, 5: 500, 6: 50, 7: 5, 8: 2 },
    });
    const formula = premioEsperadoNoConcurso(d, ctx, { universo: 12, sorteadas: 6, aposta: 6 });
    expect(formula).toBeCloseTo(mediaForcaBruta(d, ctx, 12, 6), 9);
  });

  it("Mega-Sena: só a sena paga → retorno = prêmio ÷ 50.063.860 ÷ preço", () => {
    const ctx: ContextoPontuacao = { tipo: "padrao", codigoLoteria: "megasena", mapaFaixas: { 6: 1, 5: 2, 4: 3 } };
    const d = draw({ dezenas: [1, 2, 3, 4, 5, 6], premios: { 1: 100_127_720, 2: 0, 3: 0 } });
    const r = retornoMedioReferencia([d], ctx, { universo: 60, sorteadas: 6, aposta: 6 }, () => 6);
    expect(r).toBeCloseTo((100 * (100_127_720 / 50_063_860)) / 6, 9);
  });

  it("sem concursos não há referência", () => {
    const ctx: ContextoPontuacao = { tipo: "padrao", codigoLoteria: "megasena", mapaFaixas: {} };
    expect(retornoMedioReferencia([], ctx, { universo: 60, sorteadas: 6, aposta: 6 }, () => 6)).toBeNull();
  });
});

import { describe, expect, it } from "vitest";
import { analisar, distribuicoesDaLoteria, larguraFaixaSoma } from "./analisador";

// Faixa, grade e dezenas sorteadas de cada loteria (como no banco).
const LOTERIAS: Record<string, [min: number, max: number, grid: number, sorteadas: number]> = {
  lotofacil: [1, 25, 5, 15],
  megasena: [1, 60, 10, 6],
  quina: [1, 80, 10, 5],
  lotomania: [0, 99, 10, 20],
  diadesorte: [1, 31, 7, 7],
  maismilionaria: [1, 50, 10, 6],
  timemania: [1, 80, 10, 7],
  duplasena: [1, 50, 10, 6],
};

function combinacoesDe(n: number[], k: number): number[][] {
  if (k === 0) return [[]];
  if (n.length < k) return [];
  const [x, ...resto] = n;
  return [...combinacoesDe(resto, k - 1).map((c) => [x, ...c]), ...combinacoesDe(resto, k)];
}

describe("distribuições do Analisador (todas as loterias)", () => {
  for (const [codigo, [min, max, grid, k]] of Object.entries(LOTERIAS)) {
    it(`${codigo}: cada distribuição soma 100% e está em % (não em fração)`, () => {
      const d = distribuicoesDaLoteria(min, max, grid, k);
      for (const dist of [d.pares, d.sequencia, d.molduraDist, d.primosDist, d.fibonacciDist, d.multiplos3Dist]) {
        const total = Object.values(dist).reduce((a, b) => a + b, 0);
        expect(total).toBeCloseTo(100, 6);
        expect(Math.max(...Object.values(dist))).toBeGreaterThan(5);
      }
      const somaContagens = [...d.somas.values()].reduce((a, b) => a + b, 0);
      expect(somaContagens / d.totalCombinacoes).toBeCloseTo(1, 9);
    });
  }

  // Auditoria da Mega-Sena, MS-41: as tabelas por amostragem das outras
  // loterias estavam em fração (0,32 em vez de 32%) e todo jogo saía "Raro".
  it("MS-41: um jogo típico da Quina não sai com as 7 características raras", () => {
    const r = analisar([10, 25, 33, 47, 62], "quina", 1, 80, 10, 5)!;
    expect(r.parImpar.pct).toBeCloseTo(32.1, 1);
    expect(r.tipicas).toBeGreaterThanOrEqual(5);
  });

  it("maior sequência = força bruta (12 dezenas, 5 sorteadas)", () => {
    const universo = Array.from({ length: 12 }, (_, i) => i + 1);
    const todas = combinacoesDe(universo, 5);
    const d = distribuicoesDaLoteria(1, 12, 4, 5);
    const contagem: Record<number, number> = {};
    for (const c of todas) {
      let maior = 1, atual = 1;
      for (let i = 1; i < c.length; i++) {
        atual = c[i] === c[i - 1] + 1 ? atual + 1 : 1;
        maior = Math.max(maior, atual);
      }
      contagem[maior] = (contagem[maior] ?? 0) + 1;
    }
    for (const [r, n] of Object.entries(contagem)) {
      expect(d.sequencia[Number(r)]).toBeCloseTo((100 * n) / todas.length, 9);
    }
  });

  it("largura da faixa de soma: 10 na Lotofácil, 20 na Mega-Sena", () => {
    expect(larguraFaixaSoma(25, 15)).toBe(10);
    expect(larguraFaixaSoma(60, 6)).toBe(20);
  });

  it("a faixa de soma mais comum fica entre 10% e 25% em todas as loterias", () => {
    for (const [codigo, [min, max, grid, k]] of Object.entries(LOTERIAS)) {
      const d = distribuicoesDaLoteria(min, max, grid, k);
      let melhor = 0;
      for (let f = 0; f <= max * k; f += d.larguraFaixa) {
        let t = 0;
        for (let s = f; s < f + d.larguraFaixa; s++) t += d.somas.get(s) ?? 0;
        melhor = Math.max(melhor, t);
      }
      const pct = (100 * melhor) / d.totalCombinacoes;
      expect(pct, codigo).toBeGreaterThan(10);
      expect(pct, codigo).toBeLessThan(25);
    }
  });
});

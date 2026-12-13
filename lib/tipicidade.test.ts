import { describe, expect, it } from "vitest";
import { classificarJogo } from "./classificacao";
import { avaliarEquilibrio } from "./equilibrio";
import {
  cauda, distribuicoesTipicidade, LIMIAR_INCOMUM_PCT, pontuacaoPorCauda,
  type Metrica, type ParametrosLoteria,
} from "./tipicidade";

const LOTERIAS: Record<string, [min: number, max: number, grid: number, sorteadas: number]> = {
  lotofacil: [1, 25, 5, 15],
  megasena: [1, 60, 10, 6],
  quina: [1, 80, 10, 5],
  lotomania: [0, 99, 10, 20],
  diadesorte: [1, 31, 7, 7],
  maismilionaria: [1, 50, 10, 6],
  timemania: [1, 80, 10, 7],
  duplasena: [1, 50, 10, 6],
  supersete: [0, 9, 7, 7],
};
const params = (codigo: string): ParametrosLoteria => {
  const [dezenaMin, dezenaMax, gridColunas, sorteadas] = LOTERIAS[codigo];
  return { codigo, dezenaMin, dezenaMax, gridColunas, sorteadas };
};

// Gerador pseudoaleatório com semente (mulberry32): o teste dá sempre o mesmo resultado.
function prng(semente: number) {
  let a = semente >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function jogoAleatorio(p: ParametrosLoteria, r: () => number): number[] {
  const s = new Set<number>();
  while (s.size < p.sorteadas) s.add(p.dezenaMin + Math.floor(r() * (p.dezenaMax - p.dezenaMin + 1)));
  return [...s];
}

// Menor cauda entre as características, como nos Destaques.
function menorCauda(p: ParametrosLoteria, dezenas: number[]): number {
  const a = classificarJogo(dezenas, { dezenaMax: p.dezenaMax, gridColunas: p.gridColunas });
  const valores: Partial<Record<Metrica, number>> = {
    pares: a.pares, soma: a.soma, primos: a.primos, fibonacci: a.fibonacci,
    multiplos3: a.multiplos3, moldura: a.moldura, sequencia: a.maiorSequencia ?? 0,
  };
  const d = distribuicoesTipicidade(p);
  return Math.min(...Object.entries(valores).map(([k, v]) => (d[k as Metrica] ? cauda(d[k as Metrica]!, v!).pct : 100)));
}

describe("cauda", () => {
  const dist = new Map([[0, 10], [1, 40], [2, 30], [3, 20]]);
  it("pega o lado menor: P(X ≤ v) ou P(X ≥ v)", () => {
    expect(cauda(dist, 0)).toEqual({ pct: 10, lado: "baixo" });
    expect(cauda(dist, 3)).toEqual({ pct: 20, lado: "alto" });
    expect(cauda(dist, 1).pct).toBeCloseTo(50, 9);
    expect(cauda(dist, 2).pct).toBeCloseTo(50, 9);
  });
  it("valor impossível tem cauda 0 do lado de fora", () => {
    expect(cauda(dist, 9).pct).toBe(0);
  });
  it("pontuação: meio → 100, cauda 0 → 0, linear entre os dois", () => {
    expect(pontuacaoPorCauda(60)).toBe(100);
    expect(pontuacaoPorCauda(25)).toBe(50);
    expect(pontuacaoPorCauda(0)).toBe(0);
  });
});

describe("distribuições de tipicidade (todas as loterias)", () => {
  for (const codigo of Object.keys(LOTERIAS)) {
    it(`${codigo}: cada distribuição soma 100%`, () => {
      for (const [, d] of Object.entries(distribuicoesTipicidade(params(codigo)))) {
        const total = [...d!.values()].reduce((a, b) => a + b, 0);
        expect(total).toBeCloseTo(100, 6);
      }
    });
  }

  it("Super Sete: colunas independentes (dígito pode repetir)", () => {
    const d = distribuicoesTipicidade(params("supersete"));
    // pares ~ Binomial(7; 0,5)
    const binom = (n: number, k: number) => { let r = 1; for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i; return r; };
    for (let k = 0; k <= 7; k++) expect(d.pares!.get(k)).toBeCloseTo((100 * binom(7, k)) / 128, 9);
    // soma de 7 dígitos uniformes, por convolução
    let conv = new Map([[0, 1]]);
    for (let c = 0; c < 7; c++) {
      const prox = new Map<number, number>();
      for (const [s, p] of conv) for (let x = 0; x <= 9; x++) prox.set(s + x, (prox.get(s + x) ?? 0) + p / 10);
      conv = prox;
    }
    for (const [s, p] of conv) expect(d.soma!.get(s)).toBeCloseTo(100 * p, 9);
    expect(d.moldura).toBeUndefined();
  });
});

// Auditoria da Mega-Sena, MS-14 (e Lotofácil, LF-21): com a régua antiga,
// 100% dos concursos da Mega-Sena (85,6% da Lotofácil) saíam "incomum".
describe("Destaques: 'incomum' = cauda de até 2,5% em alguma característica", () => {
  for (const codigo of ["megasena", "lotofacil", "quina"]) {
    it(`${codigo}: entre 5% e 16% dos jogos aleatórios saem incomuns`, () => {
      const p = params(codigo);
      const r = prng(42);
      let incomuns = 0;
      const n = 4000;
      for (let i = 0; i < n; i++) if (menorCauda(p, jogoAleatorio(p, r)) <= LIMIAR_INCOMUM_PCT) incomuns++;
      const taxa = (100 * incomuns) / n;
      expect(taxa).toBeGreaterThan(5);
      expect(taxa).toBeLessThan(16);
    });
  }
});

// Auditoria da Mega-Sena, MS-15 (e Lotofácil, LF-08/LF-27): antes, 84,7% das
// combinações da Mega-Sena eram "típico", nenhuma "atípico", e a nota 100
// era impossível.
describe("Equilíbrio: a classificação distingue jogos", () => {
  for (const codigo of ["megasena", "lotofacil"]) {
    it(`${codigo}: há jogos nas 4 classes; típico < 40%; atípico ≥ 1%; nota 100 alcançável`, () => {
      const p = params(codigo);
      const r = prng(7);
      const cont: Record<string, number> = {};
      let max = 0;
      const n = 3000;
      for (let i = 0; i < n; i++) {
        const res = avaliarEquilibrio(p, jogoAleatorio(p, r));
        cont[res.classificacao] = (cont[res.classificacao] ?? 0) + 1;
        max = Math.max(max, res.nota);
      }
      expect(Object.keys(cont).sort()).toEqual(["atipico", "equilibrado", "razoavel", "tipico"]);
      expect((100 * cont.tipico) / n).toBeLessThan(40);
      expect((100 * cont.atipico) / n).toBeGreaterThanOrEqual(1);
      expect(max).toBeGreaterThanOrEqual(95);
    });
  }

  it("Mega-Sena: 7 critérios com o mesmo peso (moldura incluída)", () => {
    const res = avaliarEquilibrio(params("megasena"), [5, 18, 27, 33, 41, 52]);
    expect(res.metricas).toHaveLength(7);
    for (const m of res.metricas) expect(m.peso).toBeCloseTo(1 / 7, 12);
  });

  it("jogo extremo da Mega-Sena (01 a 06) sai atípico", () => {
    const res = avaliarEquilibrio(params("megasena"), [1, 2, 3, 4, 5, 6]);
    expect(res.classificacao).toBe("atipico");
  });
});

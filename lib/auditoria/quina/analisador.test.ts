// Auditoria da Quina — Analisador, Equilíbrio e Destaques (tipicidade),
// comparados com a hipergeométrica e com as 24.040.016 combinações.
import { describe, expect, it } from "vitest";
import { analisar } from "@/lib/analisador";
import { avaliarEquilibrio, pesosParaLoteria } from "@/lib/equilibrio";
import { cauda, distribuicoesTipicidade, LIMIAR_INCOMUM_PCT, pontuacaoPorCauda } from "@/lib/tipicidade";
import * as R from "./referencia";

const an = (d: number[]) => analisar(d, "quina", 1, 80, 10, 5)!;
const PARAM = { codigo: "quina", dezenaMin: 1, dezenaMax: 80, gridColunas: 10, sorteadas: 5 };

function jogoCom(categoria: number[], x: number): number[] {
  const fora = R.UNIVERSO.filter((d) => !categoria.includes(d)).slice(0, 5 - x);
  return [...categoria.slice(0, x), ...fora].sort((a, b) => a - b);
}
// 5 dezenas distintas com a soma pedida (15..390).
function jogoComSoma(alvo: number): number[] {
  const d = [1, 2, 3, 4, 5];
  let falta = alvo - 15;
  for (let i = 4; i >= 0 && falta > 0; i--) {
    const sobe = Math.min(falta, 76 + i - d[i]);
    d[i] += sobe;
    falta -= sobe;
  }
  return d;
}
const jogoComCorrida = (k: number) =>
  [...Array.from({ length: k }, (_, i) => 10 + i), ...[30, 40, 50, 60].slice(0, 5 - k)];

describe("Analisador x hipergeométrica", () => {
  const casos: [string, number[], (r: ReturnType<typeof an>) => number][] = [
    ["pares", R.PARES, (r) => r.parImpar.pct],
    ["primos", R.PRIMOS, (r) => r.primos.pct],
    ["Fibonacci", R.FIBONACCI, (r) => r.fibonacci.pct],
    ["múltiplos de 3", R.MULTIPLOS_3, (r) => r.multiplos3.pct],
    ["moldura", R.MOLDURA, (r) => r.molduraCentro.pct],
  ];
  for (const [nome, cat, pct] of casos) {
    it(`${nome}: contagens de 0 a 5 (erro < 1e-9 p.p.)`, () => {
      let soma = 0;
      for (let x = 0; x <= 5; x++) {
        const p = pct(an(jogoCom(cat, x)));
        expect(Math.abs(p - 100 * R.probCategoria(cat.length, x))).toBeLessThan(1e-9);
        soma += p;
      }
      expect(soma).toBeCloseTo(100, 9);
    });
  }
  it("recusa jogo vazio, com 4 ou com 6 números", () => {
    for (const j of [[], [1, 2, 3, 4], [1, 2, 3, 4, 5, 6]]) {
      expect(analisar(j, "quina", 1, 80, 10, 5)).toBeNull();
    }
  });
});

describe("Analisador x enumeração completa", () => {
  const { somas, corridas, total } = R.distribuicoesEnumeradas();

  it("enumeração: 24.040.016 combinações, soma de 15 a 390, média 202,5, variância 2.531,25", () => {
    expect(BigInt(total)).toBe(R.TOTAL_COMBINACOES);
    expect(somas.findIndex((c) => c > 0)).toBe(15);
    expect(somas.findLastIndex((c) => c > 0)).toBe(390);
    const media = somas.reduce((a, c, s) => a + c * s, 0) / total;
    const variancia = somas.reduce((a, c, s) => a + c * (s - media) ** 2, 0) / total;
    expect(media).toBeCloseTo(202.5, 9);
    expect(variancia).toBeCloseTo((5 * 75 * 81) / 12, 5);
  });
  it("percentil e faixa de 25 conferem nas 376 somas possíveis", () => {
    let acumulado = 0;
    for (let s = 15; s <= 390; s++) {
      acumulado += somas[s];
      const r = an(jogoComSoma(s)).soma;
      expect(r.valor).toBe(s);
      expect(Math.abs(r.percentil - (100 * acumulado) / total)).toBeLessThan(1e-9);
      const ini = Math.floor(s / 25) * 25;
      expect([r.faixaInicio, r.faixaFim]).toEqual([Math.max(ini, 15), Math.min(ini + 24, 390)]);
      const naFaixa = somas.slice(ini, ini + 25).reduce((a, b) => a + b, 0);
      expect(Math.abs(r.pct - (100 * naFaixa) / total)).toBeLessThan(1e-9);
    }
  });
  it("maior sequência de 1 a 5", () => {
    for (let k = 1; k <= 5; k++) {
      const r = an(jogoComCorrida(k)).sequencias;
      expect(r.maior).toBe(k);
      expect(Math.abs(r.pct - (100 * corridas[k]) / total)).toBeLessThan(1e-9);
    }
  });
});

describe("Equilíbrio e Destaques", () => {
  it("7 critérios com o mesmo peso", () => {
    const p = Object.values(pesosParaLoteria("quina"));
    expect(p).toHaveLength(7);
    for (const v of p) expect(v).toBeCloseTo(1 / 7, 12);
  });
  it("cauda da soma = min(P(X ≤ s), P(X ≥ s)) da enumeração, e é simétrica", () => {
    const { somas, total } = R.distribuicoesEnumeradas();
    const d = distribuicoesTipicidade(PARAM).soma!;
    for (let s = 15; s <= 390; s += 5) {
      const ate = somas.slice(0, s + 1).reduce((a, b) => a + b, 0);
      const desde = total - ate + somas[s];
      expect(Math.abs(cauda(d, s).pct - (100 * Math.min(ate, desde)) / total)).toBeLessThan(1e-8);
      expect(cauda(d, s).pct).toBeCloseTo(cauda(d, 405 - s).pct, 8);
    }
  });
  it("a nota fica entre 0 e 100 e é a média dos 7 critérios", () => {
    for (let i = 0; i < 500; i++) {
      const r = avaliarEquilibrio(PARAM, R.sortear(5));
      expect(r.metricas).toHaveLength(7);
      const media = r.metricas.reduce((a, m) => a + m.score, 0) / 7;
      expect(Math.abs(r.nota - media)).toBeLessThanOrEqual(0.5 + 1e-9);
      expect(r.nota).toBeGreaterThanOrEqual(0);
      expect(r.nota).toBeLessThanOrEqual(100);
    }
  });
  it("soma central vale 100; 1-2-3-4-5 pontua menos que um jogo comum", () => {
    const soma = (j: number[]) => avaliarEquilibrio(PARAM, j).metricas.find((m) => m.nome === "Soma total")!.score;
    expect(soma([8, 25, 41, 54, 74])).toBe(100);
    expect(soma([1, 2, 3, 4, 5])).toBe(0);
    expect(avaliarEquilibrio(PARAM, [1, 2, 3, 4, 5]).nota).toBeLessThan(avaliarEquilibrio(PARAM, [8, 25, 41, 54, 72]).nota);
  });
  it("QN-25: 'muito típico' promete só a maioria dos critérios perto do meio", () => {
    const r = avaliarEquilibrio(PARAM, [7, 23, 41, 58, 72]);
    expect(r.classificacao).toBe("tipico");
    expect(r.metricas.find((m) => m.nome === "Números primos")!.score).toBeLessThan(50);
    expect(r.descricaoClassificacao).toContain("a maioria das características");
    for (let i = 0; i < 2000; i++) {
      const t = avaliarEquilibrio(PARAM, R.sortear(5));
      if (t.classificacao === "tipico")
        expect(t.metricas.filter((m) => m.score >= 50).length).toBeGreaterThan(3);
    }
  });
  it("na soma, as duas caudas de 2,5% juntas marcam no máximo 5% das combinações", () => {
    const d = distribuicoesTipicidade(PARAM).soma!;
    let incomuns = 0;
    for (const [s, p] of d) if (cauda(d, s).pct <= LIMIAR_INCOMUM_PCT) incomuns += p;
    expect(incomuns).toBeLessThanOrEqual(5);
    expect(incomuns).toBeGreaterThan(4);
  });
  it("pontuação por cauda: 0% → 0, 25% → 50, 50% ou mais → 100", () => {
    expect([0, 25, 50, 79].map(pontuacaoPorCauda)).toEqual([0, 50, 100, 100]);
  });
});

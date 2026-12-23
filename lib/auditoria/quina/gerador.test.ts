// Auditoria da Quina — gerador (lib/gerar-jogo.ts) e Data da sorte.
import { describe, expect, it } from "vitest";
import { amostrarSubconjunto, gerarJogo, gerarJogoDaData } from "@/lib/gerar-jogo";
import * as R from "./referencia";

const BASE = { dezenaMin: 1, dezenaMax: 80, qtdDezenas: 5 };

describe("validade", () => {
  it("5 a 15 números: distintos, em ordem, de 1 a 80, com totais coerentes", () => {
    for (let b = 5; b <= 15; b++) {
      for (let t = 0; t < 1000; t++) {
        const r = gerarJogo({ ...BASE, qtdDezenas: b });
        expect(R.jogoValido(r.dezenas, b)).toBe(true);
        expect(r.dezenas).toEqual([...r.dezenas].sort((x, y) => x - y));
        expect(r.soma).toBe(r.dezenas.reduce((x, y) => x + y, 0));
        expect(r.pares).toBe(r.dezenas.filter((d) => R.PARES.includes(d)).length);
        expect(r.pares + r.impares).toBe(b);
      }
    }
  });
  it("respeita obrigatórias e excluídas", () => {
    for (let t = 0; t < 2000; t++) {
      const v = R.sortear(23);
      const obrig = R.sortear(3, v);
      const excl = v.filter((d) => !obrig.includes(d));
      const { dezenas } = gerarJogo({ ...BASE, dezenasObrigatorias: obrig, dezenasExcluidas: excl });
      expect(R.acertos(obrig, dezenas)).toBe(3);
      expect(R.acertos(excl, dezenas)).toBe(0);
    }
  });
  it("quando diz que atendeu os filtros, atendeu", () => {
    let ok = 0;
    for (let t = 0; t < 3000; t++) {
      const r = gerarJogo({ ...BASE, somaFaixa: { min: 190, max: 219 }, parImparAlvo: { pares: 3, impares: 2 }, primosAlvo: [1, 2], fibonacciAlvo: [0, 1] });
      if (!r.atendeuTodosFiltros) continue;
      ok++;
      expect(r.soma).toBeGreaterThanOrEqual(190);
      expect(r.soma).toBeLessThanOrEqual(219);
      expect(r.pares).toBe(3);
      expect([1, 2]).toContain(r.dezenas.filter((d) => R.PRIMOS.includes(d)).length);
      expect([0, 1]).toContain(r.dezenas.filter((d) => R.FIBONACCI.includes(d)).length);
    }
    expect(ok).toBeGreaterThan(2800);
  });
});

describe("casos extremos", () => {
  it("filtros impossíveis são avisados e o jogo continua válido", () => {
    const r = gerarJogo({ ...BASE, somaFaixa: { min: 15, max: 16 }, parImparAlvo: { pares: 5, impares: 0 } });
    expect(r.atendeuTodosFiltros).toBe(false);
    expect(r.filtrosNaoAtendidos?.length).toBeGreaterThan(0);
    expect(R.jogoValido(r.dezenas, 5)).toBe(true);
  });
  it("75 excluídas deixam só um jogo; 76 dão erro", () => {
    expect(gerarJogo({ ...BASE, dezenasExcluidas: R.UNIVERSO.slice(0, 75) }).dezenas).toEqual([76, 77, 78, 79, 80]);
    expect(() => gerarJogo({ ...BASE, dezenasExcluidas: R.UNIVERSO.slice(0, 76) })).toThrow();
  });
  it("mesma dezena obrigatória e excluída dá erro; obrigatória repetida não encolhe o jogo", () => {
    expect(() => gerarJogo({ ...BASE, dezenasObrigatorias: [7], dezenasExcluidas: [7] })).toThrow();
    expect(R.jogoValido(gerarJogo({ ...BASE, dezenasObrigatorias: [5, 5, 7] }).dezenas, 5)).toBe(true);
  });
  it("amostrarSubconjunto não repete nem devolve excluída", () => {
    for (let t = 0; t < 1000; t++) {
      const s = amostrarSubconjunto([73, 56, 10, 32, 70], 2, [56]);
      expect(new Set(s).size).toBe(s.length);
      expect(s).not.toContain(56);
    }
  });
});

describe("ausência de viés", () => {
  it("100.000 jogos: χ² (79 gl) abaixo do limiar e soma média 202,5 ± 3 erros-padrão", () => {
    const n = 100_000;
    const f = new Array<number>(81).fill(0);
    let soma = 0;
    for (let i = 0; i < n; i++) {
      const r = gerarJogo(BASE);
      for (const d of r.dezenas) f[d]++;
      soma += r.soma;
    }
    expect(R.quiQuadradoFrequencias(f, n)).toBeLessThan(R.LIMIAR_QUI2);
    expect(Math.abs(soma / n - 202.5)).toBeLessThan((3 * Math.sqrt(2531.25)) / Math.sqrt(n));
  });
  it("Data da sorte: repetível, válida e sem viés em 30 anos de datas", () => {
    const f = new Array<number>(81).fill(0);
    let n = 0;
    for (let i = 0; i < 10_957; i++) {
      const data = new Date(2000, 0, 1 + i);
      const j = gerarJogoDaData(data, 1, 80, 5).dezenas;
      expect(R.jogoValido(j, 5)).toBe(true);
      if (i % 500 === 0) expect(gerarJogoDaData(new Date(2000, 0, 1 + i), 1, 80, 5).dezenas).toEqual(j);
      for (const d of j) f[d]++;
      n++;
    }
    expect(R.quiQuadradoFrequencias(f, n)).toBeLessThan(R.LIMIAR_QUI2);
  });
});

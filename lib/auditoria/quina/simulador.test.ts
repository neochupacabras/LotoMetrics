// Auditoria da Quina — simulador, Conferidor (com o banco simulado), preço por
// época e imposto.
import { beforeEach, describe, expect, it, vi } from "vitest";

const query = vi.hoisted(() => vi.fn());
vi.mock("@/lib/db", () => ({ default: { query } }));

import { calcularRetornoFinanceiro, conferirJogo } from "@/lib/conferidor";
import { impostoSobrePremio, premioLiquido } from "@/lib/imposto-premio";
import { NOTA_PRECO_TETO, precoApostaNoConcurso, precoAtual, temPrecoTeto } from "@/lib/precos-loteria";
import type { ConcessaoSimulacao } from "@/lib/queries";
import { pontuarDraw } from "@/lib/simulador-pontuacao";
import { premioEsperadoNoConcurso, retornoMedioReferencia } from "@/lib/simulador-referencia";
import * as R from "./referencia";

const CTX = { tipo: "padrao" as const, codigoLoteria: "quina", mapaFaixas: { 5: 1, 4: 2, 3: 3, 2: 4 } };
const PARAM = { universo: 80, sorteadas: 5, aposta: 5 };
const draw = (c: R.ConcursoReal): ConcessaoSimulacao => ({
  numero: c.numero, dataSorteio: c.data, dezenas: c.dezenas, dezenasSegundoSorteio: null, trevos: null,
  premios: Object.fromEntries(c.faixas.map((f) => [f.faixa, f.valorPremio])),
});
const jogoCom = (c: R.ConcursoReal, k: number) =>
  [...c.dezenas.slice(0, k), ...R.UNIVERSO.filter((d) => !c.dezenas.includes(d)).slice(0, 5 - k)];

describe("pontuação no simulador", () => {
  for (let k = 0; k <= 5; k++) {
    it(`concurso 7170, ${k} acertos`, () => {
      const r = pontuarDraw(draw(R.C7170), jogoCom(R.C7170, k), CTX);
      expect(r).toEqual(k < 2 ? [] : [{ faixa: 6 - k, premio: R.C7170.faixas[5 - k].valorPremio, acertosExibicao: k, descricao: `${k} acertos` }]);
    });
  }
  it("quina sem ganhador (7192) é acumulada, com prêmio 0", () => {
    expect(pontuarDraw(draw(R.C7192), R.C7192.dezenas, CTX)).toMatchObject([{ faixa: 1, premio: 0, acumulado: true }]);
  });
  it("concurso sem premiação gravada não gera acerto nem erro", () => {
    expect(pontuarDraw({ ...draw(R.C7170), premios: {} }, R.C7170.dezenas, CTX)).toEqual([]);
  });
  it("2 acertos no 4085, o primeiro com duque, pagam R$ 2,36", () => {
    expect(pontuarDraw(draw(R.C4085), jogoCom(R.C4085, 2), CTX)).toMatchObject([{ faixa: 4, premio: 2.36 }]);
  });
  it("QN-04: 2 acertos no 4084, antes de o duque existir, não são faixa", () => {
    expect(pontuarDraw(draw(R.C4084), jogoCom(R.C4084, 2), CTX)).toEqual([]);
  });
});

describe("retorno médio de referência", () => {
  it("prêmio esperado por concurso = Σ P(k) · prêmio, com P da referência", () => {
    for (const c of [R.C7170, R.C7192, R.C4084, R.C4085]) {
      const ref = c.faixas.reduce((a, f) => a + R.probAcertos(5, 6 - f.faixa) * f.valorPremio, 0);
      expect(premioEsperadoNoConcurso(draw(c), CTX, PARAM)).toBeCloseTo(ref, 12);
    }
  });
  it("confere com a média de todas as combinações, uma a uma, no 7170", () => {
    const sorteadas = new Uint8Array(81);
    for (const d of R.C7170.dezenas) sorteadas[d] = 1;
    const premio = [0, 0, 2.92, 45.21, 2220.5, 14511338.5];
    const cont = new Array<number>(6).fill(0);
    R.paraCadaCombinacao((a, b, c, d, e) => { cont[sorteadas[a] + sorteadas[b] + sorteadas[c] + sorteadas[d] + sorteadas[e]]++; });
    const media = cont.reduce((s, n, k) => s + n * premio[k], 0) / Number(R.TOTAL_COMBINACOES);
    expect(premioEsperadoNoConcurso(draw(R.C7170), CTX, PARAM)).toBeCloseTo(media, 10);
  });
  it("o retorno divide pelo preço informado; período vazio devolve null", () => {
    const r = retornoMedioReferencia([draw(R.C7170), draw(R.C7192)], CTX, PARAM, () => 3)!;
    const e = [R.C7170, R.C7192].reduce((a, c) => a + premioEsperadoNoConcurso(draw(c), CTX, PARAM), 0);
    expect(r).toBeCloseTo((100 * e) / 6, 10);
    expect(retornoMedioReferencia([], CTX, PARAM, () => 3)).toBeNull();
  });
});

describe("preço da aposta por época", () => {
  it("preço atual R$ 3,00, também no concurso mais recente", () => {
    expect(precoAtual("quina")).toBe(3);
    expect(precoApostaNoConcurso("quina", 7192)).toBe(3);
  });
  for (const [concurso, preco] of R.FRONTEIRAS_PRECO.filter(([, p]) => p !== R.PRECO_ATUAL)) {
    it(`QN-02: concurso ${concurso} custava R$ ${preco.toFixed(2).replace(".", ",")}`, () => {
      expect(precoApostaNoConcurso("quina", concurso)).toBe(preco);
    });
  }
  it("QN-02: antes do 2057, R$ 0,50 como teto, com nota na tela (D3)", () => {
    expect(precoApostaNoConcurso("quina", 1)).toBe(0.5);
    expect(precoApostaNoConcurso("quina", 2056)).toBe(0.5);
    expect(temPrecoTeto("quina")).toBe(true);
    expect(NOTA_PRECO_TETO.quina).toMatch(/maio de 2009.*R\$ 0,50.*R\$ 3,00 em todos os concursos/);
  });
  it("QN-02: jogar do 2057 ao 7193 custa R$ 8.142,75, não R$ 15.411", () => {
    let custo = 0;
    for (let n = 2057; n <= 7193; n++) custo += precoApostaNoConcurso("quina", n);
    expect(custo).toBeCloseTo(8142.75, 6); // evidencias/etapa4/saida-precos.txt
  });
  it("os concursos a R$ 3,00 já estão certos", () => {
    for (const [concurso, preco] of R.FRONTEIRAS_PRECO.filter(([, p]) => p === R.PRECO_ATUAL)) {
      expect(precoApostaNoConcurso("quina", concurso)).toBe(preco);
    }
  });
});

describe("Conferidor (lib/conferidor.ts, banco simulado)", () => {
  const acerto = (c: R.ConcursoReal, pontos: number) => ({ numero: c.numero, dataSorteio: c.data, pontos });
  const linhas = (...cs: R.ConcursoReal[]) => ({
    rows: cs.flatMap((c) => c.faixas.map((f) => ({
      numero: c.numero, faixa: f.faixa, descricao_faixa: f.descricaoFaixa,
      valor_premio: String(f.valorPremio), qtd_ganhadores: f.qtdGanhadores,
    }))),
  });
  beforeEach(() => query.mockReset());

  it("soma os prêmios por faixa e desconta o custo", async () => {
    query.mockResolvedValue(linhas(R.C7170, R.C7192));
    const r = await calcularRetornoFinanceiro(3, [acerto(R.C7170, 4), acerto(R.C7192, 2)], 100, 3, "quina");
    expect(r).toMatchObject({ custoTotal: 300, qtdNaoCalculavel: 0 });
    expect(r.totalGanho).toBeCloseTo(2224.02, 2);
    expect(r.retornoLiquido).toBeCloseTo(1924.02, 2);
  });
  it("sem nenhum acerto, perde o custo inteiro", async () => {
    expect(await calcularRetornoFinanceiro(3, [], 7192, 3, "quina")).toMatchObject({ custoTotal: 21576, totalGanho: 0, retornoLiquido: -21576 });
  });
  it("quina sem ganhador fica fora da soma e é avisada", async () => {
    query.mockResolvedValue(linhas(R.C7192));
    const r = await calcularRetornoFinanceiro(3, [acerto(R.C7192, 5)], 1, 3, "quina");
    expect(r).toMatchObject({ totalGanho: 0, qtdNaoCalculavel: 1 });
    expect(r.premiosDetalhados[0].acumulado).toBe(true);
  });
  it("distribuição de pontos e faixas premiadas de 2 a 5", async () => {
    const pontos = [0, 1, 1, 2, 3, 5];
    query.mockResolvedValue({ rows: pontos.map((p, i) => ({ numero: 7192 - i, data_sorteio: "2026-12-21", pontos: p })) });
    const r = await conferirJogo(3, [1, 2, 3, 4, 5], [2, 3, 4, 5], "quina");
    expect(r.totalConcursosAnalisados).toBe(6);
    expect(r.distribuicaoPontos.reduce((a, d) => a + d.ocorrencias, 0)).toBe(6);
    expect(r.acertosNasFaixas.map((a) => a.pontos).sort()).toEqual([2, 3, 5]);
    expect(r.melhorResultado?.pontos).toBe(5);
  });
  it("QN-04: 2 acertos no 4084 não aparecem como faixa premiada", async () => {
    query.mockResolvedValue({ rows: [{ numero: 4084, data_sorteio: "2016-05-14", pontos: 2 }] });
    expect((await conferirJogo(3, jogoCom(R.C4084, 2), [2, 3, 4, 5], "quina")).acertosNasFaixas).toEqual([]);
  });
  it("QN-04: o retorno não trata o duque do 4084 como prêmio acumulado", async () => {
    query.mockResolvedValue(linhas(R.C4084));
    expect((await calcularRetornoFinanceiro(3, [acerto(R.C4084, 2)], 1, 1.5, "quina")).qtdNaoCalculavel).toBe(0);
  });
});

describe("imposto sobre o prêmio (compartilhado)", () => {
  it("prêmio até a isenção não tem imposto", () => {
    expect(impostoSobrePremio(2112.93)).toBe(0);
    expect(premioLiquido(0)).toBe(0);
  });
  // Quadra do 7170: bruto de R$ 3.172,14 por ganhador (ficha 4.3); a Caixa
  // publicou R$ 2.220,50, ou seja, 30% do prêmio inteiro.
  it("QN-01: quadra do 7170, bruto R$ 3.172,14, líquido R$ 2.220,50", () => {
    expect(premioLiquido(3172.14)).toBeCloseTo(2220.5, 1);
  });
});

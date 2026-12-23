// Auditoria da Quina, Etapa 4: séries de acúmulo (QN-13) e contagem exata
// (QN-18). As consultas são capturadas com o banco simulado; os resultados em
// produção estão em docs/auditorias/quina/evidencias/etapa4.
import { beforeEach, describe, expect, it, vi } from "vitest";

const query = vi.hoisted(() => vi.fn());
vi.mock("@/lib/db", () => ({ default: { query } }));
vi.mock("next/cache", () => ({ unstable_cache: (f: unknown) => f }));

import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";
import { CalcProbLoteria } from "@/app/calculadoras/probabilidade-loteria/CalcClient";
import { combinacoes } from "@/lib/combinacoes";
import {
  getAcumulos, getConcursosAcumulados, getConcursosAcumuladosAntesDoUltimo, getContextoConcurso,
} from "@/lib/queries";
import * as R from "./referencia";

describe("QN-13 — especial que não acumula fecha a série", () => {
  beforeEach(() => { query.mockReset(); query.mockResolvedValue({ rows: [] }); });
  it.each([
    ["getAcumulos", () => getAcumulos(3)],
    ["getContextoConcurso", () => getContextoConcurso(3, 5003)],
    ["getConcursosAcumulados", () => getConcursosAcumulados(3)],
    ["getConcursosAcumuladosAntesDoUltimo", () => getConcursosAcumuladosAntesDoUltimo(3)],
  ])("%s usa a mesma regra: ganhador ou concurso que não acumula", async (_nome, chamar) => {
    await chamar();
    const sql = query.mock.calls[0][0] as string;
    expect(sql).toMatch(/\(pf2?\.qtd_ganhadores > 0 OR NOT c2?\.acumulado\)/);
    // A regra antiga (só ganhador) não pode decidir onde a série começa.
    expect(sql).not.toMatch(/MAX\((c2\.)?numero\), 0\)[^)]*WHERE[^)]*qtd_ganhadores > 0\s*(AND|\n|$)/);
  });
});

describe("QN-18 — total de combinações exato", () => {
  it("C(80, k) de 5 a 15 números, contra a referência", () => {
    for (let k = 5; k <= 15; k++) expect(combinacoes(80, k)).toBe(R.comb(80, k));
    expect(combinacoes(80, 15).toString()).toBe("6635869816740560");
  });
  it("casos de borda e números além da precisão do Number", () => {
    expect(combinacoes(5, 0)).toBe(BigInt(1));
    expect(combinacoes(5, 6)).toBe(BigInt(0));
    expect(combinacoes(100, 50).toString()).toBe("100891344545564193334812497256");
  });
  it("a calculadora mostra o total com separador de milhar", () => {
    expect(renderToStaticMarkup(createElement(CalcProbLoteria)).replace(/<!-- -->/g, "")).toContain("C(25, 15) = 3.268.760");
    expect(combinacoes(80, 15).toLocaleString("pt-BR")).toBe("6.635.869.816.740.560");
  });
});

// Etapa 5 da correção da Quina: o cartão da projeção em cada situação
// (QN-03, QN-14 e QN-16). O cálculo está em probabilidades.test.ts.
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import ProjecaoAcumuloCard from "@/components/ProjecaoAcumuloCard";
import { calcularProjecao, type ContextoProjecao } from "@/lib/probabilidades";

type Codigo = Parameters<typeof calcularProjecao>[0];
function texto(codigo: Codigo, nome: string, acum: number, est: number, arrec: number, k: number, ctx: ContextoProjecao) {
  const projecao = calcularProjecao(codigo, acum, est, arrec, k, ctx);
  return renderToStaticMarkup(createElement(ProjecaoAcumuloCard, {
    projecao, nomeLoteria: nome, numeroConcurso: ctx.numeroProximo ?? 1, dataProximo: null, acumulado: k > 0,
  })).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
}

describe("cartão da projeção da Quina", () => {
  it("concurso comum: mostra a chance e o erro medido, sem falar em 20%", () => {
    const t = texto("quina", "Quina", 2112713.96, 3e6, 7538172, 3, { numeroProximo: 7193, acumuladosAntesDoUltimo: 2, dataUltimo: "2026-12-21", dataProximo: "2026-12-22" });
    expect(t).toContain("Estimativa atual");
    expect(t).toContain("erra cerca de 5%");
    expect(t).not.toMatch(/20%|Concurso especial|final 5/);
  });
  it("final 5: explica a reserva de 15%", () => {
    const t = texto("quina", "Quina", 4e6, 5e6, 8e6, 5, { numeroProximo: 7195, acumuladosAntesDoUltimo: 4 });
    expect(t).toContain("reserva de 15%");
    expect(t).not.toContain("25%");
  });
  it("especial: diz que não acumula, e o mínimo não passa da estimativa", () => {
    const t = texto("quina", "Quina", 62193912.34, 50e6, 5735685, 2, { numeroProximo: 7173, acumuladosAntesDoUltimo: 1, dataUltimo: "2026-11-19", dataProximo: "2026-11-29" });
    expect(t).toContain("Concurso especial: não acumula");
    expect(t).toContain("R$ 62,2 milhões");
    expect(t).not.toMatch(/R\$ 50,0 milhões|mínimo garantido/);
  });
  it("sem dado confiável: não mostra a chance nem descreve o modelo", () => {
    const t = texto("quina", "Quina", 0, 6e5, 85774785.5, 0, { numeroProximo: 7174 });
    expect(t).toContain("Não há dado confiável");
    expect(t).not.toMatch(/Estimativa atual|estimativa de modelo/);
  });
  it("Mega da Virada em 01/01: avisa que não acumula e não mostra a reserva de final 0", () => {
    const t = texto("megasena", "Mega-Sena", 198.9e6, 1e9, 35925480, 0, { numeroProximo: 3100, dataProximo: "2027-01-01" });
    expect(t).toContain("A Mega da Virada não acumula");
    expect(t).not.toMatch(/Estimativa atual|Concurso de final 0|estimativa de modelo|estimativa abaixo/);
  });
  it("Mega-Sena e Lotofácil continuam com os próprios textos", () => {
    const mega = texto("megasena", "Mega-Sena", 1e6, 5e6, 6e7, 1, { numeroProximo: 3090, acumuladosAntesDoUltimo: 0 });
    expect(mega).toContain("reserva de 25%");
    expect(mega).toContain("erra cerca de 16%");
    expect(texto("lotofacil", "Lotofácil", 0, 2e6, 2e7, 0, { numeroProximo: 3600 })).toContain("crescem cerca de 20%");
  });
});

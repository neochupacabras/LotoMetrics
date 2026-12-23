// Auditoria da Quina — fechamentos e planos do bolão. A garantia é verificada
// por referencia.cobreTodos, não pelo verificador do código auditado.
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/queries", () => ({
  getLoteriaPorCodigo: async () => ({ id: 3, codigo: "quina", dezenaMin: 1, dezenaMax: 80, qtdDezenasSorteadas: 5, gridColunas: 10 }),
}));

import { OPCOES_BOLAO, planosViaveis } from "@/lib/bolao-opcoes";
import { calcularFechamentoAction } from "@/lib/fechamento-actions";
import { cotaSchonheim, gerarFechamentoCompleto, gerarFechamentoReduzido, verificarGarantia } from "@/lib/fechamento";
import { FECHAMENTO_CONFIG } from "@/lib/fechamento-config";
import * as R from "./referencia";

const opcoes = OPCOES_BOLAO.quina;

describe("configuração", () => {
  it("pools de 6 a 17, garantias 2, 3 e 4; a tabela tem exatamente as 36 combinações", () => {
    const c = FECHAMENTO_CONFIG.quina;
    expect([c.poolMin, c.poolMax]).toEqual([6, 17]);
    const esperadas: string[] = [];
    for (let v = 6; v <= 17; v++) for (const k of [2, 3, 4]) esperadas.push(`${v}/${k}`);
    expect(opcoes.map((o) => `${o.tamanhoPool}/${o.garantia}`)).toEqual(esperadas);
    for (let v = 6; v <= 17; v++) expect(c.getKsPermitidos(v)).toEqual([2, 3, 4]);
  });
});

describe("os 36 planos", () => {
  for (const o of opcoes) {
    it(`${o.tamanhoPool} dezenas, garante ${o.garantia}: ${o.totalJogos} jogos`, () => {
      const pool = R.sortear(o.tamanhoPool);
      const r = gerarFechamentoReduzido(pool, 5, o.garantia);
      expect(r.tickets).toHaveLength(o.totalJogos);
      expect(r.totalTickets).toBe(o.totalJogos);
      for (const j of r.tickets) {
        expect(R.jogoValido(j, 5)).toBe(true);
        expect(R.acertos(j, pool)).toBe(5);
      }
      expect(new Set(r.tickets.map((j) => j.join(","))).size).toBe(o.totalJogos);
      expect(R.cobreTodos(pool, r.tickets, o.garantia)).toBe(true);
      const cota = R.schonheim(o.tamanhoPool, 5, o.garantia);
      expect(cotaSchonheim(o.tamanhoPool, 5, o.garantia)).toBe(cota);
      expect(o.totalJogos).toBeGreaterThanOrEqual(cota);
    });
  }
});

describe("entradas inválidas (ação do servidor)", () => {
  const ate = (n: number) => R.UNIVERSO.slice(0, n);
  const casos: [string, number[], number | undefined][] = [
    ["pool vazio", [], 3],
    ["5 dezenas", ate(5), 3],
    ["18 dezenas", ate(18), 3],
    ["dezena repetida", [1, 1, 2, 3, 4, 5, 6], 3],
    ["dezena 0", [0, 1, 2, 3, 4, 5], 3],
    ["dezena 81", [76, 77, 78, 79, 80, 81], 3],
    ["garantia 1", ate(8), 1],
    ["garantia 5 no reduzido", ate(8), 5],
    ["sem garantia", ate(8), undefined],
  ];
  for (const [nome, pool, k] of casos) {
    it(`recusa: ${nome}`, async () => {
      const r = await calcularFechamentoAction("quina", pool, "reduzido", k);
      expect(r.ok).toBe(false);
      expect(r.erro).toBeTruthy();
      expect(r.tickets).toBeUndefined();
    });
  }
  it("aceita os limites: 6 e 17 dezenas", async () => {
    expect(await calcularFechamentoAction("quina", ate(6), "reduzido", 2)).toMatchObject({ ok: true, totalTickets: 3, garantiaVerificada: true, cotaMinima: 3 });
    expect(await calcularFechamentoAction("quina", R.UNIVERSO.slice(63), "reduzido", 4)).toMatchObject({ ok: true, totalTickets: 562, garantiaVerificada: true, cotaMinima: 476 });
  });
});

describe("propriedades", () => {
  it("completo = todas as C(v,5) combinações do pool", () => {
    for (let v = 6; v <= 12; v++) {
      const pool = R.sortear(v);
      const r = gerarFechamentoCompleto(pool, 5);
      expect(BigInt(r.totalTickets)).toBe(R.comb(v, 5));
      expect(new Set(r.tickets.map((j) => j.join(","))).size).toBe(r.totalTickets);
      expect(R.cobreTodos(pool, r.tickets, 5)).toBe(true);
    }
  });
  it("o verificador do site detecta cobertura quebrada", () => {
    const pool = R.sortear(7);
    const { tickets } = gerarFechamentoReduzido(pool, 5, 4); // 9 jogos = cota inferior
    expect(R.cobreTodos(pool, tickets.slice(1), 4)).toBe(false);
    expect(verificarGarantia(pool, tickets.slice(1), 5, 4)).toBe(false);
    expect(verificarGarantia(pool, tickets, 5, 4)).toBe(true);
  });
  it("a garantia vale em sorteios simulados (12 dezenas, garantia 3)", () => {
    const pool = R.sortear(12);
    const { tickets } = gerarFechamentoReduzido(pool, 5, 3);
    let condicao = 0;
    for (let t = 0; t < 40_000; t++) {
      const s = R.sortear(5);
      if (R.acertos(pool, s) < 3) continue;
      condicao++;
      expect(Math.max(...tickets.map((j) => R.acertos(j, s)))).toBeGreaterThanOrEqual(3);
    }
    expect(condicao).toBeGreaterThan(700); // esperado: 40.000 / 44,9 ≈ 891
  });
  it("planosViaveis respeita o orçamento e o preço", () => {
    const planos = planosViaveis("quina", 300, R.PRECO_ATUAL);
    expect(planos).toHaveLength(opcoes.filter((o) => o.totalJogos <= 100).length);
    for (const p of planos) expect(p.custoTotal).toBe(p.totalJogos * 3);
    expect(planosViaveis("quina", 8.99, 3)).toEqual([]); // o menor plano custa R$ 9
    expect(planosViaveis("quina", 300, 0)).toEqual([]);
  });
  it.fails("QN-15: a chance da condição não é arredondada para inteiro na tela", () => {
    const tela = readFileSync(path.resolve(__dirname, "../../../components/FechamentoClient.tsx"), "utf8");
    expect(tela).not.toContain("Math.round(1 / probabilidadePrecondicao)");
  });
});

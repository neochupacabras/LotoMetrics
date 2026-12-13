// Auditoria Mega-Sena — fechamentos (lib/fechamento.ts) e planos do bolão
// (lib/bolao-opcoes.ts). A garantia é verificada por um verificador próprio
// (referencia.cobreTodos), não pelo verificarGarantia do código auditado.
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { cotaSchonheim, gerarFechamentoReduzido, gerarFechamentoCompleto, verificarGarantia } from "@/lib/fechamento";
import { FECHAMENTO_CONFIG } from "@/lib/fechamento-config";
import { OPCOES_BOLAO, planosViaveis } from "@/lib/bolao-opcoes";
import * as R from "./referencia";

function poolAleatorio(v: number): number[] {
  return [...R.UNIVERSO].sort(() => Math.random() - 0.5).slice(0, v).sort((a, b) => a - b);
}

const opcoes = OPCOES_BOLAO.megasena;
const config = FECHAMENTO_CONFIG.megasena;

describe("configuração", () => {
  it("pools de 7 a 16 dezenas, garantias 4 e 5", () => {
    expect(config.poolMin).toBe(7);
    expect(config.poolMax).toBe(16);
    for (let v = 7; v <= 16; v++) expect(config.getKsPermitidos(v)).toEqual([4, 5]);
  });
  it("a tabela do bolão tem exatamente as 20 combinações permitidas", () => {
    const esperadas: string[] = [];
    for (let v = 7; v <= 16; v++) for (const k of config.getKsPermitidos(v)) esperadas.push(`${v}/${k}`);
    expect(opcoes.map((o) => `${o.tamanhoPool}/${o.garantia}`)).toEqual(esperadas);
  });
});

describe("as 20 opções de fechamento/bolão", () => {
  for (const o of opcoes) {
    it(`pool ${o.tamanhoPool}, garante ${o.garantia}: ${o.totalJogos} jogos válidos e cobertura completa`, () => {
      const pool = poolAleatorio(o.tamanhoPool);
      const r = gerarFechamentoReduzido(pool, 6, o.garantia);
      expect(r.totalTickets).toBe(o.totalJogos);
      expect(r.tickets).toHaveLength(r.totalTickets);
      for (const j of r.tickets) {
        expect(R.jogoValido(j, 6)).toBe(true);
        expect(j.every((d) => pool.includes(d))).toBe(true);
      }
      expect(new Set(r.tickets.map((j) => [...j].sort((a, b) => a - b).join(","))).size).toBe(r.totalTickets);
      expect(R.cobreTodos(pool, r.tickets, o.garantia)).toBe(true);
      expect(r.garantiaVerificada).toBe(true);
      expect(r.totalTickets).toBeGreaterThanOrEqual(R.schonheim(o.tamanhoPool, 6, o.garantia));
      expect(r.totalTickets).toBeLessThanOrEqual(Number(R.comb(o.tamanhoPool, 6)));
    });
  }
});

describe("propriedades", () => {
  it("pools 7 e 8 atingem a cota de Schönheim (ótimos)", () => {
    for (const o of opcoes.filter((o) => o.tamanhoPool <= 8)) {
      expect(o.totalJogos).toBe(R.schonheim(o.tamanhoPool, 6, o.garantia));
    }
  });

  it("completo = todas as C(v,6) combinações distintas do pool", () => {
    for (let v = 7; v <= 12; v++) {
      const pool = poolAleatorio(v);
      const r = gerarFechamentoCompleto(pool, 6);
      expect(BigInt(r.totalTickets)).toBe(R.comb(v, 6));
      expect(new Set(r.tickets.map((j) => j.join(","))).size).toBe(r.totalTickets);
      expect(R.cobreTodos(pool, r.tickets, 6)).toBe(true);
    }
  });

  it("verificarGarantia detecta cobertura quebrada (remove um jogo de um fechamento ótimo)", () => {
    const pool = poolAleatorio(8);
    const r = gerarFechamentoReduzido(pool, 6, 5); // 12 jogos = cota inferior
    const incompleto = r.tickets.slice(1);
    expect(R.cobreTodos(pool, incompleto, 5)).toBe(false);
    expect(verificarGarantia(pool, incompleto, 6, 5)).toBe(false);
  });

  it("a garantia vale contra sorteios simulados (20.000 sorteios, pool 12 / garantia 4)", () => {
    const pool = poolAleatorio(12);
    const r = gerarFechamentoReduzido(pool, 6, 4);
    let condicao = 0;
    for (let t = 0; t < 20000; t++) {
      const sorteio = [...R.UNIVERSO].sort(() => Math.random() - 0.5).slice(0, 6);
      if (R.acertos(pool, sorteio) >= 4) {
        condicao++;
        expect(Math.max(...r.tickets.map((j) => R.acertos(j, sorteio)))).toBeGreaterThanOrEqual(4);
      }
    }
    // P(≥ 4 sorteadas num pool de 12) ≈ 1/84: espera-se ~238 sorteios com a condição
    expect(condicao).toBeGreaterThan(150);
  });

  it("planosViaveis: só planos dentro do orçamento, custo = jogos × R$ 6", () => {
    const planos = planosViaveis("megasena", 1000, R.PRECO_ATUAL);
    expect(planos.length).toBeGreaterThan(0);
    for (const p of planos) {
      expect(p.custoTotal).toBeCloseTo(p.totalJogos * 6, 2);
      expect(p.custoTotal).toBeLessThanOrEqual(1000);
    }
    expect(planos[0].garantia).toBe(5);
    expect(planosViaveis("megasena", 1000, 0)).toEqual([]);
  });

  // MS-20 (corrigido na Etapa 3.5): o fechamento era só a construção gulosa
  // "por semente" (12/5 = 226 jogos; o S(5,6,12) faz 132). Agora também
  // roda a cobertura gulosa completa e fica com a menor; a tela mostra a cota
  // de Schönheim para o usuário ver o quanto falta para o mínimo.
  it("MS-20: 12 dezenas garantindo a quina caem de 226 para 172 jogos (mínimo teórico 132)", () => {
    expect(R.schonheim(12, 6, 5)).toBe(132);
    expect(opcoes.find((o) => o.tamanhoPool === 12 && o.garantia === 5)!.totalJogos).toBe(172);
  });
  it("MS-20: nenhum plano piorou e a soma de jogos caiu pelo menos 20%", () => {
    const antes: Record<string, number> = { "7/4": 5, "7/5": 6, "8/4": 7, "8/5": 12, "9/4": 17, "9/5": 36, "10/4": 27, "10/5": 68, "11/4": 44, "11/5": 131, "12/4": 71, "12/5": 226, "13/4": 100, "13/5": 378, "14/4": 145, "14/5": 580, "15/4": 206, "15/5": 890, "16/4": 266, "16/5": 1420 };
    let somaAntes = 0, somaDepois = 0;
    for (const o of opcoes) {
      const a = antes[`${o.tamanhoPool}/${o.garantia}`];
      expect(o.totalJogos).toBeLessThanOrEqual(a);
      somaAntes += a;
      somaDepois += o.totalJogos;
    }
    expect(somaDepois).toBeLessThanOrEqual(0.8 * somaAntes);
  });
  it("MS-20: cotaSchonheim confere com a referência e a tela avisa que o fechamento não é mínimo", () => {
    for (let v = 7; v <= 16; v++) for (const k of [4, 5]) expect(cotaSchonheim(v, 6, k)).toBe(R.schonheim(v, 6, k));
    const fonte = readFileSync(join(process.cwd(), "components/FechamentoClient.tsx"), "utf8");
    expect(fonte).toMatch(/necessariamente o menor fechamento possível/);
    expect(fonte).toContain("resultado.cotaMinima");
  });
});

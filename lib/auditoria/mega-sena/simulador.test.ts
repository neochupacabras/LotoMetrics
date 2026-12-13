// Auditoria Mega-Sena — simulador histórico (preço por época e pontuação).
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { ERAS_PRECO, precoApostaNoConcurso, precoAtual } from "@/lib/precos-loteria";
import { pontuarDraw } from "@/lib/simulador-pontuacao";
import type { ConcessaoSimulacao } from "@/lib/queries";
import * as R from "./referencia";

const raiz = path.resolve(__dirname, "../../..");

describe("pontuarDraw — concurso 3084 (mapa 6→1, 5→2, 4→3)", () => {
  const mapaFaixas = { 6: 1, 5: 2, 4: 3 };
  const { dezenas: sorteio, faixas } = R.CONCURSO_3084;
  const premios = Object.fromEntries(faixas.map((f) => [f.faixa, f.valorPremio]));
  const draw = (p: Record<number, number>): ConcessaoSimulacao => ({
    numero: 3084, dataSorteio: "2026-11-10", dezenas: sorteio,
    dezenasSegundoSorteio: null, trevos: null, premios: p,
  });
  const fora = R.UNIVERSO.filter((d) => !sorteio.includes(d));

  for (let k = 0; k <= 6; k++) {
    it(`${k} acertos`, () => {
      const jogo = [...sorteio.slice(0, k), ...fora.slice(0, 6 - k)];
      const r = pontuarDraw(draw(premios), jogo, { tipo: "padrao", mapaFaixas });
      if (k < 4) expect(r).toEqual([]);
      else expect(r).toEqual([{ faixa: 7 - k, premio: premios[7 - k], acertosExibicao: k, descricao: `${k} acertos` }]);
    });
  }

  it("sena num concurso acumulado vira acerto 'acumulado', com prêmio 0", () => {
    const r = pontuarDraw(draw({ ...premios, 1: 0 }), sorteio, { tipo: "padrao", mapaFaixas });
    expect(r[0]).toMatchObject({ faixa: 1, premio: 0, acumulado: true, acertosExibicao: 6 });
  });
});

describe("preço da aposta por época", () => {
  it("preço atual R$ 6,00", () => {
    expect(precoAtual("megasena")).toBe(6);
    expect(precoApostaNoConcurso("megasena", 3084)).toBe(6);
  });

  // MS-03: sem ERAS_PRECO.megasena, o simulador cobra R$ 6,00 no concurso 1
  // (1996). Até 23/05/2015 a aposta custava R$ 2,50 ou menos (notícias; preço
  // oficial por período PENDENTE). Ao corrigir, trocar por `it` e acrescentar
  // os concursos de fronteira de cada era.
  // Corrigido na Etapa 2 (eras de notícias; antes de 2015, teto de R$ 2,50).
  it("MS-03: concursos de 1996 a 2015 não custam o preço atual", () => {
    expect(ERAS_PRECO.megasena).toBeDefined();
    expect(precoApostaNoConcurso("megasena", 1)).toBeLessThanOrEqual(2.5);
    expect(precoApostaNoConcurso("megasena", 1600)).toBeLessThanOrEqual(2.5); // 2014
  });

  it("MS-03: fronteiras de cada era (primeiro concurso depois do reajuste)", () => {
    const casos: [number, number][] = [
      [1707, 2.5], [1708, 3.5], // 23/05/2015 → 27/05/2015
      [2206, 3.5], [2207, 4.5], // 09/11/2019 → 13/11/2019
      [2587, 4.5], [2588, 5.0], // 29/04/2023 → 03/05/2023
      [2885, 5.0], [2886, 6.0], // 08/07/2025 → 10/07/2025
      [3084, 6.0],
    ];
    for (const [concurso, preco] of casos) {
      expect(precoApostaNoConcurso("megasena", concurso), `concurso ${concurso}`).toBe(preco);
    }
    expect(precoApostaNoConcurso("megasena", 3084)).toBe(precoAtual("megasena"));
  });

  // MS-13: a tela compara o retorno com "~43% para qualquer combinação"; a
  // média exata de todas as combinações no próprio simulador é 9,5% (R$ 6
  // fixo) ou ≥ 16,8% com preço da época (evidencias/fase2/sim.mjs, dados de
  // produção). A frase está em SimuladorHistoricoClient; ao corrigir, extrair
  // o valor de referência para uma função testável.
  // Corrigido na Etapa 2: lib/simulador-referencia.ts calcula a média de
  // todas as combinações no período (fórmula conferida por força bruta em
  // lib/simulador-referencia.test.ts; com os dados de produção dá 16,8% no
  // histórico completo com preço da época e 9,5% com R$ 6 fixo, como o sim.mjs).
  it("MS-13: a referência de retorno médio exibida vem do histórico da própria loteria", () => {
    const sim = readFileSync(path.join(raiz, "lib/simulador-actions.ts"), "utf8");
    expect(sim.match(/retornoMedioReferencia\(/g)?.length).toBe(2); // simulador e comparador
    const tela = readFileSync(path.join(raiz, "components/SimuladorHistoricoClient.tsx"), "utf8");
    expect(tela).toContain("retornoReferenciaPct");
    expect(tela).not.toContain("~43%");
  });
});

// Correções de 23/12/2026: Mega da Virada em 01/01/2027 e chance da faixa
// principal na projeção (achadas na conferência do PR 98).
import { readFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ANALISES } from "./analises";
import {
  agoraBrasilia, dataHoraProximoSorteio, descricaoProximoSorteioEspecial, getAgendaOrdenadaPorProximoSorteio, PAUSAS_AGENDA,
} from "./calendario";
import { agendaDaVirada } from "./mega-da-virada";
import { calcularProjecao, PARAMS_LOTERIA, umEmFaixaPrincipal, volumeNaoSeRepete } from "./probabilidades";

describe("Mega da Virada no calendário", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());
  const em = (iso: string) => { vi.setSystemTime(new Date(iso)); return agoraBrasilia(); };

  it("de 16/12 ao sorteio, aponta para 01/01/2027 às 11h de Brasília", () => {
    for (const iso of ["2026-12-16T12:00:00Z", "2026-12-23T18:00:00Z", "2027-01-01T13:59:00Z"]) {
      const ref = em(iso);
      expect(dataHoraProximoSorteio("megasena", ref, "2027-01-01").toISOString(), iso).toBe("2027-01-01T14:00:00.000Z");
      expect(descricaoProximoSorteioEspecial("megasena", ref)).toContain("Mega da Virada");
    }
  });
  it("o calendário mostra 11h, e não o horário da grade", () => {
    const ref = em("2026-12-23T18:00:00Z");
    const mega = getAgendaOrdenadaPorProximoSorteio(ref, { megasena: "2027-01-01", quina: "2026-12-23" });
    expect(mega.find((a) => a.codigo === "megasena")!.horario).toBe("11h");
    expect(mega.find((a) => a.codigo === "quina")!.horario).toBe("21h");
  });
  it("depois da pausa, volta a valer a data oficial da Caixa", () => {
    const ref = em("2027-01-02T12:00:00Z");
    expect(dataHoraProximoSorteio("megasena", ref, "2027-01-05").toISOString()).toBe("2027-01-06T00:00:00.000Z");
    expect(descricaoProximoSorteioEspecial("megasena", ref)).toBeNull();
  });
  it("logo após o sorteio, no próprio dia 1º, segue para o domingo", () => {
    expect(dataHoraProximoSorteio("megasena", em("2027-01-01T15:00:00Z"), "2027-01-01").toISOString()).toBe("2027-01-03T14:00:00.000Z");
  });
  it("calendário e página da Virada usam a mesma data", () => {
    const p = PAUSAS_AGENDA.find((x) => x.codigo === "megasena")!;
    expect(p.fim).toBe(agendaDaVirada(2026).dataIso);
    expect(p.sorteioEspecial!.instanteIso.slice(0, 10)).toBe(agendaDaVirada(2026).dataIso);
  });
  it("nenhum artigo diz que a Virada é sempre em 31 de dezembro", () => {
    for (const a of ANALISES) expect(a.corpo, a.slug).not.toMatch(/Virada acontece sempre/);
    expect(readFileSync("app/mega-da-virada/page.tsx", "utf8")).not.toMatch(/O sorteio é em 31 de dezembro/);
  });
});

describe("chance da faixa principal na projeção", () => {
  it("bate com a tabela oficial das nove loterias", () => {
    const oficial = {
      lotofacil: 3_268_760, megasena: 50_063_860, quina: 24_040_016, lotomania: 11_372_635, diadesorte: 2_629_575,
      maismilionaria: 238_360_500, timemania: 26_472_637, duplasena: 15_890_700, supersete: 10_000_000,
    };
    expect(Object.keys(oficial).sort()).toEqual(Object.keys(PARAMS_LOTERIA).sort());
    for (const [c, n] of Object.entries(oficial)) {
      const codigo = c as keyof typeof oficial;
      expect(Math.abs(umEmFaixaPrincipal(codigo) - n), c).toBeLessThanOrEqual(1);
      expect(calcularProjecao(codigo, null, null, 5e6, 2).probGanhadorUmTicket).toBe(1 / umEmFaixaPrincipal(codigo));
    }
  });
  it("Super Sete não mostra 100% depois de 20 acúmulos", () => {
    expect(calcularProjecao("supersete", null, null, 9e5, 20).probAoMenosUmGanhador).toBeLessThan(0.05);
  });
});

describe("concurso seguinte à Mega da Virada", () => {
  const ctx = { numeroProximo: 2956, acumuladosAntesDoUltimo: 9, dataProximo: "2026-01-06" };
  it("parte do concurso anterior à Virada, não do volume dela", () => {
    const p = calcularProjecao("megasena", 0, 3.5e6, 3052431720, 0, { ...ctx, anterior: { valorArrecadado: 66385644, acumuladosAntes: 8 } });
    expect(p.ticketsEstimados).toBe(Math.round(66385644 / 6 / 3.348)); // real: 6,1 milhões
    expect(p.probAoMenosUmGanhador).toBeLessThan(0.15);
    expect(p.chanceDisponivel).toBe(true);
  });
  it("sem o concurso anterior, não mostra a chance", () => {
    expect(calcularProjecao("megasena", 0, 3.5e6, 3052431720, 0, ctx).chanceDisponivel).toBe(false);
  });
  it("o maior concurso comum (R$ 535 milhões) não é confundido com a Virada", () => {
    expect(volumeNaoSeRepete("megasena", 534701982)).toBe(false);
    expect(volumeNaoSeRepete("megasena", 1028.9e6)).toBe(true);
    expect(volumeNaoSeRepete("lotofacil", 2e9)).toBe(false);
  });
});

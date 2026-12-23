// Auditoria da Quina, Etapa 3: textos e apresentação compartilhados
// (QN-12, QN-19 a QN-21, QN-23 a QN-27).
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import AcumulosClient from "@/components/AcumulosClient";
import { analisar } from "@/lib/analisador";
import { contar, formatarMoedaInformada, formatarPct, formatarUmEm, numeroBr } from "@/lib/format";
import {
  DESTINOS_ARRECADACAO, NAO_REPASSADO, REPASSE, REPASSE_PCT, repasseComHistorico, repasseDe,
} from "@/lib/repasse";
import { montarResumoConcurso } from "@/lib/resumo-concurso";
import { faixasDoConcurso, situacaoConcurso } from "@/lib/situacao-concurso";

const ler = (p: string) => readFileSync(join(process.cwd(), p), "utf8").replace(/\s+/g, " ");
const fontes = ["app", "components", "lib"].flatMap((raiz) =>
  readdirSync(join(process.cwd(), raiz), { recursive: true, encoding: "utf8" })
    .map((f) => `${raiz}/${f.replace(/\\/g, "/")}`)
    .filter((f) => /\.tsx?$/.test(f) && !f.includes(".test.") && !f.includes("lib/auditoria/"))
);

describe("QN-12 — repasse numa constante só", () => {
  it("valores da Lei 13.756, art. 16, II (MP 1.407/2026), que somam 100%", () => {
    expect(REPASSE).toBe("41,68%");
    expect(NAO_REPASSADO).toBe("58,32%");
    expect(DESTINOS_ARRECADACAO.reduce((s, d) => s + d.pct, 0)).toBeCloseTo(100, 10);
  });
  it("Timemania segue outro artigo: 50%", () => {
    expect(repasseDe("timemania")).toBe("50%");
    expect(repasseComHistorico("timemania")).not.toContain("43,79");
    expect(repasseComHistorico("quina")).toBe("41,68% da arrecadação (43,79% até dezembro de 2026)");
  });
  it("nenhum texto traz o percentual escrito à mão", () => {
    const errados = fontes.filter((f) => {
      const semComentario = readFileSync(join(process.cwd(), f), "utf8")
        .replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
      return /43,79|43,35|41,68|56,21|56,65|~43%/.test(semComentario);
    });
    expect(errados).toEqual([]);
  });
  it("retorno líquido da dica: ~30% na Mega-Sena e ~37% na Lotofácil", () => {
    const C = (n: number, k: number) => { let r = 1; for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i; return r; };
    // Mega-Sena: tudo é tributado, menos a quadra (10% do prêmio bruto).
    expect(REPASSE_PCT * (1 - 0.3 * 0.9)).toBeCloseTo(30.4, 1);
    // Lotofácil: prêmios fixos e 14 acertos (13% do rateio) ficam isentos.
    const p = (a: number) => (C(15, a) * C(10, 15 - a)) / C(25, 15);
    const fixos = (100 * (7 * p(11) + 14 * p(12) + 35 * p(13))) / 3.5;
    expect(REPASSE_PCT - 0.3 * 0.87 * (REPASSE_PCT - fixos)).toBeCloseTo(37.5, 1);
    const dica = ler("app/dicas/retorno-ao-apostador/page.tsx");
    expect(dica).toContain("~37%");
    expect(dica).not.toContain("~31%");
  });
});

const concurso = (numero: number, acumulado: boolean, ganhadores: number, valor: number) => ({
  numero, acumulado, dataSorteio: "2019-06-24T00:00:00.000Z", dezenas: [1, 2, 3, 4, 5], dezenasOrdemSorteio: [1, 2, 3, 4, 5],
  localSorteio: null, municipioUfSorteio: null, valorArrecadado: 0, valorAcumuladoProximo: null, valorEstimadoProximo: null,
  dataProximoConcurso: null, mesSorte: null, trevos: null, dezenasSegundoSorteio: null,
  premiacoes: [{ faixa: 1, descricaoFaixa: "5 acertos", qtdGanhadores: ganhadores, valorPremio: valor }],
});
const resumo = (numero: number, maiores: number, maioresAno = 5) =>
  montarResumoConcurso({
    codigoLoteria: "quina", nomeLoteria: "Quina", concurso: concurso(numero, false, 1, 15_000_000),
    contexto: { acumuladosAntes: 0, premiosMaioresHistorico: maiores, premiosMaioresAno: maioresAno },
    pares: 2, impares: 3, percentualParImpar: null, soma: 15, percentualSoma: null,
  }).paragrafos[0];

describe("QN-19 — posição do prêmio vale até aquele concurso", () => {
  it("5299: era o 2º maior até então", () => {
    expect(resumo(5299, 1)).toContain("Era, até este concurso, o 2º maior prêmio por aposta da história da Quina");
    expect(resumo(5299, 1)).not.toMatch(/É o \d+º maior/);
  });
  it("recorde, recorde do ano e primeiros concursos", () => {
    expect(resumo(6462, 0)).toContain("Até este concurso, nenhum prêmio por aposta da Quina tinha sido maior");
    expect(resumo(6000, 40, 0)).toContain("Era, até este concurso, o maior prêmio por aposta da Quina no ano.");
    expect(resumo(1, 0)).not.toContain("maior");
  });
});

describe("QN-20 — ganhador se decide pelo número de ganhadores", () => {
  it("5002 (São João de 2019): sem ganhador e sem acumular", () => {
    expect(situacaoConcurso(concurso(5002, false, 0, 0), "quina")).toBe("sem-ganhador");
    expect(situacaoConcurso(concurso(5003, true, 0, 0), "quina")).toBe("acumulou");
    expect(situacaoConcurso(concurso(6462, false, 1, 1), "quina")).toBe("teve-ganhador");
  });
  it("Dupla Sena: a sena do 2º sorteio também conta", () => {
    const c = (g1: number, g5: number) => ({
      acumulado: false,
      premiacoes: [{ faixa: 1, qtdGanhadores: g1 }, { faixa: 5, qtdGanhadores: g5 }],
    });
    expect(situacaoConcurso(c(0, 1), "duplasena")).toBe("teve-ganhador");
    expect(situacaoConcurso(c(0, 0), "duplasena")).toBe("sem-ganhador");
  });
  it("as cinco telas usam a mesma regra", () => {
    for (const f of [
      "app/[loteria]/resultados/page.tsx", "app/[loteria]/resultados/[numero]/page.tsx",
      "app/[loteria]/resultados/[numero]/opengraph-image.tsx", "app/conta/loterias/[loteria]/page.tsx",
      "app/api/[loteria]/ultimo-concurso/route.ts",
    ]) expect(ler(f)).toContain("situacaoConcurso(");
    expect(fontes.filter((f) => /acumulado \? [^:]*: "Teve ganhador/.test(ler(f)))).toEqual([]);
  });
});

describe("QN-24 — ausente não é zero", () => {
  it("zero e nulo viram 'não informado'", () => {
    expect(formatarMoedaInformada(0)).toBe("não informado");
    expect(formatarMoedaInformada(null)).toBe("não informado");
    expect(formatarMoedaInformada(1.5)).toMatch(/1,50/);
  });
  it("o duque some do 4084 e fica no 4085; outras loterias não mudam", () => {
    const f = [1, 2, 3, 4].map((faixa) => ({ faixa }));
    expect(faixasDoConcurso("quina", 4084, f)).toHaveLength(3);
    expect(faixasDoConcurso("quina", 4085, f)).toHaveLength(4);
    expect(faixasDoConcurso("lotofacil", 10, f)).toHaveLength(4);
  });
});

describe("QN-21, QN-23, QN-25 e QN-26 — textos", () => {
  it("QN-21: o simulador diz quantos concursos analisou", () => {
    expect(ler("components/SimuladorHistoricoClient.tsx")).not.toContain("desde sempre");
  });
  it("QN-23: Acúmulos só recebe séries com 2 ou mais sorteios", () => {
    expect(ler("app/[loteria]/acumulos/page.tsx")).toContain("filter((a) => a.duracao >= 2)");
    expect(ler("components/AcumulosClient.tsx")).not.toContain("por um único acúmulo");
  });
  it("QN-23: a tela mostra média, recorde e valores com vírgula", () => {
    const serie = (concursoFim: number, duracao: number, premio: number) => ({
      concursoInicio: concursoFim - duracao + 1, concursoFim, duracao, premio, ganhadores: 1,
      dataInicio: "2026-01-02", dataFim: "2026-02-03", virada: false,
    });
    const html = renderToStaticMarkup(createElement(AcumulosClient, {
      acumulos: [serie(7000, 29, 29_300_000), serie(6462, 2, 76_638_821.73), serie(5000, 3, 850_000)],
      nomeLoteria: "Quina", codigoLoteria: "quina",
    })).replace(/<[^>]+>/g, "");
    expect(html).toContain("R$ 29,3 mi");
    expect(html).toContain("2,6 vezes a duração média de 11,3 sorteios");
    expect(html).toContain("o maior prêmio por aposta, entre esses acúmulos, foi R$ 76,6 mi");
    expect(html).toContain("R$ 850 mil");
    expect(html).not.toMatch(/\d\.\d[ xM]/);
  });
  it("QN-25: 'comuns' no lugar de 'maioria'; legenda pelas combinações", () => {
    expect(ler("components/AnalisadorClient.tsx")).not.toContain("batem com a maioria");
    expect(ler("components/EquilibrioClient.tsx")).not.toMatch(/característca|frequente nos sorteios/);
    expect(ler("app/[loteria]/equilibrio/page.tsx")).not.toContain("historicamente observado");
  });
  it("QN-26: só a faixa principal cresce na proporção do preço", () => {
    expect(ler("app/calculadoras/probabilidade-loteria/page.tsx")).not.toContain("aumenta proporcionalmente");
    expect(ler("lib/analises.ts")).not.toContain("aumentam proporcionalmente a chance de acertar todas as faixas");
  });
});

describe("QN-15 e QN-27 — formatação", () => {
  it("vírgula, plural e valores muito pequenos", () => {
    expect(numeroBr(201.97)).toBe("201,97");
    expect(numeroBr(0.85)).toBe("0,85");
    expect(formatarPct(0.04)).toBe("menos de 0,1%");
    expect(formatarPct(0)).toBe("0,0%");
    expect(formatarPct(15.2)).toBe("15,2%");
    expect(contar(1, "ímpar", "ímpares")).toBe("1 ímpar");
    expect(contar(0, "prêmio", "prêmios")).toBe("0 prêmios");
    expect(formatarUmEm(1 / 3.5)).toBe("1 em 3,5");
  });
  it("a faixa da soma começa na menor soma possível", () => {
    const r = analisar([1, 2, 3, 4, 5], "quina", 1, 80, 10, 5);
    expect(r?.soma.faixaInicio).toBe(15);
    expect(analisar([76, 77, 78, 79, 80], "quina", 1, 80, 10, 5)?.soma.faixaFim).toBe(390);
  });
});

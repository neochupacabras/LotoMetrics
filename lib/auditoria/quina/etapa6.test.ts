// Auditoria da Quina, Etapa 6: relatório mensal (QN-10), aposta de 6 a 15
// números no Conferidor (QN-11) e código sem uso (QN-17).
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { beforeEach, describe, expect, it, vi } from "vitest";

const query = vi.hoisted(() => vi.fn());
vi.mock("@/lib/db", () => ({ default: { query } }));

import { descreverPremiadas } from "@/components/ConferidorClient";
import { apostasSimples, maxDezenasConferidor, simplesComAcertos } from "@/lib/aposta-multipla";
import { calcularRetornoFinanceiro } from "@/lib/conferidor";
import { CONFIG_OCR, lerBilhete } from "@/lib/ocr-bilhete";
import { getConcursosDoMes, montarRelatorio, type ConcursoRelatorio, type JogoSalvo } from "@/lib/relatorio-dados";
import { gerarRelatorioPdf } from "@/lib/relatorio-pdf";
import * as R from "./referencia";

const raiz = path.resolve(__dirname, "../../..");

// Todas as apostas simples dentro da múltipla, uma a uma (sem fórmula).
function combos(xs: number[], k: number): number[][] {
  if (k === 0) return [[]];
  return xs.flatMap((x, i) => combos(xs.slice(i + 1), k - 1).map((r) => [x, ...r]));
}
const jogoCom = (c: R.ConcursoReal, acertos: number, tamanho: number) =>
  [...c.dezenas.slice(0, acertos), ...R.UNIVERSO.filter((d) => !c.dezenas.includes(d)).slice(0, tamanho - acertos)];
const premioPorForcaBruta = (c: R.ConcursoReal, jogo: number[]) =>
  combos(jogo, 5).reduce((s, simples) => {
    const pontos = simples.filter((d) => c.dezenas.includes(d)).length;
    return s + (pontos >= 2 ? c.faixas[5 - pontos].valorPremio : 0);
  }, 0);
const linhas = (c: R.ConcursoReal) => ({
  rows: c.faixas.map((f) => ({
    numero: c.numero, faixa: f.faixa, descricao_faixa: f.descricaoFaixa,
    valor_premio: String(f.valorPremio), qtd_ganhadores: f.qtdGanhadores,
  })),
});
const retorno = (c: R.ConcursoReal, pontos: number, marcados: number, preco = 3) =>
  calcularRetornoFinanceiro(3, [{ numero: c.numero, dataSorteio: c.data, pontos }], 1, preco, "quina", {
    marcados, qtdSimples: 5, faixas: [2, 3, 4, 5],
  });

beforeEach(() => query.mockReset());

describe("QN-11 — aposta de 6 a 15 números", () => {
  it("só a Quina aceita mais que a aposta simples", () => {
    expect(maxDezenasConferidor("quina", 5)).toBe(15);
    for (const [l, q] of [["lotofacil", 15], ["megasena", 6], ["lotomania", 50], ["timemania", 10]] as const) {
      expect(maxDezenasConferidor(l, q)).toBe(q);
    }
  });
  it("quantidade de apostas simples de 5 a 15 números", () => {
    for (let n = 5; n <= 15; n++) expect(BigInt(apostasSimples(n, 5))).toBe(R.comb(n, 5));
    expect(apostasSimples(15, 5)).toBe(3003);
  });
  it.each([6, 7, 10, 15])("%i números: contagem por faixa igual à enumeração", (n) => {
    for (let h = 0; h <= 5; h++) {
      const jogo = jogoCom(R.C7170, h, n);
      const pontos = combos(jogo, 5).map((s) => s.filter((d) => R.C7170.dezenas.includes(d)).length);
      for (let alvo = 0; alvo <= 5; alvo++) {
        expect(simplesComAcertos(n, 5, h, alvo)).toBe(pontos.filter((p) => p === alvo).length);
      }
    }
  });
  it.each([[7, 3], [10, 2], [8, 5], [15, 4]])("7170 com %i números e %i acertos: prêmio e custo", async (n, h) => {
    query.mockResolvedValue(linhas(R.C7170));
    const r = await retorno(R.C7170, h, n);
    expect(r.totalGanho).toBeCloseTo(premioPorForcaBruta(R.C7170, jogoCom(R.C7170, h, n)), 2);
    expect(r.custoTotal).toBe(3 * combos(jogoCom(R.C7170, h, n), 5).length);
    expect(r.qtdNaoCalculavel).toBe(0);
  });
  it("5 números dá o mesmo resultado de antes", async () => {
    query.mockResolvedValue(linhas(R.C7170));
    expect(await retorno(R.C7170, 4, 5)).toMatchObject({ custoTotal: 3, totalGanho: 2220.5 });
  });
  it("faixa sem ganhador (quina do 7192) fica fora, as outras somam", async () => {
    query.mockResolvedValue(linhas(R.C7192));
    const r = await retorno(R.C7192, 5, 6);
    expect(r.totalGanho).toBeCloseTo(5 * 5891.09, 2); // 1 quina e 5 quadras
    expect(r.qtdNaoCalculavel).toBe(1);
    expect(r.premiosDetalhados[0].acumulado).toBe(true);
  });
  it("antes do 4085, o terno não soma duques nem acusa prêmio acumulado", async () => {
    query.mockResolvedValue(linhas(R.C4084));
    const r = await retorno(R.C4084, 3, 7, 1.5);
    expect(r.totalGanho).toBeCloseTo(6 * 226.58, 2);
    expect(r.qtdNaoCalculavel).toBe(0);
  });
  it("texto da tabela", () => {
    expect(descreverPremiadas("quina", 7170, 7, 5, 3)).toBe("6 com 3 acertos, 12 com 2");
    expect(descreverPremiadas("quina", 4084, 7, 5, 3)).toBe("6 com 3 acertos");
  });
  it("foto: lê a linha inteira de uma aposta múltipla e pede conferência", () => {
    expect(lerBilhete("CAIXA\n03 07 11 19 53 60 71\nTOTAL: 63,00", CONFIG_OCR.quina)).toEqual({
      dezenas: [3, 7, 11, 19, 53, 60, 71], confianca: "media",
    });
    // Dois jogos simples: continua lendo só o primeiro.
    expect(lerBilhete("A: 03 07 11 19 53\nB: 01 02 04 05 06", CONFIG_OCR.quina)).toEqual({
      dezenas: [3, 7, 11, 19, 53], confianca: "alta",
    });
  });
});

const concurso = (c: R.ConcursoReal): ConcursoRelatorio => ({
  numero: c.numero, dezenas: c.dezenas, dezenasSegundoSorteio: null, faixas: c.faixas,
});
const jogo = (loteria: string, dezenas: number[], label: string | null = null): JogoSalvo => ({
  id: `${loteria}-${dezenas.join()}`, loteria, dezenas, label,
});

describe("QN-10 — relatório mensal", () => {
  it("jogo da Quina: nome, prêmios, preço da época e saldo", () => {
    const quina = [concurso(R.C7170), { ...concurso(R.C7192), numero: 7173 }, concurso(R.C7192)];
    const { jogos, resumos } = montarRelatorio([jogo("quina", jogoCom(R.C7170, 4, 5))], { quina });
    const esperado = quina.reduce((s, c) => {
      const p = jogoCom(R.C7170, 4, 5).filter((d) => c.dezenas.includes(d)).length;
      return s + (p >= 2 ? c.faixas[5 - p].valorPremio : 0);
    }, 0);
    expect(jogos[0]).toMatchObject({ nomeLoteria: "Quina", gastoTotal: 8.5 }); // 3 + 2,50 (Quina Friday) + 3
    expect(jogos[0].ganhoTotal).toBeCloseTo(esperado, 2);
    expect(jogos[0].premiosNoMes[0]).toMatchObject({ faixa: "Quadra", premio: 2220.5 });
    expect(resumos[0].porFaixa.map((f) => f.descricao)).toEqual(["Quina", "Quadra", "Terno", "Duque"]);
    expect(resumos[0].saldoFinal).toBeCloseTo(esperado - 8.5, 2);
  });
  it("Lotofácil e Mega-Sena: preço de hoje, não R$ 3,00 e R$ 5,00", () => {
    const vazio = (numero: number) => ({ numero, dezenas: [], dezenasSegundoSorteio: null, faixas: [] });
    const { resumos } = montarRelatorio(
      [jogo("lotofacil", [1]), jogo("lotofacil", [2]), jogo("megasena", [1])],
      { lotofacil: [vazio(3860), vazio(3861)], megasena: [vazio(3099)] }
    );
    expect(resumos.map((r) => [r.nomeLoteria, r.gastoPorJogo, r.totalGasto])).toEqual([
      ["Lotofácil", 7, 14], ["Mega-Sena", 6, 6],
    ]);
  });
  it("Lotomania paga 0 acertos; Dupla Sena confere os dois sorteios", () => {
    const f = (faixa: number, d: string, v: number) => ({ faixa, descricaoFaixa: d, valorPremio: v, qtdGanhadores: 1 });
    const { jogos } = montarRelatorio([jogo("lotomania", [1, 2]), jogo("duplasena", [1, 2, 3, 4, 5, 6])], {
      lotomania: [{ numero: 3014, dezenas: [50, 51], dezenasSegundoSorteio: null, faixas: [f(7, "0 acertos", 100)] }],
      duplasena: [{ numero: 3047, dezenas: [1, 2, 3, 40, 41, 42], dezenasSegundoSorteio: [1, 2, 3, 4, 41, 42],
        faixas: [f(4, "3 acertos", 5), f(7, "4 acertos", 80)] }],
    });
    expect(jogos.map((j) => j.ganhoTotal)).toEqual([100, 85]);
    // Só as faixas que o concurso tem (o Dia de Sorte não paga 2 nem 3).
    const { resumos } = montarRelatorio([jogo("diadesorte", [1, 2, 3])], {
      diadesorte: [{ numero: 1360, dezenas: [1, 2, 3, 9], dezenasSegundoSorteio: null,
        faixas: [f(1, "7 acertos", 9), f(4, "4 acertos", 5), f(5, "Mês da Sorte", 2.5)] }],
    });
    expect(resumos[0].porFaixa.map((x) => x.descricao)).toEqual(["7 acertos", "4 acertos"]);
  });
  it("+Milionária: sem trevos, prêmio e saldo ficam em branco", () => {
    const { jogos, resumos } = montarRelatorio([jogo("maismilionaria", [1, 2, 3, 4, 5, 6])], { maismilionaria: [] });
    expect(jogos[0].ganhoTotal).toBeNull();
    expect(resumos[0]).toMatchObject({ totalGanho: null, saldoFinal: null });
    expect(resumos[0].observacao).toContain("trevos");
  });
  it("a consulta agrupa por loteria e converte os números", async () => {
    query.mockResolvedValue({ rows: [{ codigo: "quina", numero: 7192, dezenas: [1], dezenas_segundo_sorteio: null,
      faixas: [{ faixa: 1, descricaoFaixa: "5 acertos", valorPremio: "10.50", qtdGanhadores: "2" }] }] });
    const r = await getConcursosDoMes(["quina", "megasena"], 12, 2026);
    expect(r.megasena).toEqual([]);
    expect(r.quina[0].faixas[0]).toMatchObject({ valorPremio: 10.5, qtdGanhadores: 2 });
  });
  it("gera o PDF com todas as loterias", async () => {
    const quina = [concurso(R.C7170), concurso(R.C7192)];
    const dados = montarRelatorio(
      [
        jogo("quina", jogoCom(R.C7170, 4, 5), "Jogo da firma"), jogo("lotofacil", R.UNIVERSO.slice(0, 15)),
        jogo("maismilionaria", [1, 2, 3, 4, 5, 6]), jogo("lotomania", R.UNIVERSO.slice(0, 50)),
        jogo("supersete", [0, 1, 2, 3, 4, 5, 9]),
      ],
      { quina, lotofacil: [], maismilionaria: [], lotomania: [], supersete: [] }
    );
    const pdf = await gerarRelatorioPdf({
      nomeUsuario: "Teste", email: "teste@example.com", mes: 11, ano: 2026, geradoEm: new Date("2026-12-01T12:00:00Z"), ...dados,
    });
    expect(Buffer.from(pdf.slice(0, 5)).toString()).toBe("%PDF-");
    if (process.env.SALVAR_PDF) writeFileSync(process.env.SALVAR_PDF, pdf);
  }, 20_000);
  it("as rotas não têm mais tabela própria de preço, faixa ou nome", () => {
    for (const arq of ["app/api/relatorio/route.ts", "app/api/cron/relatorio/route.ts", "lib/relatorio-pdf.ts"]) {
      const fonte = readFileSync(path.join(raiz, arq), "utf8");
      expect(fonte, arq).not.toMatch(/"Mega-Sena"|"MEGA-SENA"|MAPA_FAIXA_BANCO|\? 3\.0/);
    }
  });
});

describe("QN-17 — transições", () => {
  it("o código sem uso saiu", () => {
    for (const arq of ["lib/markov.ts", "lib/markov-actions.ts", "components/TransicaoClient.tsx"]) {
      expect(existsSync(path.join(raiz, arq)), arq).toBe(false);
    }
  });
});

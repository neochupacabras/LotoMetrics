// Auditoria da Quina — probabilidades, parâmetros, classificação, conferência,
// calendário e projeção. Referência: ./referencia.ts (independente do código).
// Ver docs/auditorias/quina/05-testes-evidencias.md.
//
// Convenção: `it.fails` = problema comprovado, ainda não corrigido (o teste
// passa enquanto o erro existir; quem corrigir troca por `it`). `it.todo` =
// depende de decisão ou de código que ainda não é testável.
import { describe, expect, it } from "vitest";
import { validarJogoAlerta } from "@/lib/alertas-jogo";
import { descricaoAgenda, proximoSorteio, qtdSorteiosPorSemana } from "@/lib/calendario";
import { cicloEsperado } from "@/lib/ciclo-esperado";
import {
  classificarJogo, colunaDaDezena, ehFibonacci, ehMultiploDe3, ehPrimo, linhaDaDezena,
  maiorSequenciaConsecutiva, zonaDaDezena,
} from "@/lib/classificacao";
import { pontuarJogo } from "@/lib/conferencia";
import { formatarUmEm, maxDezenasAposta, qtdDezenasAposta } from "@/lib/format";
import {
  binomial, calcularProbabilidades, calcularProjecao, FAIXAS_PREMIADAS, PARAMS_LOTERIA,
  probabilidadeAoMenosK,
} from "@/lib/probabilidades";
import * as R from "./referencia";

const TAMANHOS = Array.from({ length: 11 }, (_, i) => i + 5);

describe("referência (sanidade da implementação independente)", () => {
  it("C(80,5) = 24.040.016", () => expect(R.TOTAL_COMBINACOES).toBe(BigInt(24040016)));

  it("as chances de k = 0..5 somam 1 para apostas de 5 a 15", () => {
    for (const b of TAMANHOS) {
      let soma = BigInt(0);
      for (let k = 0; k <= 5; k++) soma += R.favoraveis(b, k);
      expect(soma).toBe(R.comb(80, b));
    }
  });

  it("reproduz as 44 células da Caixa, arredondando ou truncando", () => {
    let celulas = 0;
    let truncadas = 0;
    for (const k of R.FAIXAS) {
      for (const b of TAMANHOS) {
        const caixa = R.TABELA_CAIXA_1_EM[k][b - 5];
        const casas = Number.isInteger(caixa) ? 1 : 10;
        const exato = casas / R.probAcertos(b, k);
        const alvo = Math.round(caixa * casas);
        expect([Math.round(exato), Math.floor(exato)], `${b} números, ${k} acertos`).toContain(alvo);
        if (Math.round(exato) !== alvo) truncadas++;
        celulas++;
      }
    }
    expect(celulas).toBe(44);
    expect(truncadas).toBe(4);
  });

  it("reproduz os preços da Caixa: C(b,5) × R$ 3,00", () => {
    for (const b of TAMANHOS) expect(Number(R.comb(b, 5)) * R.PRECO_ATUAL).toBe(R.PRECOS_CAIXA[b - 5]);
  });

  it("a fórmula confere com contagem exaustiva num universo pequeno (12, 5)", () => {
    const sorteio = [0, 1, 2, 3, 4];
    for (const b of [5, 6, 7]) {
      const cont = new Array<number>(6).fill(0);
      for (let m = 0; m < 1 << 12; m++) {
        let bits = 0;
        for (let i = 0; i < 12; i++) bits += (m >> i) & 1;
        if (bits === b) cont[sorteio.filter((i) => (m >> i) & 1).length]++;
      }
      const f = calcularProbabilidades(12, 5, b, [0, 1, 2, 3, 4, 5]);
      const total = cont.reduce((x, y) => x + y, 0);
      f.forEach((x) => expect(x.probabilidade).toBeCloseTo(cont[x.acertos] / total, 14));
    }
  });
});

describe("parâmetros da Quina no código", () => {
  it("faixas, universo, sorteadas, preço e limites da aposta", () => {
    expect([...FAIXAS_PREMIADAS.quina].sort()).toEqual([...R.FAIXAS]);
    expect(PARAMS_LOTERIA.quina).toMatchObject({ n: R.N, m: R.M, precoAposta: R.PRECO_ATUAL });
    expect(qtdDezenasAposta("quina", 5)).toBe(R.APOSTA_MIN);
    expect(maxDezenasAposta("quina", 5)).toBe(R.APOSTA_MAX);
  });
  it("agenda: segunda a sexta às 21h e domingo às 11h; sábado pula para domingo", () => {
    expect(qtdSorteiosPorSemana("quina")).toBe(6);
    expect(descricaoAgenda("quina")).toBe("Seg/Ter/Qua/Qui/Sex às 21h e Dom às 11h");
    expect(proximoSorteio("quina", new Date(2026, 11, 26, 12)).getDate()).toBe(27);
  });
  it("ciclo esperado = 77,84 concursos, igual à soma por inclusão-exclusão", () => {
    // E[T] = Σ_{j≥1} (−1)^{j+1} C(80,j) / (1 − C(80−j,5)/C(80,5)); a soma
    // alternada perde precisão em ponto flutuante, então usa inteiros escalados.
    const total = R.TOTAL_COMBINACOES;
    const escala = BigInt(10) ** BigInt(40);
    let e = BigInt(0);
    for (let j = 1; j <= 80; j++) {
      const termo = (R.comb(80, j) * total * escala) / (total - R.comb(80 - j, 5));
      e += j % 2 === 1 ? termo : -termo;
    }
    const exato = Number(e / BigInt(10) ** BigInt(30)) / 1e10;
    expect(exato).toBeCloseTo(77.836, 2);
    expect(cicloEsperado(80, 5)).toBeCloseTo(exato, 6);
  });
});

describe("binomial() e calcularProbabilidades()", () => {
  it("binomial é exato para C(80,k), k ≤ 15 (valores < 2^53)", () => {
    for (let k = 0; k <= 15; k++) expect(BigInt(binomial(80, k))).toBe(R.comb(80, k));
  });

  for (const b of TAMANHOS) {
    it(`aposta de ${b} números: 4 faixas iguais à referência`, () => {
      const f = calcularProbabilidades(80, 5, b, [2, 3, 4, 5]);
      expect(f.map((x) => x.acertos)).toEqual([2, 3, 4, 5]);
      for (const x of f) {
        const ref = R.probAcertos(b, x.acertos);
        expect(Math.abs(x.probabilidade / ref - 1)).toBeLessThan(1e-12);
        expect(x.umEm).toBe(Math.round(1 / ref));
        expect(BigInt(x.combinacoesFavoraveis)).toBe(R.favoraveis(b, x.acertos));
      }
    });
  }

  it("probabilidades em [0,1], soma 1, e quina e quadra crescem com b", () => {
    let antes = [0, 0];
    for (const b of TAMANHOS) {
      const f = calcularProbabilidades(80, 5, b, [0, 1, 2, 3, 4, 5]);
      expect(f.reduce((a, x) => a + x.probabilidade, 0)).toBeCloseTo(1, 12);
      for (const x of f) {
        expect(x.probabilidade).toBeGreaterThanOrEqual(0);
        expect(x.probabilidade).toBeLessThanOrEqual(1);
      }
      const p = (k: number) => f.find((x) => x.acertos === k)!.probabilidade;
      expect(p(5)).toBeGreaterThan(antes[0]);
      expect(p(4)).toBeGreaterThan(antes[1]);
      antes = [p(5), p(4)];
    }
  });

  it("simulação: 200.000 sorteios dão duque e terno dentro de 4 erros-padrão", () => {
    const n = 200_000;
    const jogo = [8, 25, 41, 54, 72];
    const c = new Array<number>(6).fill(0);
    for (let i = 0; i < n; i++) c[R.acertos(jogo, R.sortear(5))]++;
    for (const k of [0, 1, 2, 3]) {
      const p = calcularProbabilidades(80, 5, 5, [k])[0].probabilidade;
      expect(Math.abs(c[k] / n - p), `${k} acertos`).toBeLessThan(4 * Math.sqrt((p * (1 - p)) / n));
    }
  });
});

describe("condição dos fechamentos", () => {
  it("probabilidadeAoMenosK = referência (pools 6 a 17, garantias 2 a 4)", () => {
    for (let v = 6; v <= 17; v++) {
      for (const k of [2, 3, 4]) {
        let fav = BigInt(0);
        for (let j = k; j <= 5; j++) fav += R.favoraveis(v, j);
        const ref = Number(fav) / Number(R.comb(80, v));
        expect(Math.abs(probabilidadeAoMenosK(80, 5, v, k) / ref - 1)).toBeLessThan(1e-12);
      }
    }
  });
  it("com 17 dezenas e garantia 2, a chance é 1 em 3,5 (valor certo para o QN-15)", () => {
    expect(formatarUmEm(probabilidadeAoMenosK(80, 5, 17, 2))).toBe("1 em 3,5");
  });
});

describe("classificação no volante 8 × 10", () => {
  it("primos (22), Fibonacci (9), múltiplos de 3 (26) e moldura (32)", () => {
    expect(R.UNIVERSO.filter(ehPrimo)).toEqual(R.PRIMOS);
    expect(R.UNIVERSO.filter(ehFibonacci)).toEqual(R.FIBONACCI);
    expect(R.UNIVERSO.filter(ehMultiploDe3)).toEqual(R.MULTIPLOS_3);
    expect(R.UNIVERSO.filter((d) => zonaDaDezena(d, 80, 10) === "moldura")).toEqual(R.MOLDURA);
    expect([R.PRIMOS, R.FIBONACCI, R.MULTIPLOS_3, R.MOLDURA].map((c) => c.length)).toEqual([22, 9, 26, 32]);
  });
  it("linhas e colunas nos cantos do volante", () => {
    const casos: [number, number, number][] = [[1, 1, 1], [10, 1, 10], [11, 2, 1], [45, 5, 5], [70, 7, 10], [71, 8, 1], [80, 8, 10]];
    for (const [d, linha, coluna] of casos) {
      expect(linhaDaDezena(d, 10), `linha de ${d}`).toBe(linha);
      expect(colunaDaDezena(d, 10), `coluna de ${d}`).toBe(coluna);
    }
  });
  it("concurso 7192: 05-23-24-53-59", () => {
    const c = classificarJogo(R.C7192.dezenas, { dezenaMax: 80, gridColunas: 10 });
    expect(c).toMatchObject({ soma: 164, pares: 1, impares: 4, primos: 4, fibonacci: 1, multiplos3: 1, moldura: 1, centro: 4, maiorSequencia: 2 });
  });
  it("maior sequência nos extremos", () => {
    expect(maiorSequenciaConsecutiva([1, 2, 3, 4, 5])).toBe(5);
    expect(maiorSequenciaConsecutiva([76, 77, 78, 79, 80])).toBe(5);
    expect(maiorSequenciaConsecutiva([1, 3, 5, 7, 80])).toBe(1);
  });
});

describe("conferência de um jogo contra concurso real", () => {
  const jogoCom = (c: R.ConcursoReal, k: number) =>
    [...c.dezenas.slice(0, k), ...R.UNIVERSO.filter((d) => !c.dezenas.includes(d)).slice(0, 5 - k)];

  for (let k = 0; k <= 5; k++) {
    it(`concurso 7170, ${k} acertos`, () => {
      const [r] = pontuarJogo("quina", jogoCom(R.C7170, k), R.C7170, R.C7170.faixas);
      expect(r.acertos).toBe(k);
      expect(r.faixa?.faixa ?? null).toBe(k >= 2 ? 6 - k : null);
      expect(r.premioReais).toBe(k >= 2 ? R.C7170.faixas[5 - k].valorPremio : null);
    });
  }
  it("concurso 7192: quina sem ganhador é acumulada, sem valor inventado", () => {
    const [r] = pontuarJogo("quina", R.C7192.dezenas, R.C7192, R.C7192.faixas);
    expect(r).toMatchObject({ acertos: 5, acumulado: true, premioReais: null });
  });
  it("a ordem das dezenas do jogo não muda o resultado", () => {
    const a = pontuarJogo("quina", jogoCom(R.C7170, 3), R.C7170, R.C7170.faixas);
    const b = pontuarJogo("quina", jogoCom(R.C7170, 3).reverse(), R.C7170, R.C7170.faixas);
    expect(b).toEqual(a);
  });
});

describe("validação do jogo digitado (avisos)", () => {
  const quina = { codigo: "quina", dezenaMin: 1, dezenaMax: 80, qtdDezenasSorteadas: 5 };
  it("aceita os limites 1 e 80 e devolve em ordem", () => {
    expect(validarJogoAlerta(quina, [80, 1, 40, 2, 79], null)).toEqual({ dezenas: [1, 2, 40, 79, 80], trevos: null });
  });
  it("recusa vazio, 4, 6, repetido, 0, 81, decimal e texto", () => {
    const ruins: unknown[] = [[], [1, 2, 3, 4], [1, 2, 3, 4, 5, 6], [1, 1, 2, 3, 4], [0, 1, 2, 3, 4], [1, 2, 3, 4, 81], [1, 2, 3, 4, 5.5], "1,2,3,4,5", null];
    for (const j of ruins) expect(validarJogoAlerta(quina, j, null), JSON.stringify(j)).toHaveProperty("erro");
  });
});

describe("projeção de acúmulo", () => {
  it("chance de uma aposta, limites [0,1], cenários em ordem e crescimento com o volume", () => {
    let anterior = -1;
    for (const arrec of [3e6, 7.5e6, 15e6, 60e6, 75e6]) { // acima disso, só especial
      for (let k = 0; k <= 30; k++) {
        const p = calcularProjecao("quina", null, null, arrec, k);
        expect(p.probGanhadorUmTicket).toBeCloseTo(1 / 24040016, 18);
        expect(p.probAoMenosUmGanhador).toBeGreaterThanOrEqual(0);
        expect(p.probAoMenosUmGanhador).toBeLessThanOrEqual(1);
        expect(p.probGanhadorSeVenderMenos).toBeLessThanOrEqual(p.probAoMenosUmGanhador);
        expect(p.probGanhadorSeVenderMais).toBeGreaterThanOrEqual(p.probAoMenosUmGanhador);
      }
      const p0 = calcularProjecao("quina", null, null, arrec, 3).probAoMenosUmGanhador;
      expect(p0).toBeGreaterThan(anterior);
      anterior = p0;
    }
  });
  it("concurso regular: do 7192 para o 7193, ~2,7 milhões de apostas e 10,7%", () => {
    const p = calcularProjecao("quina", 2112713.96, 3e6, R.C7192.arrecadacao, 3, { numeroProximo: 7193, acumuladosAntesDoUltimo: 2 });
    expect(p.ticketsEstimados).toBe(Math.round((7538172 / 3) * (1.35 / 1.25)));
    expect(p.probAoMenosUmGanhador).toBeCloseTo(1 - Math.exp(-p.ticketsEstimados / 24040016), 6);
    expect(p.probAoMenosUmGanhador).toBeCloseTo(0.107, 3);
  });

  // QN-03: valores reais em 05-testes-evidencias.md e fase2/saida-proj.txt.
  it("QN-03: base de apostas sem arrecadação próxima da real (mediana 3,2 milhões)", () => {
    expect(PARAMS_LOTERIA.quina.ticketsMedios).toBeLessThan(6_500_000);
  });
  it("QN-03: São João (7051) vendeu 148,5 milhões; a previsão deve passar de 50 milhões", () => {
    const p = calcularProjecao("quina", 150681011.3, 260e6, 13156803, 7, { numeroProximo: 7051, acumuladosAntesDoUltimo: 6, dataUltimo: "2026-06-14", dataProximo: "2026-06-27" });
    expect(p.ticketsEstimados).toBeGreaterThan(50_000_000);
  });
  it("QN-03: depois da Quina Friday (7173), o 7174 vendeu 1,4 milhão, não o volume do especial", () => {
    const p = calcularProjecao("quina", 0, 6e5, 85774785.5, 0, { numeroProximo: 7174, acumuladosAntesDoUltimo: 2, dataProximo: "2026-11-30" });
    expect(p.ticketsEstimados).toBeLessThan(5_000_000);
    expect(p.chanceDisponivel).toBe(false); // sem o concurso anterior, não há base
  });
  it("QN-03: com o concurso anterior ao especial, o 7174 parte do 7172", () => {
    const p = calcularProjecao("quina", 0, 6e5, 85774785.5, 0, { numeroProximo: 7174, acumuladosAntesDoUltimo: 2, dataUltimo: "2026-11-29", dataProximo: "2026-11-30", anterior: { valorArrecadado: 5735685, acumuladosAntes: 1 } });
    expect(p.chanceDisponivel).toBe(true);
    expect(p.ticketsEstimados).toBe(Math.round(5735685 / 3 / 1.14)); // real: 1,4 milhão
  });
  it("QN-03: especial seguido de outro especial na base não vira estimativa", () => {
    const p = calcularProjecao("quina", 0, 6e5, 85774785.5, 0, { numeroProximo: 7174, anterior: { valorArrecadado: 90e6, acumuladosAntes: 1 } });
    expect(p.chanceDisponivel).toBe(false);
  });
  it("QN-03: especial exige intervalo longo e estimativa alta; só o intervalo esconde a chance", () => {
    const f = (est: number, k: number, dataProximo: string) => calcularProjecao("quina", 0, est, 6e6, k, { numeroProximo: 7201, acumuladosAntesDoUltimo: Math.max(k - 1, 0), dataUltimo: "2026-06-14T00:00:00.000Z", dataProximo });
    expect(f(260e6, 7, "2026-06-28T00:00:00.000Z")).toMatchObject({ especial: true, chanceDisponivel: true });
    expect(f(50e6, 2, "2026-06-24")).toMatchObject({ especial: true });
    expect(f(58.5e6, 28, "2026-06-15")).toMatchObject({ especial: false, chanceDisponivel: true }); // 7150
    expect(f(3e6, 2, "2026-06-19")).toMatchObject({ especial: false, chanceDisponivel: false });
    expect(f(3e6, 2, "2026-06-18")).toMatchObject({ especial: false, chanceDisponivel: true });
  });
  it("QN-03: o concurso seguinte ao final 5 só cai quando houve ganhador", () => {
    const t = (n: number, k: number, antes: number) => calcularProjecao("quina", null, null, 9e6, k, { numeroProximo: n, acumuladosAntesDoUltimo: antes }).ticketsEstimados;
    expect(t(7196, 4, 3)).toBe(t(7197, 4, 3));
    expect(t(7196, 0, 3)).toBe(Math.round((9e6 / 3 / 1.35) * 0.8));
  });
  it("QN-03: nada disso vale para as outras loterias", () => {
    const p = calcularProjecao("lotofacil", 0, 220e6, 300e6, 0, { numeroProximo: 3505, dataUltimo: "2026-08-20", dataProximo: "2026-09-07" });
    expect(p).toMatchObject({ especial: false, finalCincoQuina: false, chanceDisponivel: true, calibrado: false });
  });
  it("QN-03: concurso de final 5 (reserva de 15%) projeta mais que o vizinho", () => {
    const t = (n: number) => calcularProjecao("quina", null, null, 9e6, 3, { numeroProximo: n, acumuladosAntesDoUltimo: 2 }).ticketsEstimados;
    expect(t(7195)).toBeGreaterThan(t(7194));
  });
  it("QN-03: final 0 não tem reserva na Quina (só o final 5)", () => {
    const t = (n: number) => calcularProjecao("quina", null, null, 9e6, 3, { numeroProximo: n, acumuladosAntesDoUltimo: 2 }).ticketsEstimados;
    expect(t(7200)).toBe(t(7199));
  });
  it("QN-14: com 10 acúmulos o volume é ~2,37 vezes o inicial (o site usa 3)", () => {
    const t = (k: number) => calcularProjecao("quina", null, null, null, k).ticketsEstimados;
    expect(Math.abs(t(10) / t(0) - 2.37)).toBeLessThan(0.25);
  });
  it("QN-16: prêmio estimado nunca abaixo do mínimo (véspera do 7173)", () => {
    const p = calcularProjecao("quina", 62193912.34, 50e6, 5735685, 2, { numeroProximo: 7173, acumuladosAntesDoUltimo: 1 });
    expect(p.premioEstimado).toBeGreaterThanOrEqual(p.premioMinimo);
    expect(p.premioMinimo).toBe(62193912.34); // o 7173 pagou R$ 79,3 milhões
  });
  it("QN-16: depois de um ganhador, o acumulado informado não vira mínimo (7159)", () => {
    const p = calcularProjecao("quina", 2302293.56, 6e5, 10536711, 0, { numeroProximo: 7160, acumuladosAntesDoUltimo: 3 });
    expect(p).toMatchObject({ premioEstimado: 6e5, premioMinimo: 0 });
  });
});

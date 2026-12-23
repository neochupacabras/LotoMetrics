// Impede a volta de dias/horários de sorteio antigos e de probabilidades
// erradas nos textos das loterias (a agenda mudou em 29/06 e 19/07/2026).
// A Quina tem teste próprio em lib/auditoria/quina/textos.test.ts.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { ANALISES, getAnalise } from "@/lib/analises";
import { ARTIGOS } from "@/lib/artigos";
import { AGENDA, agendaPorExtenso, qtdSorteiosPorSemana } from "@/lib/calendario";
import { binomial, calcularProbabilidades } from "@/lib/probabilidades";

const ler = (p: string) => readFileSync(join(process.cwd(), p), "utf8").replace(/\s+/g, " ");
const analise = (slug: string) => JSON.stringify(getAnalise(slug)).replace(/\\n|\s+/g, " ").replace(/ +/g, " ");
const dica = (pasta: string) => ler(`app/dicas/${pasta}/page.tsx`);
const umEm = (v: number) => `1 em ${v.toLocaleString("pt-BR")}`;

const DICAS: Record<string, string> = {
  diadesorte: "dia-de-sorte",
  duplasena: "dupla-sena",
  lotomania: "lotomania",
  maismilionaria: "mais-milionaria",
  supersete: "super-sete",
  timemania: "timemania",
};
const REGRAS: Record<string, string> = {
  diadesorte: "como-jogar-dia-de-sorte-regras-completas",
  maismilionaria: "como-jogar-mais-milionaria-regras-completas",
  timemania: "como-jogar-timemania-regras-completas",
};
const QUIZ = ler("components/QuizClient.tsx");

describe("dias e horários vêm da agenda", () => {
  it.each(Object.entries(DICAS))("dica de %s usa agendaPorExtenso", (codigo, pasta) => {
    expect(dica(pasta)).toContain(`{agendaPorExtenso("${codigo}")} (horário de Brasília)`);
  });

  it.each(Object.entries(REGRAS))("regras de %s trazem a agenda no corpo e na FAQ", (codigo, slug) => {
    const a = getAnalise(slug)!;
    expect(a.corpo).toContain(agendaPorExtenso(codigo));
    expect(a.perguntasFrequentes!.find((p) => p.pergunta.startsWith("Que dia"))!.resposta).toContain(
      agendaPorExtenso(codigo)
    );
  });

  // Se a Caixa voltar a sortear aos sábados, este teste avisa que as frases
  // sobre a mudança para domingo precisam de revisão.
  it("nenhuma loteria sorteia aos sábados nem às 20h", () => {
    for (const a of AGENDA) {
      for (const j of a.sorteios) {
        expect(j.dias, a.codigo).not.toContain(6);
        expect(j.horario, a.codigo).not.toBe("20h");
      }
    }
  });

  it("nenhum artigo ou dica fala em sorteio aos sábados ou às 20h", () => {
    const textos: Record<string, string> = { quiz: QUIZ, chamadas: JSON.stringify(ARTIGOS) };
    for (const a of ANALISES) textos[a.slug] = analise(a.slug);
    for (const d of readdirSync(join(process.cwd(), "app/dicas"), { withFileTypes: true })) {
      if (d.isDirectory() && !d.name.startsWith("[")) textos[d.name] = dica(d.name);
    }
    for (const [nome, t] of Object.entries(textos)) {
      // Menções válidas ao sábado: a própria mudança e a data tradicional da
      // Lotofácil da Independência em anos anteriores.
      const semHistorico = t.replace(/sorteio (de|que era no) sábado passou para domingo|no sábado mais próximo do feriado/g, "");
      expect(semHistorico, nome).not.toMatch(/sábado/i);
      expect(t, nome).not.toMatch(/(sorteios?|sorteia)[^.]{0,80}às 20h/i);
    }
  });

  it("frequência do Dia de Sorte: mês a cada 2 semanas", () => {
    expect(Math.round(12 / qtdSorteiosPorSemana("diadesorte"))).toBe(2);
    const guia = analise("dia-de-sorte-guia-completo");
    expect(guia).toContain(`${qtdSorteiosPorSemana("diadesorte")} sorteios por semana`);
    expect(guia).toContain("uma vez a cada 2 semanas");
    for (const t of [guia, dica("dia-de-sorte"), QUIZ]) {
      expect(t).not.toMatch(/(3|três) vezes por semana|uma vez por mês|a cada 4 semanas/);
    }
  });

  it("Lotomania: algum prêmio em 1 a cada 88 cartões, cerca de 7 meses", () => {
    const p = calcularProbabilidades(100, 20, 50, [0, 15, 16, 17, 18, 19, 20]).reduce((s, f) => s + f.probabilidade, 0);
    expect(Math.round(1 / p)).toBe(88);
    expect(Math.round(1 / p / qtdSorteiosPorSemana("lotomania") / (52 / 12))).toBe(7);
    const t = analise("lotomania-quantos-concursos-para-premiar");
    expect(t).toContain("em torno de 1 em 88");
    expect(t).toContain("a cada 7 meses");
    expect(t).toContain(agendaPorExtenso("lotomania"));
  });
});

describe("probabilidades", () => {
  it("Dia de Sorte: só 7, 6, 5 e 4 acertos e o mês", () => {
    const t = dica("dia-de-sorte");
    const faixas = calcularProbabilidades(31, 7, 7, [7, 6, 5, 4]);
    expect(faixas[0].umEm).toBe(binomial(31, 7));
    faixas.forEach((f, i) => {
      expect(t).toContain(
        `<td>${i + 1}ª</td><td className="num">${f.acertos} acertos</td><td className="num">${umEm(f.umEm)}</td>`
      );
    });
    expect(t).not.toMatch(/1\.196\.576|14\.348\.907|14\.502|1 em 524|1 em 40\b|1 em 18\b|mês correto|<td>6ª/);
    expect(analise("dia-de-sorte-guia-completo")).toContain(umEm(faixas[3].umEm));
    expect(analise("dia-de-sorte-guia-completo")).not.toMatch(/1 em 40\b/);
  });

  it("Lotomania: todas as faixas, e 0 acertos igual a 20", () => {
    const faixas = calcularProbabilidades(100, 20, 50, [20, 19, 18, 17, 16, 15, 0]);
    const artigo = analise("lotomania-a-loteria-dos-50-numeros");
    for (const f of faixas) {
      expect(artigo).toContain(umEm(f.umEm));
      expect(dica("lotomania")).toContain(umEm(f.umEm));
    }
    expect(faixas.at(-1)!.umEm).toBe(faixas[0].umEm);
    expect(QUIZ).toContain(umEm(faixas[0].umEm));
    for (const t of [artigo, QUIZ]) expect(t).not.toMatch(/100\.000|75\.000\.000/);
  });
});

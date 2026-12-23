// Auditoria da Quina, Etapa 2 (QN-05 a QN-09 e QN-22): textos.
// Os números são recalculados aqui; os do histórico vêm de
// docs/auditorias/quina/evidencias/etapa2/saida-textos.txt.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { getAnalise } from "@/lib/analises";
import { ARTIGOS } from "@/lib/artigos";
import { AGENDA, agendaPorExtenso, qtdSorteiosPorSemana } from "@/lib/calendario";

const ler = (p: string) => readFileSync(join(process.cwd(), p), "utf8").replace(/\s+/g, " ");
const analise = (slug: string) => JSON.stringify(getAnalise(slug)).replace(/\\n|\s+/g, " ").replace(/ +/g, " ");

const FUNCIONA = analise("quina-como-funciona-probabilidades");
const ACUMULA = analise("quina-acumulos-e-volume-de-apostas");
const REGRAS = analise("como-jogar-quina-regras-completas");
const DICA = ler("app/dicas/quina/page.tsx");
const CHAMADA = JSON.stringify(ARTIGOS.find((a) => a.slug === "quina"));
const QUIZ = ler("components/QuizClient.tsx");
const TEXTOS = { FUNCIONA, ACUMULA, REGRAS, DICA, CHAMADA };

const C = (n: number, k: number) => {
  let r = 1;
  for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i;
  return Math.round(r);
};
const umEm = (acertos: number) => Math.round(C(80, 5) / (C(5, acertos) * C(75, 5 - acertos)));

describe("QN-06 — dias e horário vêm da agenda", () => {
  it("agendaPorExtenso descreve cada formato de agenda", () => {
    expect(agendaPorExtenso("quina")).toBe("segunda a sexta às 21h e domingo às 11h");
    expect(agendaPorExtenso("megasena")).toBe("terça e quinta às 21h e domingo às 11h");
    expect(agendaPorExtenso("lotomania")).toBe("segunda, quarta e sexta às 21h");
    expect(agendaPorExtenso("naoexiste")).toBe("");
    for (const a of AGENDA) expect(agendaPorExtenso(a.codigo)).not.toMatch(/undefined/);
  });

  it("nenhum texto da Quina traz os dias antigos", () => {
    for (const [nome, t] of Object.entries(TEXTOS)) {
      expect(t, nome).not.toMatch(/segunda a sábado|cinco vezes|\b5 sorteios|às 20h/i);
    }
    for (const t of [FUNCIONA, ACUMULA, REGRAS, CHAMADA]) expect(t).toContain(agendaPorExtenso("quina"));
    expect(FUNCIONA).toContain(`${qtdSorteiosPorSemana("quina")} sorteios por semana`);
  });

  it("quem tem o mesmo ritmo da Quina: Lotofácil e Dia de Sorte, ninguém acima", () => {
    const max = Math.max(...AGENDA.map((a) => qtdSorteiosPorSemana(a.codigo)));
    expect(AGENDA.filter((a) => qtdSorteiosPorSemana(a.codigo) === max).map((a) => a.codigo).sort()).toEqual([
      "diadesorte",
      "lotofacil",
      "quina",
    ]);
  });
});

describe("QN-07 — probabilidades", () => {
  it("quadra 1 em 64.107, terno 1 em 866, duque 1 em 36", () => {
    expect([4, 3, 2].map(umEm)).toEqual([64107, 866, 36]);
    for (const t of [FUNCIONA, ACUMULA, REGRAS, DICA]) {
      for (const k of [5, 4, 3, 2]) expect(t).toContain(`1 em ${umEm(k).toLocaleString("pt-BR")}`);
    }
    for (const t of [...Object.values(TEXTOS), QUIZ]) {
      expect(t).not.toMatch(/65\.000|1 em 37\b|a cada 37\b/);
    }
    // No Dia de Sorte, 1 em 37 é o valor certo dos 4 acertos dele.
    const dia = ler("app/dicas/dia-de-sorte/page.tsx");
    expect(dia).toContain('<td>Quina</td><td className="num">1–80</td><td className="num">1 em 64.107</td>');
    expect(dia).not.toMatch(/65\.000/);
  });

  it("um duque a cada 6 semanas e um terno em quase 3 anos, jogando em todos", () => {
    const porSemana = qtdSorteiosPorSemana("quina");
    expect(Math.round(umEm(2) / porSemana)).toBe(6);
    expect(umEm(3) / porSemana / 52).toBeGreaterThan(2.7);
    expect(umEm(3) / porSemana / 52).toBeLessThan(3);
  });
});

describe("QN-05 e QN-22 — acúmulo e dificuldade", () => {
  it("a chance da quina é cerca do dobro da chance da sena", () => {
    expect(C(60, 6) / C(80, 5)).toBeCloseTo(2.08, 2);
  });

  it("3,2 milhões de apostas cobrem 13% e deixam quase 9 em 10 concursos sem ganhador", () => {
    const cobertura = 3_248_898 / C(80, 5);
    expect(Math.floor(cobertura * 100)).toBe(13);
    expect(Math.exp(-cobertura)).toBeGreaterThan(0.86);
    expect(Math.exp(-cobertura)).toBeLessThan(0.9);
  });

  it("a tabela usa os números medidos no banco", () => {
    for (const v of ["63,1%", "78,5%", "86,0%", "85,5%"]) expect(ACUMULA).toContain(v);
  });

  it("nenhum texto diz que ela acumula pouco ou é mais difícil que a Mega-Sena", () => {
    for (const [nome, t] of Object.entries(TEXTOS)) {
      expect(t, nome).not.toMatch(/acumula(m)? (pouco|menos)|mais difícil|acumula com menos|raramente passa|acontece mais raramente/i);
    }
  });
});

describe("QN-08 e QN-09 — totais e comparações", () => {
  it("sem superlativo falso nem total desatualizado", () => {
    for (const t of [...Object.values(TEXTOS), QUIZ]) {
      expect(t).not.toMatch(/mais acessível (de|entre) todas|faixa premiada mais acessível|prêmio de entrada mais acessível|quase 6\.900|10-15 milhões/);
    }
    const simulador = ler("app/[loteria]/simulador/page.tsx");
    expect(simulador).toContain("getTotalConcursos(loteria.id)");
    expect(simulador).not.toContain("6.400+");
  });
});

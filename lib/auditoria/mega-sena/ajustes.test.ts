// Auditoria Mega-Sena — Etapa 3.6 (MS-21, MS-12, MS-09). As regras vivem
// em SQL e em páginas; os testes conferem a fonte. A consulta nova de
// acúmulos foi conferida em produção (só leitura): 665 séries, 17 Viradas.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { CONCURSOS_VIRADA } from "@/lib/mega-da-virada";

const ler = (p: string) => readFileSync(join(process.cwd(), p), "utf8");

describe("MS-21 — séries de acúmulo e a Mega da Virada", () => {
  const sql = ler("lib/queries.ts");
  it("getAcumulos marca a Virada (lista de edições + 31/12 ou 01/01 a partir de 2026)", () => {
    expect(sql).toMatch(/c\.numero = ANY\(\$2::int\[\]\)/);
    expect(sql).toContain("Object.values(CONCURSOS_VIRADA)");
    expect(sql).toContain("BOOL_OR(virada)            AS virada");
    expect(sql).toContain("to_char(c.data_sorteio, 'MM-DD') IN ('12-31', '01-01')");
    expect(Object.keys(CONCURSOS_VIRADA)).toHaveLength(17);
  });
  it("a Virada fecha a série mesmo sem ganhador da sena (não acumula)", () => {
    expect(sql).toContain("LAG(fecha_serie OR virada, 1, true)");
    expect(sql).toContain("HAVING MAX(qtd_ganhadores) > 0 OR BOOL_OR(virada)");
  });
  it("a tela avisa que o prêmio da Virada soma a reserva especial", () => {
    const ui = ler("components/AcumulosClient.tsx");
    expect(ui).toContain("a.virada &&");
    expect(ui).toMatch(/reserva especial/);
  });
});

describe("MS-12 — atraso em dias", () => {
  it("usa as datas reais dos sorteios, não a frequência atual", () => {
    const pagina = ler("app/[loteria]/tabelas/[categoria]/page.tsx");
    expect(pagina).toContain("Estat.getDiasDesdeConcurso(loteriaId, maisAtrasada.ultimoConcurso)");
    expect(ler("lib/estatisticas.ts")).toMatch(/MAX\(data_sorteio\)::date - \(/);
  });
});

describe("MS-09 — organizador x bolão oficial", () => {
  it("a página do bolão explica que não é o Bolão CAIXA", () => {
    const pagina = ler("app/[loteria]/bolao/page.tsx");
    expect(pagina).toContain("Organizador de bolão x Bolão oficial da Caixa");
    expect(pagina).toMatch(/não é o Bolão CAIXA/);
  });
});

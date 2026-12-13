// Auditoria Mega-Sena — MS-28 (Etapa 0.3): imposto sobre prêmios.
// Lei 4.506/1964, art. 14 (30% na fonte) e Lei 11.941/2009, art. 56 (só o
// excedente da primeira faixa da tabela mensal do IRPF; R$ 2.428,80 em 2026).
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { impostoSobrePremio, LIMITE_ISENCAO_PREMIO, premioLiquido } from "@/lib/imposto-premio";

const ler = (p: string) => readFileSync(join(process.cwd(), p), "utf8");

describe("MS-28 — imposto sobre prêmios", () => {
  it("isento até a primeira faixa da tabela mensal; 30% só sobre o excedente", () => {
    expect(LIMITE_ISENCAO_PREMIO).toBe(2428.8);
    expect(impostoSobrePremio(0)).toBe(0);
    expect(impostoSobrePremio(1500)).toBe(0); // uma quadra típica
    expect(impostoSobrePremio(2428.8)).toBe(0);
    expect(impostoSobrePremio(3428.8)).toBeCloseTo(300, 6);
    expect(premioLiquido(10_000)).toBeCloseTo(10_000 - 0.3 * (10_000 - 2428.8), 6);
    expect(impostoSobrePremio(Number.NaN)).toBe(0);
  });

  it("calculadora, artigos e FAQ usam a mesma regra (sem '30% sem isenção' nem R$ 2.280)", () => {
    const calc = ler("app/calculadoras/imposto-premio-loteria/CalcClient.tsx");
    expect(calc).toContain("impostoSobrePremio(bruto)");
    expect(calc).not.toMatch(/bruto \* ALIQUOTA/);
    for (const p of [
      "app/calculadoras/imposto-premio-loteria/page.tsx",
      "app/dicas/como-os-premios-sao-calculados/page.tsx",
      "app/dicas/retorno-ao-apostador/page.tsx",
      "lib/calculadoras.ts",
      "lib/faq.ts",
    ]) {
      const fonte = ler(p);
      expect(fonte, p).not.toMatch(/sem faixa de isenção|2\.280|incidem sobre qualquer prêmio/);
    }
    expect(ler("lib/rendimento-premio.ts")).toContain("impostoSobrePremio(v)");
  });
});

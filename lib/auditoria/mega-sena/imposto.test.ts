// Auditoria Mega-Sena — MS-28 (Etapa 0.3): imposto sobre prêmios.
// Lei 4.506/1964, art. 14 (30% na fonte) e Lei 11.941/2009, art. 56 (isenção até
// a primeira faixa da tabela mensal do IRPF; R$ 2.428,80 em 2026).
// Revisto pela auditoria da Quina (QN-01): os 30% incidem sobre o prêmio inteiro
// e o valor que a Caixa divulga já é líquido (280 concursos da Mega-Sena).
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { impostoSobrePremio, LIMITE_ISENCAO_PREMIO, origemDoPremioDivulgado, premioLiquido } from "@/lib/imposto-premio";

const ler = (p: string) => readFileSync(join(process.cwd(), p), "utf8");

describe("MS-28 — imposto sobre prêmios", () => {
  it("isento até a primeira faixa da tabela mensal; acima dela, 30% do prêmio inteiro", () => {
    expect(LIMITE_ISENCAO_PREMIO).toBe(2428.8);
    expect(impostoSobrePremio(0)).toBe(0);
    expect(impostoSobrePremio(1500)).toBe(0); // uma quadra típica
    expect(impostoSobrePremio(2428.8)).toBe(0);
    expect(impostoSobrePremio(3428.8)).toBeCloseTo(1028.64, 6);
    expect(premioLiquido(10_000)).toBeCloseTo(7_000, 6);
    expect(impostoSobrePremio(Number.NaN)).toBe(0);
  });

  it("Virada de 2025 (2955): quina publicada é 70% da parte bruta (5% de 43,79% da arrecadação)", () => {
    const bruto = (0.05 * 0.4379 * 3_052_431_720) / 3_921;
    expect(premioLiquido(bruto)).toBeCloseTo(11_931.42, 1);
  });

  it("do valor divulgado ao bruto, sem escolher quando há duas respostas", () => {
    expect(origemDoPremioDivulgado(1_000_000)).toMatchObject({ situacao: "tributado" });
    expect(origemDoPremioDivulgado(1_000_000).bruto).toBeCloseTo(1_428_571.43, 2);
    expect(origemDoPremioDivulgado(1_700.16)).toEqual({ situacao: "isento", bruto: 1_700.16, imposto: 0 });
    // R$ 2.000 pode ser um prêmio isento de R$ 2.000 ou um de R$ 2.857,14 tributado
    expect(origemDoPremioDivulgado(2_000).situacao).toBe("indefinido");
    expect(origemDoPremioDivulgado(2_428.8).situacao).toBe("indefinido");
    expect(origemDoPremioDivulgado(2_428.81).situacao).toBe("tributado");
    expect(origemDoPremioDivulgado(Number.NaN)).toEqual({ situacao: "isento", bruto: 0, imposto: 0 });
  });

  it("nenhum texto trata o valor divulgado pela Caixa como bruto", () => {
    for (const p of [
      "app/calculadoras/imposto-premio-loteria/page.tsx",
      "app/calculadoras/imposto-premio-loteria/CalcClient.tsx",
      "app/calculadoras/quanto-rende-o-premio/page.tsx",
      "app/calculadoras/quanto-rende-o-premio/CalcClient.tsx",
      "app/imprensa/page.tsx",
      "app/mega-da-virada/page.tsx",
      "app/b/[slug]/page.tsx",
      "lib/email-templates.ts",
      "lib/bolao-compartilhar.ts",
      "lib/analises.ts",
      "lib/faq.ts",
    ]) {
      expect(ler(p), p).not.toMatch(/R\$ 700\s+milhões| \(bruto\)|Valores brutos|depois do\s+imposto:|ainda vai reter|antes do imposto e sem/);
    }
  });

  it("calculadora, artigos e FAQ usam a mesma regra (sem '30% sem isenção' nem R$ 2.280)", () => {
    const calc = ler("app/calculadoras/imposto-premio-loteria/CalcClient.tsx");
    expect(calc).toContain("origemDoPremioDivulgado(divulgado)");
    expect(calc).not.toMatch(/ALIQUOTA/);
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
    // a calculadora de rendimento não desconta imposto do valor digitado
    expect(ler("lib/rendimento-premio.ts")).not.toContain("impostoSobrePremio");
  });
});

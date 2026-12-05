import { describe, expect, it } from "vitest";
import { faixaSomaComum, preencherFaixasVazias } from "./soma-faixas";

const f = (ini: number, oc: number) => ({ faixaInicio: ini, faixaFim: ini + 9, ocorrencias: oc });

describe("histograma da soma", () => {
  it("MS-36: preenche as faixas vazias entre a menor e a maior", () => {
    const h = preencherFaixasVazias([f(290, 3), f(310, 1), f(330, 1)]);
    expect(h.map((x) => x.faixaInicio)).toEqual([290, 300, 310, 320, 330]);
    expect(h.map((x) => x.ocorrencias)).toEqual([3, 0, 1, 0, 1]);
  });

  it("MS-19: faixa comum só junta faixas vizinhas e entre as mais frequentes", () => {
    // Antes: 3 maiores = 180, 200, 170 → 170–209, incluindo 190–199 (fora das 3).
    const hist = [f(160, 200), f(170, 300), f(180, 330), f(190, 280), f(200, 310), f(210, 150)];
    expect(faixaSomaComum(hist)).toEqual({ min: 170, max: 199 });
  });

  it("histograma vazio mantém o filtro aberto", () => {
    expect(faixaSomaComum([])).toEqual({ min: 0, max: 9999 });
  });
});

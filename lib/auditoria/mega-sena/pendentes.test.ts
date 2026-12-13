// Auditoria Mega-Sena — testes de regressão que dependem de a correção
// expor uma função pura (hoje a regra está dentro de um componente React ou
// de uma rota) ou de uma fonte oficial ainda não obtida.
import { describe, it } from "vitest";

describe("pendentes (ver docs/auditorias/mega-sena/06-problemas-encontrados.md)", () => {
  // MS-07 virou teste em gerador.test.ts (Etapa 2).
  // MS-08 virou teste em textos.test.ts (Etapa 1).
  // MS-21, MS-12 e MS-09 viraram testes em ajustes.test.ts (Etapa 3.6).
  // Fonte oficial pendente
  it.todo("MS-10: regras da Mega 30 Anos tratadas como concurso especial");
});

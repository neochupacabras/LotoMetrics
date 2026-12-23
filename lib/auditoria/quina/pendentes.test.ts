// Auditoria da Quina — regressões que ainda não podem ser testadas: a regra
// está em SQL, em texto ou dentro de um componente, ou falta fonte oficial.
import { describe, it } from "vitest";

describe("pendentes (ver docs/auditorias/quina/06-problemas-encontrados.md)", () => {
  it.todo("QN-02: preço da aposta antes do concurso 2057 (fonte oficial pendente)");
  it.todo("QN-05 a QN-09: textos da Quina (testar junto com a correção)");
  it.todo("QN-12: percentual vigente de repasse numa só constante (41,68%, MP 1.407/2026)");
  it.todo("QN-13: São João e Quina Friday fecham a série de acúmulo (regra em SQL)");
  it.todo("QN-18: total de combinações da calculadora com 15 números (função dentro do componente)");
});

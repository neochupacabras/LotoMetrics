// Auditoria da Quina — regressões que ainda não podem ser testadas: a regra
// está em SQL, em texto ou dentro de um componente, ou falta fonte oficial.
// QN-02: antes do 2057 o simulador usa R$ 0,50 como teto (decisão D3).
import { describe, it } from "vitest";

describe("pendentes (ver docs/auditorias/quina/06-problemas-encontrados.md)", () => {
  it.todo("QN-02: preço da aposta antes do concurso 2057 (fonte oficial pendente)");
});

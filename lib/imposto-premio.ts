// Imposto de renda sobre prêmios de loteria — fonte única (auditoria da
// Mega-Sena, MS-28; revisto na auditoria da Quina, QN-01;
// docs/auditorias/quina/09-correcoes-etapa1-imposto.md).
//
// O QUE A CAIXA PUBLICA JÁ É LÍQUIDO. O valor por ganhador divulgado depois do
// sorteio é igual à parte da faixa quando o prêmio é isento e a exatamente 70%
// dela quando passa da isenção: 280 concursos da Mega-Sena e 585 da Quina, sem
// exceção. A estimativa anunciada antes está na mesma base. Nunca descontar
// imposto de um valor divulgado pela Caixa.
//
// - Lei 4.506/1964, art. 14: 30% retidos na fonte.
// - Lei 11.941/2009, art. 56: isento até o valor da primeira faixa da tabela
//   mensal do IRPF. O texto fala em tributar só o que exceder esse valor, mas o
//   desconto observado nos dados é de 30% sobre o prêmio inteiro. Aqui vale o
//   que é pago; não é uma interpretação da lei.
// - Primeira faixa a partir de jan/2026 (Receita Federal, "Tabelas 2026"; Lei
//   15.191/2025): até R$ 2.428,80. A redução da Lei 15.270/2025 não a altera.
//
// Atualizar LIMITE_ISENCAO_PREMIO quando a tabela mensal mudar.

export const ALIQUOTA_IR_PREMIO = 0.3;
export const LIMITE_ISENCAO_PREMIO = 2428.8;

/** Imposto retido sobre um prêmio bruto (por aposta ganhadora). */
export function impostoSobrePremio(bruto: number): number {
  return bruto > LIMITE_ISENCAO_PREMIO ? ALIQUOTA_IR_PREMIO * bruto : 0;
}

export function premioLiquido(bruto: number): number {
  return bruto - impostoSobrePremio(bruto);
}

/** Maior valor líquido que com certeza veio de um prêmio isento (R$ 1.700,16). */
export const LIQUIDO_ISENTO_CERTO = Math.round(LIMITE_ISENCAO_PREMIO * (1 - ALIQUOTA_IR_PREMIO) * 100) / 100;

export interface OrigemPremio {
  /** "indefinido": o mesmo valor pode vir de um prêmio isento ou de um tributado. */
  situacao: "isento" | "tributado" | "indefinido";
  /** Prêmio antes do imposto; em "indefinido", o maior valor possível. */
  bruto: number;
  imposto: number;
}

/** Caminho inverso: do valor divulgado pela Caixa (líquido) ao bruto. */
export function origemDoPremioDivulgado(divulgado: number): OrigemPremio {
  const liquido = divulgado > 0 ? divulgado : 0;
  if (liquido <= LIQUIDO_ISENTO_CERTO) return { situacao: "isento", bruto: liquido, imposto: 0 };
  const bruto = liquido / (1 - ALIQUOTA_IR_PREMIO);
  return {
    situacao: liquido > LIMITE_ISENCAO_PREMIO ? "tributado" : "indefinido",
    bruto,
    imposto: bruto - liquido,
  };
}

export const LIMITE_ISENCAO_PREMIO_TEXTO = LIMITE_ISENCAO_PREMIO.toLocaleString("pt-BR", {
  style: "currency",
  currency: "BRL",
});

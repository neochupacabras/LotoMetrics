// Imposto de renda sobre prêmios de loteria — fonte única (auditoria da
// Mega-Sena, MS-28, Etapa 0.3; docs/auditorias/mega-sena/17-correcoes-etapa0-imposto.md).
//
// - Lei 4.506/1964, art. 14: 30% retidos na fonte sobre prêmios em dinheiro
//   de loterias.
// - Lei 11.941/2009, art. 56: desde 1º/1/2008, o imposto incide "apenas sobre
//   o valor do prêmio em dinheiro que exceder ao valor da primeira faixa" da
//   tabela mensal do IRPF. Prêmio até esse valor é isento; acima dele, os 30%
//   valem só para o excedente.
// - Primeira faixa da tabela mensal a partir de jan/2026 (Receita Federal,
//   "Tabelas 2026"; Lei 15.191/2025): até R$ 2.428,80. A redução da Lei
//   15.270/2025 (renda até R$ 5.000) é um redutor do imposto mensal e não
//   muda a primeira faixa.
//
// Atualizar LIMITE_ISENCAO_PREMIO quando a tabela mensal mudar.

export const ALIQUOTA_IR_PREMIO = 0.3;
export const LIMITE_ISENCAO_PREMIO = 2428.8;

/** Imposto retido sobre um prêmio bruto (por ganhador). */
export function impostoSobrePremio(bruto: number): number {
  if (!(bruto > LIMITE_ISENCAO_PREMIO)) return 0;
  return ALIQUOTA_IR_PREMIO * (bruto - LIMITE_ISENCAO_PREMIO);
}

export function premioLiquido(bruto: number): number {
  return bruto - impostoSobrePremio(bruto);
}

export const LIMITE_ISENCAO_PREMIO_TEXTO = LIMITE_ISENCAO_PREMIO.toLocaleString("pt-BR", {
  style: "currency",
  currency: "BRL",
});

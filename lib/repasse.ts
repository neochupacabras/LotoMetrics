// Quanto da arrecadação vira prêmio bruto. Fonte única: textos, dicas,
// artigos e calculadoras leem daqui (auditoria da Quina, QN-12).
//
// Lei 13.756/2018, art. 16, II, "i", com a redação da MP 1.407/2026 (em vigor
// desde 10/12/2026; nos dados, desde os concursos de 13/12/2026). A MP depende
// do Congresso: se cair ou mudar, basta alterar os números aqui.
// A Timemania segue outro artigo (17, II, "k"), que a MP não alterou.
export const REPASSE_PCT = 41.68;
export const REPASSE_ANTERIOR_PCT = 43.79;
export const REPASSE_MUDOU_EM = "dezembro de 2026";
const REPASSE_TIMEMANIA_PCT = 50;

const br = (n: number, casas = 2) =>
  n.toLocaleString("pt-BR", { minimumFractionDigits: casas, maximumFractionDigits: casas });

export const REPASSE = `${br(REPASSE_PCT)}%`;
export const REPASSE_ANTERIOR = `${br(REPASSE_ANTERIOR_PCT)}%`;
export const NAO_REPASSADO = `${br(100 - REPASSE_PCT)}%`;
// A cada R$ 100 apostados: quanto volta e quanto não volta, em reais.
export const REPASSE_POR_100 = `R$ ${br(REPASSE_PCT)}`;
export const NAO_REPASSADO_POR_100 = `R$ ${br(100 - REPASSE_PCT)}`;
// Em textos aproximados: "42%" e "58%".
export const REPASSE_REDONDO = `${Math.round(REPASSE_PCT)}%`;

export function repasseDe(codigoLoteria: string): string {
  return codigoLoteria === "timemania" ? `${REPASSE_TIMEMANIA_PCT}%` : REPASSE;
}

// "41,68% da arrecadação (43,79% até dezembro de 2026)": para telas que
// mostram concursos anteriores à mudança.
export function repasseComHistorico(codigoLoteria: string): string {
  return codigoLoteria === "timemania"
    ? `${repasseDe(codigoLoteria)} da arrecadação`
    : `${REPASSE} da arrecadação (${REPASSE_ANTERIOR} até ${REPASSE_MUDOU_EM})`;
}

// Destino da arrecadação das loterias de números, art. 16, II. Soma 100%.
export const DESTINOS_ARRECADACAO: { nome: string; pct: number }[] = [
  { nome: "Prêmios (todas as faixas), com o imposto de renda", pct: REPASSE_PCT },
  { nome: "Operação da Caixa e comissão das lotéricas", pct: 19.13 },
  { nome: "Seguridade Social", pct: 17.32 },
  { nome: "Esporte (ministério, comitês e confederações)", pct: 8.33 },
  { nome: "Fundo Nacional de Segurança Pública", pct: 6.8 },
  { nome: "Fundo Penitenciário Nacional", pct: 3 },
  { nome: "Fundo Nacional da Cultura", pct: 2.91 },
  { nome: "Embratur", pct: 0.83 },
];

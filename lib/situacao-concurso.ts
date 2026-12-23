import type { PremiacaoFaixa } from "./types";

// O que aconteceu na faixa principal. `acumulado = false` não quer dizer que
// houve ganhador: em concurso especial, sem ganhador, o prêmio desce para a
// faixa seguinte (Quina 5002, São João de 2019; auditoria da Quina, QN-20).
export type SituacaoConcurso = "acumulou" | "teve-ganhador" | "sem-ganhador";

export function situacaoConcurso(c: {
  acumulado: boolean;
  premiacoes: Pick<PremiacaoFaixa, "faixa" | "qtdGanhadores">[];
}, codigoLoteria: string): SituacaoConcurso {
  if (c.acumulado) return "acumulou";
  // Dupla Sena: a sena do 1º sorteio é a faixa 1; a do 2º, a faixa 5.
  const principais = c.premiacoes.filter(
    (p) => p.faixa === 1 || (codigoLoteria === "duplasena" && p.faixa === 5)
  );
  if (principais.length > 0 && principais.every((p) => p.qtdGanhadores === 0)) return "sem-ganhador";
  return "teve-ganhador";
}

export const ROTULO_SITUACAO: Record<SituacaoConcurso, string> = {
  "acumulou": "Acumulou",
  "teve-ganhador": "Teve ganhador",
  "sem-ganhador": "Sem ganhador",
};

export const FRASE_SITUACAO: Record<SituacaoConcurso, string> = {
  "acumulou": "Acumulou: ninguém acertou a faixa principal.",
  "teve-ganhador": "Teve ganhador na faixa principal.",
  "sem-ganhador": "Ninguém acertou a faixa principal. Neste concurso, o prêmio não acumula: vai para a faixa seguinte.",
};

// A Quina só paga 2 acertos a partir do concurso 4085. Do 3677 ao 4084 o banco
// guarda a faixa com zeros, como se ninguém tivesse acertado (QN-04 e QN-24).
export const PRIMEIRO_CONCURSO_DUQUE_QUINA = 4085;

// Se essa quantidade de acertos dava prêmio naquele concurso. Só trata o que
// mudou com o tempo; a lista de faixas de hoje está em FAIXAS_PREMIADAS.
export function acertosPremiavamNoConcurso(
  codigoLoteria: string | undefined,
  numero: number,
  acertos: number
): boolean {
  return !(codigoLoteria === "quina" && acertos === 2 && numero < PRIMEIRO_CONCURSO_DUQUE_QUINA);
}

export function faixasDoConcurso<T extends { faixa: number }>(
  codigoLoteria: string,
  numero: number,
  premiacoes: T[]
): T[] {
  if (codigoLoteria !== "quina" || numero >= PRIMEIRO_CONCURSO_DUQUE_QUINA) return premiacoes;
  return premiacoes.filter((p) => p.faixa !== 4);
}

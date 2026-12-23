// Aposta com mais números que a simples (auditoria da Quina, QN-11). Uma aposta
// de n números equivale a C(n, k) apostas simples e pode premiar em várias
// faixas ao mesmo tempo: com h acertos, C(h, j) × C(n - h, k - j) das simples
// têm exatamente j acertos.
import { combinacoes } from "./combinacoes";
import { maxDezenasAposta } from "./format";

// Só a Quina, por enquanto: as outras entram quando o tamanho máximo e as
// faixas forem conferidos na auditoria de cada uma.
const LOTERIAS_COM_APOSTA_MULTIPLA = new Set(["quina"]);

export function maxDezenasConferidor(codigoLoteria: string, qtdAposta: number): number {
  return LOTERIAS_COM_APOSTA_MULTIPLA.has(codigoLoteria)
    ? maxDezenasAposta(codigoLoteria, qtdAposta)
    : qtdAposta;
}

export function apostasSimples(marcados: number, qtdAposta: number): number {
  return Number(combinacoes(marcados, qtdAposta));
}

// Quantas das apostas simples têm exatamente `alvo` acertos.
export function simplesComAcertos(
  marcados: number,
  qtdAposta: number,
  acertos: number,
  alvo: number
): number {
  return Number(combinacoes(acertos, alvo) * combinacoes(marcados - acertos, qtdAposta - alvo));
}

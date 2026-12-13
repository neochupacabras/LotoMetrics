// Régua única de "quão extremo" é um jogo ou um concurso, usada pelos
// Destaques e pelo Índice de Equilíbrio (auditoria da Mega-Sena, MS-14 e
// MS-15, Etapas 3.1 e 3.2).
//
// Antes, as duas ferramentas olhavam a frequência do VALOR EXATO de cada
// característica ("soma 140 saiu em 7,6% do histórico"). Isso não mede se o
// valor é raro: numa característica com muitos valores possíveis (a soma),
// todo valor exato é pouco frequente. Resultado: 100% dos concursos da
// Mega-Sena saíam "resultado incomum", e 84,7% das combinações eram
// "típicas".
//
// Agora a régua é a CAUDA: a fração de todas as combinações possíveis com
// valor tão baixo ou mais baixo (ou tão alto ou mais alto, o lado que for
// menor). Um valor no meio da distribuição tem cauda perto de 50%; um valor
// extremo, perto de 0%. As distribuições são exatas, calculadas pelas regras
// de cada loteria (as mesmas do Analisador).

import { distribuicoesDaLoteria } from "@/lib/analisador";
import {
  ehFibonacci, ehMultiploDe3, ehPrimo, maiorSequenciaConsecutiva,
} from "@/lib/classificacao";

export type Metrica = "pares" | "soma" | "primos" | "fibonacci" | "multiplos3" | "moldura" | "sequencia";

// valor → % das combinações possíveis com esse valor
export type DistribuicoesTipicidade = Partial<Record<Metrica, Map<number, number>>>;

// Cauda de 2,5%: um concurso é "incomum" se alguma característica foi tão
// extrema quanto só 2,5% das combinações possíveis. Medido nos 3.084
// concursos da Mega-Sena: marca ~11% deles (escolha do usuário na Etapa 3.1;
// docs/auditorias/mega-sena/12-correcoes-etapa3-destaques-equilibrio.md).
export const LIMIAR_INCOMUM_PCT = 2.5;

// Faixas da nota do Equilíbrio, calibradas com 40.000 jogos aleatórios de
// cada loteria (docs/auditorias/mega-sena/evidencias/fase2/calib-tipicidade.ts).
// Mega-Sena: 23,8% típico, 49,4% equilibrado, 23,6% razoável, 3,3% atípico;
// nas outras, atípico fica entre 2% e 11%. Aqui (e não em lib/equilibrio.ts)
// para o componente do cliente poder importar sem levar o banco junto.
export const FAIXAS_EQUILIBRIO = { tipico: 80, equilibrado: 65, razoavel: 50 } as const;

export interface ParametrosLoteria {
  codigo: string;
  dezenaMin: number;
  dezenaMax: number;
  gridColunas: number;
  sorteadas: number;
}

const cacheSuperSete: { d?: DistribuicoesTipicidade } = {};

function deRecord(r: Record<number, number>): Map<number, number> {
  return new Map(Object.entries(r).map(([k, v]) => [Number(k), v]));
}

// Super Sete: 7 colunas independentes, cada uma com um dígito de 0 a 9 (pode
// repetir). As características dependem só do multiconjunto de dígitos;
// percorre os C(16, 7) = 11.440 multiconjuntos com o peso 7!/∏(cᵢ!).
function distribuicoesSuperSete(): DistribuicoesTipicidade {
  if (cacheSuperSete.d) return cacheSuperSete.d;
  const fat = [1, 1, 2, 6, 24, 120, 720, 5040];
  const acc: Record<string, Map<number, number>> = {
    pares: new Map(), soma: new Map(), primos: new Map(), fibonacci: new Map(),
    multiplos3: new Map(), sequencia: new Map(),
  };
  const total = 10 ** 7;
  const add = (m: Map<number, number>, v: number, w: number) => m.set(v, (m.get(v) ?? 0) + (100 * w) / total);
  const digitos: number[] = [];
  const percorrer = (de: number) => {
    if (digitos.length === 7) {
      const cont = new Array(10).fill(0);
      for (const d of digitos) cont[d]++;
      const peso = fat[7] / cont.reduce((p, c) => p * fat[c], 1);
      add(acc.pares, digitos.filter((d) => d % 2 === 0).length, peso);
      add(acc.soma, digitos.reduce((a, b) => a + b, 0), peso);
      add(acc.primos, digitos.filter(ehPrimo).length, peso);
      add(acc.fibonacci, digitos.filter(ehFibonacci).length, peso);
      add(acc.multiplos3, digitos.filter(ehMultiploDe3).length, peso);
      add(acc.sequencia, maiorSequenciaConsecutiva(digitos), peso);
      return;
    }
    for (let d = de; d <= 9; d++) { digitos.push(d); percorrer(d); digitos.pop(); }
  };
  percorrer(0);
  cacheSuperSete.d = acc;
  return acc;
}

export function distribuicoesTipicidade(p: ParametrosLoteria): DistribuicoesTipicidade {
  if (p.codigo === "supersete") return distribuicoesSuperSete();
  const d = distribuicoesDaLoteria(p.dezenaMin, p.dezenaMax, p.gridColunas, p.sorteadas);
  const soma = new Map<number, number>();
  for (const [s, n] of d.somas) soma.set(s, (100 * n) / d.totalCombinacoes);
  return {
    pares: deRecord(d.pares),
    soma,
    primos: deRecord(d.primosDist),
    fibonacci: deRecord(d.fibonacciDist),
    multiplos3: deRecord(d.multiplos3Dist),
    moldura: deRecord(d.molduraDist),
    sequencia: deRecord(d.sequencia),
  };
}

export interface Cauda {
  pct: number;              // % das combinações tão extremas quanto o valor, do lado menor
  lado: "baixo" | "alto";   // de que lado o valor está
}

// Cauda de `valor` na distribuição: min(P(X ≤ v), P(X ≥ v)), em %.
export function cauda(dist: Map<number, number>, valor: number): Cauda {
  let ate = 0;
  let desde = 0;
  for (const [v, p] of dist) {
    if (v <= valor) ate += p;
    if (v >= valor) desde += p;
  }
  return ate <= desde ? { pct: ate, lado: "baixo" } : { pct: desde, lado: "alto" };
}

// Pontuação 0–100 do Equilíbrio: cauda de 50% (o meio) ou mais → 100;
// cauda de 0% → 0; linear entre os dois.
export function pontuacaoPorCauda(pctCauda: number): number {
  return Math.max(0, Math.min(100, Math.round(pctCauda * 2)));
}

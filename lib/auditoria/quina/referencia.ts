// Implementação de REFERÊNCIA da matemática da Quina, usada só pelos testes
// da auditoria (docs/auditorias/quina). Escrita a partir das regras oficiais
// (01-ficha-matematica.md), sem importar nada do código auditado. Contagens
// em BigInt (exatas); probabilidades só no fim.

export const N = 80; // universo: 1..80
export const M = 5; // dezenas sorteadas
export const APOSTA_MIN = 5;
export const APOSTA_MAX = 15;
export const FAIXAS = [2, 3, 4, 5] as const;
export const PRECO_ATUAL = 3;
export const UNIVERSO = Array.from({ length: N }, (_, i) => i + 1);

export function comb(n: number, k: number): bigint {
  if (!Number.isInteger(n) || !Number.isInteger(k) || k < 0 || k > n) return BigInt(0);
  let r = BigInt(1);
  const kk = Math.min(k, n - k);
  for (let i = 1; i <= kk; i++) r = (r * BigInt(n - kk + i)) / BigInt(i);
  return r;
}

export const TOTAL_COMBINACOES = comb(N, M); // 24.040.016

// P(K = k) para uma aposta de b números: hipergeométrica (população 80,
// 5 sorteadas, amostra b).
export function favoraveis(b: number, k: number): bigint {
  return comb(M, k) * comb(N - M, b - k);
}
export function probAcertos(b: number, k: number): number {
  return Number(favoraveis(b, k)) / Number(comb(N, b));
}

// Quantidade de elementos de uma categoria com K dezenas num sorteio de 5.
export function probCategoria(K: number, x: number): number {
  return Number(comb(K, x) * comb(N - K, M - x)) / Number(TOTAL_COMBINACOES);
}

// Conjuntos definidos pelas regras, listados à mão.
export const PARES = UNIVERSO.filter((d) => d % 2 === 0);
export const PRIMOS = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79];
export const FIBONACCI = [1, 2, 3, 5, 8, 13, 21, 34, 55];
export const MULTIPLOS_3 = UNIVERSO.filter((d) => d % 3 === 0);

// Moldura do volante oficial: 8 linhas × 10 colunas, 32 dezenas.
export const MOLDURA = [
  1, 2, 3, 4, 5, 6, 7, 8, 9, 10,
  11, 20, 21, 30, 31, 40, 41, 50, 51, 60, 61, 70,
  71, 72, 73, 74, 75, 76, 77, 78, 79, 80,
];

// Tabela oficial da Caixa ("1 em N"), lida em 22/12/2026. Índice = b − 5.
export const TABELA_CAIXA_1_EM: Record<number, number[]> = {
  5: [24040016, 4006669, 1144763, 429286, 190794, 95396, 52035, 30354, 18679, 12008, 8005],
  4: [64106, 21658, 9409, 4770, 2687, 1635, 1056, 714, 502, 364, 271],
  3: [866, 445, 261, 168, 115, 82, 62, 48, 38, 31, 25],
  2: [36, 25, 18, 14, 12, 9, 8, 7, 6, 5.8, 5.2],
};
// Preços oficiais (C(b,5) × R$ 3,00), mesma página.
export const PRECOS_CAIXA = [3, 18, 63, 168, 378, 756, 1386, 2376, 3861, 6006, 9009];

// Preço da aposta simples (ficha 4.1). Antes do 2057 é desconhecido. O
// reajuste para R$ 0,75 caiu no 2508 ou no 2509, por isso o 2508 fica fora.
export const FRONTEIRAS_PRECO: [concurso: number, preco: number][] = [
  [2057, 0.5], [2507, 0.5],
  [2509, 0.75], [3485, 0.75],
  [3486, 1], [3795, 1],
  [3796, 1.5], [5118, 1.5],
  [5119, 2], [6137, 2],
  [6138, 2.5], [6769, 2.5],
  [6770, 3], [7172, 3],
  [7173, 2.5], // Quina Friday
  [7174, 3], [7192, 3],
];

// O duque passou a ser premiado no concurso 4085 (16/05/2016).
export const PRIMEIRO_CONCURSO_COM_DUQUE = 4085;

// Percorre as 24.040.016 combinações.
export function paraCadaCombinacao(fn: (a: number, b: number, c: number, d: number, e: number) => void): number {
  let n = 0;
  for (let a = 1; a <= 76; a++)
    for (let b = a + 1; b <= 77; b++)
      for (let c = b + 1; c <= 78; c++)
        for (let d = c + 1; d <= 79; d++)
          for (let e = d + 1; e <= 80; e++) {
            fn(a, b, c, d, e);
            n++;
          }
  return n;
}

// Contagem por soma e por maior sequência de consecutivos (uma vez só).
let cache: { somas: number[]; corridas: number[]; total: number } | null = null;
export function distribuicoesEnumeradas() {
  if (cache) return cache;
  const somas = new Array<number>(401).fill(0);
  const corridas = new Array<number>(6).fill(0);
  const total = paraCadaCombinacao((a, b, c, d, e) => {
    somas[a + b + c + d + e]++;
    let atual = b === a + 1 ? 2 : 1;
    let melhor = atual;
    atual = c === b + 1 ? atual + 1 : 1;
    if (atual > melhor) melhor = atual;
    atual = d === c + 1 ? atual + 1 : 1;
    if (atual > melhor) melhor = atual;
    atual = e === d + 1 ? atual + 1 : 1;
    if (atual > melhor) melhor = atual;
    corridas[melhor]++;
  });
  cache = { somas, corridas, total };
  return cache;
}

export function acertos(jogo: number[], sorteio: number[]): number {
  const s = new Set(sorteio);
  return jogo.filter((d) => s.has(d)).length;
}

export function jogoValido(jogo: number[], tamanho: number): boolean {
  return (
    jogo.length === tamanho &&
    new Set(jogo).size === tamanho &&
    jogo.every((d) => Number.isInteger(d) && d >= 1 && d <= N)
  );
}

// Garantia "k se k": todo k-subconjunto do pool está em algum jogo.
// Enumeração recursiva própria, independente de lib/fechamento.
export function cobreTodos(pool: number[], jogos: number[][], k: number): boolean {
  const conjuntos = jogos.map((j) => new Set(j));
  const escolhidos: number[] = [];
  const percorrer = (inicio: number): boolean => {
    if (escolhidos.length === k) return conjuntos.some((c) => escolhidos.every((d) => c.has(d)));
    for (let i = inicio; i <= pool.length - (k - escolhidos.length); i++) {
      escolhidos.push(pool[i]);
      const ok = percorrer(i + 1);
      escolhidos.pop();
      if (!ok) return false;
    }
    return true;
  };
  return percorrer(0);
}

// Cota inferior de Schönheim: cobrir t-subconjuntos de v pontos com blocos K.
export function schonheim(v: number, K: number, t: number): number {
  let L = 1;
  for (let i = t - 1; i >= 0; i--) L = Math.ceil(((v - i) / (K - i)) * L);
  return L;
}

// Qui-quadrado das frequências em `n` jogos de 5 (79 graus de liberdade).
// Limiar usado nos testes: 121 (p ≈ 0,002).
export const LIMIAR_QUI2 = 121;
export function quiQuadradoFrequencias(freq: number[], n: number): number {
  const p = M / N;
  let x2 = 0;
  for (let d = 1; d <= N; d++) x2 += (freq[d] - n * p) ** 2 / (n * p * (1 - p));
  return (x2 * (N - 1)) / N;
}

// Embaralhamento de Fisher-Yates (sort com Math.random é enviesado).
export function sortear(qtd: number, de: number[] = UNIVERSO): number[] {
  const a = [...de];
  for (let i = 0; i < qtd; i++) {
    const j = i + Math.floor(Math.random() * (a.length - i));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a.slice(0, qtd).sort((x, y) => x - y);
}

export interface ConcursoReal {
  numero: number;
  data: string;
  arrecadacao: number;
  dezenas: number[];
  faixas: { faixa: number; descricaoFaixa: string; qtdGanhadores: number; valorPremio: number }[];
}
const real = (
  numero: number, data: string, arrecadacao: number, dezenas: number[], pf: [number, number][]
): ConcursoReal => ({
  numero, data, arrecadacao, dezenas,
  faixas: pf.map(([qtdGanhadores, valorPremio], i) => ({
    faixa: i + 1, descricaoFaixa: `${5 - i} acertos`, qtdGanhadores, valorPremio,
  })),
});

// Concursos reais, lidos do banco de produção na Fase 2.
export const C7170 = real(7170, "2026-11-17", 11010861, [3, 7, 11, 19, 53], [[1, 14511338.5], [228, 2220.5], [10665, 45.21], [164957, 2.92]]);
export const C7192 = real(7192, "2026-12-21", 7538172, [5, 23, 24, 53, 59], [[0, 0], [56, 5891.09], [3932, 79.9], [89023, 3.52]]);
// Último concurso sem duque: a faixa 4 está gravada com 0 ganhadores e R$ 0.
export const C4084 = real(4084, "2016-05-14", 5360653.5, [12, 26, 67, 71, 78], [[0, 0], [40, 10166.64], [2564, 226.58], [0, 0]]);
export const C4085 = real(4085, "2016-05-16", 5350636.5, [10, 28, 57, 75, 80], [[1, 1137600.47], [60, 5141.48], [4431, 104.69], [107722, 2.36]]);

// Módulo de análise estatística de combinações para o analisador interativo.
//
// Todas as distribuições são calculadas aqui, de forma exata, a partir das
// regras de cada loteria (faixa de dezenas, quantas são sorteadas e grade do
// volante) — nenhuma é digitada à mão:
//   - pares, primos, Fibonacci, múltiplos de 3 e moldura: hipergeométrica;
//   - maior sequência de dezenas seguidas: contagem por programação dinâmica;
//   - soma: contagem por programação dinâmica.
//
// Histórico: as tabelas digitadas tinham as pontas erradas (Lotofácil LF-03,
// Mega-Sena MS-01 e MS-22); a soma era exibida como "% das combinações" a
// partir de uma "centralidade" (LF-16, MS-02); e as tabelas por amostragem
// das outras 7 loterias estavam em fração, não em %, e marcavam como "Raro"
// qualquer jogo (auditoria da Mega-Sena, MS-41). A correção da Lotofácil foi
// feita só para ela; esta versão vale para todas.

// ─── Tipos exportados ────────────────────────────────────────────────────────

export type LabelTipicidade = "Muito comum" | "Comum" | "Incomum" | "Raro";

export interface MetricaAnalisador {
  pct: number;       // % de todas as combinações possíveis com esse valor
  label: LabelTipicidade;
}

export interface ResultadoAnalisador {
  temDistribuicaoCalibrada: boolean;
  // pct = % das combinações com soma na mesma faixa (faixaInicio–faixaFim).
  // A largura da faixa acompanha a dispersão da soma em cada loteria (10 na
  // Lotofácil, 20 na Mega-Sena; ver larguraFaixaSoma).
  soma: { valor: number; percentil: number; faixaInicio?: number; faixaFim?: number } & MetricaAnalisador;
  parImpar: { pares: number; impares: number } & MetricaAnalisador;
  sequencias: { maior: number } & MetricaAnalisador;
  molduraCentro: { moldura: number; centro: number } & MetricaAnalisador;
  primos: { qtd: number } & MetricaAnalisador;
  fibonacci: { qtd: number } & MetricaAnalisador;
  multiplos3: { qtd: number } & MetricaAnalisador;
  tipicas: number;  // quantas métricas são "Muito comum" ou "Comum"
}

// ─── Combinatória ────────────────────────────────────────────────────────────

function combinacoes(n: number, k: number): number {
  if (k < 0 || k > n) return 0;
  const kk = Math.min(k, n - k);
  let r = 1;
  for (let i = 0; i < kk; i++) r = (r * (n - i)) / (i + 1);
  return r;
}

// % de combinações com exatamente x elementos de uma categoria de K dezenas.
function distHipergeometrica(universo: number, tamanhoCategoria: number, sorteadas: number): Record<number, number> {
  const total = combinacoes(universo, sorteadas);
  const dist: Record<number, number> = {};
  for (let x = 0; x <= sorteadas; x++) {
    const c = combinacoes(tamanhoCategoria, x) * combinacoes(universo - tamanhoCategoria, sorteadas - x);
    if (c > 0) dist[x] = (100 * c) / total;
  }
  return dist;
}

// Quantas combinações de `sorteadas` dezenas entre min e max têm cada soma.
export function contagemPorSoma(min: number, max: number, sorteadas: number): Map<number, number> {
  const somaMax = Array.from({ length: sorteadas }, (_, i) => max - i).reduce((a, b) => a + b, 0);
  const tabela: number[][] = Array.from({ length: sorteadas + 1 }, () => new Array(somaMax + 1).fill(0));
  tabela[0][0] = 1;
  for (let d = min; d <= max; d++) {
    for (let k = sorteadas; k >= 1; k--) {
      for (let s = somaMax; s >= d; s--) tabela[k][s] += tabela[k - 1][s - d];
    }
  }
  const resultado = new Map<number, number>();
  tabela[sorteadas].forEach((c, s) => { if (c > 0) resultado.set(s, c); });
  return resultado;
}

// Quantas combinações de k dezenas entre n posições seguidas têm todas as
// sequências com no máximo `limite` dezenas (cadeias binárias de tamanho n
// com k uns e nenhum bloco de uns maior que `limite`).
function contagemSequenciaAte(n: number, k: number, limite: number): number {
  // f[j][c]: j dezenas usadas, terminando com um bloco de c dezenas seguidas.
  let f: number[][] = Array.from({ length: k + 1 }, () => new Array(limite + 1).fill(0));
  f[0][0] = 1;
  for (let pos = 0; pos < n; pos++) {
    const g: number[][] = Array.from({ length: k + 1 }, () => new Array(limite + 1).fill(0));
    for (let j = 0; j <= k; j++) {
      for (let c = 0; c <= limite; c++) {
        const v = f[j][c];
        if (v === 0) continue;
        g[j][0] += v; // posição não escolhida
        if (j < k && c < limite) g[j + 1][c + 1] += v; // posição escolhida
      }
    }
    f = g;
  }
  return f[k].reduce((a, b) => a + b, 0);
}

// % de combinações por tamanho da maior sequência de dezenas seguidas.
function distMaiorSequencia(universo: number, sorteadas: number): Record<number, number> {
  const total = combinacoes(universo, sorteadas);
  const dist: Record<number, number> = {};
  let anterior = 0;
  for (let r = 1; r <= sorteadas; r++) {
    const ate = contagemSequenciaAte(universo, sorteadas, r);
    if (ate - anterior > 0) dist[r] = (100 * (ate - anterior)) / total;
    anterior = ate;
  }
  return dist;
}

// Largura da faixa de soma: a mais próxima de ~0,55 desvio-padrão entre
// 10, 20, 25, 50 e 100. Com uma faixa de 10 fixa, a soma mais comum da
// Mega-Sena (180–189, 9,55%) apareceria como "Incomum"; com 20, a faixa
// mais comum tem ~19%. A Lotofácil continua com 10 (LF-16).
export function larguraFaixaSoma(universo: number, sorteadas: number): number {
  const variancia = (sorteadas * (universo * universo - 1) * (universo - sorteadas)) / (12 * (universo - 1));
  const alvo = 0.55 * Math.sqrt(Math.max(variancia, 0));
  const opcoes = [10, 20, 25, 50, 100];
  return opcoes.reduce((melhor, o) => (Math.abs(o - alvo) < Math.abs(melhor - alvo) ? o : melhor));
}

// ─── Conjuntos de dezenas ───────────────────────────────────────────────────

function gerarPrimos(min: number, max: number): Set<number> {
  const sieve = new Array(max + 1).fill(true);
  sieve[0] = sieve[1] = false;
  for (let i = 2; i <= Math.sqrt(max); i++) {
    if (sieve[i]) for (let j = i * i; j <= max; j += i) sieve[j] = false;
  }
  return new Set(Array.from({ length: max - min + 1 }, (_, i) => i + min).filter(n => n >= 2 && sieve[n]));
}

function gerarFibonacci(min: number, max: number): Set<number> {
  const fibs = new Set<number>();
  let a = 1, b = 1;
  while (a <= max) { if (a >= min) fibs.add(a); [a, b] = [b, a + b]; }
  return fibs;
}

function gerarMultiplos3(min: number, max: number): Set<number> {
  const s = new Set<number>();
  for (let i = min; i <= max; i++) if (i !== 0 && i % 3 === 0) s.add(i);
  return s;
}

function gerarPares(min: number, max: number): Set<number> {
  const s = new Set<number>();
  for (let i = min; i <= max; i++) if (i % 2 === 0) s.add(i);
  return s;
}

// Moldura = primeira e última linha e primeira e última coluna da grade.
// A grade vem do banco (grid_colunas). Mega-Sena: 6 linhas × 10 colunas,
// como o volante oficial (MS-06).
function gerarMoldura(min: number, max: number, gridColunas: number): Set<number> {
  const s = new Set<number>();
  const total = max - min + 1;
  const linhas = Math.ceil(total / gridColunas);
  for (let d = min; d <= max; d++) {
    const pos = d - min;
    const linha = Math.floor(pos / gridColunas) + 1;
    const coluna = (pos % gridColunas) + 1;
    if (linha === 1 || linha === linhas || coluna === 1 || coluna === gridColunas) s.add(d);
  }
  return s;
}

// ─── Distribuições por loteria (calculadas uma vez e guardadas) ─────────────

interface Distribuicoes {
  primos: Set<number>;
  fibonacci: Set<number>;
  multiplos3: Set<number>;
  moldura: Set<number>;
  pares: Record<number, number>;
  sequencia: Record<number, number>;
  molduraDist: Record<number, number>;
  primosDist: Record<number, number>;
  fibonacciDist: Record<number, number>;
  multiplos3Dist: Record<number, number>;
  somas: Map<number, number>;
  cdfSoma: Map<number, number>; // % acumulado de combinações com soma ≤ s
  totalCombinacoes: number;
  larguraFaixa: number;
}

const cache = new Map<string, Distribuicoes>();

export function distribuicoesDaLoteria(
  dezenaMin: number,
  dezenaMax: number,
  gridColunas: number,
  sorteadas: number
): Distribuicoes {
  const chave = `${dezenaMin}-${dezenaMax}-${gridColunas}-${sorteadas}`;
  const existente = cache.get(chave);
  if (existente) return existente;

  const universo = dezenaMax - dezenaMin + 1;
  const primos = gerarPrimos(dezenaMin, dezenaMax);
  const fibonacci = gerarFibonacci(dezenaMin, dezenaMax);
  const multiplos3 = gerarMultiplos3(dezenaMin, dezenaMax);
  const moldura = gerarMoldura(dezenaMin, dezenaMax, gridColunas);
  const somas = contagemPorSoma(dezenaMin, dezenaMax, sorteadas);
  const totalCombinacoes = combinacoes(universo, sorteadas);

  const cdfSoma = new Map<number, number>();
  let acumulado = 0;
  for (const s of [...somas.keys()].sort((a, b) => a - b)) {
    acumulado += somas.get(s)!;
    cdfSoma.set(s, (100 * acumulado) / totalCombinacoes);
  }

  const d: Distribuicoes = {
    primos,
    fibonacci,
    multiplos3,
    moldura,
    pares: distHipergeometrica(universo, gerarPares(dezenaMin, dezenaMax).size, sorteadas),
    sequencia: distMaiorSequencia(universo, sorteadas),
    molduraDist: distHipergeometrica(universo, moldura.size, sorteadas),
    primosDist: distHipergeometrica(universo, primos.size, sorteadas),
    fibonacciDist: distHipergeometrica(universo, fibonacci.size, sorteadas),
    multiplos3Dist: distHipergeometrica(universo, multiplos3.size, sorteadas),
    somas,
    cdfSoma,
    totalCombinacoes,
    larguraFaixa: larguraFaixaSoma(universo, sorteadas),
  };
  cache.set(chave, d);
  return d;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function label(pct: number): LabelTipicidade {
  if (pct >= 20) return "Muito comum";
  if (pct >= 10) return "Comum";
  if (pct >= 3)  return "Incomum";
  return "Raro";
}

function maiorSeq(dezenas: number[]): number {
  if (dezenas.length === 0) return 0;
  const s = [...dezenas].sort((a, b) => a - b);
  let maior = 1, atual = 1;
  for (let i = 1; i < s.length; i++) {
    if (s[i] === s[i - 1] + 1) { atual++; if (atual > maior) maior = atual; }
    else atual = 1;
  }
  return maior;
}

function pctDist(dist: Record<number, number>, chave: number): number {
  return dist[chave] ?? 0;
}

function metrica(pct: number): MetricaAnalisador {
  return { pct, label: label(pct) };
}

// ─── Função principal ─────────────────────────────────────────────────────────

// `qtdDezenasSorteadas`: quando informado, só analisa jogos desse tamanho —
// as distribuições descrevem sorteios de exatamente essa quantidade, então
// um jogo incompleto ou maior não pode ser comparado com elas (LF-17). Sem
// ele, usa o tamanho do próprio jogo.
// `codigoLoteria` não muda o cálculo (tudo sai da faixa, da grade e da
// quantidade sorteada); fica na assinatura por compatibilidade.
export function analisar(
  dezenas: number[],
  codigoLoteria: string,
  dezenaMin = 1,
  dezenaMax = 25,
  gridColunas = 5,
  qtdDezenasSorteadas?: number
): ResultadoAnalisador | null {
  void codigoLoteria;
  if (dezenas.length === 0) return null;
  if (qtdDezenasSorteadas !== undefined && dezenas.length !== qtdDezenasSorteadas) return null;
  const sorteadas = qtdDezenasSorteadas ?? dezenas.length;
  if (sorteadas > dezenaMax - dezenaMin + 1) return null;

  const d = distribuicoesDaLoteria(dezenaMin, dezenaMax, gridColunas, sorteadas);

  const soma = dezenas.reduce((a, b) => a + b, 0);
  const pares = dezenas.filter(x => x % 2 === 0).length;
  const impares = dezenas.length - pares;
  const maior = maiorSeq(dezenas);
  const qtdMoldura = dezenas.filter(x => d.moldura.has(x)).length;
  const qtdCentro = dezenas.length - qtdMoldura;
  const qtdPrimos = dezenas.filter(x => d.primos.has(x)).length;
  const qtdFib = dezenas.filter(x => d.fibonacci.has(x)).length;
  const qtdM3 = dezenas.filter(x => d.multiplos3.has(x)).length;

  // Percentil: % das combinações com soma igual ou menor.
  let percentil = 0;
  for (const [s, p] of d.cdfSoma) {
    if (s > soma) break;
    percentil = p;
  }

  const faixaInicio = Math.floor(soma / d.larguraFaixa) * d.larguraFaixa;
  const faixaFim = faixaInicio + d.larguraFaixa - 1;
  let naFaixa = 0;
  for (let s = faixaInicio; s <= faixaFim; s++) naFaixa += d.somas.get(s) ?? 0;
  const somaPct = (100 * naFaixa) / d.totalCombinacoes;

  const resultado = {
    // A tela mostra só somas possíveis: "15 a 24", não "0 a 24" (Quina, QN-27).
    soma: {
      valor: soma,
      percentil,
      faixaInicio: Math.max(faixaInicio, Math.min(...d.somas.keys())),
      faixaFim: Math.min(faixaFim, Math.max(...d.somas.keys())),
      ...metrica(somaPct),
    },
    parImpar: { pares, impares, ...metrica(pctDist(d.pares, pares)) },
    sequencias: { maior, ...metrica(pctDist(d.sequencia, maior)) },
    molduraCentro: { moldura: qtdMoldura, centro: qtdCentro, ...metrica(pctDist(d.molduraDist, qtdMoldura)) },
    primos: { qtd: qtdPrimos, ...metrica(pctDist(d.primosDist, qtdPrimos)) },
    fibonacci: { qtd: qtdFib, ...metrica(pctDist(d.fibonacciDist, qtdFib)) },
    multiplos3: { qtd: qtdM3, ...metrica(pctDist(d.multiplos3Dist, qtdM3)) },
  };
  const tipicas = [
    resultado.soma, resultado.parImpar, resultado.sequencias, resultado.molduraCentro,
    resultado.primos, resultado.fibonacci, resultado.multiplos3,
  ].filter(m => m.label === "Muito comum" || m.label === "Comum").length;

  return { ...resultado, tipicas, temDistribuicaoCalibrada: true };
}

// Fechamentos garantidos.
//
// Conceito: o apostador escolhe um "pool" de b dezenas (b > tamanho mínimo
// do jogo, ex: 18 na Lotofácil). Em vez de apostar todas as combinações
// possíveis desse pool (caro), geramos um conjunto menor de jogos que
// ainda GARANTE matematicamente: se pelo menos k das dezenas sorteadas
// estiverem dentro do pool escolhido, pelo menos um dos jogos gerados vai
// acertar pelo menos k pontos.
//
// Importante: a garantia é CONDICIONAL. Ela não aumenta a chance de as
// suas dezenas serem sorteadas — só garante que, SE o necessário sair,
// você não "desperdiça" esse acerto por causa de como os números foram
// distribuídos entre os jogos.
//
// Toda construção aqui é verificada por força bruta antes de ser
// considerada válida (ver `verificarGarantia`). Nada é rotulado como
// garantido sem essa checagem ter passado.

export interface ResultadoFechamento {
  tickets: number[][];
  totalTickets: number;
  poolTamanho: number;
  tamanhoJogo: number;
  pontosGarantidos: number;
  garantiaVerificada: boolean;
}

function combinacoes<T>(itens: T[], k: number): T[][] {
  const resultado: T[][] = [];
  const atual: T[] = [];
  function backtrack(inicio: number) {
    if (atual.length === k) {
      resultado.push([...atual]);
      return;
    }
    for (let i = inicio; i < itens.length; i++) {
      atual.push(itens[i]);
      backtrack(i + 1);
      atual.pop();
    }
  }
  backtrack(0);
  return resultado;
}

function maskDeIndices(indices: number[]): number {
  let mask = 0;
  for (const i of indices) mask |= 1 << i;
  return mask;
}

// ------------------------------------------------------------------
// Fechamento COMPLETO: todas as combinações de `tamanhoJogo` dentro do
// pool. Garante o ponto máximo (m) se todas as m dezenas sorteadas
// estiverem no pool — correto por definição (não precisa de verificação
// extra, é a enumeração completa).
// ------------------------------------------------------------------
export function gerarFechamentoCompleto(
  pool: number[],
  tamanhoJogo: number
): ResultadoFechamento {
  const poolOrdenado = [...pool].sort((a, b) => a - b);
  const tickets = combinacoes(poolOrdenado, tamanhoJogo);
  return {
    tickets,
    totalTickets: tickets.length,
    poolTamanho: pool.length,
    tamanhoJogo,
    pontosGarantidos: tamanhoJogo,
    garantiaVerificada: true,
  };
}

// ------------------------------------------------------------------
// Fechamento REDUZIDO: cobertura gulosa + verificação por força bruta.
// Pode gerar menos jogos que o completo, garantindo uma faixa de pontos
// menor que o máximo (k < tamanhoJogo).
//
// Roda duas construções e fica com a que der MENOS jogos (auditoria da
// Mega-Sena, MS-20, Etapa 3.5):
// - "por semente" (a original): parte de um k-subconjunto descoberto e
//   completa o jogo com as dezenas mais frequentes entre os descobertos;
// - "gulosa completa": a cada passo escolhe, entre TODOS os jogos possíveis
//   do pool, o que cobre mais k-subconjuntos ainda descobertos (avaliação
//   preguiçosa com heap) e no fim descarta jogos redundantes.
// Na Mega-Sena, 12 dezenas garantindo a quina caem de 226 para 174 jogos e
// 16/5 de 1.420 para 840. Nenhuma das duas é ótima: o mínimo conhecido
// para 12/5 é 132 (sistema de Steiner S(5,6,12)); a tela diz isso.
// ------------------------------------------------------------------
function coberturaPorSemente(b: number, tamanhoJogo: number, k: number): number[][] {
  const indicesLocais = Array.from({ length: b }, (_, i) => i);
  // Todos os k-subconjuntos (em índices locais) que precisam ser cobertos.
  const todosKSubsets = combinacoes(indicesLocais, k);
  const uncovered = new Map<number, number[]>(); // mask -> indices
  for (const sub of todosKSubsets) {
    uncovered.set(maskDeIndices(sub), sub);
  }

  const ticketsIndices: number[][] = [];
  const LIMITE_AMOSTRA_FREQUENCIA = 3000;

  while (uncovered.size > 0) {
    // Semente: primeiro k-subconjunto ainda descoberto.
    const [, semente] = uncovered.entries().next().value as [number, number[]];
    const ticketSet = new Set<number>(semente);

    // Frequência de cada índice restante entre os k-subconjuntos ainda
    // descobertos — heurística para completar o ticket priorizando
    // índices que ajudam a cobrir mais coisas de uma vez. Quando o
    // conjunto de descobertos é grande, usa uma amostra em vez de
    // escanear tudo — o resultado final continua 100% correto de
    // qualquer forma (é só uma heurística de escolha, a cobertura real é
    // recalculada e a garantia é sempre verificada por força bruta no
    // final), só muda quantos jogos saem no total.
    const frequencia = new Map<number, number>();
    let contados = 0;
    for (const sub of uncovered.values()) {
      if (contados >= LIMITE_AMOSTRA_FREQUENCIA) break;
      for (const idx of sub) {
        if (!ticketSet.has(idx)) {
          frequencia.set(idx, (frequencia.get(idx) ?? 0) + 1);
        }
      }
      contados++;
    }

    const restantesOrdenados = indicesLocais
      .filter((i) => !ticketSet.has(i))
      .sort((a, c) => (frequencia.get(c) ?? 0) - (frequencia.get(a) ?? 0));

    for (const idx of restantesOrdenados) {
      if (ticketSet.size >= tamanhoJogo) break;
      ticketSet.add(idx);
    }

    const ticketFinal = Array.from(ticketSet);
    ticketsIndices.push(ticketFinal);

    // Remove de `uncovered` todo k-subconjunto contido neste ticket.
    const subsetsDoTicket = combinacoes(ticketFinal, k);
    for (const sub of subsetsDoTicket) {
      uncovered.delete(maskDeIndices(sub));
    }
  }

  return ticketsIndices;
}

const LIMITE_GULOSA_COMPLETA = 1_200_000;

function binomialExato(n: number, k: number): number {
  let r = 1;
  for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i;
  return Math.round(r);
}

function indicesDaMascara(mask: number): number[] {
  const r: number[] = [];
  for (let i = 0; mask; i++, mask >>>= 1) if (mask & 1) r.push(i);
  return r;
}

function coberturaGulosaCompleta(b: number, tamanhoJogo: number, k: number): number[][] {
  const indices = Array.from({ length: b }, (_, i) => i);
  const kSubs = combinacoes(indices, k).map(maskDeIndices);
  const idDoSub = new Map<number, number>(kSubs.map((m, i) => [m, i]));
  const coberto = new Uint8Array(kSubs.length);
  let faltam = kSubs.length;

  const candidatos = combinacoes(indices, tamanhoJogo).map(maskDeIndices);
  const subsDe = (m: number) => combinacoes(indicesDaMascara(m), k).map((s) => idDoSub.get(maskDeIndices(s))!);
  const cacheSubs = new Map<number, number[]>();
  const subs = (c: number) => {
    let r = cacheSubs.get(c);
    if (!r) { r = subsDe(candidatos[c]); cacheSubs.set(c, r); }
    return r;
  };

  // Max-heap de [ganho (possivelmente desatualizado), candidato]; no empate,
  // o candidato de menor índice (ordem lexicográfica), que dá menos jogos.
  const inicial = combinacoes(Array.from({ length: tamanhoJogo }, (_, i) => i), k).length;
  const heap: [number, number][] = candidatos.map((_, c) => [inicial, c]);
  const maior = (a: [number, number], b: [number, number]) => a[0] > b[0] || (a[0] === b[0] && a[1] < b[1]);
  const subir = (i: number) => {
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (!maior(heap[i], heap[p])) break;
      [heap[p], heap[i]] = [heap[i], heap[p]];
      i = p;
    }
  };
  const descer = (i: number) => {
    for (;;) {
      const l = 2 * i + 1, r = l + 1;
      let m = i;
      if (l < heap.length && maior(heap[l], heap[m])) m = l;
      if (r < heap.length && maior(heap[r], heap[m])) m = r;
      if (m === i) break;
      [heap[m], heap[i]] = [heap[i], heap[m]];
      i = m;
    }
  };
  const tirarTopo = () => {
    const topo = heap[0];
    const ultimo = heap.pop()!;
    if (heap.length) { heap[0] = ultimo; descer(0); }
    return topo;
  };

  const escolhidos: number[] = [];
  while (faltam > 0 && heap.length) {
    const [, c] = tirarTopo();
    const ganho = subs(c).reduce((g, x) => g + (coberto[x] ? 0 : 1), 0);
    if (ganho === 0) continue;
    // Ganho atualizado ainda é o maior? (os ganhos só diminuem)
    if (heap.length && maior(heap[0], [ganho, c])) {
      heap.push([ganho, c]);
      subir(heap.length - 1);
      continue;
    }
    escolhidos.push(c);
    for (const x of subs(c)) if (!coberto[x]) { coberto[x] = 1; faltam--; }
  }

  // Poda: descarta jogos cujos k-subconjuntos estão todos em outros jogos.
  const vezes = new Uint16Array(kSubs.length);
  for (const c of escolhidos) for (const x of subs(c)) vezes[x]++;
  const finais: number[] = [];
  for (let i = escolhidos.length - 1; i >= 0; i--) {
    const s = subs(escolhidos[i]);
    if (s.every((x) => vezes[x] > 1)) for (const x of s) vezes[x]--;
    else finais.push(escolhidos[i]);
  }
  return finais.reverse().map((c) => indicesDaMascara(candidatos[c]));
}

export function gerarFechamentoReduzido(
  pool: number[],
  tamanhoJogo: number,
  k: number
): ResultadoFechamento {
  const poolOrdenado = [...pool].sort((a, b) => a - b);
  const b = poolOrdenado.length;

  const porSemente = coberturaPorSemente(b, tamanhoJogo, k);
  // A gulosa completa guarda, para cada jogo possível do pool, os
  // k-subconjuntos que ele cobre: só roda quando isso cabe (até ~1,2 milhão
  // de pares, ~0,7 s no pior caso, Lotofácil com 18 dezenas). Ficam de
  // fora a Lotofácil com 19 e 20 dezenas (1,8 a 21 milhões; 3 a 12 s),
  // que segue só com a construção por semente.
  const custo = binomialExato(b, tamanhoJogo) * binomialExato(tamanhoJogo, k);
  const gulosa = custo <= LIMITE_GULOSA_COMPLETA ? coberturaGulosaCompleta(b, tamanhoJogo, k) : null;
  const ticketsIndices = gulosa && gulosa.length < porSemente.length ? gulosa : porSemente;

  const tickets = ticketsIndices.map((indices) =>
    indices.map((i) => poolOrdenado[i]).sort((a, c) => a - c)
  );

  const garantiaVerificada = verificarGarantia(poolOrdenado, tickets, tamanhoJogo, k);

  return {
    tickets,
    totalTickets: tickets.length,
    poolTamanho: pool.length,
    tamanhoJogo,
    pontosGarantidos: k,
    garantiaVerificada,
  };
}

// ------------------------------------------------------------------
// Verificação por força bruta: para TODO k-subconjunto do pool, confere
// se existe pelo menos um ticket que o contém inteiramente. Só retorna
// true se a garantia vale para os 100% dos casos possíveis — não é uma
// amostragem, é exaustivo.
// ------------------------------------------------------------------
export function verificarGarantia(
  pool: number[],
  tickets: number[][],
  tamanhoJogo: number,
  k: number
): boolean {
  const poolOrdenado = [...pool].sort((a, b) => a - b);
  const indiceDe = new Map<number, number>(poolOrdenado.map((d, i) => [d, i]));

  const ticketMasks = tickets.map((t) =>
    t.reduce((mask, d) => mask | (1 << (indiceDe.get(d) ?? -1)), 0)
  );

  const indicesLocais = poolOrdenado.map((_, i) => i);
  const todosKSubsets = combinacoes(indicesLocais, k);

  for (const sub of todosKSubsets) {
    const subMask = maskDeIndices(sub);
    const coberto = ticketMasks.some((tm) => (tm & subMask) === subMask);
    if (!coberto) return false;
  }
  return true;
}

// ------------------------------------------------------------------
// Cota inferior de Schönheim: nenhum fechamento de jogos de `tamanhoJogo`
// dezenas que garanta `k` pontos num pool de `tamanhoPool` dezenas pode ter
// menos jogos que isto. L(v, m, k) = ⌈v/m · L(v−1, m−1, k−1)⌉, L(·,·,0) = 1.
// Serve para dizer ao usuário o quanto o fechamento gerado pode estar acima
// do mínimo (MS-20): o algoritmo é guloso e não garante o menor número.
// ------------------------------------------------------------------
export function cotaSchonheim(tamanhoPool: number, tamanhoJogo: number, k: number): number {
  if (k <= 0) return 1;
  return Math.ceil((tamanhoPool / tamanhoJogo) * cotaSchonheim(tamanhoPool - 1, tamanhoJogo - 1, k - 1));
}

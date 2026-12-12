// Cálculo de probabilidades combinatórias (hipergeométrica) para as
// faixas de premiação. Matemática pura, sem dependência de banco —
// só depende das regras da loteria (n, m) e do tamanho da aposta (b).

export function binomial(n: number, k: number): number {
  if (k < 0 || k > n) return 0;
  k = Math.min(k, n - k);
  let resultado = 1;
  for (let i = 0; i < k; i++) {
    resultado = (resultado * (n - i)) / (i + 1);
  }
  return Math.round(resultado);
}

export interface FaixaProbabilidade {
  acertos: number;
  combinacoesFavoraveis: number;
  totalCombinacoes: number;
  probabilidade: number; // 0..1
  umEm: number; // 1 / probabilidade, arredondado
}

// n = tamanho do universo de dezenas da loteria (dezena_max - dezena_min + 1
//     — NÃO é só dezena_max: só coincide com dezena_max quando a loteria
//     começa em 1, o que não vale pra Lotomania, que vai de 0 a 99)
// m = quantas dezenas a loteria sorteia
// b = quantas dezenas o apostador escolheu (>= m para apostas estendidas)
export function calcularProbabilidades(
  n: number,
  m: number,
  b: number,
  faixasPremiadas: number[]
): FaixaProbabilidade[] {
  const totalCombinacoes = binomial(n, b);
  return faixasPremiadas
    .filter((k) => k <= b && k <= m && b - k <= n - m)
    .map((k) => {
      const combinacoesFavoraveis = binomial(m, k) * binomial(n - m, b - k);
      const probabilidade = combinacoesFavoraveis / totalCombinacoes;
      return {
        acertos: k,
        combinacoesFavoraveis,
        totalCombinacoes,
        probabilidade,
        umEm: Math.round(1 / probabilidade),
      };
    });
}

// Faixas da +Milionária são (acertos_dezenas, acertos_trevos) combinados —
// não dá pra derivar de "N acertos" como as outras loterias. Usado tanto
// pelo Conferidor quanto pelo Simulador.
export const FAIXAS_MILIONARIA: Record<string, number> = {
  "6,2": 1, "6,1": 2, "6,0": 2,
  "5,2": 3, "5,1": 4, "5,0": 4,
  "4,2": 5, "4,1": 6, "4,0": 6,
  "3,2": 7, "3,1": 8,
  "2,2": 9, "2,1": 10,
};

export const FAIXAS_PREMIADAS: Record<string, number[]> = {
  lotofacil: [11, 12, 13, 14, 15],
  megasena:  [4, 5, 6],
  quina:     [2, 3, 4, 5],
  // Lotomania paga 0 acertos além de 15-20 — é a faixa mais rara e mais
  // fácil de esquecer, já que "zero acertos" soa como "não ganhou nada".
  lotomania:  [0, 15, 16, 17, 18, 19, 20],
  // Dia de Sorte: faixas de 2 a 7 acertos
  diadesorte:     [2, 3, 4, 5, 6, 7],
  maismilionaria: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
  timemania:  [3, 4, 5, 6, 7],
  // Dupla Sena paga 3, 4, 5 ou 6 acertos — o mesmo jogo é conferido duas
  // vezes (1º e 2º sorteio), cada um com sua própria faixa (ver
  // FAIXAS_DUPLASENA_POR_SORTEIO), mas o "número de acertos" que paga é
  // sempre um desses 4 valores.
  duplasena:  [3, 4, 5, 6],
  supersete:  [3, 4, 5, 6, 7],
};

// Dupla Sena sorteia duas vezes por concurso, e a Caixa registra os prêmios
// de cada sorteio como faixas separadas (1-4 = 1º sorteio, 5-8 = 2º
// sorteio) — mas com a MESMA descrição textual ("6 acertos", "5 acertos"...)
// nas duas, então não dá pra distinguir por texto qual faixa é de qual
// sorteio (ver getMapaFaixasPorAcertos, que assume descrição única por
// contagem de acertos — não serve aqui). Índices confirmados direto na API
// da Caixa (concurso 3001: faixa 1-4 com valores de 1º sorteio, 5-8 com
// valores de 2º sorteio, mesmo texto nos dois grupos).
export const FAIXAS_DUPLASENA_POR_SORTEIO: Record<1 | 2, Record<number, number>> = {
  1: { 6: 1, 5: 2, 4: 3, 3: 4 },
  2: { 6: 5, 5: 6, 4: 7, 3: 8 },
};

// Lotomania: a Caixa mudou as faixas no meio do histórico (consulta em
// premiacao_faixa, 10/11/2026). Nos concursos antigos eram 6 faixas, com a
// 6ª pagando 0 acertos e nada para 15; nos novos são 7, com a 6ª pagando 15
// acertos e a 7ª pagando 0. Um mapa único "acertos -> faixa" para o
// histórico inteiro erra um dos dois períodos, então a faixa sai da
// configuração do próprio concurso (se ele tem a faixa 7).
export function faixaLotomania(acertos: number, concursoTemFaixa7: boolean): number | undefined {
  const fixas: Record<number, number> = { 20: 1, 19: 2, 18: 3, 17: 4, 16: 5 };
  if (acertos in fixas) return fixas[acertos];
  if (concursoTemFaixa7) return acertos === 15 ? 6 : acertos === 0 ? 7 : undefined;
  return acertos === 0 ? 6 : undefined;
}

// Probabilidade de PELO MENOS k das m dezenas sorteadas estarem dentro de
// um pool de b dezenas escolhidas pelo apostador (universo de n dezenas).
// Usada nos fechamentos para mostrar a chance real da condição que
// precisa acontecer para a garantia "valer a pena".
export function probabilidadeAoMenosK(n: number, m: number, b: number, k: number): number {
  const limiteSuperior = Math.min(b, m);
  let combinacoesFavoraveis = 0;
  for (let j = k; j <= limiteSuperior; j++) {
    combinacoesFavoraveis += binomial(m, j) * binomial(n - m, b - j);
  }
  return combinacoesFavoraveis / binomial(n, b);
}

// ── Probabilidades de acúmulo ─────────────────────────────────────────────────

// Parâmetros estruturais das loterias (fonte: Caixa). Preços conferidos nas
// páginas oficiais em 10/11/2026 (reajuste de julho de 2025). `precoAposta`
// é a fonte única do preço atual (lido por precoAtual em precos-loteria.ts).
// O campo percFaixa1 (sem uso; 35,65% na Mega-Sena, diferente da regra de
// 40% de 43,79%) foi removido (auditoria da Mega-Sena, MS-11).
export const PARAMS_LOTERIA = {
  lotofacil: {
    n: 25, m: 15,                    // universo e sorteadas
    precoAposta: 3.50,              // preço base (15 dezenas)
    ticketsMedios: 60_000_000,       // estimativa de apostas por concurso
  },
  megasena: {
    n: 60, m: 6,
    precoAposta: 6.00,               // reajuste da Caixa em 2025 (era 5,00)
    // Mediana de apostas simples equivalentes (arrecadação ÷ preço) dos
    // concursos desde 2024, sem a Virada; antes era 80 mi (MS-17).
    ticketsMedios: 9_700_000,
  },
  quina: {
    n: 80, m: 5,
    precoAposta: 3.00,
    ticketsMedios: 40_000_000,
  },
  lotomania: {
    n: 100, m: 20,                   // apostador marca 50 de 100, mas sorteia 20
    precoAposta: 3.00,
    ticketsMedios: 15_000_000,
  },
  diadesorte: {
    n: 31, m: 7,
    precoAposta: 2.50,
    ticketsMedios: 8_000_000,
  },
  maismilionaria: {
    n: 50, m: 6,   // 6 dezenas de 1-50 + 2 trevos de 1-6 (tratados separadamente)
    precoAposta: 6.00,
    ticketsMedios: 25_000_000,
  },
  timemania: {
    n: 80, m: 7,
    precoAposta: 3.50,
    ticketsMedios: 10_000_000,
  },
  duplasena: {
    n: 50, m: 6,  // dois sorteios independentes de 6 dezenas de 1-50
    precoAposta: 3.00,
    ticketsMedios: 6_000_000,
  },
  supersete: {
    // 7 colunas de 0-9: 10^7 = 10.000.000 combinações possíveis
    n: 10, m: 7,
    precoAposta: 3.00,
    ticketsMedios: 5_000_000,
  },
} as const;

export interface ProjecaoAcumulo {
  // Próximo concurso
  premioEstimado: number;
  premioMinimo: number;              // acumulado garantido mesmo sem ganhador anterior
  // Probabilidade de haver ganhador
  probGanhadorUmTicket: number;      // prob de 1 ticket ganhar a faixa 1
  probAoMenosUmGanhador: number;     // prob de pelo menos 1 ganhador dado volume estimado
  ticketsEstimados: number;          // estimativa de bilhetes no próximo concurso
  // Histórico de acúmulo
  concursosAcumulados: number;       // quantos concursos seguidos sem ganhador na faixa 1
  // Cenários
  probGanhadorSeVenderMais: number;  // se vender 50% mais tickets
  probGanhadorSeVenderMenos: number; // se vender 50% menos tickets
  // Contexto do próximo concurso (Mega-Sena; MS-05)
  finalZeroOuCinco: boolean;         // concurso de final 0 ou 5 (recebe a reserva de 25%)
  virada: boolean;                   // Mega da Virada: não acumula
  calibrado: boolean;                // modelo ajustado aos concursos reais desta loteria
}

// Calcula a probabilidade de pelo menos 1 ganhador na faixa 1
// dado que N tickets foram vendidos, cada um com prob p de ganhar.
// Usa P(ao menos 1) = 1 - (1-p)^N
export function probAoMenosUmGanhador(p: number, n: number): number {
  return 1 - Math.pow(1 - p, n);
}

// Estima o número de tickets com base na arrecadação do último concurso
export function estimarTickets(
  valorArrecadado: number | null,
  codigoLoteria: keyof typeof PARAMS_LOTERIA
): number {
  const params = PARAMS_LOTERIA[codigoLoteria];
  if (!valorArrecadado || valorArrecadado <= 0) return params.ticketsMedios;
  return Math.round(valorArrecadado / params.precoAposta);
}

// Calibração da Mega-Sena (auditoria, MS-05 e MS-17; script
// docs/auditorias/mega-sena/evidencias/fase2/proj2.mjs, concursos 2016–2699,
// validação nos concursos 2700–3084):
// - CRESCIMENTO[k]: apostas de um concurso com k concursos acumulados antes
//   dele, relativas a k = 0 (produto das razões medianas entre concursos
//   seguidos). Até ~7 acumulados fica perto do antigo +20% por concurso;
//   depois cresce mais rápido.
// - FINAL_0_5: concursos de final 0 ou 5 vendem ~21% mais (recebem a
//   reserva de 25% do prêmio), e o seguinte volta ao normal.
// - COBERTURA: ganhadores observados ÷ esperados pelas apostas (0,93):
//   arrecadação ÷ preço conta a tarifa do bolão e apostas repetidas.
// Validação: P(ganhador) média 18,0% prevista x 14,4% observada (o modelo
// antigo previa 29,3%); Brier 0,118 (antigo 0,149); erro mediano do volume
// previsto 16%.
export const CALIBRACAO_PROJECAO_MEGASENA = {
  crescimento: [1, 1.234, 1.458, 1.681, 1.904, 2.247, 2.615, 2.984, 3.348, 3.486, 4.207, 5.257, 6.306],
  fatorFinal05: 1.212,
  cobertura: 0.932,
} as const;

export interface ContextoProjecao {
  numeroProximo?: number;            // número do próximo concurso
  acumuladosAntesDoUltimo?: number;  // concursos acumulados ANTES do último sorteado
  dataProximo?: string | null;       // "AAAA-MM-DD"
}

// Fator de crescimento das apostas com k concursos acumulados antes.
function crescimento(codigoLoteria: string, k: number): number {
  if (codigoLoteria === "megasena") {
    const t = CALIBRACAO_PROJECAO_MEGASENA.crescimento;
    return t[Math.min(k, t.length - 1)];
  }
  // Outras loterias: regra antiga de +20% por concurso (máx. 5×), ainda
  // sem calibração própria.
  return Math.min(1 + k * 0.2, 5);
}

export function calcularProjecao(
  codigoLoteria: keyof typeof PARAMS_LOTERIA,
  valorAcumuladoProximo: number | null,
  valorEstimadoProximo: number | null,
  valorArrecadado: number | null,
  concursosAcumulados: number,
  contexto: ContextoProjecao = {}
): ProjecaoAcumulo {
  const params = PARAMS_LOTERIA[codigoLoteria];
  const ehMega = codigoLoteria === "megasena";

  // Probabilidade de 1 ticket ganhar a faixa 1
  const totalComb = binomial(params.n, params.m);
  const p = 1 / totalComb;

  // Apostas do próximo concurso, a partir das do último. A arrecadação do
  // último JÁ reflete os acúmulos que vieram antes dele: só o passo entre
  // os dois entra no fator (antes, o fator inteiro era aplicado de novo e
  // o volume era contado duas vezes — MS-17). `concursosAcumulados` é a
  // sequência sem ganhador que termina no último concurso = acúmulos antes
  // do próximo.
  const kProximo = concursosAcumulados;
  const kUltimo = contexto.acumuladosAntesDoUltimo ?? Math.max(concursosAcumulados - 1, 0);
  const temArrecadacao = !!valorArrecadado && valorArrecadado > 0;
  const ticketsBase = estimarTickets(valorArrecadado, codigoLoteria);
  let tickets = temArrecadacao
    ? ticketsBase * (crescimento(codigoLoteria, kProximo) / crescimento(codigoLoteria, kUltimo))
    : ticketsBase * crescimento(codigoLoteria, kProximo);

  // Final 0 ou 5 (MS-05): só na Mega-Sena, que tem a regra e a calibração.
  const numero = contexto.numeroProximo;
  const finalZeroOuCinco = ehMega && numero !== undefined && numero % 5 === 0;
  if (ehMega && numero !== undefined && temArrecadacao) {
    const f = CALIBRACAO_PROJECAO_MEGASENA.fatorFinal05;
    if (numero % 5 === 0) tickets *= f;
    if ((numero - 1) % 5 === 0) tickets /= f;
  }
  const virada = ehMega && !!contexto.dataProximo && contexto.dataProximo.slice(5, 10) === "12-31";
  const ticketsEstimados = Math.round(tickets);

  // Apostas que de fato cobrem combinações diferentes (Mega-Sena: 0,93).
  const cobertura = ehMega ? CALIBRACAO_PROJECAO_MEGASENA.cobertura : 1;
  const prob = (t: number) => probAoMenosUmGanhador(p, Math.round(t * cobertura));

  const premioMinimo = valorAcumuladoProximo ?? 0;
  const premioEstimado = valorEstimadoProximo ?? premioMinimo;

  return {
    premioEstimado,
    premioMinimo,
    probGanhadorUmTicket: p,
    probAoMenosUmGanhador: prob(ticketsEstimados),
    ticketsEstimados,
    concursosAcumulados,
    probGanhadorSeVenderMais: prob(ticketsEstimados * 1.5),
    probGanhadorSeVenderMenos: prob(ticketsEstimados * 0.5),
    finalZeroOuCinco,
    virada,
    calibrado: ehMega,
  };
}

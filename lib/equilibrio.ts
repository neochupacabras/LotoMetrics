// Índice de Equilíbrio — pontua um jogo de 0 a 100 pelo quão central (ou
// extremo) é cada característica dele entre TODAS as combinações possíveis.
//
// IMPORTANTE: pontuação alta NÃO aumenta a probabilidade de premiação.
// Cada sorteio é um evento aleatório independente. O índice apenas descreve
// o quão típico é um jogo.
//
// Régua (auditoria da Mega-Sena, MS-15, Etapa 3.2; também LF-08/LF-27): cada
// critério pontua pela CAUDA (lib/tipicidade.ts) — a fração das combinações
// com valor tão baixo ou mais baixo (ou tão alto ou mais alto). Cauda de 50%
// (o meio da distribuição) → 100 pontos; cauda de 0% → 0. Antes, a nota
// olhava a frequência do valor exato no histórico com teto de 12%: na
// Mega-Sena 84,7% das combinações saíam "típico", nenhuma "atípico", e a
// nota 100 era impossível.

import { classificarJogo } from "@/lib/classificacao";
import { getLoteriaPorCodigo } from "@/lib/queries";
import {
  cauda, distribuicoesTipicidade, pontuacaoPorCauda, FAIXAS_EQUILIBRIO,
  type Metrica, type ParametrosLoteria,
} from "@/lib/tipicidade";

export { FAIXAS_EQUILIBRIO };

// ── Tipos ─────────────────────────────────────────────────────────────────────

export interface MetricaEquilibrio {
  nome: string;
  valor: number;            // valor do jogo nessa métrica
  descricao: string;        // ex: "8 pares de 15 dezenas"
  score: number;            // 0-100: quão central é esse valor
  caudaPct: number;         // % das combinações tão extremas quanto, do lado menor
  lado: "baixo" | "alto";
  peso: number;             // peso na composição da nota final
}

export interface ResultadoEquilibrio {
  nota: number;             // 0-100, nota final ponderada
  classificacao: "atipico" | "razoavel" | "equilibrado" | "tipico";
  descricaoClassificacao: string;
  cor: string;              // cor para o gauge
  metricas: MetricaEquilibrio[];
}

// ── Pesos ─────────────────────────────────────────────────────────────────────
// Pesos iguais entre os critérios que a loteria tem. Os pesos antigos
// ("calibrados", soma 25–30%, moldura 0 na Mega-Sena) não tinham registro de
// como foram escolhidos (MS-15). Loterias sem o conceito de moldura/centro
// (mesmo critério de lib/categorias.ts) ficam com 6 critérios.

const CRITERIOS = ["soma", "pares", "sequencias", "primos", "fibonacci", "multiplos3", "moldura"] as const;
const SEM_MOLDURA = new Set(["lotomania", "supersete"]);

// Usado pela página (título/metadados) pra saber se são 6 ou 7 critérios.
export function qtdCriteriosEquilibrio(codigoLoteria: string): number {
  return SEM_MOLDURA.has(codigoLoteria) ? 6 : 7;
}

export function pesosParaLoteria(codigoLoteria: string): Record<string, number> {
  const n = qtdCriteriosEquilibrio(codigoLoteria);
  return Object.fromEntries(
    CRITERIOS.map((c) => [c, c === "moldura" && n === 6 ? 0 : 1 / n])
  );
}


function classificar(nota: number): {
  classificacao: ResultadoEquilibrio["classificacao"];
  descricao: string;
  cor: string;
} {
  if (nota >= FAIXAS_EQUILIBRIO.tipico) return {
    classificacao: "tipico",
    descricao: "Jogo muito típico — a maioria das características perto do meio do que é possível",
    cor: "#166534",
  };
  if (nota >= FAIXAS_EQUILIBRIO.equilibrado) return {
    classificacao: "equilibrado",
    descricao: "Jogo equilibrado — a maioria das características dentro da faixa mais comum",
    cor: "#4d7c0f",
  };
  if (nota >= FAIXAS_EQUILIBRIO.razoavel) return {
    classificacao: "razoavel",
    descricao: "Jogo com algumas características afastadas do meio",
    cor: "#b9802c",
  };
  return {
    classificacao: "atipico",
    descricao: "Jogo atípico — características que poucas combinações possíveis têm",
    cor: "#7a2e1f",
  };
}

// ── Cálculo (síncrono, sem banco) ─────────────────────────────────────────────

export function avaliarEquilibrio(p: ParametrosLoteria, dezenas: number[]): ResultadoEquilibrio {
  const analise = classificarJogo(dezenas, { dezenaMax: p.dezenaMax, gridColunas: p.gridColunas });
  const dist = distribuicoesTipicidade(p);
  const pesos = pesosParaLoteria(p.codigo);
  const qtd = dezenas.length;
  const pl = (n: number, um: string, varios: string) => `${n} ${n === 1 ? um : varios}`;

  const itens: { chave: string; metrica: Metrica; nome: string; valor: number; descricao: string }[] = [
    { chave: "soma", metrica: "soma", nome: "Soma total", valor: analise.soma, descricao: `Soma das dezenas: ${analise.soma}` },
    { chave: "pares", metrica: "pares", nome: "Pares e ímpares", valor: analise.pares,
      descricao: `${pl(analise.pares, "par", "pares")} e ${pl(analise.impares, "ímpar", "ímpares")} de ${qtd} dezenas` },
    { chave: "sequencias", metrica: "sequencia", nome: "Sequência máxima", valor: analise.maiorSequencia ?? 0,
      descricao: `Maior sequência consecutiva: ${pl(analise.maiorSequencia ?? 0, "número", "números")}` },
    { chave: "primos", metrica: "primos", nome: "Números primos", valor: analise.primos,
      descricao: `${pl(analise.primos, "número primo", "números primos")} de ${qtd}` },
    { chave: "fibonacci", metrica: "fibonacci", nome: "Fibonacci", valor: analise.fibonacci,
      descricao: `${pl(analise.fibonacci, "número", "números")} de Fibonacci de ${qtd}` },
    { chave: "multiplos3", metrica: "multiplos3", nome: "Múltiplos de 3", valor: analise.multiplos3,
      descricao: `${pl(analise.multiplos3, "múltiplo", "múltiplos")} de 3 de ${qtd}` },
    { chave: "moldura", metrica: "moldura", nome: "Moldura e centro", valor: analise.moldura,
      descricao: `${analise.moldura} na moldura, ${analise.centro} no centro` },
  ];

  const metricas: MetricaEquilibrio[] = [];
  for (const it of itens) {
    const peso = pesos[it.chave] ?? 0;
    const d = dist[it.metrica];
    if (peso <= 0 || !d) continue;
    const c = cauda(d, it.valor);
    metricas.push({
      nome: it.nome, valor: it.valor, descricao: it.descricao,
      score: pontuacaoPorCauda(c.pct), caudaPct: c.pct, lado: c.lado, peso,
    });
  }

  const somaPesos = metricas.reduce((a, m) => a + m.peso, 0);
  const nota = Math.round(metricas.reduce((a, m) => a + m.score * m.peso, 0) / somaPesos);
  const { classificacao, descricao, cor } = classificar(nota);
  return { nota, classificacao, descricaoClassificacao: descricao, cor, metricas };
}

export async function calcularEquilibrio(
  codigoLoteria: string,
  dezenas: number[]
): Promise<ResultadoEquilibrio | { erro: string }> {
  const loteria = await getLoteriaPorCodigo(codigoLoteria);
  if (!loteria) return { erro: "Loteria não encontrada." };
  // As distribuições descrevem jogos com exatamente as dezenas sorteadas.
  if (
    !Array.isArray(dezenas) ||
    dezenas.length !== loteria.qtdDezenasSorteadas ||
    dezenas.some((d) => !Number.isInteger(d) || d < loteria.dezenaMin || d > loteria.dezenaMax)
  ) {
    return { erro: `Escolha ${loteria.qtdDezenasSorteadas} dezenas válidas.` };
  }
  return avaliarEquilibrio(
    {
      codigo: codigoLoteria,
      dezenaMin: loteria.dezenaMin,
      dezenaMax: loteria.dezenaMax,
      gridColunas: loteria.gridColunas,
      sorteadas: loteria.qtdDezenasSorteadas,
    },
    dezenas
  );
}

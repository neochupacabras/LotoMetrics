// Curadoria de fatos estatísticos notáveis sobre o estado atual dos
// dados — todos estritamente descritivos (o que JÁ aconteceu), nunca
// preditivos. Nenhum destaque aqui sugere o que vai sair no próximo
// concurso; cada um aponta de volta pra tabela correspondente, onde o
// histórico completo pode ser conferido.

import { getAtraso, getCiclos } from "./estatisticas";
import { getCategoriasParaLoteria } from "./categorias";
import { getUltimoConcurso } from "./queries";
import { analisarConcurso, AnaliseConcurso } from "./analise-concurso";
import { formatarDezena } from "./format";
import { cauda, distribuicoesTipicidade, LIMIAR_INCOMUM_PCT, type Metrica, type ParametrosLoteria } from "./tipicidade";

export interface Destaque {
  titulo: string;
  descricao: string;
  link: string;
}

interface CandidatoConcurso {
  rotulo: string;
  percentual: number;   // % do histórico com o mesmo valor (como na tabela)
  metrica: Metrica;
  valor: number;
  link: string;
}

function candidatosDoConcurso(
  analise: AnaliseConcurso,
  codigoLoteria: string
): CandidatoConcurso[] {
  // Só inclui métricas cujas tabelas estão disponíveis para esta loteria
  const categoriasDisponiveis = new Set(
    getCategoriasParaLoteria(codigoLoteria).map((c) => c.slug)
  );

  const candidatos: CandidatoConcurso[] = [];

  if (analise.percentualParImpar !== null && categoriasDisponiveis.has("pares-impares")) {
    candidatos.push({
      rotulo: `${analise.pares} pares e ${analise.impares} ímpares`,
      percentual: analise.percentualParImpar,
      metrica: "pares",
      valor: analise.pares,
      link: `/${codigoLoteria}/tabelas/pares-impares`,
    });
  }
  if (analise.percentualSoma !== null && categoriasDisponiveis.has("soma")) {
    candidatos.push({
      rotulo: `soma ${analise.soma}`,
      percentual: analise.percentualSoma,
      metrica: "soma",
      valor: analise.soma,
      link: `/${codigoLoteria}/tabelas/soma`,
    });
  }
  if (analise.percentualPrimos !== null && categoriasDisponiveis.has("primos")) {
    candidatos.push({
      rotulo: `${analise.primos} números primos`,
      percentual: analise.percentualPrimos,
      metrica: "primos",
      valor: analise.primos,
      link: `/${codigoLoteria}/tabelas/primos`,
    });
  }
  if (analise.percentualFibonacci !== null && categoriasDisponiveis.has("fibonacci")) {
    candidatos.push({
      rotulo: `${analise.fibonacci} números de Fibonacci`,
      percentual: analise.percentualFibonacci,
      metrica: "fibonacci",
      valor: analise.fibonacci,
      link: `/${codigoLoteria}/tabelas/fibonacci`,
    });
  }
  if (analise.percentualMultiplos3 !== null && categoriasDisponiveis.has("multiplos-de-3")) {
    candidatos.push({
      rotulo: `${analise.multiplos3} múltiplos de 3`,
      percentual: analise.percentualMultiplos3,
      metrica: "multiplos3",
      valor: analise.multiplos3,
      link: `/${codigoLoteria}/tabelas/multiplos-de-3`,
    });
  }
  if (analise.percentualMolduraCentro !== null && categoriasDisponiveis.has("moldura-centro")) {
    candidatos.push({
      rotulo: `${analise.moldura} dezenas na moldura e ${analise.centro} no centro`,
      percentual: analise.percentualMolduraCentro,
      metrica: "moldura",
      valor: analise.moldura,
      link: `/${codigoLoteria}/tabelas/moldura-centro`,
    });
  }
  if (analise.percentualSequencia !== null && categoriasDisponiveis.has("sequencias")) {
    candidatos.push({
      rotulo: `uma sequência de ${analise.maiorSequencia} dezenas seguidas`,
      percentual: analise.percentualSequencia,
      metrica: "sequencia",
      valor: analise.maiorSequencia ?? 0,
      link: `/${codigoLoteria}/tabelas/sequencias`,
    });
  }

  return candidatos;
}

// "2,5%", "12%" — vírgula decimal; abaixo de 10%, uma casa (MS-37).
function formatarPct(p: number): string {
  const casas = p < 10 ? 1 : 0;
  return `${p.toFixed(casas).replace(".", ",")}%`;
}

export async function gerarDestaques(
  loteriaId: number,
  codigoLoteria: string,
  config: { dezenaMin: number; dezenaMax: number; gridColunas: number; qtdDezenasSorteadas: number }
): Promise<Destaque[]> {
  const [atraso, ciclos, ultimoConcurso] = await Promise.all([
    getAtraso(loteriaId),
    getCiclos(loteriaId),
    getUltimoConcurso(loteriaId),
  ]);

  const destaques: Destaque[] = [];

  // ---------- Atraso ----------
  const maisAtrasada = atraso[0];
  if (maisAtrasada) {
    const ehRecorde = maisAtrasada.atraso >= maisAtrasada.maiorAtraso;
    destaques.push({
      titulo: ehRecorde
        ? `Recorde de atraso: dezena ${formatarDezena(maisAtrasada.dezena)}`
        : `Maior atraso atual: dezena ${formatarDezena(maisAtrasada.dezena)}`,
      descricao: ehRecorde
        ? `Não sai há ${maisAtrasada.atraso} concursos — o maior atraso já registrado para essa dezena no histórico.`
        : `Não sai há ${maisAtrasada.atraso} concursos. O recorde dela é ${maisAtrasada.maiorAtraso} concursos sem sair.`,
      link: `/${codigoLoteria}/tabelas/atraso`,
    });
  }

  // ---------- Ciclo perto de fechar ----------
  const categoriasDisponiveisGlobal = new Set(
    getCategoriasParaLoteria(codigoLoteria).map((c) => c.slug)
  );
  if (
    categoriasDisponiveisGlobal.has("ciclos") &&
    ciclos.atual &&
    ciclos.atual.dezenasFaltantes.length > 0 &&
    ciclos.atual.dezenasFaltantes.length <= 3
  ) {
    const qtd = ciclos.atual.dezenasFaltantes.length;
    destaques.push({
      titulo: "Ciclo perto de fechar",
      descricao: `Faltam apenas ${qtd} dezena${qtd > 1 ? "s" : ""} pra completar o ciclo atual (iniciado no concurso ${ciclos.atual.concursoInicio}): ${ciclos.atual.dezenasFaltantes.map(formatarDezena).join(", ")}.`,
      link: `/${codigoLoteria}/tabelas/ciclos`,
    });
  }

  // ---------- Fato do concurso mais recente ----------
  // Régua (auditoria da Mega-Sena, MS-14, Etapa 3.1; também LF-21): o fato
  // escolhido é a característica mais EXTREMA do concurso — a de menor cauda
  // entre todas as combinações possíveis (lib/tipicidade.ts) — e o concurso
  // só é "incomum" se essa cauda for de até 2,5%. Antes, valia a frequência
  // do valor exato < 15%, e 100% dos concursos da Mega-Sena saíam
  // "incomum" (a soma em faixas de 10 nunca passa de ~10%).
  if (ultimoConcurso) {
    const analise = await analisarConcurso(loteriaId, ultimoConcurso.dezenas, null, config);
    const params: ParametrosLoteria = {
      codigo: codigoLoteria,
      dezenaMin: config.dezenaMin,
      dezenaMax: config.dezenaMax,
      gridColunas: config.gridColunas,
      sorteadas: config.qtdDezenasSorteadas,
    };
    const dist = distribuicoesTipicidade(params);
    const fato = candidatosDoConcurso(analise, codigoLoteria)
      .flatMap((c) => {
        const d = dist[c.metrica];
        return d ? [{ ...c, cauda: cauda(d, c.valor) }] : [];
      })
      .sort((a, b) => a.cauda.pct - b.cauda.pct)[0];
    if (fato) {
      const incomum = fato.cauda.pct <= LIMIAR_INCOMUM_PCT;
      const extremo = fato.cauda.pct < 50
        ? ` Só ${formatarPct(fato.cauda.pct)} das combinações possíveis têm valor tão ${fato.cauda.lado} ou mais ${fato.cauda.lado}.`
        : "";
      destaques.push({
        titulo: `Concurso ${ultimoConcurso.numero}: ${incomum ? "resultado incomum" : "dentro do padrão típico"}`,
        descricao: incomum
          ? `Saiu ${fato.rotulo}.${extremo} No histórico, esse valor saiu em ${formatarPct(fato.percentual)} dos concursos.`
          : `A característica menos central foi ${fato.rotulo}.${extremo} Nenhuma ficou entre os ${formatarPct(LIMIAR_INCOMUM_PCT)} mais extremos.`,
        link: fato.link,
      });
    }
  }

  return destaques;
}

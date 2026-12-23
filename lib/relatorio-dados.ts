// Dados do relatório mensal em PDF, para o download (app/api/relatorio) e para
// o e-mail (app/api/cron/relatorio). As duas rotas tinham cópias que só
// conheciam Lotofácil e Mega-Sena: um jogo de outra loteria saía como
// "Mega-Sena" e sem prêmios, e o saldo por jogo usava R$ 3,00 e R$ 5,00
// (auditoria da Quina, QN-10).
import pool from "./db";
import { pontuarJogo, type FaixaConcurso } from "./conferencia";
import { precoApostaNoConcurso } from "./precos-loteria";
import { FAIXAS_PREMIADAS } from "./probabilidades";
import { NOME_LOTERIA } from "./seo";
import type { JogoRelatorio, ResumoLoteria } from "./relatorio-pdf";

export interface ConcursoRelatorio {
  numero: number;
  dezenas: number[];
  dezenasSegundoSorteio: number[] | null;
  faixas: FaixaConcurso[];
}

export interface JogoSalvo {
  id: string;
  loteria: string;
  dezenas: number[];
  label: string | null;
}

const NOME_FAIXA: Record<string, Record<number, string>> = {
  megasena: { 6: "Sena", 5: "Quina", 4: "Quadra" },
  quina: { 5: "Quina", 4: "Quadra", 3: "Terno", 2: "Duque" },
};

// O jogo salvo só guarda as dezenas. O PDF usa texto sem acento.
const OBSERVACAO: Record<string, string> = {
  maismilionaria: "Premios nao calculados: dependem dos trevos, que nao ficam salvos no jogo. Confira no bilhete.",
  diadesorte: "Nao inclui o premio do Mes da Sorte, que nao fica salvo no jogo.",
  timemania: "Nao inclui o premio do Time do Coracao, que nao fica salvo no jogo.",
};

export function nomeLoteriaRelatorio(codigo: string): string {
  return NOME_LOTERIA[codigo] ?? codigo;
}

function nomeFaixa(codigo: string, acertos: number): string {
  return NOME_FAIXA[codigo]?.[acertos] ?? `${acertos} ${codigo === "lotofacil" ? "pontos" : "acertos"}`;
}

// Faixas que existem de fato nos concursos do mês; sem concurso, a lista do site.
function acertosPremiados(codigo: string, concursos: ConcursoRelatorio[]): number[] {
  const doMes = concursos.flatMap((c) =>
    c.faixas.flatMap((f) => f.descricaoFaixa.match(/(\d+)\s*acerto/i)?.[1] ?? []).map(Number)
  );
  return [...new Set(doMes.length > 0 ? doMes : FAIXAS_PREMIADAS[codigo] ?? [])].sort((a, b) => b - a);
}

const centavos = (v: number) => Math.round(v * 100) / 100;

export function montarRelatorio(
  jogosSalvos: JogoSalvo[],
  concursosPorLoteria: Record<string, ConcursoRelatorio[]>
): { jogos: JogoRelatorio[]; resumos: ResumoLoteria[] } {
  // Preço da época de cada concurso, uma aposta simples por concurso.
  const gastoPorJogo = (lc: string) =>
    centavos((concursosPorLoteria[lc] ?? []).reduce((s, c) => s + precoApostaNoConcurso(lc, c.numero), 0));

  const jogos = jogosSalvos.map((jogo): JogoRelatorio => {
    const concursos = concursosPorLoteria[jogo.loteria] ?? [];
    const premiosNoMes = concursos.flatMap((c) =>
      pontuarJogo(jogo.loteria, jogo.dezenas, c, c.faixas)
        .filter((r) => (r.premioReais ?? 0) > 0)
        .map((r) => ({
          concurso: c.numero,
          acertos: r.acertos,
          faixa: nomeFaixa(jogo.loteria, r.acertos) + (r.sorteio ? ` (${r.sorteio}o sorteio)` : ""),
          premio: r.premioReais!,
        }))
    );
    return {
      id: jogo.id,
      loteria: jogo.loteria,
      nomeLoteria: nomeLoteriaRelatorio(jogo.loteria),
      dezenas: jogo.dezenas,
      label: jogo.label,
      concursosNoMes: concursos.length,
      premiosNoMes,
      gastoTotal: gastoPorJogo(jogo.loteria),
      ganhoTotal: jogo.loteria === "maismilionaria" ? null : centavos(premiosNoMes.reduce((s, p) => s + p.premio, 0)),
    };
  });

  const resumos = [...new Set(jogosSalvos.map((j) => j.loteria))].map((lc): ResumoLoteria => {
    const daLoteria = jogos.filter((j) => j.loteria === lc);
    const premios = daLoteria.flatMap((j) => j.premiosNoMes);
    const totalGasto = centavos(daLoteria.reduce((s, j) => s + j.gastoTotal, 0));
    const totalGanho = lc === "maismilionaria" ? null : centavos(premios.reduce((s, p) => s + p.premio, 0));
    return {
      nomeLoteria: nomeLoteriaRelatorio(lc),
      concursosNoMes: concursosPorLoteria[lc]?.length ?? 0,
      gastoPorJogo: gastoPorJogo(lc),
      totalJogos: daLoteria.length,
      totalGasto,
      totalGanho,
      saldoFinal: totalGanho === null ? null : centavos(totalGanho - totalGasto),
      porFaixa:
        totalGanho === null
          ? []
          : acertosPremiados(lc, concursosPorLoteria[lc] ?? [])
              .map((acertos) => {
                const daFaixa = premios.filter((p) => p.acertos === acertos);
                return {
                  descricao: nomeFaixa(lc, acertos),
                  qtd: daFaixa.length,
                  ganhoTotal: centavos(daFaixa.reduce((s, p) => s + p.premio, 0)),
                };
              }),
      observacao: OBSERVACAO[lc],
    };
  });

  return { jogos, resumos };
}

export async function getConcursosDoMes(
  loterias: string[],
  mes: number,
  ano: number
): Promise<Record<string, ConcursoRelatorio[]>> {
  const { rows } = await pool.query(
    `SELECT l.codigo, c.numero, c.dezenas, c.dezenas_segundo_sorteio,
       json_agg(json_build_object(
         'faixa', pf.faixa, 'descricaoFaixa', COALESCE(pf.descricao_faixa, ''),
         'valorPremio', pf.valor_premio, 'qtdGanhadores', pf.qtd_ganhadores)) AS faixas
     FROM concurso c
     JOIN loteria l ON l.id = c.loteria_id
     JOIN premiacao_faixa pf ON pf.concurso_id = c.id
     WHERE l.codigo = ANY($1)
       AND c.data_sorteio >= make_date($3, $2, 1)
       AND c.data_sorteio < make_date($3, $2, 1) + interval '1 month'
     GROUP BY l.codigo, c.id
     ORDER BY c.numero`,
    [loterias, mes, ano]
  );
  const porLoteria: Record<string, ConcursoRelatorio[]> = Object.fromEntries(loterias.map((l) => [l, []]));
  for (const r of rows) {
    porLoteria[r.codigo].push({
      numero: r.numero,
      dezenas: r.dezenas,
      dezenasSegundoSorteio: r.dezenas_segundo_sorteio,
      faixas: r.faixas.map((f: FaixaConcurso) => ({
        ...f,
        valorPremio: Number(f.valorPremio),
        qtdGanhadores: Number(f.qtdGanhadores),
      })),
    });
  }
  return porLoteria;
}

import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Dezenas from "@/components/Dezenas";
import HistoricoConcursos, {
  CONCURSOS_POR_PAGINA,
  totalPaginasResultados,
} from "@/components/HistoricoConcursos";
import BreadcrumbJsonLd from "@/components/BreadcrumbJsonLd";
import BotaoExportarCsv from "@/components/BotaoExportarCsv";
import TelemetriaBeacon from "@/components/TelemetriaBeacon";
import { getConcursosPaginado, getLoteriaPorCodigo, getUltimoConcurso } from "@/lib/queries";
import { formatarData, formatarMoeda, isCodigoLoteriaValido, formatarMoedaInformada } from "@/lib/format";
import { ROTULO_SITUACAO, situacaoConcurso } from "@/lib/situacao-concurso";
import { NOME_LOTERIA, metadataPagina } from "@/lib/seo";

// ISR: a página mais visitada de cada loteria. Antes ela lia ?pagina=N, o
// que obrigava a renderizar a cada visita (1,8 a 3,3 s medidos em
// 10/11/2026). Agora mostra só a página 1 do histórico; as seguintes ficam
// em /resultados/pagina/N. Também é revalidada pelo /api/revalidar depois
// de cada importação.
export const revalidate = 3600;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ loteria: string }>;
}): Promise<Metadata> {
  const { loteria: codigoLoteria } = await params;
  if (!isCodigoLoteriaValido(codigoLoteria)) return {};
  const nome = NOME_LOTERIA[codigoLoteria] ?? codigoLoteria;

  // Buscar último concurso para enriquecer título e descrição
  const loteria = await getLoteriaPorCodigo(codigoLoteria);
  const ultimo = loteria ? await getUltimoConcurso(loteria.id) : null;

  const tituloBase = ultimo
    ? `Resultado ${nome} hoje — Concurso ${ultimo.numero} (${formatarData(ultimo.dataSorteio)})`
    : `Resultados ${nome} — últimos concursos e histórico completo`;

  const dezenasStr = ultimo
    ? ultimo.dezenas.map((d: number) => String(d).padStart(2, "0")).join(", ")
    : "";

  const descricao = ultimo
    ? `Resultado do último concurso da ${nome}: ${ultimo.numero} sorteado em ${formatarData(ultimo.dataSorteio)}. Dezenas: ${dezenasStr}. Histórico completo com todos os concursos, premiações e análise estatística.`
    : `Todos os resultados já sorteados da ${nome}, com dezenas, premiação por faixa e análise estatística de cada concurso.`;

  return metadataPagina(codigoLoteria, "/resultados", tituloBase, descricao);
}

export default async function ResultadosPage({
  params,
}: {
  params: Promise<{ loteria: string }>;
}) {
  const { loteria: codigoLoteria } = await params;

  if (!isCodigoLoteriaValido(codigoLoteria)) {
    notFound();
  }

  const loteria = await getLoteriaPorCodigo(codigoLoteria);
  if (!loteria) {
    notFound();
  }

  const [ultimo, { concursos, total }] = await Promise.all([
    getUltimoConcurso(loteria.id),
    getConcursosPaginado(loteria.id, 1, CONCURSOS_POR_PAGINA),
  ]);

  return (
    <>
      <TelemetriaBeacon tool="resultados" lottery={codigoLoteria} />
      <BreadcrumbJsonLd
        itens={[
          { nome: loteria.nome, caminho: `/${codigoLoteria}/resultados` },
          { nome: "Resultados", caminho: `/${codigoLoteria}/resultados` },
        ]}
      />
    <div className="container secao">
      <p className="eyebrow">Edição mais recente</p>

      {ultimo ? (
        <>
          <h1 className="titulo-edicao">Concurso {ultimo.numero}</h1>
          <p className="subtitulo-edicao">
            Sorteado em {formatarData(ultimo.dataSorteio)}
            {ultimo.localSorteio ? ` · ${ultimo.localSorteio}` : ""}
            {ultimo.municipioUfSorteio ? ` · ${ultimo.municipioUfSorteio}` : ""}
          </p>

          <Dezenas dezenas={ultimo.dezenas} />

          {ultimo.dezenasSegundoSorteio && ultimo.dezenasSegundoSorteio.length > 0 && (
            <div className="resultado-segundo-sorteio">
              <h3 className="resultado-segundo-sorteio__titulo">2º Sorteio</h3>
              <Dezenas dezenas={ultimo.dezenasSegundoSorteio} />
            </div>
          )}

          {ultimo.trevos && ultimo.trevos.length > 0 && (
            <div className="resultado-trevos">
              <span className="resultado-trevos__label">Trevos</span>
              <div className="resultado-trevos__bolinhas">
                {ultimo.trevos.map((t: number) => (
                  <span key={t} className="resultado-trevo-bolinha">{t}</span>
                ))}
              </div>
            </div>
          )}

          {ultimo.mesSorte && (
            <div className="resultado-mes-sorte">
              <span className="resultado-mes-sorte__label">
                {codigoLoteria === "timemania" ? "Time do Coração" : "Mês da Sorte"}
              </span>
              <span className="resultado-mes-sorte__valor">{ultimo.mesSorte}</span>
            </div>
          )}

          <dl className="ficha">
            <div>
              <dt>Resultado</dt>
              <dd>
                {ultimo.acumulado ? (
                  <span className="badge badge--acumulou">Acumulou</span>
                ) : (
                  <span className="badge badge--teve-ganhador">{ROTULO_SITUACAO[situacaoConcurso(ultimo, codigoLoteria)]}</span>
                )}
              </dd>
            </div>
            <div>
              <dt>Próximo concurso</dt>
              <dd>{formatarData(ultimo.dataProximoConcurso)}</dd>
            </div>
            <div>
              <dt>Estimativa do próximo prêmio</dt>
              <dd>{formatarMoedaInformada(ultimo.valorEstimadoProximo)}</dd>
            </div>
          </dl>

          {ultimo.premiacoes.length > 0 && (
            <table className="tabela-premiacao">
              <caption>Premiação por faixa de acerto</caption>
              <thead>
                <tr>
                  <th>Faixa</th>
                  <th>Ganhadores</th>
                  <th className="valor">Prêmio</th>
                </tr>
              </thead>
              <tbody>
                {ultimo.premiacoes.map((p) => (
                  <tr key={p.faixa}>
                    <td>{p.descricaoFaixa ?? `Faixa ${p.faixa}`}</td>
                    <td>{p.qtdGanhadores}</td>
                    <td className="valor">{formatarMoeda(p.valorPremio)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          <Link
            href={`/${codigoLoteria}/resultados/${ultimo.numero}`}
            className="botao-gerar"
            style={{ marginTop: 20, display: "inline-block" }}
          >
            Ver detalhes do concurso {ultimo.numero} →
          </Link>
        </>
      ) : (
        <p>Nenhum concurso encontrado ainda. Rode o importador para popular o banco.</p>
      )}

      {codigoLoteria === "megasena" && new Date() < new Date("2026-10-31T03:00:00Z") && (
        <p className="subtitulo-edicao">
          Mega Semana: cinco sorteios de 26 a 30/10 (concursos 3.076 a 3.080).{" "}
          <Link href="/analises/mega-semana-mega-sena-cinco-sorteios-em-cinco-dias">
            Veja o calendário e as regras
          </Link>
          .
        </p>
      )}

      <div className="aviso-legal">
        <strong>Lembrete:</strong> os resultados acima são oficiais e públicos.
        Estatísticas e tendências históricas não alteram a probabilidade de um
        sorteio futuro — cada concurso é um evento independente.
      </div>

      <div className="historico-cabecalho" style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", flexWrap: "wrap", gap: "8px", marginTop: "44px" }}>
        <p className="eyebrow" style={{ margin: 0 }}>
          Histórico de concursos
        </p>
        <BotaoExportarCsv codigoLoteria={codigoLoteria} />
      </div>

      <HistoricoConcursos
        codigoLoteria={codigoLoteria}
        concursos={concursos}
        pagina={1}
        totalPaginas={totalPaginasResultados(total)}
      />
    </div>
    </>
  );
}

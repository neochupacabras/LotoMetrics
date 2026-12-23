import { notFound } from "next/navigation";

// ISR: o plano do visitante é lido no navegador (SoParaFree e
// ConferidorClient), então o HTML é o mesmo para todo mundo.
export const revalidate = 3600;

import type { Metadata } from "next";
import ConferidorClient from "@/components/ConferidorClient";
import BreadcrumbJsonLd from "@/components/BreadcrumbJsonLd";
import TelemetriaBeacon from "@/components/TelemetriaBeacon";
import { getLoteriaPorCodigo } from "@/lib/queries";
import { isCodigoLoteriaValido } from "@/lib/format";
import { repasseComHistorico } from "@/lib/repasse";
import { NOME_LOTERIA, metadataPagina } from "@/lib/seo";
import { SoParaFree } from "@/components/PorPlano";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ loteria: string }>;
}): Promise<Metadata> {
  const { loteria: codigoLoteria } = await params;
  if (!isCodigoLoteriaValido(codigoLoteria)) return {};
  const nome = NOME_LOTERIA[codigoLoteria] ?? codigoLoteria;
  return metadataPagina(
    codigoLoteria,
    "/conferidor",
    `Conferidor de jogos ${nome} — todos os concursos de uma vez`,
    `Confira quantos pontos uma combinação de ${nome} já fez em cada concurso do histórico, e simule o retorno financeiro de tê-la jogado sempre.`
  );
}

export default async function ConferidorPage({
  params,
}: {
  params: Promise<{ loteria: string }>;
}) {
  const { loteria: codigoLoteria } = await params;

  if (!isCodigoLoteriaValido(codigoLoteria)) {
    notFound();
  }

  const loteria = await getLoteriaPorCodigo(codigoLoteria);
  if (!loteria) notFound();

  return (
    <>
      <TelemetriaBeacon tool="conferidor" lottery={codigoLoteria} />
      <BreadcrumbJsonLd
        itens={[
          { nome: loteria.nome, caminho: `/${codigoLoteria}/resultados` },
          { nome: "Conferidor", caminho: `/${codigoLoteria}/conferidor` },
        ]}
      />
    <div className="container secao">
      <p className="eyebrow">{loteria.nome}</p>
      <h1 className="titulo-edicao">Conferidor de jogos</h1>
      <p className="subtitulo-edicao" style={{ maxWidth: 620 }}>
        Veja como um jogo se saiu contra todo o histórico de concursos já sorteados —
        quantos pontos faria em cada um, e se já bateu alguma faixa premiada.
        <SoParaFree>
          <span className="conferidor-aviso-free"> (Free: 3 conferências por dia)</span>
        </SoParaFree>
      </p>

      <ConferidorClient
        codigoLoteria={codigoLoteria}
        dezenaMin={loteria.dezenaMin}
        dezenaMax={loteria.dezenaMax}
        qtdDezenasSorteadas={loteria.qtdDezenasSorteadas}
      />

      <div className="ferramenta-explicacao" style={{ maxWidth: 680, marginTop: 40 }}>
        <h2 className="bloco__titulo">O que o conferidor mostra</h2>
        <p>
          O conferidor analisa uma combinação de dezenas contra todo o histórico de
          concursos já sorteados da {loteria.nome} e mostra, concurso por concurso,
          quantos pontos aquela combinação teria feito — e se teria acertado alguma
          faixa premiada. É uma forma de ver o desempenho histórico real de qualquer
          jogo, sem viés de confirmação.
        </p>
        <p>
          Esse é o antídoto para o viés de confirmação descrito no artigo sobre{" "}
          <a href={`/dicas/vieses-cognitivos`} className="breadcrumb">
            vieses cognitivos
          </a>: em vez de lembrar seletivamente dos concursos em que um jogo "quase ganhou",
          o conferidor mostra todos os concursos — incluindo os que ficaram longe.
          O resultado honesto costuma ser diferente da impressão que o apostador tinha.
        </p>
        <p>
          Além da pontuação por concurso, o conferidor calcula o custo total de ter jogado
          essa combinação em todos os concursos do período, os prêmios que teria
          ganho e o saldo final — que quase sempre é negativo, porque só{" "}
          <a href={`/dicas/retorno-ao-apostador`} className="breadcrumb">
            {repasseComHistorico(codigoLoteria)}
          </a>{" "}vira prêmio, e parte disso ainda vai para reservas de concursos
          especiais.
        </p>
        <h3 style={{ fontWeight: 600, marginTop: 16, marginBottom: 8, fontSize: "0.95rem" }}>
          Versão Premium
        </h3>
        <p>
          Usuários gratuitos podem conferir 3 jogos a cada 24 horas. Assinantes Premium podem
          conferir quantos jogos quiserem e também fazer conferência por foto
          do bilhete físico — útil para verificar rapidamente o resultado de apostas
          feitas na lotérica.
        </p>
      </div>
    </div>
    </>
  );
}

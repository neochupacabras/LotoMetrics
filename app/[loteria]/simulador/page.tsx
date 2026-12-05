import { notFound } from "next/navigation";
// Continua dinâmica por causa do ?jogo= (a prévia do link compartilhado
// depende dele), mas sem consultar o plano no servidor: o que muda com o
// plano aqui é só a tela (PorPlano e SimuladorHistoricoClient). O limite
// de concursos do Free é decidido na server action (lib/simulador-actions).
export const dynamic = "force-dynamic";

import type { Metadata } from "next";
import SimuladorHistoricoClient from "@/components/SimuladorHistoricoClient";
import BloqueadoPremium from "@/components/BloqueadoPremium";
import BreadcrumbJsonLd from "@/components/BreadcrumbJsonLd";
import TelemetriaBeacon from "@/components/TelemetriaBeacon";
import { getLoteriaPorCodigo } from "@/lib/queries";
import { isCodigoLoteriaValido, preposicaoLoteria, qtdDezenasAposta } from "@/lib/format";
import { NOME_LOTERIA, metadataPagina } from "@/lib/seo";
import FaqItem from "@/components/FaqItem";
import { SoParaFree, TextoPorPlano } from "@/components/PorPlano";
import { LIMITE_HISTORICO_FREE } from "@/lib/simulador-plano";
import { ERAS_PRECO, temPrecoTeto } from "@/lib/precos-loteria";

// Jogo e trevos do link compartilhado (?jogo=05-12-23-34-41-60&t=1-4): só
// dígitos e separadores; o campo do simulador e a rota do card validam o resto.
type ParamsBusca = Promise<{ jogo?: string | string[]; t?: string | string[] }>;

function lerParamsJogo(busca: Awaited<ParamsBusca>) {
  const jogo = typeof busca.jogo === "string" && /^[\d\s,.;/-]{1,200}$/.test(busca.jogo) ? busca.jogo : null;
  const t = typeof busca.t === "string" && /^[1-6][-\s]?[1-6]$/.test(busca.t) ? busca.t : null;
  return {
    jogo,
    trevos: t ? (t.match(/[1-6]/g) ?? []).map(Number) : [],
  };
}

export async function generateMetadata({
  params,
  searchParams,
}: {
  params: Promise<{ loteria: string }>;
  searchParams: ParamsBusca;
}): Promise<Metadata> {
  const { loteria: codigoLoteria } = await params;
  if (!isCodigoLoteriaValido(codigoLoteria)) return {};
  const nome = NOME_LOTERIA[codigoLoteria] ?? codigoLoteria;
  const { em } = preposicaoLoteria(codigoLoteria);
  const { jogo, trevos } = lerParamsJogo(await searchParams);
  // Título alinhado à busca real (Search Console, 13/09/2026: "eu teria
  // ganho na lotofácil" tinha 581 impressões, posição 8, só 2 cliques —
  // achado #2.1 do plano de implementação). O antigo "simulador histórico
  // — e se eu tivesse jogado todo concurso?" ranqueava pra essa busca sem
  // responder a ela no próprio título.
  const base = metadataPagina(
    codigoLoteria,
    "/simulador",
    // 09/11/2026 (auditoria de growth, achado T6): ~2.450 impressões em 90
    // dias na posição 8 com ~6 cliques. O título anterior prometia "todos os
    // concursos", mas o plano grátis confere os últimos 100 — o snippet
    // agora destaca o que vale para todo mundo: grátis, na hora, sem cadastro.
    `Eu teria ganho ${em} ${nome}? Confira seus números grátis`,
    `Digite seus números e veja na hora se eles já teriam sido premiados ${em} ${nome}: acertos por faixa, quanto teria gastado e quanto teria ganhado com os prêmios reais. Grátis e sem cadastro.`
  );
  if (!jogo) return base;

  // Link compartilhado: a prévia no WhatsApp é o card do jogo, e a página
  // não entra no índice (o canonical continua sendo /simulador), para não
  // criar uma URL indexável por jogo.
  const numeros = jogo.match(/\d+/g)?.join("-") ?? "";
  const trevosParam = trevos.length === 2 ? `&t=${trevos.join("-")}` : "";
  // Relativa: o metadataBase do layout raiz completa com o domínio.
  const card = `/api/simulador/card?l=${codigoLoteria}&j=${numeros}${trevosParam}&f=og`;
  return {
    ...base,
    robots: { index: false, follow: true },
    openGraph: { ...base.openGraph, images: [{ url: card, width: 1200, height: 630 }] },
    twitter: { card: "summary_large_image", images: [card] },
  };
}

// Free: últimos 100 concursos. Premium: histórico completo.
const LIMITE_FREE = LIMITE_HISTORICO_FREE;

export default async function SimuladorPage({
  params,
  searchParams,
}: {
  params: Promise<{ loteria: string }>;
  searchParams: ParamsBusca;
}) {
  const { loteria: codigoLoteria } = await params;
  const { jogo, trevos: trevosIniciais } = lerParamsJogo(await searchParams);
  const jogoInicial = jogo ? jogo.replace(/[-.;/]/g, " ") : null;

  if (!isCodigoLoteriaValido(codigoLoteria)) notFound();

  const loteria = await getLoteriaPorCodigo(codigoLoteria);
  if (!loteria) notFound();

  const totalLabel: Record<string, string> = {
    lotofacil:      "3.700+",
    megasena:       "3.000+",
    quina:          "6.400+",
    lotomania:      "2.600+",
    diadesorte:     "1.200+",
    maismilionaria: "360+",
    timemania:      "2.400+",
    duplasena:      "2.900+",
    supersete:      "860+",
  };
  const totalConcursosLabel = totalLabel[codigoLoteria] ?? "histórico completo";
  const { em, de } = preposicaoLoteria(codigoLoteria);

  const perguntasFrequentes = [
    {
      pergunta: `Como sei se eu já teria ganhado ${em} ${loteria.nome}?`,
      resposta: `Digite as dezenas que você costuma jogar no simulador abaixo. Ele confere essa combinação contra os concursos já realizados ${de} ${loteria.nome} (os últimos 100 no plano gratuito, todos os ${totalConcursosLabel} no Premium) e mostra em quais você teria batido alguma faixa premiada, com o valor real pago naquele concurso.`,
    },
    {
      pergunta: "O simulador aumenta minha chance de ganhar?",
      resposta: `Não. O simulador só mostra o que já aconteceu no passado — cada sorteio ${em} ${loteria.nome} é um evento independente, e nenhum padrão histórico muda a probabilidade do próximo concurso.`,
    },
    {
      pergunta: `Quantos concursos ${de} ${loteria.nome} o simulador testa?`,
      resposta: `O plano gratuito testa os últimos 100 concursos. O plano Premium testa o histórico completo — ${totalConcursosLabel} concursos ${de} ${loteria.nome}.`,
    },
  ];

  const jsonLdFaq = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: perguntasFrequentes.map((p) => ({
      "@type": "Question",
      name: p.pergunta,
      acceptedAnswer: { "@type": "Answer", text: p.resposta },
    })),
  };

  return (
    <>
      <TelemetriaBeacon tool="simulador" lottery={codigoLoteria} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdFaq) }}
      />
      <BreadcrumbJsonLd
        itens={[
          { nome: loteria.nome, caminho: `/${codigoLoteria}/resultados` },
          { nome: "Simulador", caminho: `/${codigoLoteria}/simulador` },
        ]}
      />
    <div className="container secao">
      <p className="eyebrow">Estatísticas de {loteria.nome}</p>
      <h1 className="titulo-edicao">Eu teria ganho {em} {loteria.nome}?</h1>

      <SimuladorHistoricoClient
        jogoInicial={jogoInicial}
        trevosIniciais={codigoLoteria === "maismilionaria" ? trevosIniciais : []}
        introducao={
          <div>
            <p className="subtitulo-edicao" style={{ maxWidth: 600 }}>
              Veja quanto teria gasto e ganho se tivesse apostado esse mesmo
              jogo{" "}
              <TextoPorPlano
                premium={`em cada um dos ${totalConcursosLabel} concursos`}
                free={`nos últimos ${LIMITE_FREE} concursos`}
              />{" "}da
              história {de} {loteria.nome}, com os prêmios históricos reais.
            </p>

            <SoParaFree>
              <div className="simulador-aviso-free">
                <span className="simulador-aviso-free__badge">Free</span>
                Simulação limitada aos últimos {LIMITE_FREE} concursos.{" "}
                <a href="/assinar" className="simulador-aviso-free__link">
                  Assine o Premium para rodar no histórico completo →
                </a>
              </div>
            </SoParaFree>

            {codigoLoteria === "duplasena" && (
              <div className="aviso-legal" style={{ marginBottom: 20 }}>
                <strong>Dupla Sena:</strong> cada concurso tem dois sorteios, e o simulador
                confere seu jogo contra os dois — se ele bater faixa premiada no 1º e no 2º
                sorteio do mesmo concurso, os dois prêmios entram na conta, exatamente como
                aconteceria na prática.
              </div>
            )}
          </div>
        }
        codigoLoteria={codigoLoteria}
        nomeLoteria={loteria.nome}
        dezenaMin={loteria.dezenaMin}
        dezenaMax={loteria.dezenaMax}
        // Tamanho do jogo que a pessoa marca (50 na Lotomania), não a
        // quantidade sorteada.
        qtdDezenasSorteadas={qtdDezenasAposta(codigoLoteria, loteria.qtdDezenasSorteadas)}
      />

      <div className="ferramenta-explicacao" style={{ maxWidth: 680, marginTop: 40 }}>
        <h2 className="bloco__titulo">Como funciona o simulador histórico</h2>
        <p>
          O simulador responde à pergunta: "e se eu tivesse jogado esse jogo todo
          concurso desde o início?" Você escolhe qualquer combinação de dezenas e o
          simulador calcula, para cada concurso do histórico {de} {loteria.nome}, quanto
          teria gasto (
          {ERAS_PRECO[codigoLoteria]
            ? "o preço do bilhete na época de cada concurso"
            : "o preço atual do bilhete, aplicado a todos os concursos"}
          ), quais prêmios teria ganho
          (usando os valores históricos reais de cada faixa em cada concurso) e o saldo
          acumulado ao longo do tempo.
          {temPrecoTeto(codigoLoteria) &&
            " Antes de 24/05/2015 não há tabela oficial de preços: o simulador usa R$ 2,50, o maior preço desse período, então o custo ali pode estar um pouco acima do real e o retorno, um pouco abaixo."}
        </p>
        <p>
          O resultado é quase sempre negativo — e isso é esperado. Como explicado no
          artigo sobre{" "}
          <a href="/dicas/retorno-ao-apostador" className="breadcrumb">
            retorno ao apostador
          </a>, a Caixa destina 43,79% da arrecadação a prêmios, e parte desse valor
          vai para reservas de concursos especiais: mais da metade de cada real
          apostado não volta como prêmio. O retorno de um jogo específico pode ficar
          bem abaixo disso
          {codigoLoteria === "megasena"
            ? " — na Mega-Sena, a sena acumula em cerca de 4 de cada 5 concursos e o prêmio fica concentrado em poucos ganhadores."
            : "."}
          O simulador transforma esse número abstrato em um resultado concreto com dados
          reais do histórico.
        </p>
        <p>
          O simulador também mostra os momentos em que o jogo ganhou alguma faixa ao
          longo do tempo — e a diferença entre o prêmio ganho e o total acumulado
          apostado até aquele ponto. É uma ferramenta de clareza financeira, não de
          estratégia: mostra o que teria acontecido, sem prometer o que vai acontecer.
        </p>
        <h3 style={{ fontWeight: 600, marginTop: 16, marginBottom: 8, fontSize: "0.95rem" }}>
          Free vs Premium
        </h3>
        <p>
          A versão gratuita simula os últimos 100 concursos. A versão Premium simula
          o histórico completo — {totalConcursosLabel} concursos para {loteria.nome} —
          o que permite ver o desempenho de qualquer jogo ao longo de toda a história
          da loteria.
        </p>
      </div>

      <div className="ferramenta-explicacao" style={{ maxWidth: 680, marginTop: 32 }}>
        <h2 className="bloco__titulo">Perguntas frequentes</h2>
        {perguntasFrequentes.map((p) => (
          <FaqItem key={p.pergunta}>
            {p.pergunta}
            <p>{p.resposta}</p>
          </FaqItem>
        ))}
      </div>
    </div>
    </>
  );
}

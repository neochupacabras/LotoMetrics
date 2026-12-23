import Link from "next/link";
import type { Metadata } from "next";
import Masthead from "@/components/Masthead";
import { SITE_URL, SITE_NAME, articleJsonLd } from "@/lib/seo";
import BreadcrumbJsonLd from "@/components/BreadcrumbJsonLd";
import { agendaPorExtenso, qtdSorteiosPorSemana } from "@/lib/calendario";

const SORTEIOS = qtdSorteiosPorSemana("quina");
const TITULO = `Quina: 5 de 80 dezenas, ${SORTEIOS} sorteios por semana`;
const DESCRICAO =
  `A Quina sorteia 5 dezenas entre 80 números, ${SORTEIOS} vezes por semana, e paga prêmio a partir de apenas 2 acertos — entenda as probabilidades reais de cada faixa.`;

export const metadata: Metadata = {
  title: TITULO,
  description: DESCRICAO,
  alternates: { canonical: `${SITE_URL}/dicas/quina` },
  openGraph: {
    title: TITULO, description: DESCRICAO,
    url: `${SITE_URL}/dicas/quina`,
    siteName: SITE_NAME, locale: "pt_BR", type: "article",
    images: [`${SITE_URL}/opengraph-image`],
  },
};

export default function ArtigoQuinaPage() {
  return (
    <>
      <BreadcrumbJsonLd
        itens={[
          { nome: "Dicas", caminho: "/dicas" },
          { nome: TITULO, caminho: "/dicas/quina" },
        ]}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            articleJsonLd({ titulo: TITULO, descricao: DESCRICAO, caminho: "/dicas/quina" })
          ),
        }}
      />
      <Masthead dicasAtiva />
      <main className="container secao" style={{ maxWidth: 760 }}>
        <p className="eyebrow">
          <Link href="/dicas" className="breadcrumb">← Dicas e estratégias</Link>
        </p>
        <h1 className="titulo-edicao">{TITULO}</h1>
        <p className="subtitulo-edicao">
          A Quina existe desde 1994 e é uma das loterias mais antigas da Caixa.
          Sorteia 5 de 80 dezenas {SORTEIOS} dias por semana, o mesmo ritmo da
          Lotofácil e do Dia de Sorte, e já paga prêmio com 2 acertos.
        </p>

        <h2 className="dica-artigo__subtitulo" style={{ marginTop: "36px" }}>Como funciona</h2>
        <p>
          O apostador escolhe entre 5 e 15 números de 1 a 80. A Caixa sorteia 5
          dezenas. Diferente da maioria das loterias, não existe "aposta mínima
          maior que o sorteado" obrigatória — apostar as 5 dezenas mínimas já
          concorre a todas as faixas.
        </p>
        <p>
          Os sorteios acontecem de {agendaPorExtenso("quina")} (horário de Brasília). A aposta simples de
          5 dezenas custa R$3,00.
        </p>

        <h2 className="dica-artigo__subtitulo" style={{ marginTop: "36px" }}>Faixas de premiação</h2>
        <div className="tabela-scroll">
          <table className="tabela-dados">
            <thead>
              <tr>
                <th>Faixa</th>
                <th className="num">Condição</th>
                <th className="num">Probabilidade (aposta 5 dezenas)</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>1ª</td><td className="num">5 acertos (quina)</td><td className="num">1 em 24.040.016</td></tr>
              <tr><td>2ª</td><td className="num">4 acertos (quadra)</td><td className="num">1 em 64.107</td></tr>
              <tr><td>3ª</td><td className="num">3 acertos (terno)</td><td className="num">1 em 866</td></tr>
              <tr><td>4ª</td><td className="num">2 acertos (duque)</td><td className="num">1 em 36</td></tr>
            </tbody>
          </table>
        </div>
        <p>
          A faixa de 2 acertos, com probabilidade de 1 em 36, é a mais fácil da
          Quina, mas não da Caixa: a dos 11 acertos da Lotofácil sai em 1 a cada
          11 apostas mínimas. E o duque paga pouco, geralmente de R$ 4 a R$ 6.
        </p>

        <h2 className="dica-artigo__subtitulo" style={{ marginTop: "36px" }}>Por que ela acumula tanto</h2>
        <p>
          Desde 2024, 86% dos concursos da Quina terminaram sem ganhador na faixa
          principal, praticamente o mesmo que na Mega-Sena. As apostas de um
          concurso comum cobrem só cerca de 13% das 24 milhões de combinações, e
          ter mais sorteios por semana não muda a chance de cada um. Os números
          estão em{" "}
          <Link href="/analises/quina-acumulos-e-volume-de-apostas">com que frequência a Quina acumula</Link>.
        </p>

        <h2 className="dica-artigo__subtitulo" style={{ marginTop: "36px" }}>Universo grande, histórico longo</h2>
        <p>
          Com mais de 7 mil concursos desde 1994, a Quina tem o maior
          histórico entre as loterias federais — dados suficientes para que a
          frequência de cada dezena já esteja próxima da média esperada. Use o{" "}
          <Link href="/quina/heatmap">Heatmap</Link> e as{" "}
          <Link href="/quina/tabelas/frequencia">tabelas de frequência</Link> para
          explorar esse histórico — sem esperar nenhuma vantagem preditiva dele.
        </p>

        <div className="aviso-legal" style={{ marginTop: "36px" }}>
          Probabilidades calculadas para aposta simples de 5 dezenas.
        </div>
        <p style={{ marginTop: "24px" }}>
          <Link href="/dicas" className="breadcrumb">← Voltar para Dicas e estratégias</Link>
        </p>
      </main>
    </>
  );
}

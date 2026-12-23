import Link from "next/link";
import type { Metadata } from "next";
import Masthead from "@/components/Masthead";
import BreadcrumbJsonLd from "@/components/BreadcrumbJsonLd";
import { SITE_URL, SITE_NAME, articleJsonLd } from "@/lib/seo";
import { CalcImpostoPremio } from "./CalcClient";
import { LIMITE_ISENCAO_PREMIO_TEXTO } from "@/lib/imposto-premio";

export const metadata: Metadata = {
  title: "Calculadora de Imposto sobre Prêmio de Loteria — LotoAnalítica",
  description: "O prêmio que a Caixa divulga já vem sem os 30% de imposto de renda. Descubra quanto era o prêmio bruto e quanto o Leão levou, na Mega-Sena, na Lotofácil e nas outras loterias.",
  alternates: { canonical: `${SITE_URL}/calculadoras/imposto-premio-loteria` },
  openGraph: { title: "Imposto sobre Prêmio de Loteria", description: "Quanto de imposto de renda já saiu de um prêmio de loteria antes de a Caixa divulgar o valor.", url: `${SITE_URL}/calculadoras/imposto-premio-loteria`, siteName: SITE_NAME, locale: "pt_BR", type: "website", images: [`${SITE_URL}/opengraph-image`] },
};

export default function CalcImpostoPremioPage() {
  return (
    <>
      <BreadcrumbJsonLd
        itens={[
          { nome: "Calculadoras", caminho: "/calculadoras" },
          { nome: "Calculadora de Imposto sobre Prêmio de Loteria — LotoAnalítica", caminho: "/calculadoras/imposto-premio-loteria" },
        ]}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            articleJsonLd({ titulo: "Calculadora de Imposto sobre Prêmio de Loteria — LotoAnalítica", descricao: "O prêmio que a Caixa divulga já vem sem os 30% de imposto de renda. Descubra quanto era o prêmio bruto e quanto o Leão levou, na Mega-Sena, na Lotofácil e nas outras loterias.", caminho: "/calculadoras/imposto-premio-loteria" })
          ),
        }}
      />
      <Masthead calculadorasAtiva />
      <main className="container secao" style={{ maxWidth: 720 }}>
        <p className="eyebrow"><Link href="/calculadoras" className="breadcrumb">← Calculadoras</Link></p>
        <div className="calc-header calc-header--rust">
          <span className="calc-header__emoji">🦁</span>
          <div>
            <p className="calc-header__cat">Loteria</p>
            <h1 className="titulo-edicao" style={{ marginBottom: 4 }}>Imposto sobre Prêmio de Loteria</h1>
            <p style={{ color: "var(--ink-soft)", fontSize: "0.9rem" }}>Quanto o Leão já levou antes de a Caixa divulgar o prêmio</p>
          </div>
        </div>
        <CalcImpostoPremio />

        <div className="calc-info calc-info--rust">
          <strong>O valor divulgado já é o que a aposta recebe.</strong> A Caixa retém 30% de imposto de renda na fonte (Lei 4.506/1964, art. 14) e publica o prêmio depois desse desconto. Conferimos isso nos resultados: em 280 concursos da Mega-Sena e 585 da Quina, o prêmio publicado das faixas tributadas foi sempre 70% do valor bruto. Prêmios de até {LIMITE_ISENCAO_PREMIO_TEXTO}, a primeira faixa da tabela mensal do IRPF, são isentos (Lei 11.941/2009, art. 56). O artigo fala em tributar só o que passa desse limite, mas nos resultados o desconto aparece sobre o prêmio inteiro, e é assim que a calculadora faz a conta.
        </div>

        <div style={{ marginTop: 28 }}>
          <p className="bloco__titulo" style={{ marginBottom: 12 }}>Relacionados</p>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <Link href="/dicas/retorno-ao-apostador" className="botao-copiar" style={{ fontSize: "0.85rem" }}>Retorno ao apostador</Link>
            <Link href="/calculadoras/quanto-rende-o-premio" className="botao-copiar" style={{ fontSize: "0.85rem" }}>Quanto rende o prêmio</Link>
            <Link href="/calculadoras/rateio-bolao" className="botao-copiar" style={{ fontSize: "0.85rem" }}>Rateio de bolão</Link>
            <Link href="/megasena/probabilidades" className="botao-copiar" style={{ fontSize: "0.85rem" }}>Probabilidades da Mega-Sena</Link>
          </div>
        </div>

        {/* ── Manual de uso ─────────────────────────────────────────────── */}
        <div className="calc-manual">
          <p className="calc-manual__titulo">Como usar a Calculadora de Imposto sobre Prêmio</p>
          <ol className="calc-manual__passos">
            <li className="calc-manual__passo">
              <span className="calc-manual__num">1</span>
              <div className="calc-manual__texto"><strong>Digite o prêmio por aposta</strong> — o estimado antes do sorteio ou o publicado no resultado. Se houver mais de um ganhador, use a parte de cada aposta.</div>
            </li>
            <li className="calc-manual__passo">
              <span className="calc-manual__num">2</span>
              <div className="calc-manual__texto"><strong>Veja de onde ele veio</strong> — o prêmio antes do imposto e quanto a Caixa reteve. O valor que você digitou não sofre outro desconto.</div>
            </li>
          </ol>
          <div className="calc-manual__dica" dangerouslySetInnerHTML={{__html: "<strong>Sobre declarar no Imposto de Renda:</strong> mesmo com o imposto já retido na fonte, o valor recebido precisa ser informado na declaração anual, na ficha \"Rendimentos Sujeitos à Tributação Exclusiva/Definitiva\". Num bolão, o imposto é calculado sobre o prêmio da aposta, não sobre a parte de cada participante."}} />
        </div>
      </main>
    </>
  );
}

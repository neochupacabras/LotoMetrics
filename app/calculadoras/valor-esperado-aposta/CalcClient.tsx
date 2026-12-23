"use client";
import { useState, useMemo } from "react";
import { REPASSE, REPASSE_PCT } from "@/lib/repasse";
import { precoAtual } from "@/lib/precos-loteria";

function fmtBRL(v: number): string {
  return v.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 4 });
}

const EXEMPLOS = [
  { label: "Mega-Sena (sena)", custo: precoAtual("megasena"), premio: 50_000_000, umEm: 50_063_860 },
  { label: "Lotofácil (só 15 pontos)", custo: precoAtual("lotofacil"), premio: 1_500_000, umEm: 3_268_760 },
  { label: "Aposta com amigo 50/50", custo: 20, premio: 40, umEm: 2 },
];

export function CalcValorEsperado() {
  const [custo, setCusto] = useState("6");
  const [premio, setPremio] = useState("50000000");
  const [umEm, setUmEm] = useState("50063860");

  const vCusto = parseFloat(custo.replace(",", ".")) || 0;
  const vPremio = parseFloat(premio.replace(",", ".")) || 0;
  const vUmEm = parseFloat(umEm.replace(",", ".")) || 1;

  const { probabilidade, valorEsperado, evLiquido, retornoPorReal } = useMemo(() => {
    const p = 1 / vUmEm;
    const ve = p * vPremio;
    const evL = ve - vCusto;
    const rpr = vCusto > 0 ? ve / vCusto : 0;
    return { probabilidade: p, valorEsperado: ve, evLiquido: evL, retornoPorReal: rpr };
  }, [vCusto, vPremio, vUmEm]);

  function aplicarExemplo(ex: typeof EXEMPLOS[number]) {
    setCusto(String(ex.custo));
    setPremio(String(ex.premio));
    setUmEm(String(ex.umEm));
  }

  return (
    <div className="calc-painel">
      <div className="calc-painel__corpo">
        <div className="calc-campos">
          <div className="calc-campo">
            <label>Custo da aposta (R$)</label>
            <input className="calc-input calc-input--destaque" type="text" inputMode="decimal" value={custo} onChange={e => setCusto(e.target.value)} />
          </div>
          <div className="calc-campo">
            <label>Prêmio, se ganhar (R$)</label>
            <input className="calc-input calc-input--destaque" type="text" inputMode="decimal" value={premio} onChange={e => setPremio(e.target.value)} />
          </div>
        </div>
        <div className="calc-campo">
          <label>Probabilidade — 1 em quantos</label>
          <input className="calc-input calc-input--destaque" type="text" inputMode="decimal" value={umEm} onChange={e => setUmEm(e.target.value)} />
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 12 }}>
          {EXEMPLOS.map(ex => (
            <button key={ex.label} type="button" className="botao-copiar" onClick={() => aplicarExemplo(ex)} style={{ fontSize: "0.78rem" }}>
              {ex.label}
            </button>
          ))}
        </div>
        {/* A calculadora considera um único prêmio. Na Lotofácil, os prêmios de
            11 a 14 acertos pesam muito no retorno: só a faixa de 15 dá ~13%,
            o total é o de lib/repasse.ts (auditoria da Lotofácil, LF-29). */}
        <p className="calc-info" style={{ marginTop: 12, fontSize: "0.82rem" }}>
          Os exemplos consideram só a faixa principal. Na Lotofácil, somando as faixas de
          11 a 14 acertos, a Caixa devolve em média {REPASSE} do valor apostado — cerca de
          R$ {((3.5 * REPASSE_PCT) / 100).toFixed(2).replace(".", ",")} a cada aposta de R$ 3,50. Na Mega-Sena, a quina e a quadra
          ficam de fora do exemplo: recebem 10% do prêmio bruto cada, o equivalente
          a {(REPASSE_PCT * 0.2).toFixed(2).replace(".", ",")}% da arrecadação somadas.
        </p>
      </div>

      <div className="calc-painel__resultado calc-painel__resultado--ochre">
        <div className="calc-resultado-label">Valor esperado da aposta</div>
        <div className="calc-resultado-numero calc-resultado-numero--ochre">{fmtBRL(valorEsperado)}</div>
        <div className="calc-resultado-extra">
          {evLiquido < 0
            ? `Em média, você perde ${fmtBRL(Math.abs(evLiquido))} a cada aposta dessas`
            : `Em média, você ganha ${fmtBRL(evLiquido)} a cada aposta dessas`}
        </div>
        <div className="calc-metricas" style={{ marginTop: 16 }}>
          <div className="calc-metrica"><div className="calc-metrica__valor">{(probabilidade * 100).toFixed(8).replace(".", ",")}%</div><div className="calc-metrica__label">Probabilidade</div></div>
          <div className="calc-metrica"><div className="calc-metrica__valor" style={{ color: evLiquido < 0 ? "var(--rust)" : "var(--pine)" }}>{fmtBRL(evLiquido)}</div><div className="calc-metrica__label">Valor esperado líquido</div></div>
          <div className="calc-metrica"><div className="calc-metrica__valor">{(retornoPorReal * 100).toFixed(1).replace(".", ",")}%</div><div className="calc-metrica__label">Retorno por real gasto</div></div>
        </div>
      </div>
    </div>
  );
}

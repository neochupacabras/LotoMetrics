"use client";
import { useMemo, useState } from "react";
import { impostoSobrePremio, LIMITE_ISENCAO_PREMIO, LIMITE_ISENCAO_PREMIO_TEXTO } from "@/lib/imposto-premio";

function fmtBRL(v: number): string {
  return v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function parseValor(texto: string): number {
  const limpo = texto.replace(/[^\d,]/g, "").replace(",", ".");
  const n = parseFloat(limpo);
  return Number.isFinite(n) ? n : 0;
}

export function CalcImpostoPremio() {
  const [valorTexto, setValorTexto] = useState("1.000.000");

  const { bruto, imposto, liquido } = useMemo(() => {
    const bruto = parseValor(valorTexto);
    const imposto = impostoSobrePremio(bruto);
    return { bruto, imposto, liquido: bruto - imposto };
  }, [valorTexto]);

  return (
    <div className="calc-painel">
      <div className="calc-painel__corpo">
        <div className="calc-campo">
          <label htmlFor="valorPremio">Valor do prêmio (antes do imposto)</label>
          <input
            id="valorPremio"
            className="calc-input calc-input--destaque"
            type="text"
            inputMode="decimal"
            placeholder="ex: 1.000.000"
            value={valorTexto}
            onChange={(e) => setValorTexto(e.target.value)}
          />
          <span className="campo-filtro__nota">
            Use o valor estimado que costuma ser anunciado antes do sorteio — é o valor bruto, antes do imposto.
          </span>
        </div>
      </div>
      <div className="calc-painel__resultado calc-painel__resultado--rust">
        <div className="calc-resultado-label">Desse prêmio, você recebe líquido</div>
        <div className="calc-resultado-numero calc-resultado-numero--rust">{fmtBRL(liquido)}</div>
        <div className="calc-resultado-extra">
          {bruto <= LIMITE_ISENCAO_PREMIO
            ? `Até ${LIMITE_ISENCAO_PREMIO_TEXTO} o prêmio é isento de imposto de renda`
            : `30% sobre o que passa de ${LIMITE_ISENCAO_PREMIO_TEXTO} ficam retidos na fonte (${((100 * imposto) / bruto).toLocaleString("pt-BR", { maximumFractionDigits: 1 })}% do prêmio)`}
        </div>
        <div className="calc-metricas" style={{ marginTop: 16 }}>
          <div className="calc-metrica">
            <div className="calc-metrica__valor">{fmtBRL(bruto)}</div>
            <div className="calc-metrica__label">Prêmio bruto</div>
          </div>
          <div className="calc-metrica">
            <div className="calc-metrica__valor" style={{ color: "var(--rust)" }}>{fmtBRL(imposto)}</div>
            <div className="calc-metrica__label">Imposto retido</div>
          </div>
          <div className="calc-metrica">
            <div className="calc-metrica__valor" style={{ color: "var(--pine)" }}>{fmtBRL(liquido)}</div>
            <div className="calc-metrica__label">Valor líquido</div>
          </div>
        </div>
      </div>
    </div>
  );
}

"use client";
import { useMemo, useState } from "react";
import { LIMITE_ISENCAO_PREMIO_TEXTO, origemDoPremioDivulgado } from "@/lib/imposto-premio";
import { lerValor } from "@/lib/rendimento-premio";

function fmtBRL(v: number): string {
  // Centavos só atrapalham em valores grandes (e estouram a caixa no celular).
  const casas = v >= 100_000 ? 0 : 2;
  return v.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
    minimumFractionDigits: casas,
    maximumFractionDigits: casas,
  });
}

export function CalcImpostoPremio() {
  const [valorTexto, setValorTexto] = useState("1.000.000");

  const { divulgado, situacao, bruto, imposto } = useMemo(() => {
    const divulgado = lerValor(valorTexto);
    return { divulgado, ...origemDoPremioDivulgado(divulgado) };
  }, [valorTexto]);

  return (
    <div className="calc-painel">
      <div className="calc-painel__corpo">
        <div className="calc-campo">
          <label htmlFor="valorPremio">Prêmio por aposta divulgado pela Caixa</label>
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
            Pode ser o valor estimado antes do sorteio ou o publicado no resultado: os dois já vêm sem o imposto.
          </span>
        </div>
      </div>
      <div className="calc-painel__resultado calc-painel__resultado--rust">
        <div className="calc-resultado-label">Desse prêmio, a aposta recebe</div>
        <div className="calc-resultado-numero calc-resultado-numero--rust" style={{ fontSize: "clamp(1.5rem, 7vw, 2.6rem)" }}>{fmtBRL(divulgado)}</div>
        <div className="calc-resultado-extra">
          {situacao === "isento" &&
            divulgado > 0 &&
            `Prêmio isento: antes do imposto, ele não passa de ${LIMITE_ISENCAO_PREMIO_TEXTO}.`}
          {situacao === "tributado" &&
            "Nada mais a descontar: os 30% de imposto de renda saíram antes de a Caixa divulgar o valor."}
          {situacao === "indefinido" &&
            `Nada mais a descontar. Só por este valor não dá para saber se o prêmio era isento (até ${LIMITE_ISENCAO_PREMIO_TEXTO}) ou se já teve 30% retidos; os números abaixo valem para o segundo caso.`}
        </div>
        <div className="calc-metricas" style={{ marginTop: 16, gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 175px), 1fr))" }}>
          <div className="calc-metrica">
            <div className="calc-metrica__valor" style={{ fontSize: "1.08rem" }}>{fmtBRL(bruto)}</div>
            <div className="calc-metrica__label">Prêmio antes do imposto</div>
          </div>
          <div className="calc-metrica">
            <div className="calc-metrica__valor" style={{ fontSize: "1.08rem", color: "var(--rust)" }}>{fmtBRL(imposto)}</div>
            <div className="calc-metrica__label">Imposto já retido</div>
          </div>
          <div className="calc-metrica">
            <div className="calc-metrica__valor" style={{ fontSize: "1.08rem", color: "var(--pine)" }}>{fmtBRL(divulgado)}</div>
            <div className="calc-metrica__label">Valor recebido</div>
          </div>
        </div>
      </div>
    </div>
  );
}

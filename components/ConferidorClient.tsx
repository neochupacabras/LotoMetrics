"use client";

import { acertosPremiavamNoConcurso, PRIMEIRO_CONCURSO_DUQUE_QUINA } from "@/lib/situacao-concurso";
import { memo, useMemo, useState, useTransition } from "react";
import Link from "next/link";
import SeletorColunasSuperSete from "./SeletorColunasSuperSete";
import dynamic from "next/dynamic";
import { conferirJogoAction, calcularRetornoFinanceiroAction, ConferidorActionResult } from "@/lib/conferidor-actions";
import { apostasSimples, maxDezenasConferidor, simplesComAcertos } from "@/lib/aposta-multipla";
import { precoAtual } from "@/lib/precos-loteria";
import { FAIXAS_PREMIADAS } from "@/lib/probabilidades";
import { formatarData, formatarDezena, qtdDezenasAposta } from "@/lib/format";
import GraficoBarras from "./GraficoBarras";
import InsightCallout from "./InsightCallout";
import { LOTERIAS_COM_OCR } from "@/lib/ocr-suporte";
import { usePlanoUsuario } from "@/components/auth/PlanoUsuarioProvider";

// Importação dinâmica para não incluir no bundle inicial
const ConferidorFoto = dynamic(() => import("./ConferidorFoto"), { ssr: false });

export default function ConferidorClient({
  codigoLoteria,
  dezenaMin,
  dezenaMax,
  qtdDezenasSorteadas,
}: {
  codigoLoteria: string;
  dezenaMin: number;
  dezenaMax: number;
  qtdDezenasSorteadas: number;
}) {
  // Plano lido no navegador, para a página poder sair do cache (ISR). O
  // limite de conferências do Free é decidido pela action
  // (lib/conferidor-plano.ts); a tela só reflete o que o servidor responde.
  // A foto do bilhete é conferida de novo no servidor (app/api/ocr).
  const { carregando, logado, isPremium } = usePlanoUsuario();
  const ehSuperSete = codigoLoteria === "supersete";
  // Foto do bilhete: as 9 loterias (lib/ocr-suporte.ts). No Super Sete a
  // leitura devolve um algarismo por coluna, na ordem.
  const temOcr = LOTERIAS_COM_OCR.has(codigoLoteria);
  // Quantas dezenas a pessoa marca: 50 na Lotomania e 10 na Timemania, que
  // sorteiam 20 e 7. O servidor (lib/conferidor-actions.ts) usa a mesma regra.
  const qtdAposta = qtdDezenasAposta(codigoLoteria, qtdDezenasSorteadas);
  // Na Quina, de 5 a 15 números (QN-11); nas demais, só a aposta simples.
  const qtdMax = maxDezenasConferidor(codigoLoteria, qtdAposta);
  const aceitaMultipla = qtdMax > qtdAposta;
  const [aba, setAba] = useState<"manual" | "foto">("manual");
  const [selecionadas, setSelecionadas] = useState<Set<number>>(new Set());
  const [colunas, setColunas] = useState<number[]>([0, 0, 0, 0, 0, 0, 0]);
  const [trevosSelecionados, setTrevosSelecionados] = useState<Set<number>>(new Set());
  const [textoColar, setTextoColar] = useState("");
  const [resultado, setResultado] = useState<ConferidorActionResult | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  // Resposta do servidor sobre o limite do Free (null = sem limite).
  const [restantes, setRestantes] = useState<number | null>(null);
  const [limiteAtingido, setLimiteAtingido] = useState(false);

  // Callback chamado quando OCR detecta dezenas — preenche o seletor
  function handleDezenasDetectadas(dezenas: number[]) {
    if (ehSuperSete) {
      // Colunas que o OCR não leu ficam em 0 para a pessoa corrigir.
      setColunas(Array.from({ length: 7 }, (_, i) => dezenas[i] ?? 0));
    } else {
      setSelecionadas(new Set(dezenas.slice(0, qtdMax)));
    }
    setAba("manual"); // volta para a aba manual para o usuário confirmar
    setResultado(null);
    setErro(null);
  }

  const todasDezenas = useMemo(
    () => Array.from({ length: dezenaMax - dezenaMin + 1 }, (_, i) => dezenaMin + i),
    [dezenaMin, dezenaMax]
  );

  function toggleDezena(d: number) {
    setResultado(null);
    setErro(null);
    setSelecionadas((prev) => {
      const novo = new Set(prev);
      if (novo.has(d)) {
        novo.delete(d);
      } else if (novo.size < qtdMax) {
        novo.add(d);
      }
      return novo;
    });
  }

  function lerTextoColado(): Set<number> {
    const numeros = (textoColar.match(/\d+/g) ?? [])
      .map(Number)
      .filter((n) => n >= dezenaMin && n <= dezenaMax);
    return new Set(Array.from(new Set(numeros)).slice(0, qtdMax));
  }

  function aplicarTextoColado() {
    setSelecionadas(lerTextoColado());
    setResultado(null);
    setErro(null);
  }

  function limpar() {
    setSelecionadas(new Set());
    setColunas([0, 0, 0, 0, 0, 0, 0]);
    setTrevosSelecionados(new Set());
    setTextoColar("");
    setResultado(null);
    setErro(null);
  }

  function toggleTrevo(t: number) {
    setTrevosSelecionados(prev => {
      const novo = new Set(prev);
      if (novo.has(t)) novo.delete(t);
      else if (novo.size < 2) novo.add(t);
      return novo;
    });
  }

  const usaTrevos = codigoLoteria === "maismilionaria";

  // Conta os cliques barrados pela validação: muda a `key` da mensagem de
  // erro e a animação dela roda de novo. Sem isso, clicar outra vez em
  // Conferir com o jogo incompleto não mudava nada na tela (rage click de
  // 49 cliques no Sentry, LOTOANALITICA-J).
  const [tentativasInvalidas, setTentativasInvalidas] = useState(0);

  function recusar(mensagem: string) {
    setErro(mensagem);
    setTentativasInvalidas((n) => n + 1);
  }

  function handleConferir() {
    setErro(null);
    setResultado(null);

    // Quem digitou ou colou os números e foi direto em Conferir, sem clicar
    // em "Usar", espera que eles valham.
    let dezenas = selecionadas;
    if (!ehSuperSete && selecionadas.size < qtdAposta && textoColar.trim() !== "") {
      const coladas = lerTextoColado();
      if (coladas.size > selecionadas.size) {
        dezenas = coladas;
        setSelecionadas(coladas);
      }
    }

    if (!ehSuperSete && dezenas.size < qtdAposta) {
      const faltam = qtdAposta - dezenas.size;
      recusar(
        dezenas.size === 0
          ? `Marque ${aceitaMultipla ? `de ${qtdAposta} a ${qtdMax}` : `as ${qtdAposta}`} dezenas do seu jogo na grade (ou cole os números e clique em Usar).`
          : `${faltam === 1 ? "Falta 1 dezena" : `Faltam ${faltam} dezenas`}: você marcou ${dezenas.size} de ${qtdAposta}${aceitaMultipla ? ", o mínimo" : ""}.`
      );
      return;
    }
    if (usaTrevos && trevosSelecionados.size !== 2) {
      recusar(`Marque os 2 trevos do seu jogo (você marcou ${trevosSelecionados.size}).`);
      return;
    }

    startTransition(async () => {
      const r = await conferirJogoAction(
        codigoLoteria,
        ehSuperSete ? colunas : Array.from(dezenas),
        usaTrevos ? Array.from(trevosSelecionados) : undefined
      );
      setRestantes(r.restantes ?? null);
      setLimiteAtingido(r.limiteAtingido === true);
      if (!r.ok) {
        setErro(r.erro ?? "Não foi possível conferir esse jogo.");
      } else {
        setResultado(r);
      }
    });
  }

  return (
    <div>
      {/* Toggle Manual / Foto */}
      {temOcr && (
        <div className="modo-toggle" style={{ alignSelf: "flex-start", marginBottom: 20 }}>
          <button
            type="button"
            className="modo-toggle__botao"
            data-ativo={aba === "manual"}
            onClick={() => setAba("manual")}
          >
            Digitar dezenas
          </button>
          <button
            type="button"
            className="modo-toggle__botao"
            data-ativo={aba === "foto"}
            onClick={() => setAba("foto")}
          >
            Foto do bilhete
            {!carregando && !isPremium && <span className="modo-toggle__lock">✦ Premium</span>}
          </button>
        </div>
      )}

      {/* Aba Foto */}
      {temOcr && aba === "foto" && (
        <ConferidorFoto
          codigoLoteria={codigoLoteria}
          qtdNumeros={qtdAposta}
          isPremium={isPremium}
          logado={logado}
          onDezenasDetectadas={handleDezenasDetectadas}
        />
      )}

      {/* Aba Manual */}
      {(!temOcr || aba === "manual") && (
      <>
      {ehSuperSete ? (
        <>
          <p className="bloco__nota">
            Escolha o dígito de cada uma das 7 colunas do seu jogo.
          </p>
          <SeletorColunasSuperSete valores={colunas} onChange={setColunas} />
        </>
      ) : (
        <>
      <p className="bloco__nota">
        Selecione {aceitaMultipla ? `de ${qtdAposta} a ${qtdMax}` : `as ${qtdAposta}`} dezenas do seu jogo, ou cole abaixo (aceita
        qualquer formato, inclusive o que o gerador de jogos copia).
      </p>

      <div className="campo-filtro" style={{ maxWidth: 520, margin: "12px 0" }}>
        <input
          type="text"
          placeholder="ex: 01 - 02 - 05 - 09 ..."
          value={textoColar}
          onChange={(e) => setTextoColar(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              aplicarTextoColado();
            }
          }}
          style={{
            flex: 1,
            padding: "8px 10px",
            border: "1px solid var(--line-strong)",
            borderRadius: "3px",
            fontFamily: "var(--font-mono)",
            fontSize: "0.85rem",
          }}
        />
        <button type="button" className="botao-copiar" onClick={aplicarTextoColado}>
          Usar
        </button>
      </div>

      <div className="grade-dezenas">
        {todasDezenas.map((d) => (
          <button
            key={d}
            type="button"
            className="dezena-selecionavel"
            data-selecionada={selecionadas.has(d)}
            disabled={!selecionadas.has(d) && selecionadas.size >= qtdMax}
            onClick={() => toggleDezena(d)}
          >
            {formatarDezena(d)}
          </button>
        ))}
      </div>

      <p className="fechamento-resumo">
        {aceitaMultipla
          ? `${selecionadas.size} ${selecionadas.size === 1 ? "dezena selecionada" : "dezenas selecionadas"} (de ${qtdAposta} a ${qtdMax})`
          : `${selecionadas.size} de ${qtdAposta} dezenas selecionadas`}
      </p>
      {selecionadas.size > qtdAposta && (
        <p className="bloco__nota">
          {selecionadas.size} números equivalem a{" "}
          {apostasSimples(selecionadas.size, qtdAposta).toLocaleString("pt-BR")} apostas simples:{" "}
          {emReais(apostasSimples(selecionadas.size, qtdAposta) * precoAtual(codigoLoteria))} por concurso, no preço de hoje.
        </p>
      )}
        </>
      )}

      {usaTrevos && (
        <>
          <p className="bloco__nota" style={{ marginTop: 16 }}>
            Selecione os 2 trevos do seu jogo.
          </p>
          <div className="grade-dezenas" style={{ maxWidth: 260 }}>
            {[1, 2, 3, 4, 5, 6].map((t) => (
              <button
                key={t}
                type="button"
                className="dezena-selecionavel"
                data-selecionada={trevosSelecionados.has(t)}
                disabled={!trevosSelecionados.has(t) && trevosSelecionados.size >= 2}
                onClick={() => toggleTrevo(t)}
              >
                {t}
              </button>
            ))}
          </div>
          <p className="fechamento-resumo">
            {trevosSelecionados.size} de 2 trevos selecionados
          </p>
        </>
      )}

      <div style={{ display: "flex", gap: "10px" }}>
        <button type="button" className="botao-gerar" onClick={handleConferir} disabled={pending || limiteAtingido}>
          {pending ? (<><span className="spinner-inline" aria-hidden /> Conferindo...</>) : "Conferir contra todo o histórico"}
        </button>
        <button type="button" className="botao-copiar" onClick={limpar}>
          Limpar
        </button>
      </div>

      {erro && (
        <p key={tentativasInvalidas} className="gerador-erro gerador-erro--destaque" role="alert">
          {erro}
        </p>
      )}

      {resultado?.ok && resultado.dados && (
        <ResultadoConferidor
          dados={resultado.dados}
          codigoLoteria={codigoLoteria}
          qtdMarcadas={ehSuperSete ? qtdAposta : selecionadas.size}
          qtdAposta={qtdAposta}
        />
      )}

      </>
      )}

      {!isPremium && restantes !== null && !limiteAtingido && (
        <p className="bloco__nota">
          {restantes === 0
            ? "Essa foi sua última conferência grátis por enquanto. Uma nova libera 24 horas depois da mais antiga."
            : restantes === 1
              ? "Resta 1 conferência grátis nas próximas 24 horas."
              : `Restam ${restantes} conferências grátis nas próximas 24 horas.`}
        </p>
      )}

      {!isPremium && (limiteAtingido || restantes === 0) && (
        <div className="conferidor-premium-cta">
          <p className="conferidor-premium-cta__texto">
            Quer conferir mais jogos? O plano gratuito confere 3 jogos a cada 24 horas; com o
            Premium, quantos quiser.
          </p>
          <Link href="/assinar" className="botao-gerar">
            Assinar Premium →
          </Link>
          {!logado && (
            <Link href={`/entrar?next=/${codigoLoteria}/conferidor`} className="conferidor-premium-cta__entrar">
              Já tenho uma conta
            </Link>
          )}
        </div>
      )}
    </div>
  );
}

function emReais(v: number): string {
  return v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

// "1 com 3 acertos, 21 com 2": as apostas simples premiadas dentro da múltipla.
export function descreverPremiadas(
  codigoLoteria: string,
  numero: number,
  marcadas: number,
  qtdAposta: number,
  acertos: number
): string {
  return (FAIXAS_PREMIADAS[codigoLoteria] ?? [])
    .filter((alvo) => acertosPremiavamNoConcurso(codigoLoteria, numero, alvo))
    .sort((a, b) => b - a)
    .map((alvo) => ({ alvo, vezes: simplesComAcertos(marcadas, qtdAposta, acertos, alvo) }))
    .filter((x) => x.vezes > 0)
    .map((x, i) => `${x.vezes.toLocaleString("pt-BR")} com ${x.alvo}${i === 0 ? " acertos" : ""}`)
    .join(", ");
}

// memo: o resultado não depende do que se digita no campo de colar números.
// Sem isso cada tecla rerenderizava o gráfico (Recharts) — ver GraficoBarras.
const ResultadoConferidor = memo(function ResultadoConferidor({
  dados,
  codigoLoteria,
  qtdMarcadas,
  qtdAposta,
}: {
  dados: NonNullable<ConferidorActionResult["dados"]>;
  codigoLoteria: string;
  qtdMarcadas: number;
  qtdAposta: number;
}) {
  const multipla = qtdMarcadas > qtdAposta;
  const barras = useMemo(
    () =>
      dados.distribuicaoPontos.map((d) => ({
        rotulo: String(d.pontos),
        valor: d.ocorrencias,
        destaque: dados.melhorResultado ? d.pontos === dados.melhorResultado.pontos : false,
      })),
    [dados]
  );
  return (
    <div className="bloco">
      {dados.ultimoConcurso && (
        <div className="jogo-gerado" style={{ marginBottom: "14px" }}>
          <p className="bloco__nota" style={{ margin: "0 0 8px" }}>
            No último concurso (#{dados.ultimoConcurso.numero}, {formatarData(dados.ultimoConcurso.dataSorteio)})
          </p>
          <p style={{ fontFamily: "var(--font-mono)", fontSize: "1.6rem", margin: 0 }}>
            {dados.ultimoConcurso.pontos} pontos
          </p>
        </div>
      )}

      {dados.melhorResultado && (
        <InsightCallout kicker="Resumo desse jogo no histórico">
          Em <strong>{dados.totalConcursosAnalisados} concursos</strong> já sorteados, esse jogo
          bateu uma faixa premiada{" "}
          <strong>
            {dados.acertosNasFaixas.length}{" "}
            {dados.acertosNasFaixas.length === 1 ? "vez" : "vezes"}
          </strong>
          . O melhor resultado foi <strong>{dados.melhorResultado.pontos} pontos</strong>, no
          concurso #{dados.melhorResultado.numero} ({formatarData(dados.melhorResultado.dataSorteio)}).
        </InsightCallout>
      )}

      <h2 className="bloco__titulo" style={{ marginTop: "24px" }}>
        Distribuição completa
      </h2>
      <GraficoBarras
        dados={barras}
        rotuloValor="concursos"
        altura={240}
      />
      <div className="tabela-scroll">
        <table className="tabela-dados">
        <thead>
          <tr>
            <th>Pontos</th>
            <th className="num">Quantas vezes</th>
          </tr>
        </thead>
        <tbody>
          {dados.distribuicaoPontos.map((d) => (
            <tr key={d.pontos}>
              <td>{d.pontos}</td>
              <td className="num">{d.ocorrencias}</td>
            </tr>
          ))}
        </tbody>
      </table>
      </div>

      {codigoLoteria === "quina" && (
        <p className="bloco__nota">
          Na Quina, 2 acertos só dão prêmio desde o concurso{" "}
          {PRIMEIRO_CONCURSO_DUQUE_QUINA}, de 16/05/2016. Antes disso, aparecem na
          distribuição, mas não contam como faixa premiada.
        </p>
      )}

      <RetornoFinanceiroSection
        codigoLoteria={codigoLoteria}
        acertosNasFaixas={dados.acertosNasFaixas}
        totalConcursosAnalisados={dados.totalConcursosAnalisados}
        qtdMarcadas={qtdMarcadas}
        qtdAposta={qtdAposta}
      />

      {dados.acertosNasFaixas.length > 0 ? (
        <>
          <h2 className="bloco__titulo">Concursos em que bateu faixa premiada</h2>
          <div className="tabela-scroll">
        <table className="tabela-dados">
            <thead>
              <tr>
                <th>Concurso</th>
                <th>Data</th>
                <th className="num">Pontos</th>
                {multipla && <th>Apostas simples premiadas</th>}
              </tr>
            </thead>
            <tbody>
              {dados.acertosNasFaixas.map((r, i) => (
                <tr key={`${r.numero}-${i}`}>
                  <td>#{r.numero}</td>
                  <td>{formatarData(r.dataSorteio)}</td>
                  <td className="num">
                    {r.pontos}{r.sorteio ? ` (${r.sorteio}º sorteio)` : ""}
                  </td>
                  {multipla && (
                    <td>{descreverPremiadas(codigoLoteria, r.numero, qtdMarcadas, qtdAposta, r.pontos)}</td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
      </div>
        </>
      ) : (
        <p className="bloco__nota">
          Esse jogo nunca bateu uma faixa premiada em nenhum dos {dados.totalConcursosAnalisados}{" "}
          concursos já sorteados.
        </p>
      )}

      <div className="aviso-legal">
        Isso é uma checagem puramente histórica — esse jogo específico já teve esses
        resultados no passado, mas isso não diz nada sobre o que vai acontecer no próximo
        concurso. Cada sorteio é independente dos anteriores.
      </div>
    </div>
  );
});

function RetornoFinanceiroSection({
  codigoLoteria,
  acertosNasFaixas,
  totalConcursosAnalisados,
  qtdMarcadas,
  qtdAposta,
}: {
  codigoLoteria: string;
  acertosNasFaixas: NonNullable<ConferidorActionResult["dados"]>["acertosNasFaixas"];
  totalConcursosAnalisados: number;
  qtdMarcadas: number;
  qtdAposta: number;
}) {
  const [preco, setPreco] = useState("");
  const [resultado, setResultado] = useState<Awaited<
    ReturnType<typeof calcularRetornoFinanceiroAction>
  > | null>(null);
  const [pending, startTransition] = useTransition();

  function handleCalcular() {
    const precoNumero = Number(preco.replace(",", "."));
    setResultado(null);
    startTransition(async () => {
      const r = await calcularRetornoFinanceiroAction(
        codigoLoteria,
        acertosNasFaixas,
        totalConcursosAnalisados,
        precoNumero,
        qtdMarcadas
      );
      setResultado(r);
    });
  }

  return (
    <div className="bloco">
      <h2 className="bloco__titulo">Retorno financeiro simulado</h2>
      <p className="bloco__nota">
        Quanto você teria gasto e ganho se tivesse jogado essa combinação em todos os{" "}
        {totalConcursosAnalisados} concursos já sorteados, usando os prêmios reais pagos
        em cada um. Digite o preço da aposta simples: ele vale para todos os concursos, inclusive
        os antigos, quando a aposta custava menos. Com o preço de hoje, o gasto total fica
        acima do que teria sido na época.
        {qtdMarcadas > qtdAposta && (
          <>
            {" "}Com {qtdMarcadas} números, o gasto é multiplicado por{" "}
            {apostasSimples(qtdMarcadas, qtdAposta).toLocaleString("pt-BR")} e os prêmios somam todas as
            apostas simples premiadas.
          </>
        )}
      </p>

      <div style={{ display: "flex", gap: "10px", alignItems: "center", flexWrap: "wrap" }}>
        <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.85rem" }}>R$</span>
        <input
          type="text"
          inputMode="decimal"
          placeholder="ex: 3,50"
          value={preco}
          onChange={(e) => setPreco(e.target.value)}
          style={{
            width: "100px",
            padding: "8px 10px",
            border: "1px solid var(--line-strong)",
            borderRadius: "3px",
            fontFamily: "var(--font-mono)",
            fontSize: "0.85rem",
          }}
        />
        <button type="button" className="botao-gerar" onClick={handleCalcular} disabled={pending}>
          {pending ? (<><span className="spinner-inline" aria-hidden /> Calculando...</>) : "Calcular retorno"}
        </button>
      </div>

      {resultado && !resultado.ok && <p className="gerador-erro">{resultado.erro}</p>}

      {resultado?.ok && resultado.dados && (
        <div className="transicao-resumo" style={{ marginTop: "16px" }}>
          <div className="transicao-resumo__item">
            <p className="analise-cartao__rotulo">Total gasto</p>
            <p className="transicao-resumo__valor">
              {resultado.dados.custoTotal.toLocaleString("pt-BR", {
                style: "currency",
                currency: "BRL",
              })}
            </p>
          </div>
          <div className="transicao-resumo__item">
            <p className="analise-cartao__rotulo">Total ganho em prêmios</p>
            <p className="transicao-resumo__valor">
              {resultado.dados.totalGanho.toLocaleString("pt-BR", {
                style: "currency",
                currency: "BRL",
              })}
            </p>
          </div>
          <div className="transicao-resumo__item">
            <p className="analise-cartao__rotulo">Retorno líquido</p>
            <p
              className="transicao-resumo__valor"
              style={{ color: resultado.dados.retornoLiquido >= 0 ? "var(--pine)" : "var(--ochre)" }}
            >
              {resultado.dados.retornoLiquido.toLocaleString("pt-BR", {
                style: "currency",
                currency: "BRL",
              })}
            </p>
          </div>
        </div>
      )}

      {resultado?.ok && resultado.dados && resultado.dados.qtdNaoCalculavel > 0 && (
        <p className="bloco__nota">
          {resultado.dados.qtdNaoCalculavel} {resultado.dados.qtdNaoCalculavel === 1 ? "premiação" : "premiações"}{" "}
          que esse jogo bateria não entraram nessa soma: foram casos em que, na vida real,
          ninguém ganhou aquela faixa naquele concurso (prêmio acumulou). Se esse jogo
          tivesse sido o único a bater, o valor recebido seria diferente do que está
          registrado — não dá pra calcular esse número com precisão.
        </p>
      )}

      {resultado?.ok && resultado.dados && (
        <div className="aviso-legal" style={{ marginTop: "12px" }}>
          Simulação histórica, não uma projeção. O resultado descreve o que esse jogo
          específico já teria rendido no passado — não há garantia de que vai se repetir.
        </div>
      )}
    </div>
  );
}

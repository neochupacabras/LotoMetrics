"use client";

import { useState, useTransition, useMemo, useRef, type ReactNode } from "react";
import {
  ResponsiveContainer, LineChart, Line,
  XAxis, YAxis, Tooltip, ReferenceLine, CartesianGrid, Legend,
} from "recharts";
import { simularHistorico, compararJogos, type ResultadoSimulacao, type ResultadoComparacao } from "@/lib/simulador-actions";
import { salvarJogoAction } from "@/lib/jogo-actions";
import InsightCallout from "./InsightCallout";
import { formatarDezena, preposicaoLoteria } from "@/lib/format";
import SeletorColunasSuperSete from "./SeletorColunasSuperSete";
import { jogoParaTexto, lerJogoDigitado } from "@/lib/jogo-digitado";
import { enviarBeacon, obterOuCriarAnonymousId } from "@/lib/telemetria-cliente";
import CompartilharJogoSimulador from "./CompartilharJogoSimulador";
import AvisoJogoSimulador from "./AvisoJogoSimulador";
import { usePlanoUsuario } from "@/components/auth/PlanoUsuarioProvider";
import { limiteHistoricoPorPlano } from "@/lib/simulador-plano";
import { contar } from "@/lib/format";
import { repasseComHistorico } from "@/lib/repasse";
import "./simulador-campo.css";

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatarReais(v: number): string {
  const abs = Math.abs(v);
  if (abs >= 1_000_000) return `${v < 0 ? "-" : ""}R$ ${(abs / 1_000_000).toFixed(2).replace(".", ",")} mi`;
  if (abs >= 1_000) return `${v < 0 ? "-" : ""}R$ ${(abs / 1_000).toFixed(0)} mil`;
  return `${v < 0 ? "-" : ""}R$ ${abs.toFixed(2).replace(".", ",")}`;
}

function formatarReaisSimples(v: number): string {
  return v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function dezenasParaTexto(dezenas: number[]): string {
  return dezenas.map((d) => String(d).padStart(2, "0")).join(" ");
}

// ─── Tooltip do gráfico ───────────────────────────────────────────────────────

function TooltipSimples({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  const saldo = payload[0]?.value as number;
  return (
    <div style={{ background:"#17171a",color:"#f3f1ea",padding:"10px 14px",borderRadius:"0",fontFamily:"var(--font-mono)",fontSize:"0.78rem" }}>
      <div style={{ marginBottom:4, opacity:0.65 }}>Concurso {label}</div>
      <div style={{ color: saldo >= 0 ? "#b9802c" : "#7a2e1f", fontWeight:700 }}>{formatarReais(saldo)}</div>
    </div>
  );
}

function TooltipComparado({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background:"#17171a",color:"#f3f1ea",padding:"10px 14px",borderRadius:"0",fontFamily:"var(--font-mono)",fontSize:"0.78rem",minWidth:140 }}>
      <div style={{ marginBottom:6, opacity:0.65 }}>Concurso {label}</div>
      {payload.map((p: any) => (
        <div key={p.dataKey} style={{ color: p.stroke, marginBottom:2 }}>
          {p.name}: {formatarReais(p.value)}
        </div>
      ))}
    </div>
  );
}

// ─── Seletor de dezenas ───────────────────────────────────────────────────────

function SeletorDezenas({
  dezenaMin, dezenaMax, qtd, selecionadas, onChange, label,
}: {
  dezenaMin: number; dezenaMax: number; qtd: number;
  selecionadas: Set<number>; onChange: (s: Set<number>) => void; label: string;
}) {
  const todas = useMemo(
    () => Array.from({ length: dezenaMax - dezenaMin + 1 }, (_, i) => i + dezenaMin),
    [dezenaMin, dezenaMax]
  );

  function toggle(d: number) {
    const next = new Set(selecionadas);
    if (next.has(d)) next.delete(d);
    else if (next.size < qtd) next.add(d);
    onChange(next);
  }

  const completo = selecionadas.size === qtd;

  return (
    <div className="simulador-seletor">
      <p className="simulador-seletor__label">{label}</p>
      <div className="grade-dezenas">
        {todas.map((d) => (
          <button
            key={d} type="button"
            className="dezena-selecionavel"
            data-selecionada={selecionadas.has(d)}
            disabled={!selecionadas.has(d) && selecionadas.size >= qtd}
            onClick={() => toggle(d)}
          >
            {formatarDezena(d)}
          </button>
        ))}
      </div>
      <div className="analisador-progresso-wrapper">
        <div className="analisador-progresso-fundo">
          <div
            className="analisador-progresso-fill"
            data-completo={completo}
            style={{ width: `${(selecionadas.size / qtd) * 100}%` }}
          />
        </div>
        <span className="analisador-progresso-label">{selecionadas.size} de {qtd} dezenas</span>
      </div>
    </div>
  );
}

// ─── Seletor de trevos (+Milionária) ──────────────────────────────────────────

function SeletorTrevos({
  selecionados, onChange, label,
}: {
  selecionados: Set<number>; onChange: (s: Set<number>) => void; label: string;
}) {
  function toggle(t: number) {
    const next = new Set(selecionados);
    if (next.has(t)) next.delete(t);
    else if (next.size < 2) next.add(t);
    onChange(next);
  }

  return (
    <div className="simulador-seletor" style={{ marginTop: 12 }}>
      {label && <p className="simulador-seletor__label">{label}</p>}
      <p className="bloco__nota">Selecione os 2 trevos.</p>
      <div className="grade-dezenas" style={{ maxWidth: 260 }}>
        {[1, 2, 3, 4, 5, 6].map((t) => (
          <button
            key={t} type="button"
            className="dezena-selecionavel"
            data-selecionada={selecionados.has(t)}
            disabled={!selecionados.has(t) && selecionados.size >= 2}
            onClick={() => toggle(t)}
          >
            {t}
          </button>
        ))}
      </div>
      <span className="analisador-progresso-label">{selecionados.size} de 2 trevos</span>
    </div>
  );
}

// ─── Cards de resumo ──────────────────────────────────────────────────────────

function CardsResumo({ r, cor }: { r: ResultadoSimulacao; cor?: string }) {
  return (
    <div className="simulador-hist-cards">
      <div className="simulador-hist-card cartao-elevado">
        <span className="simulador-hist-card-rotulo">Total gasto</span>
        <span className="simulador-hist-card-valor" style={{ color:"var(--rust)" }}>
          {formatarReaisSimples(r.totalGasto)}
        </span>
        <span className="simulador-hist-card-detalhe">
          {r.precoMinimo !== r.precoMaximo
            ? `${r.totalConcursos.toLocaleString("pt-BR")} concursos, ao preço de cada época (${formatarReaisSimples(r.precoMinimo)} a ${formatarReaisSimples(r.precoMaximo)})`
            : `${r.totalConcursos.toLocaleString("pt-BR")} concursos × ${formatarReaisSimples(r.precoMaximo)}`}
        </span>
      </div>
      <div className="simulador-hist-card cartao-elevado">
        <span className="simulador-hist-card-rotulo">Total ganho</span>
        <span className="simulador-hist-card-valor" style={{ color: cor ?? "var(--pine)" }}>
          {formatarReaisSimples(r.totalGanho)}
        </span>
        <span className="simulador-hist-card-detalhe">
          em {contar(r.porFaixa.reduce((s, f) => s + f.qtd, 0), "prêmio", "prêmios")}
        </span>
      </div>
      <div className="simulador-hist-card cartao-elevado">
        <span className="simulador-hist-card-rotulo">Saldo final</span>
        <span className="simulador-hist-card-valor" style={{ color: r.saldoFinal >= 0 ? "var(--pine)" : "var(--rust)" }}>
          {formatarReaisSimples(r.saldoFinal)}
        </span>
        <span className="simulador-hist-card-detalhe">
          {r.saldoFinal < 0 ? "prejuízo" : "lucro"} acumulado
        </span>
      </div>
      <div className="simulador-hist-card cartao-elevado">
        <span className="simulador-hist-card-rotulo">Retorno</span>
        <span className="simulador-hist-card-valor">{r.retornoPct.toFixed(1).replace(".", ",")}%</span>
        <span className="simulador-hist-card-detalhe">
          {r.retornoReferenciaPct !== null
            ? `média de todos os jogos: ${r.retornoReferenciaPct.toFixed(1).replace(".", ",")}%`
            : "do valor gasto"}
        </span>
      </div>
    </div>
  );
}

// ─── Botão salvar jogo ────────────────────────────────────────────────────────

function BotaoSalvar({ codigoLoteria, dezenas, logado }: { codigoLoteria: string; dezenas: number[]; logado: boolean }) {
  const [status, setStatus] = useState<"idle"|"salvando"|"salvo"|"erro">("idle");

  async function handleSalvar() {
    if (!logado) { window.location.href = "/entrar"; return; }
    setStatus("salvando");
    const res = await salvarJogoAction(codigoLoteria, dezenas);
    setStatus(res.ok ? "salvo" : "erro");
    if (res.ok) setTimeout(() => setStatus("idle"), 3000);
  }

  return (
    <button
      type="button"
      className="botao-copiar simulador-salvar-btn"
      onClick={handleSalvar}
      disabled={status === "salvando" || status === "salvo"}
    >
      {status === "idle" && (logado ? "Salvar jogo →" : "Salvar jogo (login)")}
      {status === "salvando" && "Salvando…"}
      {status === "salvo" && "✓ Salvo na conta"}
      {status === "erro" && "Erro ao salvar"}
    </button>
  );
}

// ─── Props ────────────────────────────────────────────────────────────────────

interface Props {
  codigoLoteria: string;
  nomeLoteria: string;
  dezenaMin: number;
  dezenaMax: number;
  qtdDezenasSorteadas: number;
  // Texto da página (explicação, aviso do plano Free) mostrado logo depois
  // do campo de digitar, para o campo ficar acima da dobra no celular.
  introducao?: ReactNode;
  // Jogo vindo do link compartilhado (?jogo=05-12-23-34-41-60&t=1-4).
  jogoInicial?: string | null;
  trevosIniciais?: number[];
}

type Modo = "simples" | "comparar";
// Como o jogo chegou ao simulador: medido em tool_started/tool_completed.
type OrigemJogo = "digitado" | "grade" | "link";

// "Ex.: 05 15 25 35 45 55": números espalhados pela faixa da loteria;
// na Lotofácil e na Lotomania, só os primeiros, com reticências.
function exemploJogo(min: number, max: number, qtd: number, superSete: boolean): string {
  if (superSete) return "Ex.: 1 0 9 3 3 7 2";
  const passo = Math.floor((max - min + 1) / qtd);
  const nums = Array.from({ length: qtd }, (_, i) => min + i * passo + Math.min(4, passo - 1));
  const mostrados = nums.slice(0, 6).map((n) => String(n).padStart(2, "0")).join(" ");
  return `Ex.: ${mostrados}${qtd > 6 ? " …" : ""}`;
}

// ─── Componente principal ─────────────────────────────────────────────────────

export default function SimuladorHistoricoClient({
  codigoLoteria, nomeLoteria, dezenaMin, dezenaMax,
  qtdDezenasSorteadas,
  introducao, jogoInicial = null, trevosIniciais = [],
}: Props) {
  // Plano lido no navegador: aqui ele só muda a tela (cadeado do
  // comparador, botão de salvar). Quantos concursos entram na simulação é
  // decidido pela server action, pelo plano da sessão.
  const { carregando, logado, isPremium: premium } = usePlanoUsuario();
  const limiteHistorico = limiteHistoricoPorPlano(premium);
  const [modo, setModo] = useState<Modo>("simples");
  const usaTrevos = codigoLoteria === "maismilionaria";
  const ehSuperSete = codigoLoteria === "supersete";
  const { de: prepDe, em: prepEm } = preposicaoLoteria(codigoLoteria);
  const qtdJogo = ehSuperSete ? 7 : qtdDezenasSorteadas;
  const configJogo = {
    dezenaMin: ehSuperSete ? 0 : dezenaMin,
    dezenaMax: ehSuperSete ? 9 : dezenaMax,
    qtd: qtdJogo,
    superSete: ehSuperSete,
    ondeLoteria: `${prepEm} ${nomeLoteria}`,
  };

  // Campo de digitar o jogo, sincronizado com a grade nos dois sentidos.
  const [texto, setTexto] = useState(jogoInicial ?? "");
  const lido = lerJogoDigitado(texto, configJogo);
  const [origem, setOrigem] = useState<OrigemJogo>(jogoInicial ? "link" : "digitado");
  const topoRef = useRef<HTMLDivElement>(null);

  // Estado — modo simples (o jogo do link já chega preenchido)
  const [selA, setSelA] = useState<Set<number>>(() =>
    ehSuperSete ? new Set() : new Set(lerJogoDigitado(jogoInicial ?? "", configJogo).numeros)
  );
  const [trevosA, setTrevosA] = useState<Set<number>>(() => new Set(trevosIniciais));
  const [colA, setColA] = useState<number[]>(() => {
    const l = lerJogoDigitado(jogoInicial ?? "", configJogo);
    return ehSuperSete && l.completo ? l.numeros : [0, 0, 0, 0, 0, 0, 0];
  });
  const [resultado, setResultado] = useState<ResultadoSimulacao | null>(null);

  // Estado — modo comparar
  const [selB, setSelB] = useState<Set<number>>(new Set());
  const [trevosB, setTrevosB] = useState<Set<number>>(new Set());
  const [colB, setColB] = useState<number[]>([0, 0, 0, 0, 0, 0, 0]);
  const [comparacao, setComparacao] = useState<ResultadoComparacao | null>(null);

  const [erro, setErro] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function digitar(valor: string) {
    setTexto(valor);
    setOrigem("digitado");
    const l = lerJogoDigitado(valor, configJogo);
    if (ehSuperSete) {
      if (l.completo) setColA(l.numeros);
    } else {
      setSelA(new Set(l.numeros));
    }
  }

  function escolherNaGrade(s: Set<number>) {
    setSelA(s);
    setTexto(jogoParaTexto([...s]));
    setOrigem("grade");
  }

  function escolherColunas(c: number[]) {
    setColA(c);
    setTexto(jogoParaTexto(c, true));
    setOrigem("grade");
  }

  // Só tool_started sai do navegador; o tool_completed é gravado pela ação
  // do servidor (lib/simulador-actions.ts), com a origem e o resultado.
  function medirInicio(tool: "simulador" | "simulador-comparador", metadata: Record<string, unknown>) {
    enviarBeacon({
      eventName: "tool_started",
      tool,
      lottery: codigoLoteria,
      anonymousId: obterOuCriarAnonymousId(),
      metadata: { limite: limiteHistorico, pagina: window.location.pathname, ...metadata },
    });
  }

  // Leva o topo do resultado para baixo do cabeçalho fixo.
  function mostrarResultado() {
    requestAnimationFrame(() => topoRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  }

  function limpar() {
    setTexto("");
    setSelA(new Set()); setSelB(new Set());
    setTrevosA(new Set()); setTrevosB(new Set());
    setColA([0, 0, 0, 0, 0, 0, 0]); setColB([0, 0, 0, 0, 0, 0, 0]);
    setResultado(null); setComparacao(null); setErro(null);
  }

  function handleSimular() {
    if (usaTrevos && trevosA.size !== 2) {
      setErro("Selecione exatamente 2 trevos.");
      return;
    }
    const dezenas = ehSuperSete ? colA : Array.from(selA).sort((a, b) => a - b);
    medirInicio("simulador", { origem });
    startTransition(async () => {
      setErro(null);
      const res = await simularHistorico(
        codigoLoteria, dezenas, limiteHistorico ?? undefined,
        usaTrevos ? Array.from(trevosA) : undefined,
        origem
      );
      if ("erro" in res) {
        setErro(res.erro);
        return;
      }
      setResultado(res);
      mostrarResultado();
    });
  }

  function handleComparar() {
    if (usaTrevos && (trevosA.size !== 2 || trevosB.size !== 2)) {
      setErro("Selecione exatamente 2 trevos em cada jogo.");
      return;
    }
    const dA = ehSuperSete ? colA : Array.from(selA).sort((a, b) => a - b);
    const dB = ehSuperSete ? colB : Array.from(selB).sort((a, b) => a - b);
    medirInicio("simulador-comparador", {});
    startTransition(async () => {
      setErro(null);
      const res = await compararJogos(
        codigoLoteria, dA, dB, limiteHistorico ?? undefined,
        usaTrevos ? Array.from(trevosA) : undefined,
        usaTrevos ? Array.from(trevosB) : undefined
      );
      if ("erro" in res) {
        setErro(res.erro);
        return;
      }
      setComparacao(res);
      mostrarResultado();
    });
  }

  const dezenasA = ehSuperSete ? colA : Array.from(selA).sort((a, b) => a - b);
  const dezenasB = ehSuperSete ? colB : Array.from(selB).sort((a, b) => a - b);
  const completoA = ehSuperSete || selA.size === qtdDezenasSorteadas;
  const completoB = ehSuperSete || selB.size === qtdDezenasSorteadas;

  // Gráfico simples amostrado
  const graficoAmostrado = useMemo(() => {
    if (!resultado) return [];
    const { grafico } = resultado;
    if (grafico.length <= 500) return grafico;
    const passo = Math.ceil(grafico.length / 500);
    const s = grafico.filter((_, i) => i % passo === 0);
    if (s[s.length-1] !== grafico[grafico.length-1]) s.push(grafico[grafico.length-1]);
    return s;
  }, [resultado]);

  // Gráfico comparado amostrado
  const graficoComparadoAmostrado = useMemo(() => {
    if (!comparacao) return [];
    const g = comparacao.graficoComparado;
    if (g.length <= 500) return g;
    const passo = Math.ceil(g.length / 500);
    const s = g.filter((_, i) => i % passo === 0);
    if (s[s.length-1] !== g[g.length-1]) s.push(g[g.length-1]);
    return s;
  }, [comparacao]);

  const yMin = useMemo(
    () => resultado ? Math.min(0, ...graficoAmostrado.map(p => p.saldo)) : 0,
    [resultado, graficoAmostrado]
  );

  const yMinComp = useMemo(
    () => comparacao ? Math.min(0, ...graficoComparadoAmostrado.flatMap(p => [p.saldoA, p.saldoB])) : 0,
    [comparacao, graficoComparadoAmostrado]
  );

  const emAndamento = !resultado && !comparacao;
  const podeConferir =
    !pending && !lido.erro && (ehSuperSete ? lido.completo || !texto.trim() : completoA) &&
    (!usaTrevos || trevosA.size === 2);
  const statusCampo = lido.erro
    ?? (lido.completo
      ? usaTrevos && trevosA.size !== 2 ? "Agora escolha os 2 trevos abaixo." : "Pronto. Toque em Conferir."
      : texto.trim()
        ? `${lido.numeros.length} de ${qtdJogo} ${ehSuperSete ? "colunas" : "números"}`
        : "Separe com espaço ou vírgula. Pode colar do WhatsApp.");

  return (
    <div className="simulador-hist-wrapper" ref={topoRef}>

      {/* ── Campo de digitar o jogo (acima da dobra no celular) ───── */}
      {emAndamento && modo === "simples" && (
        <form
          className="campo-jogo"
          onSubmit={(e) => { e.preventDefault(); if (podeConferir) handleSimular(); }}
        >
          <label htmlFor="campo-jogo-input" className="campo-jogo__label">
            Digite {ehSuperSete ? "os 7 algarismos do seu jogo" : `os ${qtdJogo} números do seu jogo`}
          </label>
          <div className="campo-jogo__linha">
            <input
              id="campo-jogo-input"
              className="campo-jogo__input"
              type="text"
              inputMode="decimal"
              autoComplete="off"
              enterKeyHint="go"
              spellCheck={false}
              placeholder={exemploJogo(dezenaMin, dezenaMax, qtdJogo, ehSuperSete)}
              value={texto}
              onChange={(e) => digitar(e.target.value)}
              aria-invalid={!!lido.erro}
              aria-describedby="campo-jogo-status"
            />
            <button type="submit" className="botao-gerar campo-jogo__botao" disabled={!podeConferir}>
              {pending ? (<><span className="spinner-inline" aria-hidden /> …</>) : "Conferir"}
            </button>
          </div>
          <p
            id="campo-jogo-status"
            className="campo-jogo__status"
            data-erro={!!lido.erro}
            data-pronto={lido.completo && !lido.erro}
            aria-live="polite"
          >
            {statusCampo}
          </p>
          {usaTrevos && <SeletorTrevos selecionados={trevosA} onChange={setTrevosA} label="" />}
          {erro && <p className="simulador-erro">{erro}</p>}
        </form>
      )}

      {emAndamento && introducao}

      {/* ── Toggle modo ──────────────────────────────────────────── */}
      {emAndamento && (
        <div className="modo-toggle" style={{ marginBottom: 24, alignSelf: "flex-start" }}>
          <button
            type="button"
            className="modo-toggle__botao"
            data-ativo={modo === "simples"}
            onClick={() => { setModo("simples"); limpar(); }}
          >
            Simular jogo
          </button>
          <button
            type="button"
            className="modo-toggle__botao"
            data-ativo={modo === "comparar"}
            onClick={() => {
              if (premium) { setModo("comparar"); limpar(); }
            }}
          >
            Comparar dois jogos {!carregando && !premium && <span className="modo-toggle__lock">✦ Premium</span>}
          </button>
        </div>
      )}

      {/* ── Overlay comparador bloqueado ─────────────────────────── */}
      {emAndamento && modo === "comparar" && !premium && (
        <div className="gerador-premium-overlay">
          <div className="gerador-premium-overlay__card">
            <p className="gerador-premium-overlay__icone">✦</p>
            <p className="gerador-premium-overlay__titulo">Comparador de jogos — Premium</p>
            <p className="gerador-premium-overlay__desc">
              Simule dois jogos no mesmo histórico e veja lado a lado qual teria
              rendido mais — gráfico comparativo, tabela de prêmios e saldo final.
            </p>
            <a href="/assinar" className="botao-gerar">Assinar Premium →</a>
            {!logado && <a href="/entrar" className="gerador-premium-overlay__entrar">Já tenho uma conta</a>}
          </div>
        </div>
      )}

      {/* ── Modo simples — entrada ────────────────────────────────── */}
      {emAndamento && modo === "simples" && (
        <div className="bloco">
          <p className="analisador-instrucao">
            Ou toque {ehSuperSete ? "nas colunas" : "nos números"}. A simulação confere esse jogo
            em cada sorteio da história {prepDe} {nomeLoteria}.
          </p>
          {ehSuperSete ? (
            <SeletorColunasSuperSete valores={colA} onChange={escolherColunas} />
          ) : (
            <SeletorDezenas
              dezenaMin={dezenaMin} dezenaMax={dezenaMax}
              qtd={qtdDezenasSorteadas} selecionadas={selA} onChange={escolherNaGrade}
              label=""
            />
          )}
          <div style={{ display:"flex", gap:"12px", marginTop:"20px" }}>
            <button type="button" className="botao-gerar"
              disabled={!podeConferir} onClick={handleSimular}>
              {pending ? (<><span className="spinner-inline" aria-hidden /> Simulando…</>) : "Simular →"}
            </button>
            {(ehSuperSete || selA.size > 0) && <button type="button" className="botao-copiar" onClick={limpar}>Limpar</button>}
          </div>
        </div>
      )}

      {/* ── Modo comparar — entrada ───────────────────────────────── */}
      {emAndamento && modo === "comparar" && premium && (
        <div className="bloco">
          <p className="analisador-instrucao">
            Monte dois jogos para comparar o desempenho histórico lado a lado.
          </p>
          <div className="simulador-comparar-grid">
            <div>
              {ehSuperSete ? (
                <>
                  <p className="simulador-seletor__label">Jogo A</p>
                  <SeletorColunasSuperSete valores={colA} onChange={setColA} />
                </>
              ) : (
                <SeletorDezenas
                  dezenaMin={dezenaMin} dezenaMax={dezenaMax}
                  qtd={qtdDezenasSorteadas} selecionadas={selA} onChange={setSelA}
                  label="Jogo A"
                />
              )}
              {usaTrevos && <SeletorTrevos selecionados={trevosA} onChange={setTrevosA} label="Trevos A" />}
            </div>
            <div>
              {ehSuperSete ? (
                <>
                  <p className="simulador-seletor__label">Jogo B</p>
                  <SeletorColunasSuperSete valores={colB} onChange={setColB} />
                </>
              ) : (
                <SeletorDezenas
                  dezenaMin={dezenaMin} dezenaMax={dezenaMax}
                  qtd={qtdDezenasSorteadas} selecionadas={selB} onChange={setSelB}
                  label="Jogo B"
                />
              )}
              {usaTrevos && <SeletorTrevos selecionados={trevosB} onChange={setTrevosB} label="Trevos B" />}
            </div>
          </div>
          {erro && <p className="simulador-erro">{erro}</p>}
          <div style={{ display:"flex", gap:"12px", marginTop:"20px" }}>
            <button type="button" className="botao-gerar"
              disabled={!completoA || !completoB || (usaTrevos && (trevosA.size !== 2 || trevosB.size !== 2)) || pending}
              onClick={handleComparar}>
              {pending ? (<><span className="spinner-inline" aria-hidden /> Comparando…</>) : "Comparar →"}
            </button>
            <button type="button" className="botao-copiar" onClick={limpar}>Limpar</button>
          </div>
        </div>
      )}

      {/* ── Resultado simples ─────────────────────────────────────── */}
      {resultado && (
        <>
          <div className="simulador-hist-jogo">
            <span className="simulador-hist-jogo-label">Jogo simulado:</span>
            {dezenasA.map((d, i) => <span key={i} className="simulador-hist-dezena">{formatarDezena(d)}</span>)}
            {usaTrevos && Array.from(trevosA).sort((a, b) => a - b).map(t => (
              <span key={`trevo-${t}`} className="simulador-hist-dezena" style={{ background: "var(--ochre-soft)" }}>
                {t}
              </span>
            ))}
            <div className="simulador-hist-jogo-acoes">
              <button type="button" className="botao-copiar simulador-hist-refazer" onClick={limpar}>
                Simular outro jogo
              </button>
              <BotaoSalvar codigoLoteria={codigoLoteria} dezenas={dezenasA} logado={logado} />
            </div>
          </div>

          <CompartilharJogoSimulador
            codigoLoteria={codigoLoteria}
            emLoteria={`${prepEm} ${nomeLoteria}`}
            dezenas={dezenasA}
            trevos={usaTrevos ? Array.from(trevosA) : []}
            superSete={ehSuperSete}
            onCompartilhar={(canal) => medirInicio("simulador", { etapa: "compartilhar", canal })}
          />

          <InsightCallout kicker="Traduzindo pra reais">
            Se você tivesse jogado esse jogo nos{" "}
            {resultado.totalConcursos.toLocaleString("pt-BR")} concursos analisados, {resultado.saldoFinal >= 0
              ? "teria fechado no positivo"
              : "teria perdido dinheiro"}: saldo final de{" "}
            <strong>{formatarReaisSimples(resultado.saldoFinal)}</strong> — um retorno de{" "}
            <strong>{resultado.retornoPct.toFixed(1).replace(".", ",")}%</strong> do que foi gasto.
            {resultado.retornoReferenciaPct !== null && (
              <>
                {" "}Na média de todas as combinações possíveis, no mesmo período e
                com o mesmo preço, o retorno foi de{" "}
                <strong>{resultado.retornoReferenciaPct.toFixed(1).replace(".", ",")}%</strong> — o seu
                jogo ficou{" "}
                {Math.abs(resultado.retornoPct - resultado.retornoReferenciaPct) < 0.5
                  ? "praticamente na média"
                  : resultado.retornoPct > resultado.retornoReferenciaPct
                    ? "acima da média"
                    : "abaixo da média"}
                .
              </>
            )}{" "}
            Os {repasseComHistorico(codigoLoteria)} que a Caixa destina a prêmios não são o retorno
            esperado de um jogo: parte desse valor vai para reservas de concursos
            especiais e, nas loterias que acumulam, o prêmio principal fica concentrado
            em poucos concursos.
          </InsightCallout>

          <CardsResumo r={resultado} />

          <AvisoJogoSimulador
            codigoLoteria={codigoLoteria}
            emLoteria={`${prepEm} ${nomeLoteria}`}
            dezenas={dezenasA}
            trevos={usaTrevos ? Array.from(trevosA) : []}
            onInscrito={(canal) => medirInicio("simulador", { etapa: "aviso", canal })}
          />

          {/* Card drawdown */}
          <div className="simulador-drawdown-card">
            <div className="simulador-drawdown-item simulador-drawdown-item--destaque cartao-elevado">
              <span className="simulador-drawdown-rotulo">Maior seca</span>
              <span className="simulador-drawdown-valor">{resultado.drawdown.maiorSeca} concursos</span>
              <span className="simulador-drawdown-detalhe">
                {resultado.drawdown.maiorSeca > 0 && resultado.drawdown.concursoInicioSeca
                  ? `do #${resultado.drawdown.concursoInicioSeca} ao #${resultado.drawdown.concursoFimSeca} — ${formatarReaisSimples(resultado.drawdown.custoMaiorSeca)} gastos sem retorno`
                  : "sem seca registrada"}
              </span>
            </div>
            <div className="simulador-drawdown-item cartao-elevado">
              <span className="simulador-drawdown-rotulo">Maior drawdown</span>
              <span className="simulador-drawdown-valor" style={{ color: "var(--rust)" }}>
                {formatarReaisSimples(resultado.drawdown.maiorDrawdown)}
              </span>
              <span className="simulador-drawdown-detalhe">
                maior queda acumulada antes de recuperar
              </span>
            </div>
          </div>

          <div className="simulador-hist-chart-section">
            <h2 className="bloco__titulo">Evolução do saldo</h2>
            <p className="simulador-hist-chart-nota">
              Saldo cumulativo ao longo de {resultado.totalConcursos.toLocaleString("pt-BR")} concursos.
              Cada pico é um prêmio recebido.
            </p>
            <div className="simulador-hist-chart">
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={graficoAmostrado} margin={{ top:10, right:16, bottom:20, left:16 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#d4d2c8" />
                  <XAxis dataKey="numero" tick={{ fontSize:11, fill:"#6b6a63", fontFamily:"var(--font-mono)" }}
                    label={{ value:"Concurso", position:"insideBottomRight", offset:-4, fill:"#6b6a63", fontSize:11 }} />
                  <YAxis tick={{ fontSize:11, fill:"#6b6a63", fontFamily:"var(--font-mono)" }}
                    tickFormatter={v => formatarReais(v)} domain={[yMin*1.05,"auto"]} width={72} />
                  <Tooltip content={<TooltipSimples />} />
                  <ReferenceLine y={0} stroke="#6b6a63" strokeWidth={1.5} strokeDasharray="6 3" />
                  <Line type="monotone" dataKey="saldo" stroke="#b9802c" strokeWidth={1.5} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="simulador-hist-faixas">
            <h2 className="bloco__titulo">Prêmios por faixa</h2>
            <div className="tabela-scroll">
              <table className="tabela-dados">
                <thead><tr><th>Faixa</th><th className="num">Vezes</th><th className="num">Total</th><th className="num">Média</th></tr></thead>
                <tbody>
                  {resultado.porFaixa.map(f => (
                    <tr key={f.faixa}>
                      <td>{f.descricao}</td>
                      <td className="num" style={{ fontFamily:"var(--font-mono)" }}>{f.qtd > 0 ? f.qtd : "—"}</td>
                      <td className="num" style={{ fontFamily:"var(--font-mono)", color: f.ganhoTotal > 0 ? "var(--pine)" : "var(--ink-faint)" }}>
                        {f.ganhoTotal > 0 ? formatarReaisSimples(f.ganhoTotal) : "—"}
                      </td>
                      <td className="num" style={{ fontFamily:"var(--font-mono)", color:"var(--ink-soft)" }}>
                        {f.qtd > 0 ? formatarReaisSimples(f.ganhoTotal / f.qtd) : "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {resultado.melhores.length > 0 && (
            <div className="simulador-hist-melhores">
              <h2 className="bloco__titulo">Maiores prêmios</h2>
              <div className="tabela-scroll">
                <table className="tabela-dados">
                  <thead><tr><th className="num">Concurso</th><th>Faixa</th><th className="num">Prêmio</th></tr></thead>
                  <tbody>
                    {resultado.melhores.map((m, i) => (
                      <tr key={`${m.numero}-${i}`}>
                        <td className="num" style={{ fontFamily:"var(--font-mono)" }}>#{m.numero}</td>
                        <td style={{ fontFamily:"var(--font-mono)", fontSize:"0.85rem" }}>{m.acertos} {ehSuperSete ? "colunas certas" : "acertos"}</td>
                        <td className="num" style={{ fontFamily:"var(--font-mono)", color:"var(--pine)", fontWeight:700 }}>
                          {formatarReaisSimples(m.premio)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {resultado.acertosEmFaixaAcumulada.length > 0 && (
            <div className="bloco__nota" style={{ marginTop: 16 }}>
              <strong>Atenção:</strong> em{" "}
              {resultado.acertosEmFaixaAcumulada.length === 1 ? "1 concurso" : `${resultado.acertosEmFaixaAcumulada.length} concursos`}{" "}
              (
              {resultado.acertosEmFaixaAcumulada
                .slice(0, 5)
                .map((a) => `#${a.numero}, ${a.descricao}`)
                .join("; ")}
              {resultado.acertosEmFaixaAcumulada.length > 5 ? "; …" : ""}) esse jogo teria acertado uma faixa
              que ficou sem ganhador e acumulou. Como ninguém ganhou, a Caixa não divulgou valor para ela —
              esse prêmio não entra no total ganho acima, que fica menor do que seria.
            </div>
          )}

          <div className="aviso-legal">
            Esta simulação usa os prêmios históricos reais. Nenhuma combinação tem chance maior
            de ganhar do que outra — o resultado reflete o custo real de jogar essa combinação
            consistentemente no passado.
          </div>
        </>
      )}

      {/* ── Resultado comparação ─────────────────────────────────── */}
      {comparacao && (
        <>
          <div className="simulador-comparar-cabecalho">
            <div className="simulador-comparar-jogo" data-cor="a">
              <span className="simulador-comparar-jogo__label">Jogo A</span>
              <span className="simulador-comparar-jogo__dezenas">
                {dezenasParaTexto(comparacao.jogoA.dezenas)}
                {usaTrevos && ` · Trevos: ${Array.from(trevosA).sort((a, b) => a - b).join(" ")}`}
              </span>
            </div>
            <div className="simulador-comparar-vs">VS</div>
            <div className="simulador-comparar-jogo" data-cor="b">
              <span className="simulador-comparar-jogo__label">Jogo B</span>
              <span className="simulador-comparar-jogo__dezenas">
                {dezenasParaTexto(comparacao.jogoB.dezenas)}
                {usaTrevos && ` · Trevos: ${Array.from(trevosB).sort((a, b) => a - b).join(" ")}`}
              </span>
            </div>
          </div>

          <button type="button" className="botao-copiar" onClick={limpar} style={{ marginBottom:24 }}>
            Nova comparação
          </button>

          {/* Gráfico comparado */}
          <div className="simulador-hist-chart-section">
            <h2 className="bloco__titulo">Evolução do saldo — comparação</h2>
            <div className="simulador-hist-chart">
              <ResponsiveContainer width="100%" height={320}>
                <LineChart data={graficoComparadoAmostrado} margin={{ top:10, right:16, bottom:20, left:16 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#d4d2c8" />
                  <XAxis dataKey="numero" tick={{ fontSize:11, fill:"#6b6a63", fontFamily:"var(--font-mono)" }} />
                  <YAxis tick={{ fontSize:11, fill:"#6b6a63", fontFamily:"var(--font-mono)" }}
                    tickFormatter={v => formatarReais(v)} domain={[yMinComp*1.05,"auto"]} width={72} />
                  <Tooltip content={<TooltipComparado />} />
                  <ReferenceLine y={0} stroke="#6b6a63" strokeWidth={1.5} strokeDasharray="6 3" />
                  <Legend wrapperStyle={{ fontFamily:"var(--font-mono)", fontSize:"0.78rem" }} />
                  <Line type="monotone" dataKey="saldoA" name="Jogo A" stroke="#b9802c" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="saldoB" name="Jogo B" stroke="#17171a" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Cards comparados */}
          <div className="simulador-comparar-resultados">
            <div className="simulador-comparar-coluna" data-cor="a">
              <h3 className="simulador-comparar-coluna__titulo">Jogo A</h3>
              <CardsResumo r={comparacao.jogoA} cor="#b9802c" />
            </div>
            <div className="simulador-comparar-coluna" data-cor="b">
              <h3 className="simulador-comparar-coluna__titulo">Jogo B</h3>
              <CardsResumo r={comparacao.jogoB} cor="#17171a" />
            </div>
          </div>

          {/* Veredito */}
          <div className="simulador-comparar-veredito">
            {(() => {
              const diffSaldo = comparacao.jogoA.saldoFinal - comparacao.jogoB.saldoFinal;
              if (Math.abs(diffSaldo) < 1) return <p>Os dois jogos tiveram resultado praticamente igual no histórico.</p>;
              const melhor = diffSaldo > 0 ? "A" : "B";
              const diff = Math.abs(diffSaldo);
              return (
                <p>
                  No histórico analisado, o <strong>Jogo {melhor}</strong> saiu-se melhor —
                  com saldo {formatarReaisSimples(diff)} acima do outro.
                  Isso não significa que vá se repetir: cada concurso é independente.
                </p>
              );
            })()}
          </div>

          <div className="aviso-legal">
            Comparação baseada nos prêmios históricos reais. Resultados passados não predizem
            sorteios futuros — ambos os jogos têm exatamente a mesma chance no próximo concurso.
          </div>
        </>
      )}
    </div>
  );
}

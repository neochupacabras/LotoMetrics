"use client";

import { useState } from "react";
import Dezenas from "./Dezenas";
import BotaoCopiar from "./BotaoCopiar";
import Link from "next/link";
import { gerarJogo, gerarJogoSuperSete, amostrarSubconjunto, ResultadoGeracao } from "@/lib/gerar-jogo";
import { DadosGerador } from "@/lib/gerador";
import { formatarDezena, maxDezenasAposta, contar } from "@/lib/format";
import { analisar } from "@/lib/analisador";
import { usePlanoUsuario } from "@/components/auth/PlanoUsuarioProvider";

// Mesma leitura raro/comum do Analisador, condensada numa linha — conecta
// duas ferramentas que hoje respondem a mesma pergunta ("esse jogo é
// típico ou raro?") sem nunca se referenciar.
function fraseLeitura(tipicas: number): string {
  if (tipicas === 7) return "perfil clássico — todas as 7 características são comuns";
  if (tipicas >= 5) return `perfil bem típico — ${tipicas} de 7 características são comuns`;
  if (tipicas >= 3) return `perfil misto — ${tipicas} de 7 características são comuns`;
  return `foge do padrão em ${7 - tipicas} de 7 pontos`;
}

const QTD_JOGOS_MAX = 10;

// Preset usado no "Modo simples" — testado isoladamente (500/500 de
// sucesso) antes de virar o padrão. Mantido como constante nomeada para
// que o texto de transparência na UI e a lógica de geração nunca saiam
// de sincronia.
const PRESET_MODO_SIMPLES = {
  qtdAtrasadas: 2,
  qtdCiclo: 1,
  qtdExcluirFrequentes: 2,
};

export default function GeradorClient({
  codigoLoteria,
  dezenaMin,
  dezenaMax,
  gridColunas,
  qtdDezenasPadrao,
  dados,
  nomeLoteria = "Loteria",
}: {
  codigoLoteria: string;
  dezenaMin: number;
  dezenaMax: number;
  gridColunas: number;
  qtdDezenasPadrao: number;
  dados: DadosGerador;
  nomeLoteria?: string;
}) {
  // O plano é lido no navegador para a página poder sair do cache (ISR):
  // aqui ele só decide o que aparece na tela, os dados do gerador são os
  // mesmos para todo mundo. Enquanto carrega, nem cadeado nem overlay.
  //
  // A trava do modo avançado é só de interface, de propósito. A geração
  // (lib/gerar-jogo.ts) roda inteira no navegador sobre dados públicos
  // (frequências e atrasos que a própria página já mostra), então quem
  // contornar a trava não leva nada privado. Travar no servidor exigiria
  // mover a geração para uma server action: uma chamada por clique em
  // "Gerar", latência a mais e o gerador deixando de funcionar offline no
  // PWA, para proteger filtros que qualquer um pode aplicar à mão. Recursos
  // Premium que entregam dado ou cálculo do servidor (simulador, conferidor,
  // OCR) são travados no servidor; ver lib/simulador-plano.ts e
  // lib/conferidor-plano.ts.
  const { carregando, logado, isPremium: modoAvancadoLiberado } = usePlanoUsuario();
  const ehSuperSete = codigoLoteria === "supersete";
  const [modo, setModo] = useState<"simples" | "avancado">("simples");
  const [qtdJogos, setQtdJogos] = useState(1);

  // --- Estado exclusivo do Modo avançado ---
  const [qtdDezenas, setQtdDezenas] = useState(qtdDezenasPadrao);

  const [usarAtrasadas, setUsarAtrasadas] = useState(false);
  const [qtdAtrasadas, setQtdAtrasadas] = useState(2);

  const [usarCiclo, setUsarCiclo] = useState(false);
  const [qtdCiclo, setQtdCiclo] = useState(Math.min(2, dados.dezenasFaltantesCiclo.length));

  const [usarQuente, setUsarQuente] = useState(false);
  const [tipoQuente, setTipoQuente] = useState<"duque" | "trinca">("duque");

  const [usarExcluirFrequentes, setUsarExcluirFrequentes] = useState(false);
  const [qtdExcluirFrequentes, setQtdExcluirFrequentes] = useState(2);

  const [usarParImparComum, setUsarParImparComum] = useState(false);
  const [usarSomaComum, setUsarSomaComum] = useState(false);
  const [usarPrimosComum, setUsarPrimosComum] = useState(false);
  const [usarFibonacciComum, setUsarFibonacciComum] = useState(false);
  const [usarMultiplos3Comum, setUsarMultiplos3Comum] = useState(false);

  const [jogos, setJogos] = useState<ResultadoGeracao[]>([]);
  const [erro, setErro] = useState<string | null>(null);

  const usaTrevos = codigoLoteria === "maismilionaria";
  const tamanhoPadrao = qtdDezenas === qtdDezenasPadrao;
  const cicloDisponivel = dados.dezenasFaltantesCiclo.length > 0;
  const duquesDisponiveis = dados.duquesQuentes.length > 0;
  const trincasDisponiveis = dados.trincasQuentes.length > 0;
  const quenteDisponivel = tipoQuente === "duque" ? duquesDisponiveis : trincasDisponiveis;

  function gerarUmSimples(): ResultadoGeracao {
    // As obrigatórias saem só entre as dezenas que o preset não exclui: uma
    // dezena pode estar entre as atrasadas e entre as mais frequentes ao mesmo
    // tempo, e antes entrava no jogo apesar da exclusão (auditoria, LF-25).
    const excluidas = dados.maisFrequentes.slice(0, PRESET_MODO_SIMPLES.qtdExcluirFrequentes);
    const obrigatorias = new Set<number>();
    amostrarSubconjunto(dados.maisAtrasadas, PRESET_MODO_SIMPLES.qtdAtrasadas, excluidas).forEach((d) =>
      obrigatorias.add(d)
    );
    if (cicloDisponivel) {
      amostrarSubconjunto(
        dados.dezenasFaltantesCiclo,
        PRESET_MODO_SIMPLES.qtdCiclo,
        [...excluidas, ...obrigatorias]
      ).forEach((d) => obrigatorias.add(d));
    }
    const resultado = gerarJogo({
      dezenaMin,
      dezenaMax,
      qtdDezenas: qtdDezenasPadrao,
      dezenasObrigatorias: Array.from(obrigatorias),
      dezenasExcluidas: excluidas,
      somaFaixa: dados.somaFaixaComum,
      parImparAlvo: dados.parImparComum,
      primosAlvo: dados.primosComuns,
    });
    if (usaTrevos) resultado.trevos = amostrarSubconjunto([1, 2, 3, 4, 5, 6], 2).sort((a, b) => a - b);
    return resultado;
  }

  function gerarUmAvancado(): ResultadoGeracao {
    // Exclusões primeiro: as obrigatórias (atrasadas, ciclo, duque/trinca)
    // são escolhidas só entre as dezenas permitidas (auditoria, LF-25).
    const dezenasExcluidas = usarExcluirFrequentes
      ? dados.maisFrequentes.slice(0, qtdExcluirFrequentes)
      : [];
    const obrigatorias = new Set<number>();
    if (usarAtrasadas) {
      amostrarSubconjunto(dados.maisAtrasadas, qtdAtrasadas, dezenasExcluidas).forEach((d) => obrigatorias.add(d));
    }
    if (usarCiclo && cicloDisponivel) {
      amostrarSubconjunto(dados.dezenasFaltantesCiclo, qtdCiclo, [...dezenasExcluidas, ...obrigatorias]).forEach((d) =>
        obrigatorias.add(d)
      );
    }
    if (usarQuente && quenteDisponivel) {
      const pool = (tipoQuente === "duque" ? dados.duquesQuentes : dados.trincasQuentes).filter(
        (combo) => !combo.some((d) => dezenasExcluidas.includes(d))
      );
      if (pool.length === 0) {
        throw new Error(
          "Todos os duques/trincas quentes têm alguma dezena entre as excluídas. Desmarque um dos dois filtros."
        );
      }
      const combo = pool[Math.floor(Math.random() * pool.length)];
      combo.forEach((d) => obrigatorias.add(d));
    }

    const resultado = gerarJogo({
      dezenaMin,
      dezenaMax,
      qtdDezenas,
      dezenasObrigatorias: Array.from(obrigatorias),
      dezenasExcluidas,
      somaFaixa: tamanhoPadrao && usarSomaComum ? dados.somaFaixaComum : undefined,
      parImparAlvo: tamanhoPadrao && usarParImparComum ? dados.parImparComum : undefined,
      primosAlvo: tamanhoPadrao && usarPrimosComum ? dados.primosComuns : undefined,
      fibonacciAlvo: tamanhoPadrao && usarFibonacciComum ? dados.fibonacciComuns : undefined,
      multiplos3Alvo: tamanhoPadrao && usarMultiplos3Comum ? dados.multiplos3Comuns : undefined,
    });
    if (usaTrevos) resultado.trevos = amostrarSubconjunto([1, 2, 3, 4, 5, 6], 2).sort((a, b) => a - b);
    return resultado;
  }

  // Super Sete: 7 colunas independentes com repetição livre — nenhum dos
  // filtros estatísticos abaixo (atraso, ciclo, soma comum...) se aplica a
  // um universo compartilhado como nas outras 8 loterias, então o gerador
  // aqui é só o palpite simples de 7 dígitos.
  function gerarUmSuperSete(): ResultadoGeracao {
    const dezenas = gerarJogoSuperSete();
    const pares = dezenas.filter((d) => d % 2 === 0).length;
    return {
      dezenas,
      soma: dezenas.reduce((s, d) => s + d, 0),
      pares,
      impares: dezenas.length - pares,
      atendeuTodosFiltros: true,
    };
  }

  function handleGerar() {
    setErro(null);
    try {
      const resultados: ResultadoGeracao[] = [];
      for (let i = 0; i < qtdJogos; i++) {
        resultados.push(
          ehSuperSete ? gerarUmSuperSete() : modo === "simples" ? gerarUmSimples() : gerarUmAvancado()
        );
      }
      setJogos(resultados);
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Não foi possível gerar com esses filtros.");
      setJogos([]);
    }
  }

  function baixarTXT() {
    const LARGURA = 64;
    const linha = (ch = "-") => ch.repeat(LARGURA);
    const rotulo = (label: string, valor: string) =>
      `  ${label.padEnd(18, ".")}: ${valor}`;

    const agora = new Date();
    const dataFormatada = agora.toLocaleDateString("pt-BR");
    const horaFormatada = agora.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });

    const cabecalho = [
      linha("="),
      "  LOTOANALÍTICA — JOGOS GERADOS".padEnd(LARGURA - 1),
      linha("="),
      rotulo("Loteria", nomeLoteria),
      rotulo("Modo", modo === "avancado" ? "Avançado" : "Simples"),
      rotulo("Total de jogos", String(jogos.length)),
      rotulo("Gerado em", `${dataFormatada} às ${horaFormatada}`),
      linha(),
      "",
    ];

    const linhas = jogos.flatMap((jogo, i) => {
      const dezenas = jogo.dezenas.map(formatarDezena).join(" - ");
      const meta = `Soma ${jogo.soma} · ${contar(jogo.pares, "par", "pares")} / ${contar(jogo.impares, "ímpar", "ímpares")}`;
      const linhaTrevos = jogo.trevos ? [`            Trevos: ${jogo.trevos.join(" - ")}`] : [];
      return [
        `  Jogo ${String(i + 1).padStart(2, "0")}   ${dezenas}`,
        `            ${meta}`,
        ...linhaTrevos,
        "",
      ];
    });

    const rodape = [
      linha(),
      "  As estatísticas históricas não aumentam a probabilidade real",
      "  de premiação — cada concurso é um evento independente.",
      "",
      "  lotoanalitica.com.br",
      linha("="),
    ];

    const conteudo = [...cabecalho, ...linhas, ...rodape].join("\n");
    const blob = new Blob([conteudo], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `lotoanalitica-jogos-${agora.toISOString().slice(0,10)}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div>
      {!ehSuperSete && (
        <div className="modo-toggle">
          <button
            type="button"
            className="modo-toggle__botao"
            data-ativo={modo === "simples"}
            onClick={() => setModo("simples")}
          >
            Modo simples
          </button>
          <button
            type="button"
            className="modo-toggle__botao"
            data-ativo={modo === "avancado"}
            onClick={() => setModo("avancado")}
          >
            Modo avançado {!carregando && !modoAvancadoLiberado && <span className="modo-toggle__lock">✦ Premium</span>}
          </button>
        </div>
      )}

      <div className="gerador-form">
        {ehSuperSete && (
          <p className="modo-simples-nota">
            Cada dígito é sorteado de forma independente pra cada uma das 7 colunas — os
            filtros estatísticos do modo avançado (atraso, soma, ciclo...) não se aplicam
            aqui, porque não existe um universo compartilhado de dezenas na Super Sete.
          </p>
        )}
        <div className="campo-filtro">
          <label htmlFor="qtdJogos">Quantidade de jogos</label>
          <input
            id="qtdJogos"
            type="number"
            min={1}
            max={QTD_JOGOS_MAX}
            value={qtdJogos}
            onChange={(e) => setQtdJogos(Number(e.target.value))}
          />
        </div>

        {!ehSuperSete && modo === "avancado" && !carregando && !modoAvancadoLiberado && (
          <div className="gerador-premium-overlay">
            <div className="gerador-premium-overlay__card">
              <p className="gerador-premium-overlay__icone">✦</p>
              <p className="gerador-premium-overlay__titulo">Modo Avançado — Premium</p>
              <p className="gerador-premium-overlay__desc">
                Combine filtros de atraso, ciclo, duques e trincas quentes, distribuição
                par/ímpar, soma, primos, Fibonacci e múltiplos de 3 para montar jogos
                com qualquer critério estatístico.
              </p>
              <a href="/assinar" className="botao-gerar">
                Assinar Premium →
              </a>
              {!logado && (
                <a href="/entrar" className="gerador-premium-overlay__entrar">
                  Já tenho uma conta
                </a>
              )}
            </div>
          </div>
        )}

        {!ehSuperSete && (modo === "simples" ? (
          <p className="modo-simples-nota">
            Aplicamos automaticamente, no jogo padrão de {qtdDezenasPadrao} dezenas: inclusão de{" "}
            {PRESET_MODO_SIMPLES.qtdAtrasadas} dezenas atrasadas
            {cicloDisponivel ? ` + ${PRESET_MODO_SIMPLES.qtdCiclo} dezena do ciclo atual` : ""},
            exclusão das {PRESET_MODO_SIMPLES.qtdExcluirFrequentes} mais frequentes, e soma,
            par/ímpar e quantidade de primos dentro da faixa mais comum do histórico. Isso é só
            uma combinação pré-definida dos filtros do modo avançado — não aumenta sua chance
            real de ganhar (veja a aba Probabilidades).
          </p>
        ) : modoAvancadoLiberado ? (
          <>
            <div className="campo-filtro">
              <label htmlFor="qtdDezenas">Dezenas no jogo</label>
              <input
                id="qtdDezenas"
                type="number"
                min={qtdDezenasPadrao}
                max={Math.min(dezenaMax - dezenaMin + 1, maxDezenasAposta(codigoLoteria, qtdDezenasPadrao))}
                value={qtdDezenas}
                onChange={(e) => setQtdDezenas(Number(e.target.value))}
              />
              <span className="campo-filtro__nota">Padrão: {qtdDezenasPadrao}</span>
            </div>

            <hr className="gerador-form__divisor" />
            <p className="gerador-form__grupo-titulo">Incluir dezenas específicas</p>

            <label className="campo-checkbox">
              <input
                type="checkbox"
                checked={usarAtrasadas}
                onChange={(e) => setUsarAtrasadas(e.target.checked)}
              />
              <span className="campo-checkbox__texto">
                Incluir
                <input
                  type="number"
                  min={0}
                  max={dados.maisAtrasadas.length}
                  value={qtdAtrasadas}
                  disabled={!usarAtrasadas}
                  onChange={(e) => setQtdAtrasadas(Number(e.target.value))}
                  className="campo-checkbox__numero"
                />
                dezena(s) entre as 10 mais atrasadas
              </span>
            </label>

            <label
              className="campo-checkbox"
              data-desabilitado={!cicloDisponivel}
              title={
                !cicloDisponivel
                  ? "O ciclo atual está prestes a fechar — não há dezenas faltando."
                  : undefined
              }
            >
              <input
                type="checkbox"
                checked={usarCiclo}
                disabled={!cicloDisponivel}
                onChange={(e) => setUsarCiclo(e.target.checked)}
              />
              <span className="campo-checkbox__texto">
                Incluir
                <input
                  type="number"
                  min={0}
                  max={dados.dezenasFaltantesCiclo.length}
                  value={qtdCiclo}
                  disabled={!usarCiclo || !cicloDisponivel}
                  onChange={(e) => setQtdCiclo(Number(e.target.value))}
                  className="campo-checkbox__numero"
                />
                dezena(s) que faltam pra fechar o ciclo atual ({dados.dezenasFaltantesCiclo.length}{" "}
                disponíveis)
              </span>
            </label>

            <label
              className="campo-checkbox"
              data-desabilitado={!quenteDisponivel}
              title={!quenteDisponivel ? "Sem dados suficientes para essa combinação ainda." : undefined}
            >
              <input
                type="checkbox"
                checked={usarQuente}
                disabled={!quenteDisponivel}
                onChange={(e) => setUsarQuente(e.target.checked)}
              />
              <span className="campo-checkbox__texto">
                Forçar um
                <select
                  className="campo-select"
                  value={tipoQuente}
                  disabled={!usarQuente}
                  onChange={(e) => setTipoQuente(e.target.value as "duque" | "trinca")}
                >
                  <option value="duque">duque</option>
                  <option value="trinca">trinca</option>
                </select>
                quente (entre os 10 mais frequentes) no jogo
              </span>
            </label>

            <hr className="gerador-form__divisor" />
            <p className="gerador-form__grupo-titulo">Manter distribuição típica</p>

            <label className="campo-checkbox">
              <input
                type="checkbox"
                checked={usarExcluirFrequentes}
                onChange={(e) => setUsarExcluirFrequentes(e.target.checked)}
              />
              <span className="campo-checkbox__texto">
                Excluir as
                <input
                  type="number"
                  min={0}
                  max={dados.maisFrequentes.length}
                  value={qtdExcluirFrequentes}
                  disabled={!usarExcluirFrequentes}
                  onChange={(e) => setQtdExcluirFrequentes(Number(e.target.value))}
                  className="campo-checkbox__numero"
                />
                dezena(s) mais frequentes do histórico
              </span>
            </label>

            {[
              {
                checked: usarParImparComum,
                set: setUsarParImparComum,
                label: `Manter a proporção par/ímpar mais comum (${contar(dados.parImparComum.pares, "par", "pares")} / ${contar(dados.parImparComum.impares, "ímpar", "ímpares")})`,
              },
              {
                checked: usarSomaComum,
                set: setUsarSomaComum,
                label: `Manter a soma na faixa mais comum (${dados.somaFaixaComum.min}–${dados.somaFaixaComum.max})`,
              },
              {
                checked: usarPrimosComum,
                set: setUsarPrimosComum,
                label: `Manter a quantidade de primos mais comum (${dados.primosComuns.join(" ou ")})`,
              },
              {
                checked: usarFibonacciComum,
                set: setUsarFibonacciComum,
                label: `Manter a quantidade de Fibonacci mais comum (${dados.fibonacciComuns.join(" ou ")})`,
              },
              {
                checked: usarMultiplos3Comum,
                set: setUsarMultiplos3Comum,
                label: `Manter a quantidade de múltiplos de 3 mais comum (${dados.multiplos3Comuns.join(" ou ")})`,
              },
            ].map((item, i) => (
              <label
                key={i}
                className="campo-checkbox"
                data-desabilitado={!tamanhoPadrao}
                title={
                  !tamanhoPadrao
                    ? `Disponível só com ${qtdDezenasPadrao} dezenas (o tamanho padrão do jogo)`
                    : undefined
                }
              >
                <input
                  type="checkbox"
                  checked={item.checked}
                  disabled={!tamanhoPadrao}
                  onChange={(e) => item.set(e.target.checked)}
                />
                <span className="campo-checkbox__texto">{item.label}</span>
              </label>
            ))}
          </>
        ) : null)}

        <button type="button" className="botao-gerar" onClick={handleGerar}
          disabled={!ehSuperSete && modo === "avancado" && !modoAvancadoLiberado}>
          Gerar {qtdJogos > 1 ? `${qtdJogos} jogos` : "jogo"}
        </button>
      </div>

      {erro && <p className="gerador-erro">{erro}</p>}

      {jogos.length > 0 && (
        <div className="bloco">
          <div className="gerador-jogos-header">
            <h2 className="bloco__titulo">Jogos gerados</h2>
            <button type="button" className="botao-copiar gerador-download-btn" onClick={baixarTXT}>
              ↓ Baixar .txt
            </button>
          </div>
          <div className="lista-jogos-gerados">
            {jogos.map((jogo, i) => {
              // Jogos com mais dezenas que o sorteio (16 a 20 na Lotofácil) não têm
              // leitura: as distribuições são de sorteios de qtdDezenasPadrao dezenas.
              const leitura = analisar(jogo.dezenas, codigoLoteria, dezenaMin, dezenaMax, gridColunas, qtdDezenasPadrao);
              return (
                <div key={i} className="jogo-gerado">
                  <Dezenas dezenas={jogo.dezenas} />
                  {jogo.trevos && jogo.trevos.length > 0 && (
                    <div className="resultado-trevos">
                      <span className="resultado-trevos__label">Trevos</span>
                      <div className="resultado-trevos__bolinhas">
                        {jogo.trevos.map((t) => (
                          <span key={t} className="resultado-trevo-bolinha">{t}</span>
                        ))}
                      </div>
                    </div>
                  )}
                  <div className="jogo-gerado__meta">
                    <span>Soma: {jogo.soma}</span>
                    <span>
                      {contar(jogo.pares, "par", "pares")} / {contar(jogo.impares, "ímpar", "ímpares")}
                    </span>
                    {!jogo.atendeuTodosFiltros && (
                      <span
                        className="badge badge--acumulou"
                        title={
                          jogo.filtrosNaoAtendidos && jogo.filtrosNaoAtendidos.length > 0
                            ? `Não atendeu: ${jogo.filtrosNaoAtendidos.join(", ")}`
                            : undefined
                        }
                      >
                        {jogo.filtrosNaoAtendidos && jogo.filtrosNaoAtendidos.length > 0
                          ? `Não atendeu: ${jogo.filtrosNaoAtendidos.join(", ")}`
                          : "Filtros parcialmente atendidos"}
                      </span>
                    )}
                    <BotaoCopiar
                      texto={
                        jogo.dezenas.map(formatarDezena).join(" - ") +
                        (jogo.trevos ? ` | Trevos: ${jogo.trevos.join(" - ")}` : "")
                      }
                    />
                  </div>
                  {leitura && (
                    <p className="jogo-gerado__leitura">
                      {fraseLeitura(leitura.tipicas)} —{" "}
                      <Link href={`/${codigoLoteria}/analisador`}>ver perfil completo ↗</Link>
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

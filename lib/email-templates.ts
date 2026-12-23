// Templates HTML para os e-mails da LotoAnalítica
// Usa inline CSS para máxima compatibilidade com clientes de e-mail

const SITE_URL = "https://lotoanalitica.com.br";

// Paleta do design system
const COR = {
  pine:     "#c23b22",
  ochre:    "#b9802c",
  rust:     "#7a2e1f",
  paper:    "#f3f1ea",
  ink:      "#17171a",
  inkSoft:  "#4a4a45",
  inkFaint: "#6b6a63",
  line:     "#d4d2c8",
  green:    "#166534",
};

function layout(conteudo: string, rodape: string): string {
  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>LotoAnalítica</title>
</head>
<body style="margin:0;padding:0;background-color:#f5f4ee;font-family:Georgia,serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f5f4ee;padding:32px 16px;">
    <tr><td align="center">
      <table width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;">

        <!-- Cabeçalho -->
        <tr>
          <td style="background:${COR.pine};border-radius:8px 8px 0 0;padding:28px 32px;">
            <div style="font-family:Georgia,serif;font-size:26px;color:#ffffff;font-weight:bold;letter-spacing:-0.5px;">
              Loto<span style="color:${COR.ochre};">Analítica</span>
            </div>
            <div style="font-size:11px;color:rgba(239,238,230,0.6);text-transform:uppercase;letter-spacing:2px;margin-top:4px;">
              Resultados &amp; Estatísticas de Loteria
            </div>
          </td>
        </tr>

        <!-- Conteúdo -->
        <tr>
          <td style="background:#ffffff;padding:32px 32px 24px;border-left:1px solid ${COR.line};border-right:1px solid ${COR.line};">
            ${conteudo}
          </td>
        </tr>

        <!-- Rodapé -->
        <tr>
          <td style="background:${COR.paper};border:1px solid ${COR.line};border-top:none;border-radius:0 0 8px 8px;padding:20px 32px;">
            <p style="font-size:11px;color:${COR.inkFaint};margin:0 0 8px;line-height:1.6;">
              ${rodape}
            </p>
            <p style="font-size:11px;color:${COR.inkFaint};margin:0;">
              <a href="${SITE_URL}" style="color:${COR.pine};text-decoration:none;">lotoanalitica.com.br</a>
              &nbsp;·&nbsp;
              <a href="${SITE_URL}/privacidade" style="color:${COR.inkFaint};text-decoration:none;">Privacidade</a>
              &nbsp;·&nbsp;
              <a href="${SITE_URL}/conta" style="color:${COR.inkFaint};text-decoration:none;">Minha conta</a>
            </p>
          </td>
        </tr>

      </table>
    </td></tr>
  </table>
</body>
</html>`;
}

function titulo(texto: string): string {
  return `<h1 style="font-family:Georgia,serif;font-size:22px;color:${COR.ink};margin:0 0 6px;font-weight:bold;">${texto}</h1>`;
}

function subtitulo(texto: string): string {
  return `<p style="font-size:13px;color:${COR.inkSoft};margin:0 0 24px;">${texto}</p>`;
}

function divisor(): string {
  return `<hr style="border:none;border-top:1px solid ${COR.line};margin:24px 0;" />`;
}

function botao(texto: string, url: string): string {
  return `<a href="${url}" style="display:inline-block;background:${COR.pine};color:#ffffff;text-decoration:none;padding:12px 24px;border-radius:4px;font-size:14px;font-weight:bold;margin-top:20px;">${texto}</a>`;
}

function chipPremio(texto: string): string {
  return `<span style="display:inline-block;background:${COR.ochre};color:#ffffff;font-size:11px;font-weight:bold;padding:3px 8px;border-radius:3px;text-transform:uppercase;letter-spacing:0.5px;">${texto}</span>`;
}

function jogoCard(
  nome: string,
  dezenas: string,
  acertos: number,
  faixa: string | null,
  premio: number | null
): string {
  const temPremio = !!faixa;
  const borderColor = temPremio ? COR.ochre : COR.line;
  const bgColor = temPremio ? "#f5ecd8" : "#fafaf8";

  const resultadoHtml = temPremio
    ? `${chipPremio(faixa!)}${premio ? `&nbsp;<strong style="color:${COR.green};">R$&nbsp;${premio.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}</strong>` : ""}`
    : `<span style="color:${COR.inkSoft};font-size:13px;">${acertos} acerto${acertos !== 1 ? "s" : ""}</span>`;

  return `
    <div style="border:1px solid ${borderColor};border-radius:6px;padding:14px 16px;margin-bottom:12px;background:${bgColor};">
      <div style="font-size:12px;color:${COR.inkSoft};margin-bottom:4px;text-transform:uppercase;letter-spacing:0.5px;">${nome}</div>
      <div style="font-family:'Courier New',monospace;font-size:14px;font-weight:bold;color:${COR.ink};margin-bottom:8px;letter-spacing:1px;">${dezenas}</div>
      <div>${resultadoHtml}</div>
    </div>`;
}

// ── Template: resultado de concurso ──────────────────────────────────────────

export function emailResultadoConcurso(
  nomeUsuario: string,
  nomeLoteria: string,
  concurso: number,
  dataSorteio: string,
  dezenasOficiais: string,
  jogos: { label: string | null; dezenas: number[]; acertos: number; faixa: string | null; premio: number | null }[],
  temPremio: boolean,
  urlDescadastro: string
): string {
  const data = new Date(dataSorteio).toLocaleDateString("pt-BR", {
    weekday: "long", day: "numeric", month: "long",
  });

  const saudacao = temPremio
    ? `🎉 Parabéns, ${nomeUsuario}!`
    : `Olá, ${nomeUsuario}!`;

  const subtituloTexto = temPremio
    ? `Um dos seus jogos foi premiado no concurso ${concurso} da ${nomeLoteria}!`
    : `Aqui está o resultado do concurso ${concurso} da ${nomeLoteria} de ${data}.`;

  const jogosHtml = jogos.map((j, i) => {
    const nome = j.label ?? `Jogo ${i + 1}`;
    const dezenas = j.dezenas.map(d => String(d).padStart(2, "0")).join("  ");
    return jogoCard(nome, dezenas, j.acertos, j.faixa, j.premio);
  }).join("");

  const conteudo = `
    ${titulo(saudacao)}
    ${subtitulo(subtituloTexto)}

    <div style="background:${COR.paper};border-radius:6px;padding:14px 16px;margin-bottom:24px;">
      <div style="font-size:11px;color:${COR.inkSoft};text-transform:uppercase;letter-spacing:1px;margin-bottom:6px;">
        Dezenas sorteadas — Concurso ${concurso}
      </div>
      <div style="font-family:'Courier New',monospace;font-size:16px;font-weight:bold;color:${COR.pine};letter-spacing:2px;">
        ${dezenasOficiais}
      </div>
    </div>

    <h2 style="font-size:14px;color:${COR.inkSoft};text-transform:uppercase;letter-spacing:1px;margin:0 0 12px;font-weight:bold;">
      Seus jogos
    </h2>

    ${jogosHtml}

    ${divisor()}
    ${botao("Ver todos os meus jogos →", `${SITE_URL}/conta/jogos`)}
  `;

  const rodape = `Este e-mail foi enviado porque você tem jogos rastreados no LotoAnalítica.
    Para parar de receber, <a href="${SITE_URL}/conta/jogos" style="color:${COR.inkFaint};">desative o rastreamento</a> em Minha conta
    ou <a href="${urlDescadastro}" style="color:${COR.inkFaint};">cancele todos os e-mails</a>.`;

  return layout(conteudo, rodape);
}

// ── Template: relatório mensal disponível ────────────────────────────────────

export function emailRelatorioMensal(
  nomeUsuario: string,
  nomeMes: string,
  ano: number,
  totalJogos: number,
  loterias: string[],
  urlConta: string,
  urlDescadastro: string
): string {
  const loteriasTexto = loterias.join(" e ");

  const conteudo = `
    ${titulo(`Seu relatório de ${nomeMes} está pronto!`)}
    ${subtitulo(`Confira o desempenho dos seus jogos de ${loteriasTexto} no mês de ${nomeMes} de ${ano}.`)}

    <div style="background:${COR.paper};border-radius:6px;padding:20px 24px;margin-bottom:24px;">
      <table width="100%" cellpadding="0" cellspacing="0">
        <tr>
          <td style="text-align:center;padding:0 12px;">
            <div style="font-family:Georgia,serif;font-size:32px;color:${COR.pine};font-weight:bold;">${totalJogos}</div>
            <div style="font-size:11px;color:${COR.inkSoft};text-transform:uppercase;letter-spacing:1px;margin-top:4px;">Jogos analisados</div>
          </td>
          <td style="text-align:center;padding:0 12px;border-left:1px solid ${COR.line};">
            <div style="font-family:Georgia,serif;font-size:32px;color:${COR.pine};font-weight:bold;">${nomeMes}</div>
            <div style="font-size:11px;color:${COR.inkSoft};text-transform:uppercase;letter-spacing:1px;margin-top:4px;">Período</div>
          </td>
        </tr>
      </table>
    </div>

    <p style="font-size:14px;color:${COR.inkSoft};line-height:1.6;margin:0 0 8px;">
      O relatório completo está em anexo neste e-mail em formato PDF — com gasto × ganho do período, prêmios por faixa e desempenho individual de cada jogo.
    </p>
    <p style="font-size:13px;color:${COR.inkFaint};line-height:1.6;margin:0 0 24px;">
      Você também pode baixar relatórios dos últimos meses a qualquer momento diretamente na sua conta.
    </p>

    ${divisor()}
    ${botao("Acessar minha conta →", urlConta)}
  `;

  const rodape = `Este e-mail foi enviado automaticamente no primeiro dia do mês para assinantes Premium com jogos cadastrados.
    Dúvidas? Responda este e-mail ou acesse <a href="${SITE_URL}/conta" style="color:${COR.inkFaint};">${SITE_URL}/conta</a>
    &nbsp;·&nbsp;<a href="${urlDescadastro}" style="color:${COR.inkFaint};">Cancelar e-mails</a>.`;

  return layout(conteudo, rodape);
}

// ── Template: alerta de acúmulo ──────────────────────────────────────────────

export function emailAlertaAcumulo(
  nomeUsuario: string,
  nomeLoteria: string,
  valorPremio: number,
  proximoConcurso: number | null,
  dataProximo: string | null,
  urlDescadastro: string
): string {
  const valorFormatado = valorPremio >= 1_000_000
    ? `R$ ${(valorPremio / 1_000_000).toFixed(1).replace(".", ",")} milhões`
    : `R$ ${valorPremio.toLocaleString("pt-BR")}`;

  const dataTexto = dataProximo
    ? new Date(dataProximo).toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" })
    : null;

  const conteudo = `
    ${titulo(`🔔 Alerta de acúmulo — ${nomeLoteria}`)}
    ${subtitulo(`O prêmio atingiu o valor que você configurou como alerta.`)}

    <div style="background:${COR.paper};border:2px solid ${COR.ochre};border-radius:8px;padding:24px;text-align:center;margin-bottom:24px;">
      <div style="font-size:12px;color:${COR.inkSoft};text-transform:uppercase;letter-spacing:1px;margin-bottom:8px;">Prêmio estimado</div>
      <div style="font-family:Georgia,serif;font-size:36px;color:${COR.ochre};font-weight:bold;line-height:1;">${valorFormatado}</div>
      ${dataTexto ? `<div style="font-size:13px;color:${COR.inkSoft};margin-top:8px;">Próximo sorteio: ${dataTexto}</div>` : ""}
      ${proximoConcurso ? `<div style="font-size:11px;color:${COR.inkFaint};margin-top:4px;">Concurso ${proximoConcurso}</div>` : ""}
    </div>

    <p style="font-size:14px;color:${COR.inkSoft};line-height:1.6;margin:0 0 8px;">
      Lembre-se: o prêmio estimado é uma projeção da Caixa — o valor final pode variar conforme o número de apostas realizadas.
    </p>
    <p style="font-size:13px;color:${COR.inkFaint};line-height:1.6;margin:0 0 24px;">
      A chance de ganhar continua a mesma independente do tamanho do prêmio acumulado. Cada concurso é um evento independente.
    </p>

    ${divisor()}
    ${botao(`Ver probabilidades da ${nomeLoteria} →`, `${SITE_URL}/${nomeLoteria.toLowerCase().replace("-", "")}/probabilidades`)}
  `;

  const rodape = `Você recebeu este alerta porque configurou uma notificação de acúmulo para a ${nomeLoteria}.
    Para gerenciar seus alertas, acesse <a href="${SITE_URL}/conta" style="color:${COR.inkFaint};">sua conta</a>
    ou <a href="${urlDescadastro}" style="color:${COR.inkFaint};">cancele todos os e-mails</a>.`;

  return layout(conteudo, rodape);
}

// ── Template: newsletter semanal ─────────────────────────────────────────────

export interface ResultadoSemanaEmail {
  nomeLoteria: string;
  codigoLoteria: string;
  numero: number;
  dezenas: number[];
  acumulado: boolean;
  // Elementos extras que só existem em algumas loterias — mesma
  // convenção de campos de app/page.tsx (CartaoResultado). mesSorte é
  // reaproveitado por duas loterias com rótulos diferentes: "Mês da
  // Sorte" na Dia de Sorte e "Time do Coração" na Timemania.
  dezenasSegundoSorteio?: number[] | null; // Dupla Sena: 2º sorteio
  trevos?: number[] | null; // +Milionária
  mesSorte?: string | null; // Dia de Sorte / Timemania
}

export interface DestaqueSemanaEmail {
  titulo: string;
  descricao: string;
  link: string;
}

function linhaResultadoSemana(r: ResultadoSemanaEmail): string {
  const dezenas = r.dezenas.map((d) => String(d).padStart(2, "0")).join(" ");

  const segundoSorteioHtml =
    r.dezenasSegundoSorteio && r.dezenasSegundoSorteio.length > 0
      ? `<div style="font-size:11px;color:${COR.inkFaint};margin-top:6px;text-transform:uppercase;letter-spacing:0.5px;">2º sorteio</div>
         <div style="font-family:'Courier New',monospace;font-size:14px;font-weight:bold;color:${COR.ink};margin-top:2px;letter-spacing:1px;">
           ${r.dezenasSegundoSorteio.map((d) => String(d).padStart(2, "0")).join(" ")}
         </div>`
      : "";

  const trevosHtml =
    r.trevos && r.trevos.length > 0
      ? `<div style="margin-top:6px;font-size:12px;color:${COR.inkSoft};">
           Trevos: <strong style="color:${COR.ink};">${r.trevos.join(" · ")}</strong>
         </div>`
      : "";

  const mesSorteHtml = r.mesSorte
    ? `<div style="margin-top:6px;font-size:12px;color:${COR.inkSoft};">
         ${r.codigoLoteria === "timemania" ? "Time do Coração" : "Mês da Sorte"}: <strong style="color:${COR.ink};">${r.mesSorte}</strong>
       </div>`
    : "";

  return `
    <tr>
      <td style="padding:10px 0;border-bottom:1px solid ${COR.line};">
        <div style="font-size:12px;color:${COR.inkSoft};text-transform:uppercase;letter-spacing:0.5px;">
          ${r.nomeLoteria} <span style="color:${COR.inkFaint};">· concurso ${r.numero}</span>
          ${r.acumulado ? `&nbsp;${chipPremio("acumulou")}` : ""}
        </div>
        <div style="font-family:'Courier New',monospace;font-size:14px;font-weight:bold;color:${COR.ink};margin-top:4px;letter-spacing:1px;">
          ${dezenas}
        </div>
        ${segundoSorteioHtml}
        ${trevosHtml}
        ${mesSorteHtml}
      </td>
    </tr>`;
}

export function emailNewsletterSemanal(
  nomeUsuario: string,
  resultados: ResultadoSemanaEmail[],
  maiorAcumulado: { nomeLoteria: string; codigoLoteria: string; valor: number } | null,
  destaque: DestaqueSemanaEmail | null,
  urlDescadastro: string
): string {
  const valorFormatado = maiorAcumulado
    ? maiorAcumulado.valor >= 1_000_000
      ? `R$ ${(maiorAcumulado.valor / 1_000_000).toFixed(1).replace(".", ",")} milhões`
      : `R$ ${maiorAcumulado.valor.toLocaleString("pt-BR")}`
    : null;

  const blocoAcumulado = maiorAcumulado
    ? `
    <div style="background:${COR.paper};border:2px solid ${COR.ochre};border-radius:8px;padding:20px 24px;text-align:center;margin-bottom:24px;">
      <div style="font-size:12px;color:${COR.inkSoft};text-transform:uppercase;letter-spacing:1px;margin-bottom:8px;">
        Maior prêmio acumulado agora
      </div>
      <div style="font-family:Georgia,serif;font-size:30px;color:${COR.ochre};font-weight:bold;line-height:1;">${valorFormatado}</div>
      <div style="font-size:13px;color:${COR.inkSoft};margin-top:8px;">${maiorAcumulado.nomeLoteria}</div>
    </div>`
    : "";

  const blocoDestaque = destaque
    ? `
    <h2 style="font-size:14px;color:${COR.inkSoft};text-transform:uppercase;letter-spacing:1px;margin:0 0 12px;font-weight:bold;">
      Curiosidade da semana
    </h2>
    <div style="border:1px solid ${COR.line};border-radius:6px;padding:14px 16px;margin-bottom:24px;background:#fafaf8;">
      <div style="font-size:14px;color:${COR.ink};font-weight:bold;margin-bottom:4px;">${destaque.titulo}</div>
      <div style="font-size:13px;color:${COR.inkSoft};line-height:1.5;">${destaque.descricao}</div>
    </div>`
    : "";

  const resultadosHtml = resultados.map(linhaResultadoSemana).join("");

  const conteudo = `
    ${titulo(`Olá, ${nomeUsuario}!`)}
    ${subtitulo("O resumo da semana na loteria: resultados mais recentes, o maior prêmio acumulado e uma curiosidade estatística.")}

    ${blocoAcumulado}

    <h2 style="font-size:14px;color:${COR.inkSoft};text-transform:uppercase;letter-spacing:1px;margin:0 0 4px;font-weight:bold;">
      Últimos resultados
    </h2>
    <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:24px;">
      ${resultadosHtml}
    </table>

    ${blocoDestaque}

    ${divisor()}
    ${botao("Ver todos os resultados →", SITE_URL)}
  `;

  const rodape = `Você recebe este resumo semanal por ter uma conta no LotoAnalítica.
    <a href="${urlDescadastro}" style="color:${COR.inkFaint};">Cancelar e-mails</a>.`;

  return layout(conteudo, rodape);
}

// ── Template: Pix prestes a vencer ────────────────────────────────────────────

export function emailPixVencendo(
  nomeUsuario: string,
  diasRestantes: number,
  dataExpiracao: string,
  urlAssinar: string,
  urlDescadastro: string
): string {
  const dataTexto = new Date(dataExpiracao).toLocaleDateString("pt-BR", {
    day: "numeric", month: "long",
  });
  const quando = diasRestantes <= 1 ? "amanhã" : `em ${diasRestantes} dias`;

  const conteudo = `
    ${titulo(`Seu acesso Premium vence ${quando}`)}
    ${subtitulo(`Olá, ${nomeUsuario}. Seu acesso pago via Pix termina em ${dataTexto} — o Pix não renova sozinho como o cartão.`)}

    <p style="font-size:14px;color:${COR.inkSoft};line-height:1.6;margin:0 0 24px;">
      Depois dessa data, o rastreamento automático de jogos, os relatórios e a remoção
      de anúncios são desativados até uma nova renovação.
    </p>

    ${divisor()}
    ${botao("Renovar agora →", urlAssinar)}
  `;

  const rodape = `Você recebeu este lembrete porque seu Premium foi pago via Pix, que não tem renovação automática.
    <a href="${urlDescadastro}" style="color:${COR.inkFaint};">Cancelar e-mails</a>.`;

  return layout(conteudo, rodape);
}

// ── Template: retrospectiva anual "Meu ano na loteria" ───────────────────────

function statBox(rotulo: string, valor: string, cor: string): string {
  return `
    <td style="text-align:center;padding:0 10px;">
      <div style="font-family:Georgia,serif;font-size:22px;color:${cor};font-weight:bold;">${valor}</div>
      <div style="font-size:10px;color:${COR.inkSoft};text-transform:uppercase;letter-spacing:0.5px;margin-top:4px;">${rotulo}</div>
    </td>`;
}

export function emailMeuAnoNaLoteria(
  nomeUsuario: string,
  ano: number,
  totalGasto: number,
  totalGanho: number,
  saldoGeral: number,
  loteriaDoAno: { nome: string; quantidadeJogos: number } | null,
  maiorPremio: { valor: number; dezenas: string } | null,
  urlMeuAno: string,
  urlDescadastro: string
): string {
  const fmt = (v: number) => `R$ ${v.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}`;

  const blocoLoteria = loteriaDoAno
    ? `
    <div style="border:1px solid ${COR.line};border-radius:6px;padding:14px 16px;margin-bottom:12px;background:#fafaf8;">
      <div style="font-size:11px;color:${COR.inkSoft};text-transform:uppercase;letter-spacing:0.5px;margin-bottom:4px;">Sua loteria do ano</div>
      <div style="font-size:16px;font-weight:bold;color:${COR.ink};">${loteriaDoAno.nome}</div>
      <div style="font-size:13px;color:${COR.inkSoft};margin-top:2px;">${loteriaDoAno.quantidadeJogos} jogo${loteriaDoAno.quantidadeJogos !== 1 ? "s" : ""} salvo${loteriaDoAno.quantidadeJogos !== 1 ? "s" : ""} nela</div>
    </div>`
    : "";

  const blocoPremio = maiorPremio
    ? `
    <div style="background:${COR.paper};border:2px solid ${COR.ochre};border-radius:8px;padding:18px 20px;text-align:center;margin-bottom:24px;">
      <div style="font-size:11px;color:${COR.inkSoft};text-transform:uppercase;letter-spacing:1px;margin-bottom:6px;">Maior prêmio do ano</div>
      <div style="font-family:Georgia,serif;font-size:26px;color:${COR.ochre};font-weight:bold;">${fmt(maiorPremio.valor)}</div>
      <div style="font-family:'Courier New',monospace;font-size:13px;color:${COR.inkSoft};margin-top:6px;letter-spacing:1px;">${maiorPremio.dezenas}</div>
    </div>`
    : "";

  const conteudo = `
    ${titulo(`Seu ano de ${ano} na loteria, ${nomeUsuario}`)}
    ${subtitulo(`Um resumo do que você teria gasto e ganho em ${ano}, com os jogos que salvou no LotoAnalítica.`)}

    <table width="100%" cellpadding="0" cellspacing="0" style="background:${COR.paper};border-radius:6px;padding:18px 8px;margin-bottom:24px;">
      <tr>
        ${statBox("Gasto no ano", fmt(totalGasto), COR.rust)}
        ${statBox("Ganho no ano", fmt(totalGanho), COR.green)}
        ${statBox("Saldo", fmt(saldoGeral), saldoGeral >= 0 ? COR.green : COR.rust)}
      </tr>
    </table>

    ${blocoLoteria}
    ${blocoPremio}

    <p style="font-size:13px;color:${COR.inkFaint};line-height:1.6;margin:0 0 24px;">
      Esses valores são uma simulação — o que teria acontecido se você tivesse jogado cada combinação
      salva em todo concurso do ano, usando os prêmios históricos reais.
    </p>

    ${divisor()}
    ${botao("Ver minha retrospectiva completa →", urlMeuAno)}
  `;

  const rodape = `Você recebeu esta retrospectiva por ter jogos salvos como assinante Premium do LotoAnalítica.
    <a href="${urlDescadastro}" style="color:${COR.inkFaint};">Cancelar e-mails</a>.`;

  return layout(conteudo, rodape);
}

// ── Template: resultado do bolão ─────────────────────────────────────────────

export interface ResumoEmailBolao {
  totalJogos: number;
  melhorAcerto: number;
  premiados: number;
  premioTotal: number; // em reais, já líquido de imposto
  porCota: number; // em reais, já líquido de imposto
  indeterminado: boolean;
  acumulado: boolean;
}

export function emailResultadoBolao(
  nome: string,
  tituloBolao: string,
  nomeLoteria: string,
  concurso: number,
  dezenasOficiais: string,
  resumo: ResumoEmailBolao,
  urlBolao: string,
  urlDescadastro: string,
  paraOrganizador: boolean
): string {
  const moeda = (v: number) => `R$&nbsp;${v.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}`;
  const temPremio = resumo.premiados > 0;

  const avisos: string[] = [];
  if (resumo.indeterminado) {
    avisos.push("Há jogos com acertos que dependem dos trevos para saber a faixa — confira o valor no resultado oficial da Caixa.");
  }
  if (resumo.acumulado) {
    avisos.push("Alguma faixa em que o bolão acertou acumulou (sem ganhadores), então ela não entra no valor abaixo.");
  }

  const conteudo = `
    ${titulo(temPremio ? `🎉 ${tituloBolao} teve resultado!` : `Resultado do bolão ${tituloBolao}`)}
    ${subtitulo(`Olá, ${nome}! Saiu o concurso ${concurso} da ${nomeLoteria}.`)}

    <div style="background:${COR.paper};border-radius:6px;padding:14px 16px;margin-bottom:20px;">
      <div style="font-size:11px;color:${COR.inkSoft};text-transform:uppercase;letter-spacing:1px;margin-bottom:6px;">
        Dezenas sorteadas — Concurso ${concurso}
      </div>
      <div style="font-family:'Courier New',monospace;font-size:16px;font-weight:bold;color:${COR.pine};letter-spacing:2px;">
        ${dezenasOficiais}
      </div>
    </div>

    <div style="border:1px solid ${temPremio ? COR.ochre : COR.line};border-radius:6px;padding:14px 16px;background:${temPremio ? "#f5ecd8" : "#fafaf8"};">
      <p style="margin:0 0 6px;font-size:14px;color:${COR.ink};">
        Melhor jogo: <strong>${resumo.melhorAcerto} acerto${resumo.melhorAcerto !== 1 ? "s" : ""}</strong>
        · ${resumo.premiados} de ${resumo.totalJogos} jogos premiados
      </p>
      ${
        temPremio && resumo.premioTotal > 0
          ? `<p style="margin:0;font-size:14px;color:${COR.ink};">Prêmio do bolão: <strong style="color:${COR.green};">${moeda(resumo.premioTotal)}</strong><br/>
             Por cota: <strong style="color:${COR.green};">${moeda(resumo.porCota)}</strong></p>`
          : ""
      }
    </div>
    ${avisos.map((a) => `<p style="font-size:12px;color:${COR.inkSoft};margin:12px 0 0;">${a}</p>`).join("")}
    <p style="font-size:12px;color:${COR.inkSoft};margin:12px 0 0;">Valores divulgados pela Caixa, que já vêm sem o imposto de renda. Confira sempre o resultado oficial da Caixa.</p>

    ${divisor()}
    ${botao("Ver o bolão →", urlBolao)}
  `;

  const rodape = paraOrganizador
    ? `Você recebeu este e-mail porque organizou o bolão "${tituloBolao}" no LotoAnalítica.
       Para parar de receber e-mails, <a href="${urlDescadastro}" style="color:${COR.inkFaint};">cancele todos os e-mails</a>.`
    : `Você recebeu este e-mail porque pediu para ser avisado sobre o bolão "${tituloBolao}".
       <a href="${urlDescadastro}" style="color:${COR.inkFaint};">Parar de receber avisos deste bolão</a>.`;

  return layout(conteudo, rodape);
}

// ── Avisos de jogo do simulador (alertas_jogo) ───────────────────────────────

function escaparHtml(texto: string): string {
  return texto.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

function linhaDezenas(rotulo: string, dezenas: string, cor: string): string {
  return `
    <div style="background:${COR.paper};border-radius:6px;padding:14px 16px;margin-bottom:12px;">
      <div style="font-size:11px;color:${COR.inkSoft};text-transform:uppercase;letter-spacing:1px;margin-bottom:6px;">${rotulo}</div>
      <div style="font-family:'Courier New',monospace;font-size:16px;font-weight:bold;color:${cor};letter-spacing:2px;">${dezenas}</div>
    </div>`;
}

// Opt-in duplo: o aviso por e-mail só começa depois deste clique.
export function emailConfirmarAvisoJogo(
  nomeLoteria: string,
  emLoteria: string, // "na Mega-Sena"
  jogo: string,
  urlConfirmar: string
): string {
  const conteudo = `
    ${titulo("Confirme o aviso do seu jogo")}
    ${subtitulo(`Falta um clique para você receber, a cada sorteio ${escaparHtml(emLoteria)}, a conferência deste jogo.`)}
    ${linhaDezenas(`Seu jogo — ${escaparHtml(nomeLoteria)}`, escaparHtml(jogo), COR.ink)}
    ${botao("Confirmar o aviso →", urlConfirmar)}
    <p style="font-size:12px;color:${COR.inkFaint};margin:20px 0 0;line-height:1.6;">
      Se não foi você que pediu, ignore este e-mail: sem a confirmação, nada será enviado e o pedido é apagado em 7 dias.
    </p>`;
  const rodape = `Você recebeu este e-mail porque alguém pediu um aviso de jogo no simulador do LotoAnalítica com este endereço.`;
  return layout(conteudo, rodape);
}

// Conferência do jogo depois de cada sorteio.
export function emailAvisoJogo(
  tituloAviso: string,
  nomeLoteria: string,
  concurso: number,
  dezenasSorteadas: string,
  jogo: string,
  detalhes: string[],
  premiado: boolean,
  urlResultado: string,
  urlDescadastro: string
): string {
  const conteudo = `
    ${titulo(escaparHtml(tituloAviso))}
    ${subtitulo(premiado ? "Confira os detalhes do prêmio no resultado oficial." : "Veja como foi o sorteio e confira o próximo.")}
    ${linhaDezenas(`Dezenas sorteadas — ${escaparHtml(nomeLoteria)} ${concurso}`, escaparHtml(dezenasSorteadas), COR.pine)}
    ${linhaDezenas("Seu jogo", escaparHtml(jogo), COR.ink)}
    <ul style="font-size:14px;color:${COR.ink};margin:12px 0 0;padding-left:20px;line-height:1.6;">
      ${detalhes.map((d) => `<li>${escaparHtml(d)}</li>`).join("")}
    </ul>
    ${botao("Ver o resultado completo →", urlResultado)}
    <p style="font-size:12px;color:${COR.inkFaint};margin:20px 0 0;line-height:1.6;">
      Cada sorteio é independente: o resultado de hoje não muda as chances do próximo.
    </p>`;
  const rodape = `Você recebe este aviso porque pediu a conferência deste jogo a cada sorteio.
    <a href="${urlDescadastro}" style="color:${COR.inkFaint};">Parar de receber o aviso deste jogo</a>.`;
  return layout(conteudo, rodape);
}

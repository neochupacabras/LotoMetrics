import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/server";
import { gerarRelatorioPdf } from "@/lib/relatorio-pdf";
import { getConcursosDoMes, montarRelatorio, nomeLoteriaRelatorio } from "@/lib/relatorio-dados";
import { emailRelatorioMensal } from "@/lib/email-templates";
import pool from "@/lib/db";
import { calcularIsPremium } from "@/lib/plano";
import { logJobRun } from "@/lib/telemetry";
import { enviarEmail } from "@/lib/notificacoes/enviar";
import { urlDescadastro } from "@/lib/notificacoes/unsubscribe";

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://lotoanalitica.com.br";

export const runtime = "nodejs";
export const maxDuration = 300; // 5 minutos — pode ser pesado com muitos usuários

function autorizado(request: Request): boolean {
  const auth = request.headers.get("authorization");
  return !!process.env.CRON_SECRET && auth === `Bearer ${process.env.CRON_SECRET}`;
}

// Mesmo padrão de segurança de lib/notificacoes/handler-http.ts — permite
// testar sem enviar de verdade antes de liberar geral (aceite da tarefa 1.5).
function ehDryRun(request: Request): boolean {
  const url = new URL(request.url);
  const query = url.searchParams.get("dryRun");
  return query !== null ? query === "1" : process.env.NOTIFICACOES_DRY_RUN === "1";
}

// Retenção de product_events (tarefa 2.3 do plano de implementação) —
// junto deste cron mensal em vez de um cron novo dedicado: o Hobby da
// Vercel (plano atual, decisão do usuário na Fase 0) tem limite de cron
// jobs, e uma faxina mensal é granularidade de sobra pra uma retenção de
// 90 dias. Best-effort e isolado num try/catch próprio — nunca deve
// impedir o relatório de rodar.
const RETENCAO_DIAS = 90;

async function limparEventosAntigos(): Promise<void> {
  const startedAt = new Date();
  try {
    // SEC-3.3 (LGPD): além de product_events, também expira error_events e
    // job_runs — antes cresciam sem limite e job_runs.details guardava
    // e-mails de destinatários (agora mascarados no sink; ver lib/telemetry).
    // notificacoes_enviadas fica de fora de propósito: é o ledger de
    // idempotência dos envios, apagá-lo poderia causar reenvio.
    const [pe, ee, jr] = await Promise.all([
      pool.query(
        `DELETE FROM product_events WHERE created_at < now() - make_interval(days => $1::int)`,
        [RETENCAO_DIAS]
      ),
      pool.query(
        `DELETE FROM error_events WHERE created_at < now() - make_interval(days => $1::int)`,
        [RETENCAO_DIAS]
      ),
      pool.query(
        `DELETE FROM job_runs WHERE created_at < now() - make_interval(days => $1::int)`,
        [RETENCAO_DIAS]
      ),
    ]);
    await logJobRun({
      jobName: "limpar_eventos_antigos",
      status: "success",
      startedAt,
      details: {
        retencaoDias: RETENCAO_DIAS,
        productEvents: pe.rowCount,
        errorEvents: ee.rowCount,
        jobRuns: jr.rowCount,
      },
    });
  } catch (err) {
    await logJobRun({
      jobName: "limpar_eventos_antigos",
      status: "failed",
      startedAt,
      error: (err as Error).message,
    });
  }
}

export async function GET(request: Request) {
  if (!autorizado(request)) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }

  await limparEventosAntigos();

  const startedAt = new Date();
  const dryRun = ehDryRun(request);
  try {
    return await executarRelatorio(startedAt, dryRun);
  } catch (err) {
    await logJobRun({
      jobName: "cron_relatorio",
      status: "failed",
      startedAt,
      error: (err as Error).message,
    });
    throw err;
  }
}

async function executarRelatorio(startedAt: Date, dryRun: boolean) {
  const supabase = createAdminClient();

  // Mês de referência = mês anterior
  const agora = new Date();
  const mesRef = new Date(agora.getFullYear(), agora.getMonth() - 1, 1);
  const mes = mesRef.getMonth() + 1;
  const ano = mesRef.getFullYear();

  // Buscar todos os usuários premium com jogos ativos
  const { data: jogosAtivos } = await supabase
    .from("user_games")
    .select(`
      id, user_id, loteria, dezenas, label,
      profiles!inner(plan, plan_expires_at, display_name, email, receber_emails)
    `)
    .eq("ativo", true);

  if (!jogosAtivos || jogosAtivos.length === 0) {
    await logJobRun({ jobName: "cron_relatorio", status: "success", startedAt, details: { motivo: "nenhum jogo ativo" } });
    return NextResponse.json({ message: "Nenhum jogo ativo." });
  }

  const jogosPremium = jogosAtivos.filter(j => {
    const perfil = j.profiles as any;
    return calcularIsPremium(perfil) && perfil.email && perfil.receber_emails !== false;
  });

  // Agrupar por usuário
  const porUsuario = new Map<string, typeof jogosPremium>();
  for (const j of jogosPremium) {
    const lista = porUsuario.get(j.user_id) ?? [];
    lista.push(j);
    porUsuario.set(j.user_id, lista);
  }

  // Chave de deduplicação deste mês — impede reenvio se o cron rodar duas
  // vezes (achado crítico #2 da auditoria de 13/09/2026, mesma correção de
  // notificacoes_enviadas usada em lib/notificacoes/processar-concursos.ts).
  const chaveRelatorio = `relatorio:${ano}-${String(mes).padStart(2, "0")}`;

  // Pré-carregar concursos do mês por loteria
  const concursosPorLoteria = await getConcursosDoMes([...new Set(jogosPremium.map((j) => j.loteria))], mes, ano);

  let enviados = 0;
  const erros: string[] = [];

  for (const [userId, jogos] of porUsuario) {
    const profile = jogos[0].profiles as any;
    const email: string = profile.email;

    // Reivindica a chave ANTES de gastar tempo gerando o PDF — se já foi
    // enviado esse mês pra esse usuário, nem gera de novo.
    let notificacaoId: number | null = null;
    if (!dryRun) {
      const { rows } = await pool.query<{ id: number }>(
        `INSERT INTO notificacoes_enviadas (user_id, tipo, chave)
         VALUES ($1, 'relatorio_mensal', $2)
         ON CONFLICT (user_id, tipo, chave) DO NOTHING
         RETURNING id`,
        [userId, chaveRelatorio]
      );
      notificacaoId = rows[0]?.id ?? null;
      if (!notificacaoId) continue; // já enviado esse mês
    }
    const loteriasCom = [...new Set(jogos.map(j => j.loteria))];

    const { jogos: jogosRelatorio, resumos } = montarRelatorio(jogos, concursosPorLoteria);

    const nomeMes = ["Janeiro","Fevereiro","Março","Abril","Maio","Junho",
      "Julho","Agosto","Setembro","Outubro","Novembro","Dezembro"][mes - 1];
    const nomeUsuario = profile.display_name ?? email.split("@")[0];

    if (dryRun) {
      enviados++; // conta como "seria enviado" pro relato do dry-run
      continue;
    }

    // Falha ao gerar o PDF (ex.: fonte corrompida) fica isolada neste
    // usuário: a chave reivindicada acima vira 'falhou' em vez de ficar
    // como 'enviado', e os demais usuários continuam sendo processados.
    let resultado: { ok: boolean; erro?: string };
    try {
      const pdfBytes = await gerarRelatorioPdf({
        nomeUsuario,
        email,
        mes,
        ano,
        geradoEm: new Date(),
        resumos,
        jogos: jogosRelatorio,
      });

      const nomeArquivo = `lotoanalitica-relatorio-${String(mes).padStart(2, "0")}-${ano}.pdf`;
      const pdfBase64 = Buffer.from(pdfBytes).toString("base64");
      const loterias = loteriasCom.map(nomeLoteriaRelatorio);
      const totalJogos = jogosRelatorio.length;

      const htmlCorpo = emailRelatorioMensal(
        nomeUsuario, nomeMes, ano, totalJogos, loterias,
        `${BASE_URL}/conta/jogos`, urlDescadastro(userId, BASE_URL)
      );

      resultado = await enviarEmail({
        to: email,
        subject: `Seu relatório de ${nomeMes} de ${ano} está pronto — LotoAnalítica`,
        html: htmlCorpo,
        attachments: [{ filename: nomeArquivo, content: pdfBase64 }],
      });
    } catch (err) {
      resultado = { ok: false, erro: (err as Error).message };
    }

    if (resultado.ok) {
      enviados++;
    } else {
      erros.push(`${email}: ${resultado.erro}`);
      if (notificacaoId) {
        await pool.query(`UPDATE notificacoes_enviadas SET status = 'falhou', erro = $2 WHERE id = $1`, [notificacaoId, resultado.erro ?? "erro desconhecido"]);
      }
    }
  }

  await logJobRun({
    jobName: "cron_relatorio",
    status: erros.length > 0 ? "partial" : "success",
    startedAt,
    details: { mes, ano, usuariosProcessados: porUsuario.size, emailsEnviados: enviados, qtdErros: erros.length },
    error: erros.length > 0 ? erros.join("; ") : null,
  });

  return NextResponse.json({
    ok: true,
    mes,
    ano,
    usuariosProcessados: porUsuario.size,
    emailsEnviados: enviados,
    erros: erros.length > 0 ? erros : undefined,
  });
}

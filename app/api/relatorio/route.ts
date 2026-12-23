import { NextResponse, after } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { gerarRelatorioPdf } from "@/lib/relatorio-pdf";
import { getConcursosDoMes, montarRelatorio } from "@/lib/relatorio-dados";
import { calcularIsPremium } from "@/lib/plano";
import { logToolEvent } from "@/lib/telemetry";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function GET(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ erro: "Não autenticado" }, { status: 401 });

  const { data: profile } = await supabase
    .from("profiles")
    .select("plan, plan_expires_at, display_name")
    .eq("id", user.id)
    .single();

  if (!profile) {
    return NextResponse.json({ erro: "Perfil não encontrado." }, { status: 404 });
  }

  if (!calcularIsPremium(profile)) {
    after(() => logToolEvent({ eventName: "paywall_view", tool: "relatorio-pdf", userId: user.id, plan: "free" }));
    return NextResponse.json({ erro: "Recurso exclusivo para assinantes Premium." }, { status: 403 });
  }

  // Período: default = mês anterior, ou ?mes=M&ano=A na query
  const url = new URL(request.url);
  const agora = new Date();
  const mesAnterior = new Date(agora.getFullYear(), agora.getMonth() - 1, 1);

  const mes = parseInt(url.searchParams.get("mes") ?? String(mesAnterior.getMonth() + 1));
  const ano = parseInt(url.searchParams.get("ano") ?? String(mesAnterior.getFullYear()));

  // Buscar jogos ativos do usuário
  const { data: jogosRaw } = await supabase
    .from("user_games")
    .select("id, loteria, dezenas, label")
    .eq("user_id", user.id)
    .eq("ativo", true);

  if (!jogosRaw || jogosRaw.length === 0) {
    return NextResponse.json({ erro: "Nenhum jogo ativo encontrado. Salve seus jogos primeiro." }, { status: 404 });
  }

  const concursosPorLoteria = await getConcursosDoMes([...new Set(jogosRaw.map((j) => j.loteria))], mes, ano);
  const { jogos: jogosRelatorio, resumos } = montarRelatorio(jogosRaw, concursosPorLoteria);

  // Gerar PDF
  const pdfBytes = await gerarRelatorioPdf({
    nomeUsuario: profile.display_name ?? user.email?.split("@")[0] ?? "Assinante",
    email: user.email ?? "",
    mes,
    ano,
    geradoEm: new Date(),
    resumos,
    jogos: jogosRelatorio,
  });

  const nomeArquivo = `lotoanalitica-relatorio-${String(mes).padStart(2, "0")}-${ano}.pdf`;

  after(() =>
    logToolEvent({
      eventName: "tool_completed",
      tool: "relatorio-pdf",
      userId: user.id,
      plan: "premium",
      success: true,
      metadata: { mes, ano, qtdJogos: jogosRelatorio.length },
    })
  );

  return new NextResponse(Buffer.from(pdfBytes), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${nomeArquivo}"`,
      "Cache-Control": "no-store",
    },
  });
}

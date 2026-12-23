import { CodigoLoteria } from "@/lib/types";
import { LOTERIAS } from "@/lib/format";

// dias: 0 = domingo, 1 = segunda, ... 6 = sábado
export interface JanelaSorteio {
  dias: number[];
  horario: string; // horário de Brasília
}

// Uma loteria pode ter mais de uma janela de sorteio com horários
// diferentes — ex.: segunda a sexta às 21h, mas domingo às 11h (ver
// observação abaixo sobre a mudança de 19/07/2026).
export interface AgendaLoteria {
  codigo: CodigoLoteria;
  sorteios: JanelaSorteio[];
  observacao?: string;
}

// A partir de 19/07/2026, a Caixa moveu o sorteio de sábado para domingo às
// 11h em Lotofácil, Mega-Sena, Quina, Dia de Sorte, +Milionária e Timemania
// (sorteios de segunda a sexta continuam às 21h, sem mudança). Lotomania,
// Dupla Sena e Super Sete não sorteavam aos sábados e não foram afetadas.
// Fonte: https://olhardigital.com.br/2026/07/17/internet-e-redes-sociais/caixa-muda-sorteios-das-loterias-e-leva-concursos-de-sabado-para-domingo-em-2026
const OBSERVACAO_MUDANCA_DOMINGO =
  "Sorteio de sábado passou para domingo às 11h a partir de 19/07/2026.";

export const AGENDA: AgendaLoteria[] = [
  {
    codigo: "lotofacil",
    sorteios: [{ dias: [1, 2, 3, 4, 5], horario: "21h" }, { dias: [0], horario: "11h" }],
    observacao: OBSERVACAO_MUDANCA_DOMINGO,
  },
  {
    codigo: "megasena",
    sorteios: [{ dias: [2, 4], horario: "21h" }, { dias: [0], horario: "11h" }],
    observacao: OBSERVACAO_MUDANCA_DOMINGO,
  },
  {
    codigo: "quina",
    sorteios: [{ dias: [1, 2, 3, 4, 5], horario: "21h" }, { dias: [0], horario: "11h" }],
    observacao: OBSERVACAO_MUDANCA_DOMINGO,
  },
  { codigo: "lotomania", sorteios: [{ dias: [1, 3, 5], horario: "21h" }] },
  {
    codigo: "diadesorte",
    sorteios: [{ dias: [1, 2, 3, 4, 5], horario: "21h" }, { dias: [0], horario: "11h" }],
    observacao: `Ampliado de 3 para 6 sorteios semanais em 29/06/2026. ${OBSERVACAO_MUDANCA_DOMINGO}`,
  },
  {
    codigo: "maismilionaria",
    sorteios: [{ dias: [3], horario: "21h" }, { dias: [0], horario: "11h" }],
    observacao: `Passou de 1 para 2 sorteios semanais (quarta e sábado, depois domingo). ${OBSERVACAO_MUDANCA_DOMINGO}`,
  },
  {
    codigo: "timemania",
    sorteios: [{ dias: [2, 4], horario: "21h" }, { dias: [0], horario: "11h" }],
    observacao: OBSERVACAO_MUDANCA_DOMINGO,
  },
  { codigo: "duplasena", sorteios: [{ dias: [1, 3, 5], horario: "21h" }] },
  { codigo: "supersete", sorteios: [{ dias: [1, 3, 5], horario: "21h" }] },
];

// Pausas temporárias na agenda regular — concursos especiais (ex.: a
// Lotofácil da Independência) suspendem a venda e o sorteio dos concursos
// regulares por um período, substituindo-os por uma data/hora própria.
// Sem isso, `dataHoraProximoSorteio` calculava o próximo horário só pela
// grade semanal fixa e mostrava uma contagem regressiva pra um sorteio
// regular que não vai acontecer (achado do usuário em 14/09/2026: a
// Lotofácil não sorteia desde 03/09, mas a página de "ao vivo" mostrava
// contagem pra "hoje").
export interface PausaAgenda {
  codigo: CodigoLoteria;
  inicio: string; // "AAAA-MM-DD" em Brasília — primeiro dia sem sorteio regular
  fim: string; // "AAAA-MM-DD" em Brasília — último dia sem sorteio regular (inclusive)
  sorteioEspecial?: { instanteIso: string; descricao: string };
}

export const PAUSAS_AGENDA: PausaAgenda[] = [
  {
    codigo: "lotofacil",
    // Vendas exclusivas do concurso especial a partir de 03/09 (ver
    // lib/analises.ts, "lotofacil-independencia-2026-guia-completo") —
    // nenhum concurso regular é sorteado entre 04/09 e a véspera do
    // sorteio especial, em 15/09.
    inicio: "2026-09-04",
    fim: "2026-09-15",
    sorteioEspecial: {
      // 11h em Brasília (UTC-3, sem horário de verão) = 14h UTC.
      instanteIso: "2026-09-15T14:00:00.000Z",
      descricao: "Lotofácil da Independência — concurso especial nº 3.780",
    },
  },
  {
    codigo: "megasena",
    // Só vendas da Mega da Virada depois do concurso 3099 (15/12). O sorteio
    // foi marcado para a manhã de 01/01/2027 (ver AGENDA_VIRADA).
    inicio: "2026-12-16",
    fim: "2027-01-01",
    sorteioEspecial: {
      instanteIso: "2027-01-01T14:00:00.000Z",
      descricao: "Mega da Virada — concurso especial nº 3.100",
    },
  },
];

// Pausa em andamento ou futura. Uma pausa encerrada não conta: a data oficial
// da Caixa volta a mandar.
function pausaDe(codigo: CodigoLoteria, referencia: Date): PausaAgenda | undefined {
  const hoje = dataIsoBrasilia(referencia);
  return PAUSAS_AGENDA.find((p) => p.codigo === codigo && p.fim >= hoje);
}

export const DIAS_SEMANA = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];
export const DIAS_SEMANA_ABREV = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

/** Retorna a data/hora atual já ajustada para o fuso de Brasília (UTC-3), sem depender do TZ do servidor. */
export function agoraBrasilia(): Date {
  const agora = new Date();
  const utcMs = agora.getTime() + agora.getTimezoneOffset() * 60_000;
  return new Date(utcMs - 3 * 60 * 60_000);
}

function todosOsDias(agenda: AgendaLoteria): number[] {
  return agenda.sorteios.flatMap((j) => j.dias);
}

/** A janela de sorteio (dias + horário) que cobre um dia da semana específico. */
function janelaParaDia(agenda: AgendaLoteria, diaSemana: number): JanelaSorteio {
  return agenda.sorteios.find((j) => j.dias.includes(diaSemana)) ?? agenda.sorteios[0];
}

/** Dado um código de loteria e uma data de referência, retorna a data do próximo sorteio (ou hoje, se ainda houver sorteio hoje). */
export function proximoSorteio(codigo: CodigoLoteria, referencia: Date, dataOficial?: string | null): Date {
  // Data oficial da Caixa (ver instanteOficial) vale se não for anterior a hoje.
  const oficial = dataOficial?.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (oficial) {
    const candidata = new Date(Number(oficial[1]), Number(oficial[2]) - 1, Number(oficial[3]));
    const hoje = new Date(referencia.getFullYear(), referencia.getMonth(), referencia.getDate());
    if (candidata.getTime() >= hoje.getTime()) return candidata;
  }
  const agenda = AGENDA.find((a) => a.codigo === codigo)!;
  const dias = todosOsDias(agenda);
  const diaSemanaHoje = referencia.getDay();

  for (let i = 0; i <= 7; i++) {
    const diaCandidato = (diaSemanaHoje + i) % 7;
    if (dias.includes(diaCandidato)) {
      const data = new Date(referencia);
      data.setDate(data.getDate() + i);
      return data;
    }
  }
  return referencia; // nunca deve chegar aqui — toda loteria tem ao menos 1 dia de sorteio
}

// Instante exato (UTC real) do próximo sorteio — não só o dia, a hora
// também. Usado pela contagem regressiva de "sorteio ao vivo": o cliente
// compara isso com `new Date()` local dele, então precisa ser um instante
// absoluto e correto, não um horário "de Brasília" solto.
//
// Itera dia a dia (em vez de reaproveitar `proximoSorteio`) porque aqui
// importa também a HORA: se já passou do horário de hoje (ex.: checando às
// 22h num dia que sorteia às 21h), tem que pular pro próximo dia válido —
// `proximoSorteio` só olha o dia da semana, sem essa checagem. A comparação
// usa `Date.now()` (instante real, absoluto) em vez de `referencia.getTime()`
// porque `referencia` normalmente vem de `agoraBrasilia()`, que devolve um
// Date deslocado (época real − 3h) só pra extrair corretamente o dia/mês/ano
// de Brasília — comparar `.getTime()` dele com um instante absoluto de
// `Date.UTC(...)` daria uma defasagem de 3h.
function dataIsoBrasilia(dia: Date): string {
  return `${dia.getFullYear()}-${String(dia.getMonth() + 1).padStart(2, "0")}-${String(dia.getDate()).padStart(2, "0")}`;
}

// `dataOficial` ("AAAA-MM-DD", em Brasília) é a data_proximo_concurso que a
// Caixa publica junto com o último resultado. A grade semanal fixa (AGENDA) é
// só uma aproximação: a Caixa remaneja datas (Mega Semana, feriados, concursos
// especiais) e a grade passa a divergir — ex.: 04/11/2026, quarta, com o próximo
// sorteio da Mega-Sena na sexta 06/11. Quando a data oficial existe e ainda não
// passou, ela manda; a grade só serve de fallback.
function instanteOficial(agenda: AgendaLoteria, dataOficial: string): Date | null {
  const m = dataOficial.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!m) return null;
  const [ano, mes, dia] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const diaSemana = new Date(Date.UTC(ano, mes - 1, dia)).getUTCDay();
  // Horário da janela que cobre esse dia da semana; sem janela (dia fora da
  // grade), usa o horário da primeira janela (sorteios de dia útil, 21h).
  const horario = (agenda.sorteios.find((j) => j.dias.includes(diaSemana)) ?? agenda.sorteios[0]).horario;
  const hora = Number(horario.match(/\d+/)?.[0] ?? 21);
  const instante = new Date(Date.UTC(ano, mes - 1, dia, hora + 3, 0, 0));
  return instante.getTime() > Date.now() ? instante : null;
}

export function dataHoraProximoSorteio(
  codigo: CodigoLoteria,
  referencia: Date,
  dataOficial?: string | null
): Date {
  const agenda = AGENDA.find((a) => a.codigo === codigo)!;
  const pausa = pausaDe(codigo, referencia);
  const agoraReal = Date.now();
  if (dataOficial && (!pausa || dataOficial.slice(0, 10) < pausa.inicio)) {
    const oficial = instanteOficial(agenda, dataOficial);
    if (oficial) return oficial;
  }
  for (let i = 0; i <= 8; i++) {
    const dia = new Date(referencia);
    dia.setDate(dia.getDate() + i);
    const diaIso = dataIsoBrasilia(dia);

    if (pausa && diaIso >= pausa.inicio && diaIso <= pausa.fim) {
      // Sorteio regular pausado neste dia — o sorteio especial (se ainda
      // não passou) é o "próximo sorteio"; sem ele, simplesmente pula o
      // dia, sem cair pra grade semanal normal.
      if (pausa.sorteioEspecial) {
        const instanteEspecial = new Date(pausa.sorteioEspecial.instanteIso);
        if (instanteEspecial.getTime() > agoraReal) return instanteEspecial;
      }
      continue;
    }

    const janela = agenda.sorteios.find((j) => j.dias.includes(dia.getDay()));
    if (!janela) continue;
    const hora = Number(janela.horario.match(/\d+/)?.[0] ?? 21);
    // `dia` já representa a data de calendário em Brasília (ver agoraBrasilia).
    // Brasília é sempre UTC-3 (sem horário de verão), então a hora do
    // sorteio em UTC é sempre hora+3 no mesmo dia.
    const instante = new Date(Date.UTC(dia.getFullYear(), dia.getMonth(), dia.getDate(), hora + 3, 0, 0));
    if (instante.getTime() > agoraReal) return instante;
  }
  return referencia;
}

/** Descrição do concurso especial, se `dataHoraProximoSorteio` estiver
 *  apontando pra um (em vez do próximo sorteio regular da grade semanal).
 *  Null nos outros casos. Usado só pra dar contexto na página de "sorteio
 *  ao vivo" — por que a contagem não é pra um horário regular. */
export function descricaoProximoSorteioEspecial(codigo: CodigoLoteria, referencia: Date): string | null {
  const pausa = pausaDe(codigo, referencia);
  if (!pausa?.sorteioEspecial) return null;
  const alvo = dataHoraProximoSorteio(codigo, referencia);
  return alvo.toISOString() === pausa.sorteioEspecial.instanteIso ? pausa.sorteioEspecial.descricao : null;
}

export function getAgendaOrdenadaPorProximoSorteio(
  referencia: Date,
  datasOficiais: Partial<Record<CodigoLoteria, string>> = {}
) {
  return AGENDA
    .map((a) => {
      const proxima = proximoSorteio(a.codigo, referencia, datasOficiais[a.codigo]);
      // No dia de um sorteio especial, vale o horário dele, não o da grade.
      const especial = pausaDe(a.codigo, referencia)?.sorteioEspecial;
      const horario =
        especial?.instanteIso.slice(0, 10) === dataIsoBrasilia(proxima)
          ? `${new Date(especial.instanteIso).getUTCHours() - 3}h`
          : janelaParaDia(a, proxima.getDay()).horario;
      return { ...a, proxima, horario };
    })
    .sort((a, b) => a.proxima.getTime() - b.proxima.getTime());
}

/** Quantos sorteios por semana uma loteria tem, somando todas as janelas — usado
 *  para converter "1 em X" em uma escala de tempo real (Probabilidades, Atraso). */
export function qtdSorteiosPorSemana(codigo: string): number {
  const agenda = AGENDA.find((a) => a.codigo === codigo);
  if (!agenda) return 3;
  return todosOsDias(agenda).length;
}

/** Descrição textual de todas as janelas de sorteio de uma loteria, ex.:
 *  "Seg/Ter/Qua/Qui/Sex às 21h e Dom às 11h". */
export function descricaoAgenda(codigo: string): string {
  const agenda = AGENDA.find((a) => a.codigo === codigo);
  if (!agenda) return "";
  return agenda.sorteios
    .map((j) => `${j.dias.map((d) => DIAS_SEMANA_ABREV[d]).join("/")} às ${j.horario}`)
    .join(" e ");
}

const DIAS_POR_EXTENSO = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];

/** Agenda para textos corridos, ex.: "segunda a sexta às 21h e domingo às 11h".
 *  Artigos e perguntas devem usar isto em vez de escrever os dias à mão. */
export function agendaPorExtenso(codigo: string): string {
  const agenda = AGENDA.find((a) => a.codigo === codigo);
  if (!agenda) return "";
  return agenda.sorteios
    .map(({ dias, horario }) => {
      const nomes = dias.map((d) => DIAS_POR_EXTENSO[d]);
      const seguidos = dias.length > 2 && dias.every((d, i) => i === 0 || d === dias[i - 1] + 1);
      const lista = seguidos
        ? `${nomes[0]} a ${nomes[nomes.length - 1]}`
        : nomes.length > 1
          ? `${nomes.slice(0, -1).join(", ")} e ${nomes[nomes.length - 1]}`
          : nomes[0];
      return `${lista} às ${horario}`;
    })
    .join(" e ");
}

export function nomeLoteria(codigo: CodigoLoteria): string {
  return LOTERIAS[codigo].nome;
}

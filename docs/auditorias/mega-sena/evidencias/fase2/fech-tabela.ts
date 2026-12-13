/* eslint-disable -- script de evidência da auditoria (Etapa 3.5): regenera OPCOES_BOLAO com o algoritmo novo */
// Tamanho do jogo = qtd_dezenas_sorteadas do banco (o que a server action usa; Timemania: 7).
// Para cada opção de OPCOES_BOLAO, roda gerarFechamentoReduzido num pool
// 1..b (o total depende só do tamanho), confere a garantia e mede o tempo.
// Imprime a tabela nova e o maior tempo.
import { gerarFechamentoReduzido } from "@/lib/fechamento";
import { OPCOES_BOLAO } from "@/lib/bolao-opcoes";
const SORTEADAS: Record<string, number> = { lotofacil: 15, megasena: 6, quina: 5, diadesorte: 7, maismilionaria: 6, timemania: 7, duplasena: 6 };
const saida: Record<string, { tamanhoPool: number; garantia: number; totalJogos: number }[]> = {};
let pior = { ms: 0, caso: "" };
for (const [cod, ops] of Object.entries(OPCOES_BOLAO)) {
  saida[cod] = [];
  for (const o of ops) {
    const pool = Array.from({ length: o.tamanhoPool }, (_, i) => i + 1);
    const t0 = Date.now();
    const r = gerarFechamentoReduzido(pool, SORTEADAS[cod], o.garantia);
    const ms = Date.now() - t0;
    if (!r.garantiaVerificada) throw new Error(`garantia falhou ${cod} ${o.tamanhoPool}/${o.garantia}`);
    if (ms > pior.ms) pior = { ms, caso: `${cod} ${o.tamanhoPool}/${o.garantia}` };
    saida[cod].push({ tamanhoPool: o.tamanhoPool, garantia: o.garantia, totalJogos: r.totalTickets });
    console.log(cod.padEnd(15), `${o.tamanhoPool}/${o.garantia}`.padEnd(6), "antes", String(o.totalJogos).padStart(5), "depois", String(r.totalTickets).padStart(5), `${ms} ms`);
  }
}
console.log("pior tempo", pior);
console.log("JSON" + JSON.stringify(saida));

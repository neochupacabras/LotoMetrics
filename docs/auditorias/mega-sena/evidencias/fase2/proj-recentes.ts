/* eslint-disable -- script de evidência da auditoria (Etapa 3.3): projeção antiga x nova nos concursos recentes de produção; uso: node --import ./ts-loader.mjs proj-recentes.ts <json de SELECT numero, valor_arrecadado a, data_proximo_concurso d, ganhadores g> */
import fs from "node:fs";
import { calcularProjecao } from "@/lib/probabilidades";
const rows = JSON.parse(fs.readFileSync(process.argv[2], "utf8")).rows.map((r: any) => ({ n: r.numero, a: +r.a, g: +r.g, d: String(r.d) }));
const streak = (i: number) => { let k = 0; for (let j = i; j >= 0 && rows[j].g === 0; j--) k++; return k; };
const T = 50063860;
console.log("próx  apostas reais | novo prev  P | antigo prev  P | teve ganhador");
for (let i = 20; i < rows.length; i++) {
  const u = rows[i - 1], k = streak(i - 1), kAntes = u.g === 0 ? Math.max(k - 1, 0) : streak(i - 2);
  const novo = calcularProjecao("megasena", null, null, u.a, k, { numeroProximo: u.n + 1, acumuladosAntesDoUltimo: kAntes, dataProximo: u.d });
  const antigoT = Math.round(u.a / 6 * Math.min(1 + k * 0.2, 5)), antigoP = 1 - Math.pow(1 - 1 / T, antigoT);
  const f = (x: number) => (x / 1e6).toFixed(1).padStart(5);
  console.log(String(u.n + 1), f(rows[i].a / 6), "mi |", f(novo.ticketsEstimados), (100 * novo.probAoMenosUmGanhador).toFixed(1).padStart(5) + "% |", f(antigoT), (100 * antigoP).toFixed(1).padStart(5) + "% |", rows[i].g > 0 ? "sim" : "não");
}
const u = rows.at(-1)!, k = streak(rows.length - 1);
const p = calcularProjecao("megasena", null, null, u.a, k, { numeroProximo: u.n + 1, acumuladosAntesDoUltimo: Math.max(k - 1, 0), dataProximo: u.d });
console.log("PRÓXIMO", u.n + 1, u.d.slice(0, 10), "acumulados", k, "apostas", (p.ticketsEstimados / 1e6).toFixed(1), "mi P", (100 * p.probAoMenosUmGanhador).toFixed(1) + "%", "| antigo P", (100 * (1 - Math.pow(1 - 1 / T, Math.round(u.a / 6 * Math.min(1 + k * 0.2, 5))))).toFixed(1) + "%");

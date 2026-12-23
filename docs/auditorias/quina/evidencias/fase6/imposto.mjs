// Fase 6: prova cruzada do QN-01 com a Mega-Sena e a Quina.
// Os percentuais da quadra da Mega (sempre abaixo da isenção) mostram o rateio de
// cada período; a quina (sempre acima) deveria sair a 100% da parte dela se o
// valor publicado fosse bruto, e a 70% se for líquido de 30% sobre o prêmio inteiro.
import { readFileSync } from "node:fs";
const rows = JSON.parse(readFileSync(new URL("./imposto_raw.json", import.meta.url))).rows.map((r) => ({ ...r, faixa: +r.faixa, g: +r.g, v: +r.v, arrec: +r.arrec, est: +r.est }));
const ALVO = [[19, 19], [13, 15], [10, 10], [5, 5]]; // [quina, quadra] em % do bruto
const mega = {}; rows.filter((r) => r.codigo === "megasena").forEach((r) => ((mega[r.numero] ??= [])[r.faixa] = r));
const grupos = {};
for (const n in mega) {
  const [, , q, d] = mega[n]; const B = q.data >= "2026-12-13" ? 0.4168 : 0.4379;
  const pq = (100 * q.g * q.v) / q.arrec / B, pd = (100 * d.g * d.v) / d.arrec / B;
  const alvo = ALVO.find(([, x]) => Math.abs(x - pd) < 0.1);
  const k = alvo ? `quina ${alvo[0]}% / quadra ${alvo[1]}%` : "sem regra";
  (grupos[k] ??= []).push({ n: +n, rq: alvo ? pq / alvo[0] : NaN, rd: alvo ? pd / alvo[1] : NaN });
}
const mm = (a) => Math.min(...a).toFixed(4) + " a " + Math.max(...a).toFixed(4);
console.log("Mega-Sena: publicado ÷ parte bruta da faixa");
for (const k in grupos) { const g = grupos[k]; console.log(" ", k.padEnd(26), "n", String(g.length).padStart(3), `(${g[0].n} a ${g.at(-1).n})`, "quina", mm(g.map((x) => x.rq)), "| quadra", mm(g.map((x) => x.rd))); }
const [, s, q] = mega[2955];
console.log("Virada 2955: estimativa da véspera", mega[2954][1].est, "| sena publicada", (s.g * s.v).toFixed(2), "| quina por aposta", q.v);
const Q = rows.filter((r) => r.codigo === "quina" && r.g > 0 && ![6760, 7051].includes(r.numero));
for (const [f, p] of [[2, 0.15], [3, 0.1]]) {
  const x = Q.filter((r) => r.faixa === f && r.numero !== 7173).map((r) => ({ b: (p * 0.4379 * r.arrec) / r.g, v: r.v }));
  const a = x.filter((o) => o.b > 2600), b = x.filter((o) => o.b < 2100);
  if (a.length) console.log(`Quina, faixa ${f}: bruto acima da isenção, n ${a.length}, razão`, mm(a.map((o) => o.v / o.b)));
  if (b.length) console.log(`Quina, faixa ${f}: bruto abaixo da isenção, n ${b.length}, razão`, mm(b.map((o) => o.v / o.b)));
}

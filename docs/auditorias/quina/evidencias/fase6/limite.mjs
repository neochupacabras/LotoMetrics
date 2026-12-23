// Etapa 1: (1) onde a Caixa troca de isento para tributado; (2) se a estimativa
// anunciada está na mesma base do prêmio pago; (3) sena da Virada contra o bruto.
import { readFileSync } from "node:fs";
const rows = JSON.parse(readFileSync(new URL("./imposto_raw.json", import.meta.url))).rows.map((r) => ({ ...r, faixa: +r.faixa, g: +r.g, v: +r.v, arrec: +r.arrec, est: +r.est }));
const perto = [];
for (const r of rows.filter((r) => r.codigo === "quina" && r.faixa > 1 && r.g > 0 && ![6760, 7051, 7173].includes(r.numero))) {
  const b = ((r.faixa === 2 ? 0.15 : 0.1) * (r.data >= "2026-12-13" ? 0.4168 : 0.4379) * r.arrec) / r.g;
  if (b > 2100 && b < 2900) perto.push({ d: r.data, b, r: r.v / b });
}
perto.sort((a, b) => a.b - b.b);
console.log("Quina: prêmios brutos entre 2.100 e 2.900");
for (const x of perto) console.log(" ", x.d, x.b.toFixed(2), x.r.toFixed(4));
const m = {}; rows.filter((r) => r.codigo === "megasena").forEach((r) => ((m[r.numero] ??= [])[r.faixa] = r));
const raz = Object.keys(m).map(Number).filter((n) => m[n - 1] && m[n][1]?.g > 0 && m[n - 1][1].est > 0).map((n) => [n, (m[n][1].g * m[n][1].v) / m[n - 1][1].est]).sort((a, b) => a[1] - b[1]);
console.log("Mega: sena paga ÷ estimativa anunciada, n", raz.length, "mín", raz[0], "mediana", raz[raz.length >> 1], "máx", raz.at(-1));
const s = m[2955][1]; const q = 0.9 * 0.4379 * s.arrec;
console.log("Virada 2955: 90% do bruto do próprio concurso", q.toFixed(0), "| publicado", (s.g * s.v).toFixed(0), "| 70% dos 90%", (0.7 * q).toFixed(0));

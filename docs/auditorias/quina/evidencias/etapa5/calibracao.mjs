// Mede os fatores usados na projeção da Quina. Treino: 4086 a 6699. Validação: 6700 em diante.
// Uso: node calibracao.mjs <dados.json gerado por dados.sql>
import { readFileSync } from "node:fs";
const d = JSON.parse(readFileSync(process.argv[2], "utf8"));
const preco = (n) => n === 7173 ? 2.5 : n >= 6770 ? 3 : n >= 6138 ? 2.5 : n >= 5119 ? 2 : n >= 3796 ? 1.5 : n >= 3486 ? 1 : 0.75;
let k = 0;
for (const c of d) { c.v = c.arrec / preco(c.numero) / 1e6; c.antes = k; k = c.g > 0 || !c.acumulado ? 0 : k + 1; c.depois = k; }
const med = (a) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[Math.floor(s.length / 2)] : NaN; };
const esp = (c) => c.v > 25, f5 = (c) => c.numero % 10 === 5 && c.numero >= 5696;
const P = d.slice(1).map((c, i) => ({ c, a: d[i], aa: d[i - 1] })).filter((p) => p.c.numero >= 4086 && p.c.v > 0 && p.a.v > 0 && !esp(p.c) && !esp(p.a));
const tr = P.filter((p) => p.c.numero < 6700);
const passo = {};
for (const { c, a } of tr) if (c.antes > 0 && !f5(c) && !f5(a)) (passo[c.antes] ??= []).push(c.v / a.v);
const R = [1]; for (let i = 1; i <= 15; i++) R[i] = R[i - 1] * med(passo[i]);
const rk = (i) => R[Math.min(i, 15)];
console.log("r(k):", R.map((x) => x.toFixed(2)).join(" "));
console.log("passos com k>15 (n, mediana):", med(P.filter((p) => p.c.antes > 15).map((p) => p.c.v / p.a.v)).toFixed(3), P.filter((p) => p.c.antes > 15).length);
for (const [nome, S] of [["treino", tr], ["validação", P.filter((p) => p.c.numero >= 6700)]]) {
  const x = ({ c, a }) => c.v / a.v * rk(a.antes) / rk(c.antes);
  const m = (f) => { const s = S.filter(f); return `${med(s.map(x)).toFixed(3)} (n ${s.length})`; };
  console.log(`${nome}: final 5 após acúmulo ${m((p) => f5(p.c) && p.a.g === 0)}; final 5 após ganhador ${m((p) => f5(p.c) && p.a.g > 0)}; seguinte a final 5 acumulado ${m((p) => f5(p.a) && p.a.g === 0)}; seguinte a final 5 com ganhador ${m((p) => f5(p.a) && p.a.g > 0)}; comum após ganhador ${m((p) => !f5(p.a) && !f5(p.c) && p.a.g > 0)}`);
}
const rec = P.filter((p) => p.c.numero >= 6770); console.log("mediana de apostas desde 6770:", med(rec.map((p) => p.c.v)).toFixed(2), "| com k=0:", med(rec.filter((p) => p.c.antes === 0).map((p) => p.c.v)).toFixed(2), "| dividida por r(k):", med(rec.map((p) => p.c.v / rk(p.c.antes))).toFixed(2));
console.log("especiais: apostas por real anunciado"); const razoes = [];
for (let i = 1; i < d.length; i++) if (esp(d[i])) { const c = d[i], a = d[i - 1], ant = razoes.at(-1); const r = c.v / (a.est_prox / 1e6); console.log(` ${c.numero} razão ${r.toFixed(2)} | pela mediana das anteriores ${razoes.length ? (med(razoes.map((z) => z.r)) * a.est_prox / 1e6).toFixed(0) : "-"} | pelo volume da edição anterior ${ant ? ant.v.toFixed(0) : "-"} | real ${c.v.toFixed(1)} | ganhadores ${c.g} | datas ${a.data} -> ${a.data_prox} (real ${c.data})`); razoes.push({ r, v: c.v }); }
const dias = (c) => (Date.parse(c.data_prox) - Date.parse(c.data)) / 864e5;
console.log("concursos comuns anunciados com 5+ dias de intervalo:", d.slice(0, -1).filter((c, i) => dias(c) >= 5 && !esp(d[i + 1])).map((c) => `${c.numero + 1}:${dias(c)}d est/(k+1)=${(c.est_prox / 1e6 / (c.depois + 1)).toFixed(1)}`).join(" "));
console.log("sem data ou sem estimativa anunciada:", d.filter((c) => !c.data_prox).length, d.filter((c) => !(c.est_prox > 0)).length, "| sem arrecadação:", d.filter((c) => !(c.arrec > 0)).length);
console.log("após especial: apostas reais ÷ (último comum ÷ r(k)):", d.map((c, i) => ({ c, e: d[i - 1], a: d[i - 2] })).filter((p) => p.a && esp(p.e)).map((p) => (p.c.v / (p.a.v / rk(p.a.antes))).toFixed(2)).join(" "));

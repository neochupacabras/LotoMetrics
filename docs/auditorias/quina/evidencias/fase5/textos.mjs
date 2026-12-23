// Fase 5: confere as afirmações dos textos com os dados exportados na Fase 2.
import { readFileSync } from "node:fs";
const r = JSON.parse(readFileSync(new URL("../fase2/qn_raw.json", import.meta.url))).rows;
const q = (a, p) => { const s = [...a].sort((x, y) => x - y); return s[Math.floor(p * (s.length - 1))]; };
const f = (c, d) => c.pf.find((x) => x.d.startsWith(String(d)));
const desde = r.filter((c) => c.data >= "2024-01-01");
const comum = (c) => c.arrec < 40e6;
// 1. prêmio principal "raramente ultrapassa R$ 10-15 milhões em concursos normais"
const g = desde.filter((c) => f(c, 5).g > 0 && comum(c)).map((c) => f(c, 5).v);
console.log("prêmio por aposta desde 2024, concursos comuns com ganhador:", g.length, "mediana", q(g, 0.5), "p90", q(g, 0.9));
console.log("  > 10 mi:", g.filter((v) => v > 1e7).length, " > 15 mi:", g.filter((v) => v > 1.5e7).length);
// 2. duque "geralmente R$ 4 a R$ 6"
const d = desde.map((c) => f(c, 2).v);
console.log("duque desde 2024: p10", q(d, 0.1), "mediana", q(d, 0.5), "p90", q(d, 0.9), "dentro de 4 a 6:", (100 * d.filter((v) => v >= 4 && v <= 6).length / d.length).toFixed(1) + "%", "n", d.length);
const u = r.slice(-100).map((c) => f(c, 2).v); console.log("  últimos 100: mediana", q(u, 0.5), "min", q(u, 0), "max", q(u, 1));
// 3. "recorde já pago" / "Nº maior da história" calculado até o concurso
let rec = 0, top = 0, hoje = 0; const vistos = [];
const todos = r.filter((c) => f(c, 5).g > 0).map((c) => f(c, 5).v).sort((a, b) => b - a);
for (const c of r) { const p = f(c, 5); if (!p.g) continue; const pos = vistos.filter((v) => v > p.v).length + 1; if (pos === 1) rec++; if (pos <= 10) { top++; if (todos.indexOf(p.v) + 1 === pos) hoje++; } vistos.push(p.v); }
console.log("concursos que eram o maior prêmio da história na sua data:", rec, "| entre os 10 maiores na sua data:", top, "| posição ainda vale hoje:", hoje);
// 4. concursos sem ganhador marcados como não acumulados
console.log("0 ganhadores e próximo acumulado 0:", r.filter((c) => f(c, 5).g === 0 && !(c.acum_prox > 0)).map((c) => c.numero).join(","));
// 5. campos ausentes
console.log("arrecadação 0/nula:", r.filter((c) => !(+c.arrec > 0)).length, "faixa 1:", r.filter((c) => !(+c.arrec > 0)).slice(0, 1).map((c) => c.numero), "até", r.filter((c) => !(+c.arrec > 0)).slice(-1).map((c) => c.numero));
const s2 = r.filter((c) => { const p = f(c, 2); return p && p.g === 0; }); console.log("faixa do duque com 0 ganhadores:", s2.length, s2[0]?.numero, "a", s2.at(-1)?.numero);
console.log("sem faixa do duque:", r.filter((c) => !f(c, 2)).length);
// 6. tempo entre duques/ternos com 6 sorteios por semana
console.log("duque a cada", (35.602 / 6).toFixed(1), "semanas; terno a cada", (866.31 / 6 / 52.18).toFixed(2), "anos");
const tm = (() => { const C = (n, k) => { let x = 1; for (let i = 0; i < k; i++) x = x * (n - i) / (i + 1); return x; }; return { quina2: 24040016 / (C(5, 2) * C(75, 3)), quina2mais: 24040016 / (C(5, 2) * C(75, 3) + C(5, 3) * C(75, 2) + 375 + 1), timemania3: C(80, 7) / (C(10, 3) * C(70, 4)), lotofacil11: C(25, 15) / (C(15, 11) * C(10, 4)), ds4: C(31, 7) / (C(7, 4) * C(24, 3)) }; })();
console.log(tm);
// 7. séries da tela Acúmulos com um só sorteio (ganhador logo no primeiro concurso: nada acumulou)
let dur = 0; const du = []; for (const c of r) { dur++; if (f(c, 5).g > 0) { du.push(dur); dur = 0; } }
const re = du.filter((x) => x > 1);
console.log("séries:", du.length, "| de 1 sorteio:", du.filter((x) => x === 1).length, "| com acúmulo de fato:", re.length, "média", (re.reduce((a, b) => a + b, 0) / re.length).toFixed(2));

// Fase 5: resultado esperado do simulador e do conferidor para 04-26-44-49-52.
import { readFileSync } from "node:fs";
const r = JSON.parse(readFileSync(new URL("../fase2/qn_raw.json", import.meta.url))).rows;
const j = new Set([4, 26, 44, 49, 52]);
for (const [nome, l] of [["últimos 100", r.slice(-100)], ["todos", r]]) {
  const h = [0, 0, 0, 0, 0, 0]; let ganho = 0; const prem = [];
  for (const c of l) { const k = c.dezenas.filter((x) => j.has(+x)).length; h[k]++; const p = c.pf.find((x) => +x.d[0] === k); if (p && k >= 2 && p.v > 0) { ganho += p.v; prem.push([c.numero, k, p.v]); } }
  console.log(nome, l[0].numero, "a", l.at(-1).numero, "acertos 0..5:", h.join("/"), "| ganho", ganho.toFixed(2), "custo", l.length * 3, "saldo", (ganho - l.length * 3).toFixed(2), "retorno", (100 * ganho / (l.length * 3)).toFixed(1) + "%");
  if (l.length === 100) console.log(prem.map((x) => x.join("/")).join(" "));
}
// Duques do mesmo jogo antes do 4085 (ainda não pagavam).
console.log("duques até o 4084:", r.filter((c) => c.numero <= 4084 && c.dezenas.filter((x) => j.has(+x)).length === 2).length);
// Fechamento gerado na tela: 8 dezenas, garantia de 3 pontos.
const P = [1, 12, 23, 34, 45, 56, 67, 78];
const J = ["1 12 56 67 78", "23 34 45 56 67", "1 23 34 56 78", "12 23 45 67 78", "1 34 45 67 78", "12 34 45 56 78", "1 12 23 34 67", "1 12 23 45 56"].map((s) => new Set(s.split(" ").map(Number)));
let falta = 0, n = 0;
for (let a = 0; a < 8; a++) for (let b = a + 1; b < 8; b++) for (let c = b + 1; c < 8; c++) { n++; if (!J.some((x) => x.has(P[a]) && x.has(P[b]) && x.has(P[c]))) falta++; }
console.log("trincas das 8 dezenas:", n, "descobertas:", falta, "| chance da condição: 1 em", (24040016 / (56 * 2556 + 70 * 72 + 56)).toFixed(1));

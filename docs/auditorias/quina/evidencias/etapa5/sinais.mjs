// Sinais para reconhecer um concurso especial sem lista fixa: (1) o volume
// vendido; (2) a estimativa anunciada para o tamanho da série.
// Uso: node sinais.mjs <dados.json gerado por dados.sql>
import { readFileSync } from "node:fs";
const d = JSON.parse(readFileSync(process.argv[2], "utf8"));
const preco = (n) => n === 7173 ? 2.5 : n >= 6770 ? 3 : n >= 6138 ? 2.5 : n >= 5119 ? 2 : n >= 3796 ? 1.5 : n >= 3486 ? 1 : 0.75;
let k = 0;
for (const c of d) { c.v = c.arrec / preco(c.numero) / 1e6; c.antes = k; k = c.g > 0 || !c.acumulado ? 0 : k + 1; c.depois = k; }
const ord = [...d].sort((a, b) => b.v - a.v);
console.log("maiores volumes (mi de apostas):", ord.slice(0, 24).map((c) => `${c.numero}/${c.data.slice(5)}:${c.v.toFixed(1)}`).join("  "));
const esp = new Set(ord.filter((c) => c.v > 25).map((c) => c.numero));
const pares = d.slice(0, -1).map((c, i) => ({ c, prox: d[i + 1] })).filter((p) => p.c.est_prox > 0);
const linha = ({ c, prox }) => `${prox.numero}/${prox.data} k=${c.depois} est=${(c.est_prox / 1e6).toFixed(1)} acum=${(c.acum_prox / 1e6).toFixed(1)} vol=${prox.v.toFixed(1)} dias=${(Date.parse(prox.data) - Date.parse(c.data)) / 864e5}`;
console.log("\nespeciais:\n" + pares.filter((p) => esp.has(p.prox.numero)).map(linha).join("\n"));
const reg = pares.filter((p) => !esp.has(p.prox.numero));
for (const [nome, f] of [["est", (p) => p.c.est_prox], ["est/(k+1)", (p) => p.c.est_prox / (p.c.depois + 1)], ["est/(1+k)^1.5", (p) => p.c.est_prox / (p.c.depois + 1) ** 1.5]]) {
  console.log(`\n${nome} (mi): regulares, maiores:`, [...reg].sort((a, b) => f(b) - f(a)).slice(0, 6).map((p) => `${p.prox.numero}(k${p.c.depois}):${(f(p) / 1e6).toFixed(2)}`).join(" "));
  console.log(`   especiais, menores:`, pares.filter((p) => esp.has(p.prox.numero)).sort((a, b) => f(a) - f(b)).slice(0, 4).map((p) => `${p.prox.numero}(k${p.c.depois}):${(f(p) / 1e6).toFixed(2)}`).join(" "));
}

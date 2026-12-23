/* eslint-disable -- script de evidência da auditoria, fora do código do site */
// Backtest da função do site (calcularProjecao) um concurso à frente, com o
// contexto que a página passa. A arrecadação antiga vira apostas de R$ 3.
// Uso: node --import ../fase2/ts-loader.mjs backtest.ts <dados.json de dados.sql>
import { readFileSync } from "node:fs";
import { calcularProjecao, volumeDeEspecialQuina } from "../../../../../lib/probabilidades";
const d: any[] = JSON.parse(readFileSync(process.argv[2], "utf8")); const T = 24040016;
const preco = (n: number) => n === 7173 ? 2.5 : n >= 6770 ? 3 : n >= 6138 ? 2.5 : n >= 5119 ? 2 : n >= 3796 ? 1.5 : n >= 3486 ? 1 : 0.75;
let k = 0; for (const c of d) { c.v = c.arrec / preco(c.numero); c.antes = k; k = c.g > 0 || !c.acumulado ? 0 : k + 1; c.depois = k; }
const esp = (c: any) => c.v > 25e6, f5 = (c: any) => c.numero >= 5696 && c.numero % 10 === 5;
const L = d.map((c, i) => ({ c, u: d[i - 1], a: d[i - 2] })).filter((x) => x.a && x.c.numero >= 4086 && x.c.v > 0 && x.u.v > 0).map((x) => {
  const { c, u, a } = x; const arrec = u.v * 3;
  const p = calcularProjecao("quina", u.acum_prox, u.est_prox, arrec, u.depois, { numeroProximo: c.numero, acumuladosAntesDoUltimo: u.antes, dataUltimo: u.data, dataProximo: u.data_prox, anterior: volumeDeEspecialQuina(arrec) ? { valorArrecadado: a.v * 3, acumuladosAntes: a.antes } : null });
  return { ...x, p };
});
const med = (a: number[]) => [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)];
const linha = (nome: string, f: (x: any) => boolean) => { const S = L.filter(f), n = S.length, y = (x: any) => x.c.g > 0 ? 1 : 0, m = (g: (x: any) => number) => S.reduce((s, x) => s + g(x), 0) / n, o = m(y);
  console.log(nome.padEnd(32), "n", String(n).padStart(4), "| P prevista", (100 * m((x) => x.p.probAoMenosUmGanhador)).toFixed(1) + "%", "observada", (100 * o).toFixed(1) + "%", "±", (100 * Math.sqrt(o * (1 - o) / n)).toFixed(1), "| Brier", m((x) => (x.p.probAoMenosUmGanhador - y(x)) ** 2).toFixed(4), "| volume prev/real", med(S.map((x) => x.p.ticketsEstimados / x.c.v)).toFixed(2), "erro mediano", (100 * med(S.map((x) => Math.abs(x.p.ticketsEstimados / x.c.v - 1)))).toFixed(1) + "%"); };
const R = (x: any) => !esp(x.c) && !esp(x.u);
linha("todos", () => true); linha("regulares", R); linha("regulares, final 5", (x) => R(x) && f5(x.c)); linha("  após ganhador", (x) => R(x) && f5(x.c) && x.u.g > 0); linha("regulares, seguinte ao final 5", (x) => R(x) && f5(x.u)); linha("regulares, demais (desde 5696)", (x) => R(x) && x.c.numero >= 5696 && !f5(x.c) && !f5(x.u)); linha("regulares, logo após ganhador", (x) => R(x) && x.u.g > 0);
linha("validação: regulares 6700+", (x) => R(x) && x.c.numero >= 6700); linha("regulares desde 6770", (x) => R(x) && x.c.numero >= 6770); linha("especiais", (x) => esp(x.c)); linha("concurso seguinte ao especial", (x) => esp(x.u));
console.log("especial reconhecido:", L.filter((x) => esp(x.c) && x.p.especial).length, "de", L.filter((x) => esp(x.c)).length, "| falso especial:", L.filter((x) => !esp(x.c) && x.p.especial).length, "| chance escondida:", L.filter((x) => !x.p.chanceDisponivel).length, "| estimativa < mínimo:", L.filter((x) => x.p.premioEstimado < x.p.premioMinimo).length);
for (const x of L.filter((x) => esp(x.c) || esp(x.u))) console.log(" ", x.c.numero, (x.p.ticketsEstimados / 1e6).toFixed(1), "mi previsto |", (x.c.v / 1e6).toFixed(1), "mi real | chance", (100 * x.p.probAoMenosUmGanhador).toFixed(1) + "% | ganhadores", x.c.g);

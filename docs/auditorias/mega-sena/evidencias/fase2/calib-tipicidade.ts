/* eslint-disable -- script de evidência da auditoria (Etapas 3.1 e 3.2) */
// Calibra a nova régua: (1) taxa de "incomum" nos concursos reais da
// Mega-Sena com as caudas exatas; (2) distribuição da nota do Equilíbrio
// (pesos iguais) em jogos aleatórios de cada loteria.
import fs from "node:fs";
import { cauda, distribuicoesTipicidade, pontuacaoPorCauda, type Metrica } from "../../../../../lib/tipicidade";
import { classificarJogo } from "../../../../../lib/classificacao";
const LOT: Record<string, [number, number, number, number]> = {
  lotofacil: [1, 25, 5, 15], megasena: [1, 60, 10, 6], quina: [1, 80, 10, 5], lotomania: [0, 99, 10, 20],
  diadesorte: [1, 31, 7, 7], maismilionaria: [1, 50, 10, 6], timemania: [1, 80, 10, 7], duplasena: [1, 50, 10, 6], supersete: [0, 9, 7, 7],
};
const SEM_MOLDURA = new Set(["lotomania", "supersete"]);
function metricas(cod: string, dz: number[], grid: number, max: number): Partial<Record<Metrica, number>> {
  const a = classificarJogo(dz, { dezenaMax: max, gridColunas: grid });
  const m: Partial<Record<Metrica, number>> = { pares: a.pares, soma: a.soma, primos: a.primos, fibonacci: a.fibonacci, multiplos3: a.multiplos3, sequencia: a.maiorSequencia ?? 0 };
  if (!SEM_MOLDURA.has(cod)) m.moldura = a.moldura;
  return m;
}
const rows = JSON.parse(fs.readFileSync("ms_raw.json", "utf8")).rows;
const dM = distribuicoesTipicidade({ codigo: "megasena", dezenaMin: 1, dezenaMax: 60, gridColunas: 10, sorteadas: 6 });
const t0 = Date.now(); distribuicoesTipicidade({ codigo: "supersete", dezenaMin: 0, dezenaMax: 9, gridColunas: 7, sorteadas: 7 }); console.log("super sete ms", Date.now() - t0);
for (const lim of [1, 2.5, 5]) {
  let inc = 0; const por: Record<string, number> = {};
  for (const r of rows) { const m = metricas("megasena", r.dezenas, 10, 60); let best: [string, number] = ["", 101];
    for (const [k, v] of Object.entries(m)) { const c = cauda(dM[k as Metrica]!, v!).pct; if (c < best[1]) best = [k, c]; }
    if (best[1] <= lim) { inc++; por[best[0]] = (por[best[0]] ?? 0) + 1; } }
  console.log(`Destaques cauda exata ≤ ${lim}%: ${(100 * inc / rows.length).toFixed(1)}%`, JSON.stringify(por));
}
const notas = (cod: string, n: number) => { const [mn, mx, g, k] = LOT[cod]; const d = distribuicoesTipicidade({ codigo: cod, dezenaMin: mn, dezenaMax: mx, gridColunas: g, sorteadas: k }); const out: number[] = [];
  for (let i = 0; i < n; i++) { let dz: number[];
    if (cod === "supersete") dz = Array.from({ length: 7 }, () => Math.floor(Math.random() * 10));
    else { const s = new Set<number>(); while (s.size < k) s.add(mn + Math.floor(Math.random() * (mx - mn + 1))); dz = [...s]; }
    const m = metricas(cod, dz, g, mx); const sc = Object.entries(m).map(([kk, v]) => pontuacaoPorCauda(cauda(d[kk as Metrica]!, v!).pct));
    out.push(Math.round(sc.reduce((a, b) => a + b, 0) / sc.length)); }
  return out.sort((a, b) => a - b); };
for (const cod of Object.keys(LOT)) { const ns = notas(cod, 40000); const q = (p: number) => ns[Math.floor(p * (ns.length - 1))];
  const c = (lo: number, hi: number) => (100 * ns.filter((x) => x >= lo && x < hi).length / ns.length).toFixed(1);
  console.log(cod.padEnd(15), "p5", q(.05), "p10", q(.1), "p25", q(.25), "p50", q(.5), "p75", q(.75), "max", ns[ns.length - 1], "| ≥80", c(80, 101), "65-79", c(65, 80), "50-64", c(50, 65), "<50", c(0, 50)); }

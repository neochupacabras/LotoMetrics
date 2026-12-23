 
// Enumera as 24.040.016 combinações da Quina com definições próprias das
// características, compara com as distribuições do Analisador e calcula a nota
// do Equilíbrio (pesos iguais) e a régua de "incomum" dos Destaques.
import fs from "node:fs";
import { analisar, distribuicoesDaLoteria } from "../../../../../lib/analisador";
import { cauda, distribuicoesTipicidade, pontuacaoPorCauda, FAIXAS_EQUILIBRIO, LIMIAR_INCOMUM_PCT } from "../../../../../lib/tipicidade";
const U = 80, rows = JSON.parse(fs.readFileSync("qn_raw.json", "utf8")).rows;
const PRIMOS = [2,3,5,7,11,13,17,19,23,29,31,37,41,43,47,53,59,61,67,71,73,79], FIB = [1,2,3,5,8,13,21,34,55];
const pr = new Uint8Array(81), fi = new Uint8Array(81), mo = new Uint8Array(81), m3 = new Uint8Array(81), pa = new Uint8Array(81);
PRIMOS.forEach(x => pr[x] = 1); FIB.forEach(x => fi[x] = 1);
for (let x = 1; x <= U; x++) { const lin = Math.floor((x-1)/10), col = (x-1)%10; mo[x] = +(lin===0||lin===7||col===0||col===9); m3[x] = +(x%3===0); pa[x] = +(x%2===0); }
const K = ["pares","primos","fibonacci","multiplos3","moldura","sequencia","soma"] as const;
const cont: Record<string, Float64Array> = Object.fromEntries(K.map(k => [k, new Float64Array(400)]));
const PARAM = { codigo: "quina", dezenaMin: 1, dezenaMax: 80, gridColunas: 10, sorteadas: 5 };
const T = distribuicoesTipicidade(PARAM);
const sc: Record<string, Float64Array> = {}, ca: Record<string, Float64Array> = {};
for (const k of K) { sc[k] = new Float64Array(400); ca[k] = new Float64Array(400).fill(101); for (const v of T[k]!.keys()) { const c = cauda(T[k]!, v).pct; sc[k][v] = pontuacaoPorCauda(c); ca[k][v] = c; } }
const notas = new Float64Array(101); let n = 0, inc = 0;
const feat = (a:number,b:number,c:number,d:number,e:number) => { let r=1,m=1; r=b===a+1?r+1:1; if(r>m)m=r; r=c===b+1?r+1:1; if(r>m)m=r; r=d===c+1?r+1:1; if(r>m)m=r; r=e===d+1?r+1:1; if(r>m)m=r;
  return [pa[a]+pa[b]+pa[c]+pa[d]+pa[e], pr[a]+pr[b]+pr[c]+pr[d]+pr[e], fi[a]+fi[b]+fi[c]+fi[d]+fi[e], m3[a]+m3[b]+m3[c]+m3[d]+m3[e], mo[a]+mo[b]+mo[c]+mo[d]+mo[e], m, a+b+c+d+e]; };
const nota = (f:number[]) => { let s=0; for (let i=0;i<7;i++) s+=sc[K[i]][f[i]]*(1/7); return Math.round(s); };
const minCauda = (f:number[]) => { let b=101,q=""; for (let i=0;i<7;i++){const c=ca[K[i]][f[i]]; if(c<b){b=c;q=K[i]}} return [b,q] as const; };
for (let a=1;a<=76;a++) for (let b=a+1;b<=77;b++) for (let c=b+1;c<=78;c++) for (let d=c+1;d<=79;d++) for (let e=d+1;e<=80;e++) {
  const f = feat(a,b,c,d,e); for (let i=0;i<7;i++) cont[K[i]][f[i]]++; notas[nota(f)]++; if (minCauda(f)[0] <= LIMIAR_INCOMUM_PCT) inc++; n++; }
console.log("combinações enumeradas", n);
const D = distribuicoesDaLoteria(1,80,10,5); let cel=0, maxErro=0;
const site: Record<string, (v:number)=>number> = { pares:v=>D.pares[v]??0, primos:v=>D.primosDist[v]??0, fibonacci:v=>D.fibonacciDist[v]??0, multiplos3:v=>D.multiplos3Dist[v]??0, moldura:v=>D.molduraDist[v]??0, sequencia:v=>D.sequencia[v]??0, soma:v=>100*(D.somas.get(v)??0)/D.totalCombinacoes };
for (const k of K) for (let v=0; v<400; v++) { const r=100*cont[k][v]/n, s=site[k](v); if (r===0&&s===0) continue; cel++; maxErro=Math.max(maxErro,Math.abs(r-s)); }
console.log("Analisador x enumeração:", cel, "valores comparados; maior diferença", maxErro.toExponential(2), "p.p.; largura da faixa de soma", D.larguraFaixa);
const cls=(x:number)=>x>=FAIXAS_EQUILIBRIO.tipico?"típico":x>=FAIXAS_EQUILIBRIO.equilibrado?"equilibrado":x>=FAIXAS_EQUILIBRIO.razoavel?"razoável":"atípico";
const g:Record<string,number>={}; notas.forEach((c,i)=>g[cls(i)]=(g[cls(i)]??0)+c); const nz=[...notas].map((c,i)=>c?i:-1).filter(i=>i>=0);
console.log("Equilíbrio, todas:", Object.entries(g).map(([k,c])=>`${k} ${(100*c/n).toFixed(1)}%`).join(", "), "| nota mín/máx", nz[0], nz.at(-1));
const gs:Record<string,number>={}, motivo:Record<string,number>={}; let incS=0;
for (const r of rows){const f=feat(...([...r.dezenas].sort((x:number,y:number)=>x-y) as [number,number,number,number,number])); const c=cls(nota(f)); gs[c]=(gs[c]??0)+1; const [m,q]=minCauda(f); if(m<=LIMIAR_INCOMUM_PCT){incS++;motivo[q]=(motivo[q]??0)+1}}
console.log("Equilíbrio, sorteios reais:", Object.entries(gs).map(([k,c])=>`${k} ${(100*c/rows.length).toFixed(1)}%`).join(", "));
console.log("Destaques 'incomum': todas as combinações", (100*inc/n).toFixed(1)+"%", "| sorteios", incS, "de", rows.length, (100*incS/rows.length).toFixed(1)+"%", JSON.stringify(motivo));
for (const k of K.slice(0,6)) console.log("  pontos por valor,", k, [...T[k]!.keys()].sort((a,b)=>a-b).map(v=>`${v}:${sc[k][v]}`).join(" "));
for (const j of [[1,2,3,4,5],[76,77,78,79,80],[8,25,41,54,72],[12,13,14,45,67]]) { const r=analisar(j,"quina",1,80,10,5)!; console.log("analisar",j.join("-"),"soma",r.soma.valor,`${r.soma.faixaInicio}-${r.soma.faixaFim}`,r.soma.pct.toFixed(2),r.soma.label,"percentil",r.soma.percentil.toFixed(1),"| seq",r.sequencias.maior,r.sequencias.pct.toFixed(3),r.sequencias.label,"| mold",r.molduraCentro.moldura,r.molduraCentro.pct.toFixed(2),"| típicas",r.tipicas); }
console.log("6 dezenas ->", analisar([1,2,3,4,5,6],"quina",1,80,10,5));
const L=D.larguraFaixa; const fx:[number,number][]=[]; for(let i=0;i<400;i+=L){let s=0;for(let v=i;v<i+L;v++)s+=cont.soma[v]??0; if(s)fx.push([i,100*s/n])} fx.sort((a,b)=>b[1]-a[1]); console.log("faixas de soma mais comuns (largura",L+"):",fx.slice(0,4).map(([i,p])=>`${i}-${i+L-1}: ${p.toFixed(2)}%`).join(" | "));

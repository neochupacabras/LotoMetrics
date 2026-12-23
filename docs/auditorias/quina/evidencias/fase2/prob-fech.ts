 
// Probabilidades contra a tabela da Caixa e aritmética inteira exata (BigInt);
// tabela OPCOES_BOLAO.quina regenerada, com verificação independente da garantia.
import { gerarFechamentoReduzido, gerarFechamentoCompleto, cotaSchonheim } from "../../../../../lib/fechamento";
import { OPCOES_BOLAO } from "../../../../../lib/bolao-opcoes";
import { probabilidadeAoMenosK, calcularProbabilidades, binomial } from "../../../../../lib/probabilidades";
import { formatarUmEm } from "../../../../../lib/format";
const CB=(n:number,k:number):bigint=>{if(k<0||k>n)return BigInt(0);let r=BigInt(1);for(let i=1;i<=k;i++)r=r*BigInt(n-k+i)/BigInt(i);return r};
const caixa:Record<number,(number|string)[]>={5:[24040016,64106,866,36],6:[4006669,21658,445,25],7:[1144763,9409,261,18],8:[429286,4770,168,14],9:[190794,2687,115,12],10:[95396,1635,82,9],11:[52035,1056,62,8],12:[30354,714,48,7],13:[18679,502,38,6],14:[12008,364,31,"5,8"],15:[8005,271,25,"5,2"]};
let ok=0,cel=0,err=0;const dif:string[]=[];
for(let b=5;b<=15;b++){const f=calcularProbabilidades(80,5,b,[2,3,4,5]);for(const x of f){cel++;const ref=Number(CB(5,x.acertos)*CB(75,b-x.acertos))/Number(CB(80,b));err=Math.max(err,Math.abs(x.probabilidade/ref-1));const cx=caixa[b][5-x.acertos];const txt=formatarUmEm(x.probabilidade);if(typeof cx==="number"?x.umEm===cx:txt.includes(cx))ok++;else dif.push(`b=${b} k=${x.acertos}: site ${x.umEm} (${txt}) caixa ${cx} exato ${(1/ref).toFixed(2)}`)}
 const s=calcularProbabilidades(80,5,b,[0,1,2,3,4,5]).reduce((a,x)=>a+x.probabilidade,0);if(Math.abs(s-1)>1e-12)console.log("soma≠1",b,s);
 if(BigInt(binomial(80,b))!==CB(80,b))console.log(`  C(80,${b}) site`,binomial(80,b),"exato",CB(80,b));}
console.log("células",cel,"iguais à Caixa",ok,"erro relativo máx",err.toExponential(1));dif.forEach(d=>console.log("  ",d));
// calculadora de probabilidade: C() por logaritmos (cópia da fórmula de CalcClient.tsx, para testar a precisão)
const Clog=(n:number,k:number)=>{let r=0;for(let i=0;i<k;i++)r+=Math.log(n-i)-Math.log(i+1);return Math.round(Math.exp(r))};
console.log("calculadora, C(80,b) mostrado x exato:",[5,6,7,10,15].map(b=>`b=${b}: ${Clog(80,b)-Number(CB(80,b))}`).join(" | "));
let ec=0;for(let b=5;b<=15;b++)for(const k of [2,3,4,5]){const p=Clog(5,k)*Clog(75,b-k)/Clog(80,b),ref=Number(CB(5,k)*CB(75,b-k))/Number(CB(80,b));ec=Math.max(ec,Math.abs(p/ref-1))}console.log("calculadora: erro relativo máx nas chances",ec.toExponential(1));
function verifica(v:number,masks:number[],k:number){let faltam=0,tot=0;const rec=(i:number,q:number,m:number)=>{if(q===0){tot++;if(!masks.some(t=>(t&m)===m))faltam++;return}for(let j=i;j<=v-q;j++)rec(j+1,q-1,m|(1<<j))};rec(0,k,0);return{faltam,tot}}
const pool=(v:number)=>{const a=Array.from({length:80},(_,i)=>i+1);for(let i=79;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a.slice(0,v).sort((x,y)=>x-y)};
console.log("pool k | tabela gerado Schönheim razão | descobertos/subconjuntos | válidos dup | P(condição) 1 em | custo R$ | ms");
let todos=0,bons=0;for(const o of OPCOES_BOLAO.quina){const p=pool(o.tamanhoPool);const t0=Date.now();const r=gerarFechamentoReduzido(p,5,o.garantia);const ms=Date.now()-t0;const idx=new Map(p.map((d,i)=>[d,i]));const masks=r.tickets.map(t=>t.reduce((m,d)=>m|(1<<idx.get(d)!),0));const v=verifica(o.tamanhoPool,masks,o.garantia);const val=r.tickets.every(t=>t.length===5&&new Set(t).size===5&&t.every(d=>idx.has(d)));const dup=new Set(masks).size!==masks.length;const s=cotaSchonheim(o.tamanhoPool,5,o.garantia);
 let fav=BigInt(0);for(let j=o.garantia;j<=5;j++)fav+=CB(5,j)*CB(75,o.tamanhoPool-j);const pr=Number(fav)/Number(CB(80,o.tamanhoPool));if(Math.abs(probabilidadeAoMenosK(80,5,o.tamanhoPool,o.garantia)/pr-1)>1e-12)console.log("P(condição) DIFERE");
 todos++;if(v.faltam===0&&val&&!dup&&r.totalTickets===o.totalJogos)bons++;console.log(o.tamanhoPool,o.garantia,"|",o.totalJogos,r.totalTickets,s,(r.totalTickets/s).toFixed(2),"|",`${v.faltam}/${v.tot}`,"|",val,dup?"DUP":"-","|",(1/pr).toFixed(2),"|",r.totalTickets*3,"|",ms)}
console.log("planos corretos",bons,"de",todos);const c=gerarFechamentoCompleto(pool(8),5);console.log("completo 8:",c.totalTickets,"exato",CB(8,5).toString());

/* eslint-disable -- script de evidência da auditoria, fora do código do site */
// Gerador e Data da sorte com parâmetros da Quina.
import fs from "node:fs";
import { gerarJogo, amostrarSubconjunto, gerarJogoDaData } from "../../../../../lib/gerar-jogo";
import { faixaSomaComum } from "../../../../../lib/soma-faixas";
const F=JSON.parse(fs.readFileSync("qn_fns.json","utf8")).rows[0].r;const U=80,M=5,P=M/U;
const PR=new Set([2,3,5,7,11,13,17,19,23,29,31,37,41,43,47,53,59,61,67,71,73,79]);
const ord=(a:any[],k:string)=>[...a].sort((x,y)=>y[k]-x[k]||x.dezena-y.dezena);
const atr=ord(F.atraso,"atraso").slice(0,10).map(r=>r.dezena),freq=ord(F.freq,"frequencia").slice(0,10).map(r=>r.dezena);
const pi=ord(F.parimpar,"ocorrencias")[0],primos=ord(F.primos_d,"ocorrencias").slice(0,2).map(r=>r.qtd_primos);
const soma=faixaSomaComum(F.hist.map((h:any)=>({faixaInicio:+h.faixa_inicio,faixaFim:+h.faixa_fim,ocorrencias:+h.ocorrencias})));const ciclo=F.ciclo_atual[0].dezenas_faltantes??[];
console.log("atrasadas",atr.join(","),"| frequentes",freq.join(","),"| pares",pi.pares,"| soma",JSON.stringify(soma),"| primos",primos.join(","),"| ciclo",ciclo.length,"faltantes");
const chi=(f:number[],n:number)=>{let x=0;for(let d=1;d<=U;d++)x+=(f[d]-P*n)**2/(n*P*(1-P));return x*(U-1)/U};
const N=300000,f=Array(U+1).fill(0);let inv=0,sm=0,sq=0;for(let i=0;i<N;i++){const r=gerarJogo({dezenaMin:1,dezenaMax:U,qtdDezenas:M});const d=r.dezenas;if(d.length!==M||new Set(d).size!==M||d.some(x=>x<1||x>U))inv++;d.forEach(x=>f[x]++);sm+=r.soma;sq+=r.soma**2}
const m=sm/N;console.log("sem filtro:",N,"jogos, inválidos",inv,"χ² (79 gl; 1% acima de 111,1)",chi(f,N).toFixed(1),"| soma média",m.toFixed(2),"desvio",Math.sqrt(sq/N-m*m).toFixed(2),"(teórico 202,5 / 50,31)");
let ok=0,vio=0;const Q=30000,fp=Array(U+1).fill(0);for(let i=0;i<Q;i++){const exc=freq.slice(0,2);const ob=new Set<number>(amostrarSubconjunto(atr,2,exc));if(ciclo.length)amostrarSubconjunto(ciclo,1,[...exc,...ob]).forEach(d=>ob.add(d));
 const r=gerarJogo({dezenaMin:1,dezenaMax:U,qtdDezenas:M,dezenasObrigatorias:[...ob],dezenasExcluidas:exc,somaFaixa:soma,parImparAlvo:{pares:pi.pares,impares:pi.impares},primosAlvo:primos});
 if(r.atendeuTodosFiltros){ok++;if(r.soma<soma.min||r.soma>soma.max||r.pares!==pi.pares||!primos.includes(r.dezenas.filter(d=>PR.has(d)).length)||r.dezenas.some(d=>exc.includes(d))||[...ob].some(d=>!r.dezenas.includes(d)))vio++}r.dezenas.forEach(d=>fp[d]++)}
console.log("preset simples: atendeu",ok,"de",Q,`(${(100*ok/Q).toFixed(1)}%)`,"violações",vio);const top=fp.map((c,i)=>({d:i,p:100*c/Q})).slice(1).sort((a,b)=>b.p-a.p);console.log("  mais presentes",top.slice(0,10).map(x=>`${x.d}:${x.p.toFixed(0)}%`).join(" "),"| sem filtro 6,25%");
for(const b of [5,6,15]){const r=gerarJogo({dezenaMin:1,dezenaMax:U,qtdDezenas:b});console.log("tamanho",b,"->",r.dezenas.length,new Set(r.dezenas).size)}
const im=gerarJogo({dezenaMin:1,dezenaMax:U,qtdDezenas:M,somaFaixa:{min:15,max:16},parImparAlvo:{pares:5,impares:0}});console.log("impossível -> atendeu",im.atendeuTodosFiltros,im.filtrosNaoAtendidos);
try{gerarJogo({dezenaMin:1,dezenaMax:U,qtdDezenas:M,dezenasExcluidas:Array.from({length:76},(_,i)=>i+1)});console.log("exclui 76 -> SEM ERRO")}catch(e:any){console.log("exclui 76 ->",e.message)}
try{gerarJogo({dezenaMin:1,dezenaMax:U,qtdDezenas:M,dezenasObrigatorias:[7],dezenasExcluidas:[7]});console.log("conflito -> SEM ERRO")}catch(e:any){console.log("conflito ->",e.message)}
const fd=Array(U+1).fill(0);let nd=0;for(let t=Date.UTC(1940,0,1,12);t<Date.UTC(2030,0,1);t+=864e5){const j=gerarJogoDaData(new Date(t),1,U,M).dezenas;if(new Set(j).size!==M)console.log("data inválida");j.forEach(x=>fd[x]++);nd++}console.log("data da sorte:",nd,"datas, χ² (79 gl)",chi(fd,nd).toFixed(1),"reprodutível",JSON.stringify(gerarJogoDaData(new Date(2026,11,22),1,U,M))===JSON.stringify(gerarJogoDaData(new Date(2026,11,22),1,U,M)));

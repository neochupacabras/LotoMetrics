/* eslint-disable -- script de evidência da auditoria, fora do código do site */
// Simulador histórico: retorno médio exato de todas as combinações com o preço
// do site (R$ 3 fixo) e com o preço da época; duque fantasma; comparação entre
// as três implementações de pontuação; Monte Carlo com jogos aleatórios.
import fs from "node:fs";
import { pontuarDraw } from "../../../../../lib/simulador-pontuacao";
import { retornoMedioReferencia } from "../../../../../lib/simulador-referencia";
import { precoApostaNoConcurso } from "../../../../../lib/precos-loteria";
import { pontuarJogo } from "../../../../../lib/conferencia";
const rows=JSON.parse(fs.readFileSync("qn_raw.json","utf8")).rows;
const T=24040016,P:Record<number,number>={1:1/T,2:375/T,3:27750/T,4:675250/T};
// ficha 4.1; antes do 2057 o preço é desconhecido: R$ 0,50 é hipótese
const real=(n:number)=>n===7173?2.5:n>=6770?3:n>=6138?2.5:n>=5119?2:n>=3796?1.5:n>=3486?1:n>=2509?0.75:0.5;
const draws=rows.map((r:any)=>({numero:r.numero,dataSorteio:r.data,dezenas:r.dezenas,dezenasSegundoSorteio:null,trevos:null,premios:Object.fromEntries(r.pf.map((p:any)=>[p.f,+p.v]))}));
const mapa={5:1,4:2,3:3,2:4},ctx:any={tipo:"padrao",mapaFaixas:mapa};
const ESP=new Set([2627,2925,3221,3517,3814,4114,4412,4706,5002,5299,5590,5881,6172,6462,6760,7051,7173]);
const per:[string,(n:number)=>boolean][]=[["histórico completo",n=>true],["2057+ (preço conhecido)",n=>n>=2057],["2057 a 4084 (sem duque)",n=>n>=2057&&n<4085],["4085+ (com duque)",n=>n>=4085],["6770+ (R$ 3,00)",n=>n>=6770],["últimos 100 (grátis)",n=>n>7092],["só regulares 4085+",n=>n>=4085&&!ESP.has(n)],["só especiais",n=>ESP.has(n)]];
for(const [nome,ok] of per){const d=draws.filter((x:any)=>ok(x.numero));let E=0,cS=0,cR=0;const pf:any={1:0,2:0,3:0,4:0};for(const x of d){for(const f of [1,2,3,4]){const e=P[f]*(x.premios[f]??0);E+=e;pf[f]+=e}cS+=precoApostaNoConcurso("quina",x.numero);cR+=real(x.numero)}
 const site=retornoMedioReferencia(d,ctx,{universo:80,sorteadas:5,aposta:5},n=>precoApostaNoConcurso("quina",n))!;
 console.log(nome.padEnd(26),d.length,"| ref. do site",site.toFixed(2)+"%","minha",(100*E/cS).toFixed(2)+"%","| preço da época",(100*E/cR).toFixed(2)+"%","| custo R$",cS.toFixed(2),"x",cR.toFixed(2),"| peso das faixas",[1,2,3,4].map(f=>(100*pf[f]/E).toFixed(0)+"%").join("/"))}
let rng=20261222;const rand=()=>{rng=(Math.imul(rng,1664525)+1013904223)>>>0;return rng/4294967296};const jogo=()=>{const s=new Set<number>();while(s.size<5)s.add(1+Math.floor(rand()*80));return [...s].sort((a,b)=>a-b)};
const J=700,h:any={1:0,2:0,3:0,4:0};let fant=0,fantAntes=0,div=0,totPrem=0,duqueReal=0;const ret:number[]=[],seca:number[]=[];
for(let j=0;j<J;j++){const g=jogo();let ganho=0,s=0,ms=0;for(let i=0;i<draws.length;i++){const d=draws[i],hs=pontuarDraw(d,g,ctx);let prem=false;for(const x of hs){if(x.acumulado){if(x.faixa===4){d.numero>=3677&&d.numero<4085?fant++:fantAntes++}}else{h[x.faixa]++;ganho+=x.premio;prem=true;if(x.faixa===4)duqueReal++}}s=prem?0:s+1;ms=Math.max(ms,s);
  if(j<150){const c=pontuarJogo("quina",g,{numero:d.numero,dezenas:d.dezenas} as any,rows[i].pf.map((p:any)=>({faixa:p.f,descricaoFaixa:p.d,valorPremio:+p.v,qtdGanhadores:p.g})))[0];const pa=hs[0];if((c.premioReais??0)!==(pa&&!pa.acumulado?pa.premio:0)||c.acumulado!==!!pa?.acumulado)div++}}
 totPrem+=ganho;ret.push(100*ganho/(3*draws.length));seca.push(ms)}
ret.sort((a,b)=>a-b);seca.sort((a,b)=>a-b);const N4=draws.filter((d:any)=>d.numero>=4085).length;
console.log(`Monte Carlo ${J} jogos x ${draws.length}: retorno com R$ 3 mediana ${ret[J/2].toFixed(1)}% p5 ${ret[Math.floor(J*.05)].toFixed(1)}% p95 ${ret[Math.floor(J*.95)].toFixed(1)}%`);
console.log("acertos por jogo: quadra",(h[2]/J).toFixed(3),"esp",(P[2]*draws.length).toFixed(3),"| terno",(h[3]/J).toFixed(2),"esp",(P[3]*draws.length).toFixed(2),"| duque pago",(h[4]/J).toFixed(1),"esp",(P[4]*N4).toFixed(1));
console.log("duque 'acumulado' por jogo em 3677-4084:",(fant/J).toFixed(1),"esperado",(P[4]*408).toFixed(1),"| duque acumulado fora desse trecho:",fantAntes);
console.log("Conferidor: 2 acertos antes do 4085 listados como faixa premiada, por jogo:",(P[4]*4084).toFixed(1),"| simulador x conferência, divergências:",div,"| maior seca mediana",seca[J/2]);
console.log("faixas com 0 ganhadores e valor 0 fora da quina:",rows.flatMap((r:any)=>r.pf.filter((p:any)=>p.f>1&&p.g===0).map((p:any)=>`${r.numero}/f${p.f}`)).filter((x:string)=>{const n=+x.split("/")[0];return !(n>=3677&&n<4085&&x.endsWith("f4"))}).slice(0,10));
console.log("descrições de faixa:",[...new Set(rows.flatMap((r:any)=>r.pf.map((p:any)=>p.f+"="+p.d)))].join(", "));

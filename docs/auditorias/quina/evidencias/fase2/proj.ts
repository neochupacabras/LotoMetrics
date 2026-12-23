/* eslint-disable -- script de evidência da auditoria, fora do código do site */
// Backtest da projeção (calcularProjecao do site) um concurso à frente. A
// arrecadação antiga é convertida para apostas de R$ 3 (preço do código).
import fs from "node:fs";
import { calcularProjecao } from "../../../../../lib/probabilidades";
const rows=JSON.parse(fs.readFileSync("qn_raw.json","utf8")).rows;const T=24040016;
const preco=(n:number)=>n===7173?2.5:n>=6770?3:n>=6138?2.5:n>=5119?2:n>=3796?1.5:1;
const ESP=new Set([4114,4412,4706,5002,5299,5590,5881,6172,6462,6760,7051,7173]);
const g=(i:number)=>rows[i].pf[0].g as number,ap=(i:number)=>+rows[i].arrec/preco(rows[i].numero);
const streak=(i:number)=>{let k=0;for(let j=i;j>=0&&g(j)===0;j--)k++;return k};
const site=(i:number)=>{const u=i-1,k=streak(u);return calcularProjecao("quina",null,null,ap(u)*3,k,{numeroProximo:rows[i].numero,acumuladosAntesDoUltimo:k>0?k-1:streak(u-1),dataProximo:rows[i].data})};
const med=(a:number[])=>{const s=[...a].sort((x,y)=>x-y);return s[Math.floor(s.length/2)]};
const i0=rows.findIndex((r:any)=>r.numero===4086);const I=rows.map((_:any,i:number)=>i).filter((i:number)=>i>=i0&&+rows[i].arrec>0&&+rows[i-1].arrec>0);
const esp=(i:number)=>ESP.has(rows[i].numero),apos=(i:number)=>ESP.has(rows[i-1].numero),f5=(i:number)=>rows[i].numero>=5696&&rows[i].numero%5===0&&rows[i].numero%10===5;
const linha=(nome:string,s:number[],f=(i:number)=>{const p=site(i);return [p.ticketsEstimados,p.probAoMenosUmGanhador]})=>{let P=0,o=0,B=0,G=0,L=0;const e:number[]=[],r:number[]=[];for(const i of s){const [t,p]=f(i),y=g(i)>0?1:0;P+=p;o+=y;B+=(p-y)**2;G+=g(i);L+=t/T;e.push(Math.abs(t/ap(i)-1));r.push(t/ap(i))}const n=s.length;console.log(nome.padEnd(34),"n",String(n).padStart(4),"| P prevista",(100*P/n).toFixed(1)+"%","observada",(100*o/n).toFixed(1)+"%","±",(100*Math.sqrt(o/n*(1-o/n)/n)).toFixed(1),"| Brier",(B/n).toFixed(4),"| volume prev/real mediana",med(r).toFixed(2),"erro mediano",(100*med(e)).toFixed(0)+"%")};
const reg=I.filter((i:number)=>!esp(i)&&!apos(i));
console.log("== modelo do site, desde o 4086");linha("todos",I);linha("regulares",reg);linha("regulares, final 5",reg.filter(f5));linha("regulares, seguinte ao final 5",reg.filter((i:number)=>f5(i-1)));linha("regulares, demais (desde 5696)",reg.filter((i:number)=>rows[i].numero>=5696&&!f5(i)&&!f5(i-1)));linha("regulares, logo após ganhador",reg.filter((i:number)=>g(i-1)>0));linha("regulares desde 6770",reg.filter((i:number)=>rows[i].numero>=6770));linha("especiais (São João e Friday)",I.filter(esp));linha("concurso seguinte ao especial",I.filter(apos));
console.log("== concurso a concurso: especiais e seguintes");for(const i of I.filter((i:number)=>(esp(i)||apos(i))&&rows[i].numero>=5881)){const p=site(i);console.log(rows[i].numero,"previsto",(p.ticketsEstimados/1e6).toFixed(1),"mi, chance",(100*p.probAoMenosUmGanhador).toFixed(1)+"%","| real",(ap(i)/1e6).toFixed(1),"mi, ganhadores",g(i))}
// crescimento observado e cobertura (treino < 6700, validação 6700+)
const tr=(i:number)=>rows[i].numero<6700,passo:Record<number,number[]>={},f5r:number[]=[],pos5:number[]=[];
for(const i of reg.filter(tr)){const k=streak(i-1);if(k>0&&!f5(i)&&!f5(i-1))(passo[Math.min(k,15)]??=[]).push(ap(i)/ap(i-1))}
const R=[1];for(let k=1;k<=15;k++)R[k]=R[k-1]*med(passo[k]);const rk=(k:number)=>R[Math.min(k,15)];
for(const i of reg.filter(tr)){const x=ap(i)/ap(i-1)*rk(streak(i-2))/rk(streak(i-1));if(g(i-1)===0){if(f5(i))f5r.push(x);if(f5(i-1))pos5.push(x)}}
const F=med(f5r);console.log("== crescimento observado r(k)",R.map(x=>x.toFixed(2)).join(" "));console.log("   regra do site 1+0,2k    ",R.map((_,k)=>(1+.2*k).toFixed(2)).join(" "));console.log("   n por passo",Object.values(passo).map(v=>v.length).join(","),"| final 5: x",F.toFixed(2),"; seguinte: x",med(pos5).toFixed(2));
// depois de um ganhador o volume cai para quanto?
const queda=reg.filter((i:number)=>g(i-1)>0&&streak(i-2)>=3).map((i:number)=>ap(i)/ap(i-1)*rk(streak(i-2)));console.log("   volume após ganhador ÷ esperado por r(k): mediana",med(queda).toFixed(2));
let lam=0,gan=0;for(const i of reg.filter(tr)){lam+=ap(i)/T;gan+=g(i)}const C=gan/lam;console.log("   cobertura (ganhadores ÷ esperados) treino",C.toFixed(3),gan,"/",lam.toFixed(0));let l2=0,g2=0;for(const i of reg.filter((i:number)=>!tr(i))){l2+=ap(i)/T;g2+=g(i)}console.log("   validação",(g2/l2).toFixed(3),g2,"/",l2.toFixed(0));
const cal=(i:number)=>{let t=ap(i-1)*rk(streak(i-1))/rk(g(i-1)>0?streak(i-2):streak(i-1)-1);if(f5(i))t*=F;if(f5(i-1))t/=F;return [t,1-Math.exp(-C*t/T)]};
const val=reg.filter((i:number)=>!tr(i));console.log("== validação fora da amostra (6700+, regulares)");linha("modelo do site",val);linha("calibrado só para medir",val,cal);linha("volume real (teto do possível)",val,(i:number)=>[ap(i),1-Math.exp(-ap(i)/T)]);
const u=rows.length-1,k=streak(u),L=rows[u],p=calcularProjecao("quina",+L.acum_prox,+L.est_prox,+L.arrec,k,{numeroProximo:L.numero+1,acumuladosAntesDoUltimo:k>0?k-1:streak(u-1),dataProximo:null});console.log("PRÓXIMO",L.numero+1,"acumulados",k,"site:",(p.ticketsEstimados/1e6).toFixed(2),"mi",(100*p.probAoMenosUmGanhador).toFixed(1)+"%","| sem arrecadação:",(()=>{const q=calcularProjecao("quina",null,null,null,k,{});return (q.ticketsEstimados/1e6).toFixed(0)+" mi "+(100*q.probAoMenosUmGanhador).toFixed(0)+"%"})());
const neg=rows.filter((r:any)=>+r.acum_prox>0&&+r.est_prox>0&&+r.acum_prox>+r.est_prox);console.log("'mínimo garantido' maior que a estimativa:",neg.length,"concursos;",neg.slice(-8).map((r:any)=>`${r.numero}: ${(+r.acum_prox/1e6).toFixed(1)} > ${(+r.est_prox/1e6).toFixed(1)}`).join(", "));
const d5=I.filter((i:number)=>f5(i)&&g(i)>0).slice(-5);console.log("final 5 com ganhador: acumulado informado antes x pago",d5.map((i:number)=>`${rows[i].numero}: ${(+rows[i-1].acum_prox/1e6).toFixed(1)} -> ${(g(i)*rows[i].pf[0].v/1e6).toFixed(1)}`).join(", "));

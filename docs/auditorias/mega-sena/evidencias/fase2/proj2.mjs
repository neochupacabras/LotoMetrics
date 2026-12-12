/* eslint-disable -- script de evidência da auditoria (Etapa 3.3) */
// Calibra a projeção de um passo: concurso N+1 a partir dos dados do N.
// apostas(N+1) = apostas(N) × r(k_{N+1}) / r(k_N) × fator 0/5, onde k = nº de
// concursos acumulados ANTES do concurso; P(ganhador) = 1 − exp(−c·apostas/T).
import fs from 'fs';
const rows=JSON.parse(fs.readFileSync('ms_raw.json','utf8')).rows;const T=50063860;
const preco=n=>n>=2886?6:n>=2588?5:n>=2207?4.5:n>=1708?3.5:2.5;
const g1=r=>r.pf.find(x=>x.f===1).g;
const virada=new Set([1140,1245,1350,1455,1560,1665,1775,1890,2000,2110,2220,2330,2440,2550,2670,2810,2955]);
// k antes de cada concurso (Virada sempre tem ganhador/zera)
const kAntes=[];let ac=0;for(let i=0;i<rows.length;i++){if(i>0){const p=rows[i-1];ac=g1(p)===0&&!virada.has(p.numero)?ac+1:0}kAntes.push(ac)}
const ap=i=>+rows[i].arrec/preco(rows[i].numero);
const ok=i=>rows[i].data>='2016-01-01'&&+rows[i].arrec>0&&!virada.has(rows[i].numero);
const med=a=>{const s=[...a].sort((x,y)=>x-y);return s[Math.floor(s.length/2)]};
const treino=i=>rows[i].numero<2700; // ajuste até 2699, validação 2700+
// 1) r(k): razão mediana apostas(k)/apostas(k−1) entre concursos consecutivos normais (não 0/5)
const passo={};for(let i=1;i<rows.length;i++){if(!ok(i)||!ok(i-1)||!treino(i))continue;const k=kAntes[i];if(k===0)continue;if(rows[i].numero%5===0||rows[i-1].numero%5===0)continue;(passo[Math.min(k,12)]??=[]).push(ap(i)/ap(i-1))}
const R=[1];for(let k=1;k<=12;k++)R[k]=R[k-1]*(passo[k]?med(passo[k]):1.2);
console.log('r(k):',R.map(x=>x.toFixed(2)).join(' '),' passos n:',Object.values(passo).map(v=>v.length).join(','));
// 2) fator final 0/5: razão apostas(0/5)/apostas(anterior), corrigida por r
const f05=[];for(let i=1;i<rows.length;i++){if(!ok(i)||!ok(i-1)||!treino(i))continue;if(rows[i].numero%5!==0)continue;const rk=R[Math.min(kAntes[i],12)]/R[Math.min(kAntes[i-1],12)];f05.push(ap(i)/ap(i-1)/rk)}
const F05=med(f05);console.log('fator final 0/5:',F05.toFixed(2),'n',f05.length);
// o concurso seguinte a um 0/5 cai de volta: usar 1/F05 quando N é 0/5
const proj=i=>{const kN=Math.min(kAntes[i-1],12),kP=Math.min(kAntes[i],12);let a=ap(i-1)*R[kP]/R[kN];if(rows[i].numero%5===0)a*=F05;if(rows[i-1].numero%5===0)a/=F05;return a};
// 3) cobertura c: ganhadores observados / esperados pelas próprias apostas (treino)
let gO=0,lam=0;for(let i=0;i<rows.length;i++){if(!ok(i)||!treino(i))continue;gO+=g1(rows[i]);lam+=ap(i)/T}
const C=gO/lam;console.log('cobertura c (ganhadores obs/esperados no treino):',C.toFixed(3),gO,lam.toFixed(0));
// 4) backtest um passo à frente, modelo antigo x novo, treino e validação
const antigo=i=>{const k=(()=>{let n=0;for(let j=i-1;j>=0&&g1(rows[j])===0;j--)n++;return n})();return 1-Math.pow(1-1/T,Math.round(+rows[i-1].arrec/6*Math.min(1+k*0.2,5)))};
for(const [nome,sel] of [['treino (<2700)',i=>treino(i)],['validação (≥2700)',i=>!treino(i)]]){
 const st={o:{p:0,b:0},n:{p:0,b:0},w:0,n_:0};
 for(let i=1;i<rows.length;i++){if(!ok(i)||!ok(i-1)||!sel(i))continue;const y=g1(rows[i])>0?1:0;const po=antigo(i),pn=1-Math.exp(-C*proj(i)/T);
  st.o.p+=po;st.o.b+=(po-y)**2;st.n.p+=pn;st.n.b+=(pn-y)**2;st.w+=y;st.n_++}
 console.log(nome.padEnd(18),'n',st.n_,'observado',(st.w/st.n_).toFixed(3),'| antigo média',(st.o.p/st.n_).toFixed(3),'Brier',(st.o.b/st.n_).toFixed(4),'| novo média',(st.n.p/st.n_).toFixed(3),'Brier',(st.n.b/st.n_).toFixed(4));}
// apostas: erro mediano da previsão de volume
const e=[];for(let i=1;i<rows.length;i++){if(!ok(i)||!ok(i-1)||treino(i))continue;e.push(Math.abs(proj(i)/ap(i)-1))}console.log('validação: erro mediano do volume previsto',(100*med(e)).toFixed(1)+'%');
const ultimos=rows.filter((r,i)=>ok(i)&&r.data>='2024-01-01').map((r,i)=>+r.arrec/preco(r.numero));console.log('mediana apostas desde 2024',(med(ultimos)/1e6).toFixed(1),'mi');
console.log(JSON.stringify({R:R.map(x=>+x.toFixed(3)),F05:+F05.toFixed(3),C:+C.toFixed(3)}));

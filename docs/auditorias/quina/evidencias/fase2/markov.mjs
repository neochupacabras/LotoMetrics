/* eslint-disable -- script de evidência da auditoria, fora do código do site */
// Transições: percentual condicional x base nas mesmas unidades, desvio médio
// observado e o que se esperaria só por acaso; e chance do maior atraso.
import fs from 'fs';
const rows=JSON.parse(fs.readFileSync('qn_raw.json','utf8')).rows,fns=JSON.parse(fs.readFileSync('qn_fns.json','utf8')).rows[0].r;
const U=80,fr=Array(81).fill(0);rows.forEach(r=>r.dezenas.forEach(d=>fr[d]++));const tot=fr.reduce((a,b)=>a+b);
function an(dz,o){const c=Array(81).fill(0);let n=0;for(let i=0;i+1<dz.length;i++)if(dz[i].includes(o)){n++;dz[i+1].forEach(d=>c[d]++)}return{c,n}}
const dz=rows.map(r=>r.dezenas);let soma=0;const dif=[];for(let o=1;o<=U;o++){const {c,n}=an(dz,o);const A=c.slice(1).map((x,i)=>Math.abs(100*x/(n*5)-100*fr[i+1]/tot));dif.push(A.reduce((a,b)=>a+b)/U)}
console.log('base média',(100/U).toFixed(3)+'%','| diferença média absoluta: média',(dif.reduce((a,b)=>a+b)/U).toFixed(3),'mín',Math.min(...dif).toFixed(3),'máx',Math.max(...dif).toFixed(3));
const s=[...dz];const sim=[];for(let r=0;r<20;r++){for(let i=s.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[s[i],s[j]]=[s[j],s[i]]}for(let o=1;o<=U;o+=8){const {c,n}=an(s,o);sim.push(c.slice(1).reduce((a,x,i)=>a+Math.abs(100*x/(n*5)-100*fr[i+1]/tot),0)/U)}}
console.log('ordem dos concursos embaralhada: média',(sim.reduce((a,b)=>a+b)/sim.length).toFixed(3));
// maior intervalo em 7.192 concursos simulados
const R=3000,mx=[];for(let r=0;r<R;r++){const l=new Int32Array(81);let m=0;for(let t=1;t<=7192;t++){let k=0;const v=[];while(k<5){const d=1+Math.floor(Math.random()*80);if(!v.includes(d)){v.push(d);k++;const g=t-l[d]-1;if(l[d]&&g>m)m=g;l[d]=t}}}mx.push(m)}mx.sort((a,b)=>a-b);
console.log('maior intervalo por acaso: mediana',mx[R/2],'P95',mx[Math.floor(R*.95)],'P99',mx[Math.floor(R*.99)],'| >=247:',mx.filter(x=>x>=247).length,'de',R);
for(const k of Object.keys(fns).filter(k=>k.startsWith('mc_')))console.log(k,JSON.stringify(fns[k]).slice(0,200));

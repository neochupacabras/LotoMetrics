 
// Reconstrói getAcumulos/getContextoConcurso para a Quina e compara com as
// séries que respeitam os concursos que não acumulam (São João e Quina Friday).
import fs from 'fs';
const rows=JSON.parse(fs.readFileSync('qn_raw.json','utf8')).rows,ESP=new Set([2627,2925,3221,3517,3814,4114,4412,4706,5002,5299,5590,5881,6172,6462,6760,7051,7173]);
const series=fecha=>{const a=[];let ini=null,dur=0;for(const r of rows){const f=r.pf[0];if(ini===null)ini=r.numero;dur++;if(f.g>0||fecha(r)){a.push({ini,fim:r.numero,dur,g:f.g,v:+f.v});ini=null;dur=0}}return a};
const S=series(()=>false),C=series(r=>ESP.has(r.numero));
const m=a=>(a.reduce((s,x)=>s+x.dur,0)/a.length).toFixed(2);const rec=a=>[...a].sort((x,y)=>y.dur-x.dur)[0];
for(const [n,a] of [['site',S],['correto',C]]){const r=rec(a);console.log(n,'séries',a.length,'média',m(a),'recorde',r.dur,`(${r.ini}-${r.fim}, ${r.dur-1} sem ganhador)`,'>=3',a.filter(x=>x.dur>=3).length,'>=7',a.filter(x=>x.dur>=7).length)}
console.log('série do site que atravessa o 5002:',JSON.stringify(S.find(x=>x.ini<=5002&&x.fim>=5002)),'| corretas:',JSON.stringify(C.filter(x=>x.ini<=5003&&x.fim>=5002)));
const pr=[...S].sort((a,b)=>b.v-a.v).slice(0,10);console.log('10 maiores prêmios por aposta:',pr.map(x=>`${x.fim}${ESP.has(x.fim)?'E':''}:${(x.v/1e6).toFixed(1)}`).join(' '),'| especiais entre eles',pr.filter(x=>ESP.has(x.fim)).length);
const nreg=[...S].filter(x=>!ESP.has(x.fim)).sort((a,b)=>b.v-a.v).slice(0,5);console.log('5 maiores em concurso comum:',nreg.map(x=>`${x.fim}:${(x.v/1e6).toFixed(1)}`).join(' '));
const tot=[...rows].map(r=>({n:r.numero,t:r.pf[0].g*r.pf[0].v,g:r.pf[0].g})).sort((a,b)=>b.t-a.t).slice(0,5);console.log('5 maiores totais na quina:',tot.map(x=>`${x.n}${ESP.has(x.n)?'E':''}:${(x.t/1e6).toFixed(0)} (${x.g})`).join(' '));
for(const [a,b] of [['1994','2026.9'],['2024','2027']]){const x=S.filter(s=>{const d=rows[s.fim-1].data;return d>=a&&d<b});console.log('média das séries desde',a,m(x),'n',x.length)}
const g=rows.map(r=>r.pf[0].g);console.log('mais ganhadores na quina:',Math.max(...g),'no',rows[g.indexOf(Math.max(...g))].numero);

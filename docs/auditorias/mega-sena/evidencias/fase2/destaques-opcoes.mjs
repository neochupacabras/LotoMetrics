/* eslint-disable -- script de evidência da auditoria (Etapa 3.1), fora do código do site */
// Quantos concursos reais seriam "incomuns" em cada critério possível para
// os Destaques. Distribuições tiradas do próprio histórico (como o site);
// moldura na grade 6×10.
import fs from 'fs';
const rows=JSON.parse(fs.readFileSync('ms_raw.json','utf8')).rows;
const ehP=n=>{if(n<2)return false;for(let i=2;i*i<=n;i++)if(n%i===0)return false;return true};
const FIB=new Set([1,2,3,5,8,13,21,34,55]);
const mold=x=>{const l=Math.ceil(x/10),c=(x-1)%10+1;return l===1||l===6||c===1||c===10};
const metr=ds=>{let best=1,run=1;for(let i=1;i<6;i++){run=ds[i]===ds[i-1]+1?run+1:1;best=Math.max(best,run)}
 return{pares:ds.filter(x=>x%2===0).length,soma:ds.reduce((a,b)=>a+b,0),primos:ds.filter(ehP).length,fib:ds.filter(x=>FIB.has(x)).length,m3:ds.filter(x=>x%3===0).length,mold:ds.filter(mold).length,seq:best}};
const M=rows.map(r=>metr([...r.dezenas].sort((a,b)=>a-b)));const N=M.length;
const K=['pares','soma','primos','fib','m3','mold','seq'];
const freq={};for(const k of K){freq[k]={};for(const m of M){const v=k==='soma'?m.soma:m[k];freq[k][v]=(freq[k][v]||0)+1}}
const faixa=(s,w)=>Math.floor(s/w)*w;
const pctValor=(k,m,w)=>{if(k!=='soma')return 100*freq[k][m[k]]/N;let c=0;for(const x of M)if(faixa(x.soma,w)===faixa(m.soma,w))c++;return 100*c/N};
const cauda=(k,m)=>{let le=0,ge=0;for(const x of M){if(x[k]<=m[k])le++;if(x[k]>=m[k])ge++}return 100*Math.min(le,ge)/N};
const taxa=f=>{let c=0;const porK={};for(const m of M){const r=f(m);if(r){c++;porK[r]=(porK[r]||0)+1}}return `${(100*c/N).toFixed(1)}% (${c})  por métrica: ${JSON.stringify(porK)}`};
const minDe=(m,g)=>K.map(k=>[k,g(k,m)]).sort((a,b)=>a[1]-b[1])[0];
console.log('A) hoje: menor % do valor exato < 15 (soma faixa 10):', taxa(m=>{const[k,p]=minDe(m,(k,m)=>pctValor(k,m,10));return p<15?k:null}));
console.log('A2) valor exato < 5 (soma faixa 20):', taxa(m=>{const[k,p]=minDe(m,(k,m)=>pctValor(k,m,20));return p<5?k:null}));
for(const t of [1,2.5,5]) console.log(`B) cauda (só ${t}% ou menos tão extremo, em alguma métrica):`, taxa(m=>{const[k,p]=minDe(m,cauda);return p<=t?k:null}));
// exemplo: último concurso
const u=M[N-1];console.log('concurso',rows[N-1].numero,JSON.stringify(u),'caudas',JSON.stringify(Object.fromEntries(K.map(k=>[k,cauda(k,u).toFixed(1)]))));

// Fase 5: perfil exato (24.040.016 combinações) dos jogos testados nas telas.
const P=new Set([2,3,5,7,11,13,17,19,23,29,31,37,41,43,47,53,59,61,67,71,73,79]),F=new Set([1,2,3,5,8,13,21,34,55]);
const mol=n=>{const l=Math.floor((n-1)/10),c=(n-1)%10;return l===0||l===7||c===0||c===9};
const seq=a=>{let m=1,k=1;for(let i=1;i<5;i++){k=a[i]===a[i-1]+1?k+1:1;if(k>m)m=k}return m};
const M=[["pares",n=>n%2===0],["primos",n=>P.has(n)],["fib",n=>F.has(n)],["mult3",n=>n%3===0],["moldura",mol]];
const v=Array.from({length:81},(_,n)=>M.map(([,f])=>+(n>0&&f(n))));
const H={soma:{},seq:{}};M.forEach(([k])=>H[k]={});
const a=[0,0,0,0,0];
for(a[0]=1;a[0]<=76;a[0]++)for(a[1]=a[0]+1;a[1]<=77;a[1]++)for(a[2]=a[1]+1;a[2]<=78;a[2]++)for(a[3]=a[2]+1;a[3]<=79;a[3]++)for(a[4]=a[3]+1;a[4]<=80;a[4]++){
 const s=a[0]+a[1]+a[2]+a[3]+a[4];H.soma[s]=(H.soma[s]||0)+1;const q=seq(a);H.seq[q]=(H.seq[q]||0)+1;
 for(let i=0;i<5;i++){const x=v[a[0]][i]+v[a[1]][i]+v[a[2]][i]+v[a[3]][i]+v[a[4]][i];const h=H[M[i][0]];h[x]=(h[x]||0)+1}}
const T=24040016;
for(const j of [[10,20,30,35,40],[1,2,3,4,5]]){console.log("\n"+j.join("-"));let soma=0;
 const val={soma:j.reduce((x,y)=>x+y),seq:seq(j)};M.forEach(([k],i)=>val[k]=j.reduce((x,n)=>x+v[n][i],0));
 for(const k in val){let ig=0,lo=0,hi=0;for(const x in H[k]){const c=H[k][x];if(+x===val[k])ig=c;if(+x<=val[k])lo+=c;if(+x>=val[k])hi+=c}
  const n=Math.min(100,200*Math.min(lo,hi)/T);soma+=n;console.log(k.padEnd(8),val[k],"igual",(100*ig/T).toFixed(2)+"%","<=",(100*lo/T).toFixed(2)+"%",">=",(100*hi/T).toFixed(2)+"%","nota",n.toFixed(1))}
 console.log("média",(soma/7).toFixed(2))}

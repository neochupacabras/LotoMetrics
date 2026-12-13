/* eslint-disable -- script de evidência da auditoria (Etapa 0.2), fora do código do site */
// Retorno esperado exato de um jogo simples no histórico com as eras de preço
// da Etapa 0.2 (R$ 1,75 como teto até set/2009, R$ 2,00, R$ 2,50 de
// 11/05/2014) contra a tabela da Etapa 2 (R$ 2,50 como teto até 23/05/2015).
import fs from 'fs';
const rows=JSON.parse(fs.readFileSync('ms_raw.json','utf8')).rows;
const C=(n,k)=>{let r=1;for(let i=0;i<k;i++)r=r*(n-i)/(i+1);return r};const T=C(60,6);
const P={6:1/T,5:C(6,5)*54/T,4:C(6,4)*C(54,2)/T};
const etapa2=n=>n>=2886?6:n>=2588?5:n>=2207?4.5:n>=1708?3.5:2.5;
const etapa02=n=>n>=2886?6:n>=2588?5:n>=2207?4.5:n>=1708?3.5:n>=1599?2.5:n>=1108?2:1.75;
const per=[[1,99999,'histórico completo'],[1,1707,'até 23/05/2015'],[1108,1707,'set/2009 a mai/2015']];
for(const [a,b,nome] of per){let E=0,c2=0,c02=0,n=0;for(const r of rows){if(r.numero<a||r.numero>b)continue;n++;for(const f of r.pf){const k={1:6,2:5,3:4}[f.f];E+=P[k]*f.v}c2+=etapa2(r.numero);c02+=etapa02(r.numero)}
 console.log(nome.padEnd(22),'concursos',n,'| Etapa 2 (teto 2,50)',(100*E/c2).toFixed(1)+'%','| Etapa 0.2',(100*E/c02).toFixed(1)+'%');}

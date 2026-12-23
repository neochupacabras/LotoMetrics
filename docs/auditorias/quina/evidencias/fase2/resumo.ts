/* eslint-disable -- script de evidência da auditoria, fora do código do site */
// Executa o texto automático do concurso (lib/resumo-concurso.ts) em torno do
// São João de 2019 (5002), que não teve ganhador e não acumula.
import fs from "node:fs";
import { montarResumoConcurso } from "../../../../../lib/resumo-concurso";
const rows=JSON.parse(fs.readFileSync("qn_raw.json","utf8")).rows;
for(const n of [5002,5003,5007]){const i=n-1,r=rows[i];let k=0;for(let j=i-1;rows[j].pf[0].g===0;j--)k++;
 const c:any={numero:n,dataSorteio:r.data,dezenas:r.dezenas,acumulado:r.acumulado,valorEstimadoProximo:null,dataProximoConcurso:null,premiacoes:r.pf.map((p:any)=>({faixa:p.f,descricaoFaixa:p.d,qtdGanhadores:p.g,valorPremio:+p.v}))};
 const x=montarResumoConcurso({codigoLoteria:"quina",nomeLoteria:"Quina",concurso:c,contexto:{acumuladosAntes:k,premiosMaioresHistorico:null,premiosMaioresAno:null},pares:0,impares:5,percentualParImpar:null,soma:0,percentualSoma:null});console.log(n,"|",x.manchete,"|",x.paragrafos[0])}

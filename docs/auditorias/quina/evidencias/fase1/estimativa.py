# Uso: python estimativa.py saida_do_export.  Premio publicado (faixa 1, total) / estimativa anunciada no concurso anterior.
import json,sys
s=open(sys.argv[1],encoding="utf-8").read(); d=json.JSONDecoder().raw_decode(s[s.index("{"):])[0]["rows"][0]["j"]
if isinstance(d,str): d=json.loads(d)
v=[]
for a,b in zip(d,d[1:]):
    if b[1]>="2024" and b[6][0][1] and a[5]: v.append((b[6][0][1]*float(b[6][0][2])/float(a[5]),b[0],a[5]))
v.sort(); n=len(v); print("n",n,"P10/P50/P90",[round(v[int(n*p)][0],3) for p in (.1,.5,.9)])
# parcela nova da faixa 1 no acumulado: (acumulado[n]-acumulado[n-1]) / arrecadacao, concursos sem ganhador
w=sorted((float(b[4])-float(a[4]))/float(b[2]) for a,b in zip(d,d[1:]) if b[1]>="2025" and b[1]<"2026-12-13" and b[3] and a[3] and b[0]%5 and a[0]%5 and b[6][0][1]==0 and b[4] and a[4])
print("incremento do acumulado/arrecadacao mediana",round(w[len(w)//2],4),"35% bruto=",round(.35*.4379,4),"35% liquido=",round(.35*.4379*.7,4))

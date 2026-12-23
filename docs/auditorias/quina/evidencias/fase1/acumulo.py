# Uso: python acumulo.py saida_do_export
import json,sys
s=open(sys.argv[1],encoding="utf-8").read(); d=json.JSONDecoder().raw_decode(s[s.index("{"):])[0]["rows"][0]["j"]
if isinstance(d,str): d=json.loads(d)
for nome,R in [("historico",d),("desde 2024",[r for r in d if r[1]>="2024"]),("2026",[r for r in d if r[1]>="2026"]),("2026 sem especiais",[r for r in d if r[1]>="2026" and r[0] not in(7051,7173)])]:
    n=len(R);a=sum(1 for r in R if not r[6][0][1]); arr=sorted(float(r[2]) for r in R if r[2])
    print(nome,n,"sem ganhador na faixa 1: %.1f%%"%(100*a/n),"arrecadacao mediana",arr[len(arr)//2])
k=0;runs=[]
for r in d:
    if r[6][0][1]==0:k+=1
    else: runs.append(k);k=0
print("sequencias >=10:",sum(x>=10 for x in runs),"maior",max(runs))
R=[r for r in d if r[0]>=6778 and r[0] not in(7051,7173)]
t=sorted(float(r[2])/3 for r in R); print("apostas simples (preco 3) mediana",t[len(t)//2],"min",t[0],"max",t[-1])
print("duque pago: min/mediana/max em 2026",(lambda v:(v[0],v[len(v)//2],v[-1]))(sorted(float(r[6][3][2]) for r in d if r[1]>="2026")))
print("faixa1 >15 mi em concurso regular desde 2024",sum(1 for r in d if r[1]>="2024" and r[6][0][1] and r[6][0][1]*float(r[6][0][2])>15e6 and r[0] not in(6462,6760,7051,7173)))

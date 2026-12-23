# Uso: python periodos.py saida_do_export
# Participacao de quadra/terno/duque na arrecadacao, desfazendo os 30% de IR da quadra; acha cada mudanca de patamar.
import json,sys
from collections import Counter
s=open(sys.argv[1],encoding="utf-8").read(); d=json.JSONDecoder().raw_decode(s[s.index("{"):])[0]["rows"][0]["j"]
if isinstance(d,str): d=json.loads(d)
c=lambda r:round(float(r[2])*100)
def sh(r,f):
    p={x[0]:x for x in r[6]}.get(f); return 100*p[1]*float(p[2])/float(r[2]) if p and p[1] and r[2] else None
prev=None
for r in d:
    if r[0]<2057 or not r[2]: continue
    a=sh(r,2);b=sh(r,3);e=sh(r,4)
    if a is None or b is None: continue
    k=(round(a,1),round(b,1),round(e,1) if e else None)
    if prev and max(abs((x or 0)-(y or 0)) for x,y in zip(k,prev))>.15: print(r[0],r[1],"quadra %.2f terno %.2f duque %s"%(a,b,e and round(e,2)),"premio medio",r[6][1][2])
    prev=k
print("primeiros com residuo:")
print("0.25 (preco 0,75):",[ (r[0],r[1]) for r in d if r[2] and 2057<=r[0]<3486 and c(r)%50][:3])
print("0.50 (preco 1,50):",[ (r[0],r[1]) for r in d if r[2] and 3486<=r[0]<4085 and c(r)%100][:3])
print("arrecadacao 3793-3803",[(r[0],r[1],r[2]) for r in d if 3793<=r[0]<=3803])
print("preco 3,00 estavel desde", next(r[0] for r in d if r[0]>=6770 and all(c(x)%300==0 for x in d if r[0]<=x[0]<7173)))
print("maior sequencia acumulada:"); m=k=0;f=0
for r in d:
    k=k+1 if r[3] else 0
    if k>m:m,f=k,r[0]
print(m,"ate o concurso",f)
print("dezembro:", [(r[0],r[1],round(sh(r,3),3),round(sh(r,2),3)) for r in d if r[0]>=7178])
print("final 5 com ganhador desde 5696:",sum(1 for r in d if r[0]>=5696 and r[0]%5==0 and r[0]%10 and r[6][0][1]),"de",sum(1 for r in d if r[0]>=5696 and r[0]%10==5))

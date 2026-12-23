# Uso: python rateio.py saida_do_export.  Rateio efetivo (ganhadores x premio / 43,79% da arrecadacao) por periodo.
import json,sys,statistics as st
s=open(sys.argv[1],encoding="utf-8").read(); d=json.JSONDecoder().raw_decode(s[s.index("{"):])[0]["rows"][0]["j"]
if isinstance(d,str): d=json.loads(d)
def share(r,f):
    p={x[0]:x for x in r[6]}.get(f)
    return None if not p or not p[1] or not r[2] else p[1]*float(p[2])/(float(r[2])*.4379)
def q(v): v=sorted(v); n=len(v); return "%.2f/%.2f/%.2f n=%d"%(100*v[n//10],100*v[n//2],100*v[9*n//10],n) if n else "-"
for a,b in [(2057,2500),(2501,3485),(3486,3787),(3788,4084),(4085,4700),(4701,5118),(5119,5695),(5696,6137),(6138,6769),(6770,7192)]:
    R=[r for r in d if a<=r[0]<=b]
    print(a,b,R[0][1],R[-1][1]," | ".join("f%d %s"%(f,q([x for x in (share(r,f) for r in R) if x is not None])) for f in (2,3,4)))
print("quadra: participacao por valor publicado, desde 5696")
R=[r for r in d if r[0]>=5696]
for lo,hi in [(0,1000),(1000,1700),(1700,2000),(2000,2428.8),(2428.8,3500),(3500,5000),(5000,1e4),(1e4,1e9)]:
    print(lo,hi,q([share(r,2) for r in R if share(r,2) and lo<=float(r[6][1][2])<hi]))
print("faixa1 em concursos com ganhador logo apos concurso com ganhador, nao final 5")
i={r[0]:r for r in d}
print(q([share(r,1) for r in d if r[0]>=5696 and r[0]%5 and share(r,1) and i[r[0]-1][6][0][1]]))
print("idem final 5"); 
print("transicoes de participacao da quadra e do duque, concurso a concurso perto de mudancas")
for n in list(range(4083,4088))+list(range(5692,5699))+list(range(5000,5004)):
    r=i[n];print(n,r[1],[(x[0],x[1],x[2]) for x in r[6]],[round(100*share(r,f),2) if share(r,f) else None for f in (1,2,3,4)])
for n in range(7186,7193): r=i[n];print(n,r[1],[round(100*share(r,f),2) if share(r,f) else None for f in (1,2,3,4)],r[4],r[5])

# Uso: python precos-e-imposto.py saida_do_export
import json,sys
s=open(sys.argv[1],encoding="utf-8").read(); d=json.JSONDecoder().raw_decode(s[s.index("{"):])[0]["rows"][0]["j"]
if isinstance(d,str): d=json.loads(d)
i={r[0]:r for r in d}
c=lambda r:round(float(r[2])*100)
print("arrecadacao multipla do preco? (M=sim) em volta de cada reajuste")
for n0,ps in [(2497,(25,50,75)),(3485,(25,50,100)),(3787,(25,50,150)),(5118,(150,200)),(6137,(200,250)),(6769,(250,300)),(7172,(250,300))]:
    for n in range(n0-4,n0+7):
        r=i[n]
        if r[2]: print(n,r[1],r[2]," ".join("%d:%s"%(p,"M" if c(r)%p==0 else ".") for p in ps))
    print()
for a,b,p in [(2057,2499,50),(2057,2499,25),(2500,3485,75),(2500,3485,25),(4085,5118,150),(5119,6137,200),(6138,6769,250),(6770,7172,300),(7174,7192,300)]:
    R=[r for r in d if a<=r[0]<=b]; print(a,b,"preco",p/100,"multiplos",sum(c(r)%p==0 for r in R),"de",len(R),"excecoes",[r[0] for r in R if c(r)%p][:8])
def sh(r,f):
    p={x[0]:x for x in r[6]}.get(f); return p[1]*float(p[2])/float(r[2]) if p and p[1] and r[2] else None
print("premio bruto implicito = terno / % oficial do terno, mudancas de patamar (terno isento de IR)")
ofic=lambda n:.25 if n<4085 else .20 if n<5696 else .10
ant=None
for r in d:
    x=sh(r,3)
    if not x: continue
    v=round(100*x/ofic(r[0]),1)
    if ant is None or abs(v-ant)>.15: print(r[0],r[1],"%.2f%%"%(100*x/ofic(r[0])),r[6][2])
    ant=v
print("quadra: bruto (15% / 19% / 25% do premio, premio pelo terno) x publicado, faixa perto da isencao")
o4=lambda n:.25 if n<4085 else .19 if n<5696 else .15
L=[]
for r in d:
    if not r[2] or not sh(r,3) or not r[6][1][1]: continue
    # razao bruta quadra: usa duque quando existir? usa terno
    base=float(r[2])*sh(r,3)/ofic(r[0]); br=base*o4(r[0])/r[6][1][1]; L.append((br,float(r[6][1][2])/br,r[0],r[1],float(r[6][1][2])))
for br,rz,n,dt,v in sorted(L):
    if br<3600 and n>=2057 : print(n,dt,"bruto %.2f publicado %.2f razao %.3f"%(br,v,rz))

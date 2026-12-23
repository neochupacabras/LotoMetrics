# Referencia independente da Quina (N=80, m=5). Nao importa codigo do site. ~5 s.
from math import comb as C, sqrt
from collections import defaultdict
from fractions import Fraction as F
N,M=80,5; T=C(N,M); print("espaco",T)
caixa={5:(24040016,64106,866,36),6:(4006669,21658,445,25),7:(1144763,9409,261,18),8:(429286,4770,168,14),9:(190794,2687,115,12),10:(95396,1635,82,9),11:(52035,1056,62,8),12:(30354,714,48,7),13:(18679,502,38,6),14:(12008,364,31,5.8),15:(8005,271,25,5.2)}
print("b, C(b,5), 1 em N calculado x Caixa")
for b in caixa:
    v=[C(N,b)/(C(5,k)*C(N-5,b-k)) for k in (5,4,3,2)]
    print(b,C(b,5),["%.2f/%s%s"%(x,y,"" if abs(x-y)<=.5 and (y==int(y) or abs(x-y)<=.05) else " <<") for x,y in zip(v,caixa[b])])
print("b=5: k, favoraveis, %, 1 em")
for k in range(6): f=C(5,k)*C(75,5-k); print(k,f,round(100*f/T,5),round(T/f,2))
q=sum(C(5,k)*C(75,5-k) for k in (2,3,4,5)); print("qualquer premio",q,100*q/T,T/q)
print("premios de aposta multipla (k acertos): C(k,j)*C(b-k,5-j)")
for b in range(5,16): print(b,[[C(k,j)*C(b-k,5-j) for j in range(k,1,-1)] for k in (5,4,3,2)])
pr=[n for n in range(2,81) if all(n%i for i in range(2,n))]; fib=[1,2,3,5,8,13,21,34,55]; m3=[n for n in range(3,81,3)]
mold=[n for n in range(1,81) if n<=10 or n>70 or n%10 in(0,1)]
for nome,K in [("pares",40),("primos",len(pr)),("fibonacci",len(fib)),("mult3",len(m3)),("moldura8x10",len(mold))]:
    print(nome,K,[round(100*C(K,x)*C(N-K,M-x)/T,3) for x in range(6)])
dp=[defaultdict(int) for _ in range(6)]; dp[0][0]=1
for d in range(1,81):
    for j in range(4,-1,-1):
        for s,c in list(dp[j].items()): dp[j+1][s+d]+=c
S=dp[5]; assert sum(S.values())==T
mu=sum(s*c for s,c in S.items())/T; dv=sqrt(sum((s-mu)**2*c for s,c in S.items())/T)
print("soma min",min(S),"max",max(S),"media",mu,"dp",dv)
ac=0;P=[5,10,25,50,75,90,95];o=[]
for s in sorted(S):
    ac+=S[s]
    while P and 100*ac/T>=P[0]: o.append((P.pop(0),s))
print("percentis",o,"152-253: %.2f%%"%(100*sum(c for s,c in S.items() if 152<=s<=253)/T))
def maxrun(r):
    st={(0,0):1}
    for d in range(80):
        n=defaultdict(int)
        for (j,run),c in st.items():
            n[(j,0)]+=c
            if j<5 and run<r: n[(j+1,run+1)]+=c
        st=n
    return sum(c for (j,_),c in st.items() if j==5)
a=[0]+[maxrun(r) for r in range(1,6)]; print("maior sequencia",[round(100*(a[r]-a[r-1])/T,4) for r in range(1,6)])
# ciclo esperado: E = soma_{j>=1} (-1)^(j+1) C(80,j)/(1-C(80-j,5)/C(80,5))
E=sum((-1)**(j+1)*C(80,j)/(1-F(C(80-j,5),T)) for j in range(1,81)); print("ciclo esperado",float(E))
n=7192; print("freq esperada",n/16,sqrt(n*(1/16)*(15/16)),"duque especifico 1 em",1/(20/(80*79)),"trinca 1 em",80*79*78/60, "saidas esperadas por trinca",n*60/(80*79*78),"duques",C(80,2),"trincas",C(80,3))
print("atraso>=50",(15/16)**50,"atraso>=100",(15/16)**100)
import itertools
print("valor esperado regular: total",.4379,"pago no proprio concurso",.4379*.70)
for t in (40e6,2.86e6): print("P(ganhador) com",t,"apostas",1-(1-1/T)**t)

# 10 — Correções: Etapa 2, textos da Quina

23/12/2026, branch `fix/quina-etapa2-textos`. QN-05, QN-06, QN-07, QN-08, QN-09 e
QN-22. Só textos: nenhuma conta das ferramentas mudou.

## O que mudou

- **Artigo sobre acúmulo (QN-05, QN-22):** reescrito, com o mesmo endereço. Novo
  título: "Quina: com que frequência ela acumula, e por quê".
- **Dias e horário (QN-06):** os textos leem a agenda (`agendaPorExtenso`, nova em
  `lib/calendario.ts`). Se a Caixa mudar os dias, basta alterar a agenda.
- **Probabilidades (QN-07):** quadra 1 em 64.107 e duque 1 em 36 nos artigos, no Quiz
  e na dica do Dia de Sorte.
- **Total de concursos (QN-08):** o simulador lê o número do banco, em **todas as
  loterias**. Nos artigos, "mais de 7 mil".
- **Comparações (QN-09):** sai "a mais acessível de todas". Prêmio típico corrigido
  (mediana de R$ 10 milhões desde 2024) e um duque a cada 6 semanas.

## Precisão sobre o QN-05

A auditoria chamou a premissa do artigo de falsa. Medindo também a Mega-Sena, ela
era verdadeira no histórico completo e deixou de ser:

| Concursos sem ganhador na faixa principal | Quina | Mega-Sena |
|---|---|---|
| Todo o histórico | 63,1% | 78,5% |
| Desde 2024 | 86,0% | 85,5% |

A explicação do artigo (mais sorteios por semana) era falsa nos dois casos: o que
decide é a quantidade de apostas em cada concurso.

## Provas

- `evidencias/etapa2/textos.sql` e `saida-textos.txt` (só leitura, até o 7193).
- `lib/auditoria/quina/textos.test.ts`: recalcula os números e barra os textos antigos.
- Páginas conferidas em servidor local: os três artigos, a dica da Quina e as listas.
  O simulador depende do banco e não foi visto.

## Encontrado fora da Quina, não corrigido

- `app/dicas/dia-de-sorte/page.tsx`: probabilidades erradas. Exemplo: 7 acertos
  aparece como 1 em 1.196.576; o certo é 1 em 2.629.575.
- `lib/analises.ts`, artigo da Lotomania: 0 acertos como "1 em 100.000"; o certo é
  1 em 11.372.636, como outro artigo do site já diz.
- Dias de sorteio antigos em outras loterias (a agenda mudou em 29/06 e 19/07/2026):
  dicas do Dia de Sorte, Dupla Sena, Lotomania, +Milionária, Super Sete e Timemania;
  artigos do Dia de Sorte, da +Milionária e da Timemania em `lib/analises.ts`.
  `agendaPorExtenso` resolve todos.

# Auditoria da Quina — progresso

Auditoria matemática, estatística e funcional da Quina na LotoAnalítica.
Escopo: só a Quina. Regras em `../REGRAS-AUDITORIA.md`; andamento geral em
`../ACOMPANHAMENTO.md`. Prefixo dos problemas: `QN-`.

Código auditado: `origin/main` em `a6cf1cc` (inclui o PR #92), branch
`auditoria/quina`, worktree `.claude/worktrees/auditoria-quina`.

## Documentos

| Arquivo | Conteúdo | Situação |
|---|---|---|
| `01-ficha-matematica.md` | Regras oficiais, fontes, períodos, fórmulas | Fase 1 concluída |
| `02-inventario-funcionalidades.md` | Parâmetros e ferramentas da Quina | Fase 1 concluída |
| `03-auditoria-matematica.md` | Cálculos de cada ferramenta, com status | Fase 2 concluída |
| `03b-auditoria-apresentacao.md` | Telas, textos e artigos | Fase 5 concluída |
| `06-problemas-encontrados.md` | Registro de problemas | Fase 6: 27 itens, gravidade final |
| `05-testes-evidencias.md` | Testes independentes (`lib/auditoria/quina/`) | Fase 4 concluída |
| `07-plano-de-correcao.md` | Seis etapas e quatro decisões | Fase 6 concluída |
| `08-relatorio-final.md` | Relatório técnico e parecer | Fase 6 concluída |
| `09-correcoes-etapa1-imposto.md` | Correção do imposto (QN-01) | Publicada (PR 93) |
| `10-correcoes-etapa2-textos.md` | Textos da Quina | Publicada (PR 94) |
| `11-correcoes-etapa3-compartilhados.md` | Textos e apresentação compartilhados | Publicada (PR 96) |
| `12-correcoes-etapa4-simulador.md` | Simulador, Conferidor e acúmulos | Publicada (PR 97) |
| `13-correcoes-etapa5-projecao.md` | Projeção do próximo concurso | Publicada (PR 98) |
| `14-correcoes-virada-e-chances.md` | Mega da Virada em 01/01 e chances da projeção | Publicada (PR 99) |
| `15-correcoes-etapa6-informativos.md` | Relatório, aposta múltipla e código sem uso | PR aberto |
| `04-validacao-dados.md` | Histórico contra a Caixa | Fase 3 pulada |

## Fase 1 — o que foi feito (22/12/2026)

- Página oficial da Caixa e regulamento (Portaria SEAE/ME 8.427/2022, arts.
  73 a 85) lidos, mais as normas anteriores de 2008 a 2021.
- Banco de produção (só SELECT): 7.192 concursos, 13/03/1994 a 21/12/2026,
  sem lacunas nem sorteios inválidos.
- Grade do volante confirmada: 8 linhas × 10 colunas (o banco está certo).
- Rateio, preço e imposto reconstruídos concurso a concurso desde 2009.
- Tabela de probabilidades da Caixa recalculada (44 células).
- Nenhuma alteração de código ou banco.

## Fase 2 — o que foi feito (22/12/2026)

- Ferramentas recalculadas de forma independente e comparadas com o código e
  com as funções SQL de produção (só SELECT).
- Reprovados: projeção (QN-03), simulador e Conferidor (QN-02, QN-04) e, desde
  a Fase 1, imposto (QN-01).
- Analisador, Equilíbrio, Destaques e fechamentos corretos para a Quina.
- Seis itens novos, QN-13 a QN-18, todos baixos ou informativos.
- Nenhuma alteração de código ou banco.

## Fase 4 — o que foi feito (22/12/2026)

- Suíte em `lib/auditoria/quina/`, com referência que não importa o código do
  site: 159 testes passando e 5 pendentes (`todo`).
- 24 dos 159 são `it.fails`: provam QN-01 a QN-04 e QN-14 a QN-16.
- Projeto inteiro: 809 testes passando. `tsc` e `eslint` sem erros.
- Nenhum problema novo. Nenhum código de produção alterado.

## Fase 5 — o que foi feito (22/12/2026)

- 15 telas de ferramentas, 13 tabelas, 18 páginas de resultado, calculadoras,
  calendário, comparador, imprensa, artigos, dicas e Quiz.
- Números das telas corretos; os erros são de texto. QN-05 a QN-09 confirmados
  e nove itens novos, QN-19 a QN-27 (2 médios, 7 baixos).
- Não verificado: telas com login ou Premium e o Ao vivo durante um sorteio.
- Nenhuma alteração de código ou banco.

## Fase 6 — o que foi feito (22/12/2026)

- Relatório final, classificação e plano de correção.
- Final: 1 crítico (QN-01), 3 altos, 5 médios, 14 baixos, 4 informativos.
- QN-01 provado de novo com a Mega-Sena; causa do QN-12 encontrada (MP 1.407/2026).
- Parecer: núcleo certo, modalidade **ainda não validada**.
- **Auditoria concluída.** Próximo passo: Etapa 1 do plano, após autorização.

## Pendências que atravessam fases

- Dezena 22 sem sair por 247 concursos (4737 a 4985): conferir com a Caixa.
- Preço da aposta antes de maio de 2009 (sem arrecadação no banco).
- Votação da MP 1.407/2026 no Congresso (repasse de 41,68%); o texto oficial já foi lido (`11`).
- 12 datas com mais de um concurso no banco (conferir com a Caixa).
- Manual de Produtos da Caixa (v23): o PDF abre, mas não foi lido.

## Como reproduzir

`supabase db query --linked -f <arquivo>.sql`, da raiz do repositório
principal. Os scripts Python recebem a saída de `export.sql`, que não vai
para o git. As saídas estão em `evidencias/fase1/saida-*.txt`.

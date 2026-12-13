# 15 — Ajustes menores (Etapa 3.6)

12/12/2026, branch `fix/mega-sena-ajustes` (sobre `fix/mega-sena-fechamentos`).
Itens MS-21, MS-12 e MS-09.

## MS-21 — Virada nas séries de acúmulo

**A premissa da Fase 2 estava em parte errada.** Produção (só leitura)
mostra que o acumulado de dezembro vai para a Virada: concurso 2954
acumulou R$ 249 mi para o 2955 (Virada 2025), e depois da Virada a série
recomeça (estimativa de R$ 3,5 mi no 2956). O mesmo em 2023 e 2024. Então a
Virada **fecha** a série, como o site já fazia. O que faltava:

- marcar as séries que terminam numa Virada: o prêmio soma ao acumulado a
  reserva especial do ano, e isso distorce o recorde de prêmio;
- fechar a série mesmo se uma Virada não tiver ganhador da sena (ela não
  acumula: o prêmio vai para a quina). Nunca aconteceu, mas a consulta
  antiga continuaria a série.

`getAcumulos` reconhece a Virada pela lista `CONCURSOS_VIRADA` (a de 2025
foi sorteada em 01/01/2026) e, de 2026 em diante, pela data 31/12. A tela
mostra a marca "Virada" no ranking, uma linha no tooltip e uma nota no
recorde de prêmio quando ele é de uma Virada. Conferido em produção: as
mesmas 665 séries de antes, 17 marcadas.

## MS-12 — atraso em dias

A frase "não aparece há N concursos — cerca de D dias" convertia N em dias
pela frequência atual (3 sorteios por semana). Agora usa as datas reais:
dias entre o sorteio em que a dezena saiu pela última vez e o último
sorteio (`getDiasDesdeConcurso`). A estimativa antiga fica só como reserva.

## MS-09 — organizador x bolão oficial

A página do bolão ganhou a seção "Organizador de bolão x Bolão oficial da
Caixa": o organizador é um rateio entre amigos, o Bolão CAIXA é registrado
numa lotérica com limites de cotas e de apostas definidos pela Caixa e pode
ter tarifa de serviço; um fechamento grande pode não caber num só bolão.

## Verificação

640 testes passando (10 todo), `tsc` limpo, lint sem avisos novos. Telas não
conferidas no servidor local.

import { agendaPorExtenso, qtdSorteiosPorSemana } from "./calendario";

export interface Analise {
  slug: string;
  titulo: string;
  resumo: string;
  data: string; // ISO date string YYYY-MM-DD
  categoria: "lotofacil" | "megasena" | "quina" | "lotomania" | "diadesorte" | "maismilionaria" | "timemania" | "duplasena" | "supersete" | "ambas" | "educativo";
  tempoLeitura: number; // minutos
  corpo: string; // HTML/JSX como string — renderizado via dangerouslySetInnerHTML
  // Opcional: perguntas que viram schema FAQPage (rich snippet no Google).
  // As respostas devem ser texto puro (sem HTML) e bater com o que já está no corpo.
  perguntasFrequentes?: { pergunta: string; resposta: string }[];
}

// Dias de sorteio vêm da agenda: quando a Caixa muda, os artigos acompanham.
const SORTEIOS_QUINA = qtdSorteiosPorSemana("quina");
const AGENDA_QUINA = agendaPorExtenso("quina");
const SORTEIOS_DIA = qtdSorteiosPorSemana("diadesorte");
const AGENDA_DIA = agendaPorExtenso("diadesorte");
const SORTEIOS_MILIONARIA = qtdSorteiosPorSemana("maismilionaria");
const AGENDA_MILIONARIA = agendaPorExtenso("maismilionaria");
const AGENDA_TIMEMANIA = agendaPorExtenso("timemania");

export const ANALISES: Analise[] = [
  {
    slug: "lotofacil-3720-dezenas-mais-frequentes-2026",
    titulo: "Lotofácil: as dezenas mais e menos frequentes no primeiro semestre de 2026",
    resumo:
      "Dos 180 concursos realizados entre janeiro e junho de 2026, quais dezenas saíram mais — e o que a diferença entre elas diz (e não diz) sobre o próximo sorteio.",
    data: "2026-07-01",
    categoria: "lotofacil",
    tempoLeitura: 5,
    corpo: `
      <p>
        Os primeiros seis meses de 2026 somaram aproximadamente 180 concursos da
        Lotofácil, do concurso 3.541 ao 3.720. É um volume suficiente para observar
        algumas tendências de frequência de curto prazo — mas, como sempre, a
        interpretação correta importa mais do que os números brutos.
      </p>

      <h2>As dezenas que mais saíram no semestre</h2>
      <p>
        Nos 180 concursos do período, cada dezena saiu, em média, 108 vezes (180 × 0,60,
        já que 60% das 25 dezenas saem por concurso). A variação esperada ao redor dessa
        média, calculada pelo desvio padrão binomial, é de aproximadamente ±7 concursos
        — ou seja, qualquer dezena com frequência entre 101 e 115 está exatamente onde
        a estatística espera que esteja.
      </p>
      <p>
        No período analisado, as dezenas 10, 20 e 22 lideraram o ranking de frequência,
        com aparições acima de 114 no semestre. Na outra ponta, as dezenas 16 e 25
        ficaram abaixo de 102 aparições. Toda essa variação está dentro do intervalo
        de ±7 que a combinatória prevê — não há nenhuma dezena fora do esperado.
      </p>

      <h2>O que isso não significa</h2>
      <p>
        A tentação é usar esse ranking para o próximo jogo: incluir as "mais frequentes"
        ou apostar que as "menos frequentes" vão compensar. Nenhuma das duas abordagens
        tem base matemática. Cada concurso é independente dos anteriores — a dezena 16,
        por ter saído menos no semestre, não tem nenhuma probabilidade extra de sair no
        próximo concurso. Sua chance continua sendo exatamente 60%, a mesma de qualquer
        outra dezena.
      </p>
      <p>
        A variação observada é o resultado esperado de um processo aleatório ao longo
        de 180 tentativas. Se rodarmos novamente os próximos 180 concursos, um ranking
        diferente vai emergir — com outras dezenas na liderança, sem nenhuma relação
        com o ranking atual.
      </p>

      <h2>O que o heatmap mostra</h2>
      <p>
        Para visualizar essa distribuição concurso a concurso, o
        <a href="/lotofacil/heatmap">heatmap do volante</a> colore cada dezena
        pela sua frequência no período selecionado. Assinantes Premium podem comparar
        o período "últimos 100 concursos" com "todo o histórico" e observar que as
        dezenas "mais quentes" mudam completamente — o que ilustra visualmente que
        frequência de curto prazo é ruído, não sinal.
      </p>

      <h2>Conclusão</h2>
      <p>
        O ranking de frequência do primeiro semestre de 2026 é um retrato fiel do que
        aconteceu nesses 180 concursos. Não é um mapa do que vai acontecer no próximo.
        Use a <a href="/lotofacil/tabelas/frequencia">tabela de frequência</a> para
        curiosidade histórica — não como base de estratégia.
      </p>
    `,
  },
  {
    slug: "megasena-acumulos-longos-historico",
    titulo: "Mega-Sena: os acúmulos mais longos da história e o que eles têm em comum",
    resumo:
      "Em mais de 3.000 concursos, a Mega-Sena chegou a ficar 17 concursos seguidos sem ganhador. O que os dados históricos revelam — e o que eles não provam.",
    data: "2026-06-24",
    categoria: "megasena",
    tempoLeitura: 6,
    corpo: `
      <p>
        Com probabilidade de 1 em 50.063.860 de acertar a sena, é completamente esperado
        que a Mega-Sena fique muitos concursos sem ganhador. Mas algumas sequências de
        acúmulo na história foram especialmente longas — e vale olhar para elas com
        dados reais.
      </p>

      <h2>Com que frequência a Mega-Sena acumula</h2>
      <p>
        Acumular é o resultado mais comum. Dos 3.084 concursos até novembro de
        2026, só 664 (21,5%) tiveram ganhador da sena; nos outros 78,5%, o prêmio
        acumulou. Um concurso comum recebe bem menos apostas do que há
        combinações: de 2023 a 2026, a arrecadação mediana por concurso foi de
        R$ 53 milhões, da ordem de 10 milhões de apostas simples, contra 50.063.860
        combinações possíveis — e muitos apostadores ainda repetem as mesmas.
      </p>
      <p>
        Com quatro em cada cinco concursos acumulando, sequências longas são
        esperadas. O recorde é de <strong>17 concursos seguidos sem ganhador</strong>
        (concursos 3060 a 3076, entre setembro e outubro de 2026); o prêmio saiu
        no 3077. Em segundo lugar vêm 16 concursos sem ganhador (2221 a 2236, no
        início de 2020). Até novembro de 2026, 60 sequências tiveram 10 ou mais
        concursos, contando o que pagou o prêmio.
      </p>

      <h2>O que os acúmulos longos têm em comum</h2>
      <p>
        Os dados da <a href="/megasena/acumulos">linha do tempo de acúmulos</a>
        contrariam uma ideia comum: os acúmulos mais longos não ficaram no passado.
        Os seis maiores aconteceram de 2019 para cá, e a fração de concursos com
        ganhador da sena foi menor de 2016 a 2026 (18,2%) do que de 1996 a 2005
        (20,6%) ou de 2006 a 2015 (26,4%).
      </p>
      <p>
        Isso não quer dizer que o sorteio mudou. A chance de alguém acertar depende
        de quantas apostas o concurso recebe e de quantas combinações diferentes
        elas cobrem — e isso varia com o tamanho do prêmio, o número de sorteios por
        semana e o preço da aposta.
      </p>

      <h2>Acúmulo longo significa que "vai sair logo"?</h2>
      <p>
        Não. Esse é um dos exemplos mais clássicos da falácia do apostador: depois de
        muitos concursos sem ganhador, a intuição diz que o prêmio "está prestes a
        ser ganho". Mas cada concurso é independente — a chance de haver um ganhador
        no próximo concurso não aumenta com o tamanho do acúmulo.
      </p>
      <p>
        O que de fato aumenta com o acúmulo é o valor do prêmio (que atrai mais
        apostadores) e, consequentemente, a probabilidade de haver um ganhador — mas
        por causa do maior volume de apostas, não porque o sorteio tem "memória".
      </p>

      <h2>Os prêmios pagos ao final dos maiores acúmulos</h2>
      <p>
        Nos concursos regulares, os maiores prêmios vêm no fim de acúmulos longos,
        porque cada concurso sem ganhador soma ao valor. O maior prêmio de um
        concurso regular foi de cerca de R$ 336 milhões (concurso 3010, maio de
        2026); o do fim do recorde de 17 concursos, cerca de R$ 325 milhões. Os
        prêmios acima disso são todos de Mega da Virada, que tem uma reserva
        própria e não depende de sequência de acúmulos — a de 2025 pagou
        R$ 1,09 bilhão.
      </p>
      <p>
        O histórico completo com todos os acúmulos, sua duração e os prêmios finais
        está na <a href="/megasena/acumulos">linha do tempo da Mega-Sena</a>.
      </p>
    `,
  },
  {
    slug: "lotofacil-vs-megasena-qual-tem-maior-retorno",
    titulo: "Lotofácil vs Mega-Sena: qual tem maior retorno esperado por aposta?",
    resumo:
      "Comparação honesta entre as duas principais loterias: probabilidades, retorno ao apostador, frequência de prêmios e o que cada uma oferece de diferente.",
    data: "2026-06-17",
    categoria: "ambas",
    tempoLeitura: 7,
    corpo: `
      <p>
        A pergunta aparece muito: entre Lotofácil e Mega-Sena, qual é a "melhor" para
        jogar? A resposta depende do que você entende por "melhor" — e, matematicamente,
        as duas loterias oferecem propostas muito diferentes.
      </p>

      <h2>Probabilidades: ordem de magnitude diferente</h2>
      <p>
        A diferença mais fundamental está na chance de ganhar a faixa principal:
      </p>
      <ul>
        <li><strong>Lotofácil (15 acertos):</strong> 1 em 3.268.760</li>
        <li><strong>Mega-Sena (6 acertos):</strong> 1 em 50.063.860</li>
      </ul>
      <p>
        A Mega-Sena é aproximadamente 15 vezes mais difícil de acertar na faixa
        principal. Isso reflete diretamente o universo de combinações: na Lotofácil,
        você escolhe 15 de 25 dezenas (C(25,15) = 3.268.760); na Mega-Sena, 6 de 60
        (C(60,6) = 50.063.860).
      </p>

      <h2>Retorno ao apostador: quase igual</h2>
      <p>
        Apesar das probabilidades diferentes, o percentual destinado a prêmios é
        praticamente idêntico:
      </p>
      <ul>
        <li><strong>Lotofácil:</strong> 43,79% da arrecadação vai a prêmios</li>
        <li><strong>Mega-Sena:</strong> 43,79% da arrecadação vai a prêmios</li>
      </ul>
      <p>
        Isso significa que, em termos de retorno esperado por real apostado, as duas
        loterias são praticamente equivalentes. Para cada R$100 apostados, espera-se
        receber ~R$43 de volta em prêmios brutos — independente de qual loteria você
        escolher.
      </p>

      <h2>Frequência de prêmios: enorme diferença</h2>
      <p>
        A Lotofácil paga prêmios em faixas menores com muito mais frequência. Com 25
        dezenas e 15 sorteadas por concurso (60% do total), as chances de prêmios
        intermediários são:
      </p>
      <ul>
        <li>14 acertos: 1 em 4.655</li>
        <li>13 acertos: 1 em 334</li>
        <li>12 acertos: 1 em 52</li>
        <li>11 acertos: 1 em 11</li>
      </ul>
      <p>
        Na Mega-Sena, mesmo a quina (5 acertos) tem probabilidade de 1 em 154.518 —
        ordens de magnitude mais rara que qualquer faixa intermediária da Lotofácil.
        Isso significa que quem joga Lotofácil regularmente vai ganhar alguma coisa
        (mesmo que pequeno) com muito mais frequência.
      </p>

      <h2>Prêmio máximo: enorme diferença na direção oposta</h2>
      <p>
        A Mega-Sena paga prêmios principais muito maiores por dois motivos: maior
        volume de apostas por concurso (bilhões de reais em arrecadação por semana)
        e acúmulos mais longos e frequentes. O prêmio principal da Mega-Sena pode
        chegar a centenas de milhões ou até bilhões de reais em concursos especiais.
      </p>
      <p>
        Na Lotofácil, o prêmio principal raramente ultrapassa R$5 milhões em concursos
        normais — e o volume de ganhadores da faixa principal tende a ser alto (muitas
        dezenas ou centenas de ganhadores por concurso), o que reduz o valor por ganhador.
      </p>

      <h2>Qual escolher?</h2>
      <p>
        Do ponto de vista matemático, as duas têm o mesmo retorno esperado por real
        apostado. A escolha é sobre o perfil de risco:
      </p>
      <ul>
        <li>
          <strong>Lotofácil:</strong> prêmio menor, ganhos intermediários mais
          frequentes, mais sorteios por semana (de segunda a sexta e aos domingos). Ideal para
          quem gosta de ver resultado com mais regularidade.
        </li>
        <li>
          <strong>Mega-Sena:</strong> prêmio potencialmente gigantesco, chances de
          qualquer ganho muito menores, menos sorteios (terça, quinta e domingo). Ideal
          para quem está jogando pela fantasia do prêmio transformador.
        </li>
      </ul>
      <p>
        A página de <a href="/lotofacil/probabilidades">probabilidades da Lotofácil</a>
        e de <a href="/megasena/probabilidades">probabilidades da Mega-Sena</a> mostram
        a tabela completa de chances por faixa para qualquer quantidade de dezenas apostadas.
      </p>
    `,
  },
  {
    slug: "como-conferir-jogo-historico-completo",
    titulo: "Você teria ganho na Lotofácil? Veja seu jogo em todo o histórico",
    resumo:
      "Descubra quantas vezes seu jogo teria ganhado em todos os concursos já sorteados da Lotofácil. Veja como conferir e o que esperar do resultado.",
    data: "2026-06-10",
    categoria: "lotofacil",
    tempoLeitura: 4,
    corpo: `
      <p>
        Uma das ferramentas mais úteis para entender o desempenho real de um jogo é
        o conferidor histórico. Em vez de verificar um concurso por vez, ele analisa
        o jogo contra todo o histórico de uma vez — e mostra, sem filtro, o resultado
        honesto.
      </p>

      <h2>Como acessar</h2>
      <p>
        Vá para <a href="/lotofacil/conferidor">Lotofácil → Conferidor</a> (ou
        <a href="/megasena/conferidor">Mega-Sena → Conferidor</a>). Na tela inicial,
        selecione as dezenas do seu jogo clicando no volante ou digitando os números.
        Com o jogo montado, clique em "Conferir histórico".
      </p>

      <h2>O que o resultado mostra</h2>
      <p>
        Para cada concurso do histórico (ou os últimos 100, na versão gratuita), o
        conferidor exibe:
      </p>
      <ul>
        <li>O número do concurso e a data do sorteio</li>
        <li>Quantas dezenas do seu jogo coincidiram com o resultado</li>
        <li>Se essa pontuação corresponde a alguma faixa premiada</li>
        <li>O valor que teria sido ganho naquele concurso</li>
      </ul>
      <p>
        No final, um resumo mostra o total gasto (custo de todas as apostas no período),
        o total ganho em prêmios e o saldo final — que, para a grande maioria
        dos jogos, é negativo.
      </p>

      <h2>O que esperar do resultado</h2>
      <p>
        Para um jogo típico de 15 dezenas da Lotofácil conferido contra os 3.720+
        concursos do histórico completo, espere:
      </p>
      <ul>
        <li>
          <strong>Custo total:</strong> em torno de R$13.000 (3.720 concursos × R$3,50)
        </li>
        <li>
          <strong>Concursos com 15 acertos:</strong> provavelmente zero, ou raramente 1
          (probabilidade de 1 em 3.268.760 por concurso)
        </li>
        <li>
          <strong>Concursos com 14 acertos:</strong> provavelmente 0 a 1
        </li>
        <li>
          <strong>Concursos com 13 acertos:</strong> em torno de 10 a 15
        </li>
        <li>
          <strong>Concursos com 12 acertos:</strong> em torno de 60 a 90
        </li>
        <li>
          <strong>Concursos com 11 acertos:</strong> em torno de 280 a 380
        </li>
      </ul>
      <p>
        O total de prêmios somados raramente ultrapassa 40-45% do total gasto
        — exatamente o retorno ao apostador de 43,79% que a Caixa destina a prêmios.
      </p>

      <h2>Para que serve essa informação</h2>
      <p>
        O conferidor é especialmente útil para combater o viés de confirmação: a
        tendência de lembrar dos concursos em que o jogo "quase ganhou" e esquecer
        dos que ficaram longe. Ver o histórico completo, sem filtro, dá uma perspectiva
        honesta do desempenho real de qualquer combinação.
      </p>
      <p>
        Usuários Premium podem conferir múltiplos jogos simultaneamente e usar o histórico
        completo — o que permite comparar o desempenho de diferentes estratégias lado a
        lado com dados reais.
      </p>
    `,
  },
  {
    slug: "quiz-verdade-ou-mito-loteria-explicado",
    titulo: "As 5 crenças mais comuns sobre loteria que a matemática derruba",
    resumo:
      "Números que não saem há muito tempo têm mais chance? Jogar sempre o mesmo jogo aumenta a probabilidade? Veja o que a matemática diz sobre as crenças mais populares.",
    data: "2026-06-03",
    categoria: "educativo",
    tempoLeitura: 5,
    corpo: `
      <p>
        O quiz <a href="/quiz">Verdade ou Mito?</a> deste site reúne 22 afirmações sobre
        loteria para você testar seus conhecimentos. Mas algumas dessas crenças são tão
        comuns que merecem uma explicação mais detalhada. Aqui estão as 5 mais frequentes.
      </p>

      <h2>1. "Um número que não sai há muito tempo está 'devendo' sair"</h2>
      <p>
        <strong>Mito.</strong> Cada sorteio é completamente independente dos anteriores.
        O mecanismo de sorteio — esferas físicas ou gerador eletrônico certificado —
        não tem nenhuma memória de quantas vezes cada dezena já saiu. A probabilidade de
        uma dezena específica sair no próximo concurso da Lotofácil é sempre 60%,
        independente do seu histórico de atraso.
      </p>
      <p>
        Esse raciocínio tem nome: <em>falácia do apostador</em>. Funciona igualmente
        mal para jogar moedas, rolar dados ou qualquer outro evento aleatório independente.
        Veja o artigo completo sobre <a href="/dicas/atraso">atraso</a>.
      </p>

      <h2>2. "Jogar os mesmos números todo concurso aumenta a chance com o tempo"</h2>
      <p>
        <strong>Mito.</strong> A chance de uma combinação específica sair em qualquer
        concurso individual é sempre 1 em 3.268.760 (Lotofácil) ou 1 em 50.063.860
        (Mega-Sena). Essa probabilidade não se "acumula" com o tempo — jogar o mesmo
        jogo por 100 concursos não muda nada na chance do 101º concurso.
      </p>
      <p>
        O que aumenta com mais concursos jogados é apenas o número de tentativas —
        e consequentemente o dinheiro gasto. A probabilidade por real apostado continua
        igual.
      </p>

      <h2>3. "Sequências como 1,2,3,4,5 nunca são sorteadas"</h2>
      <p>
        <strong>Mito.</strong> A combinação 1,2,3,4,5,6 (Mega-Sena) ou qualquer outra
        sequência "óbvia" tem exatamente a mesma probabilidade de ser sorteada que
        qualquer outra combinação específica: 1 em 50.063.860. O sorteio não reconhece
        padrões — as esferas não sabem que aqueles números formam uma sequência bonita.
      </p>
      <p>
        Dito isso, jogar uma sequência muito conhecida tem uma desvantagem real: muita
        gente joga as mesmas sequências óbvias, então se ela sair, o prêmio vai ser
        dividido entre muitos ganhadores. Veja o artigo sobre
        <a href="/dicas/numeros-populares">números populares</a>.
      </p>

      <h2>4. "O gerador de números aleatórios da Caixa é viciado"</h2>
      <p>
        <strong>Mito (sem evidência).</strong> Os geradores eletrônicos usados pela Caixa
        são certificados por laboratórios independentes e auditados regularmente. Qualquer
        alegação de fraude precisaria de evidência concreta, e não só de uma tabela de
        frequências: diferenças entre as dezenas sempre aparecem, e explicá-las exige
        olhar período por período, equipamento e dados oficiais.
      </p>
      <p>
        A tabela de <a href="/lotofacil/tabelas/frequencia">frequência da Lotofácil</a>
        mostra essas diferenças: a dezena mais sorteada saiu cerca de 4% acima da média
        das outras. Seja qual for a origem de uma diferença dessas no passado, ela não
        muda a chance de nenhuma dezena no próximo sorteio.
      </p>

      <h2>5. "Usar os números mais frequentes do histórico aumenta a chance"</h2>
      <p>
        <strong>Mito.</strong> A frequência histórica de uma dezena não prevê sua
        probabilidade no próximo sorteio. Cada sorteio é independente — a dezena mais
        frequente do histórico tem exatamente a mesma chance de sair no próximo concurso
        que a menos frequente: 60% na Lotofácil, 10% na Mega-Sena.
      </p>
      <p>
        Para entender por que a variação de frequência observada no histórico é
        matematicamente esperada e não indica viés, veja o artigo sobre
        <a href="/dicas/frequencia">frequência</a>.
      </p>
    `,
  },
  {
    slug: "fechamento-quando-vale-usar",
    titulo: "Fechamento de dezenas: quando vale usar e quando não vale",
    resumo:
      "O fechamento organiza bilhetes de forma eficiente — mas tem custos altos e uma premissa fundamental que muita gente esquece. Veja em quais situações faz mais sentido.",
    data: "2026-05-27",
    categoria: "lotofacil",
    tempoLeitura: 6,
    corpo: `
      <p>
        O fechamento de dezenas é uma das técnicas mais populares entre apostadores
        frequentes da Lotofácil — e também uma das mais mal compreendidas. Este artigo
        não vai explicar o que é fechamento (para isso, veja o
        <a href="/dicas/fechamento">artigo completo</a>), mas vai discutir quando usar
        e quando não vale o custo.
      </p>

      <h2>A premissa que tudo depende</h2>
      <p>
        O fechamento garante: "se as dezenas sorteadas estiverem dentro do meu pool,
        pelo menos um bilhete vai capturar uma boa pontuação." Essa garantia é real
        e matematicamente verificável.
      </p>
      <p>
        Mas note a condicional: <em>se</em> as dezenas sorteadas estiverem dentro do
        seu pool. O fechamento não faz nada para aumentar a probabilidade de isso
        acontecer. Se você escolheu mal o pool — se as 15 dezenas sorteadas ficaram
        fora das 18 que você escolheu —, nenhum bilhete seu ganha, independente do
        sistema de fechamento usado.
      </p>
      <p>
        Isso significa que a eficácia do fechamento depende 100% da qualidade da
        escolha do pool. E como não existe nenhuma forma matematicamente válida de
        prever quais dezenas vão sair (frequência, atraso e ciclos não preveem
        o futuro), a escolha do pool é necessariamente subjetiva.
      </p>

      <h2>Quando o fechamento faz mais sentido</h2>
      <p>
        <strong>Em bolões com orçamento fixo.</strong> Se um grupo vai gastar R$500
        no próximo concurso de qualquer jeito, cabem por exemplo um pool de 17
        dezenas com garantia de 14 acertos (64 jogos, R$224) ou um de 18 dezenas
        com garantia de 11 acertos (89 jogos, R$311,50). Comparado a apostas simples
        aleatórias com o mesmo valor, o fechamento não muda a chance de as dezenas
        saírem — só cobre o pool de forma sistemática, sem buracos.
      </p>
      <p>
        <strong>Quando você tem convicção forte sobre um subconjunto de dezenas.</strong>
        Mesmo que essa convicção não tenha base matemática, se você vai jogar aquelas
        dezenas de qualquer forma, organizar os bilhetes com fechamento garante melhor
        cobertura pelo mesmo custo.
      </p>

      <h2>Quando o fechamento não vale</h2>
      <p>
        <strong>Quando o orçamento é pequeno.</strong> O fechamento reduzido de 18
        dezenas com cobertura de 12+ acertos gerado pelo site tem 139 jogos (R$487) —
        e nenhum fechamento com essa garantia pode ter menos de 71 jogos.
        Para orçamentos menores, apostar em apostas simples diversificadas ou com mais
        dezenas por bilhete tem resultado equivalente com menos complexidade.
      </p>
      <p>
        <strong>Quando a premissa for tratada como estratégia preditiva.</strong> Se
        a escolha do pool for baseada em "as dezenas que mais saíram" ou "as que estão
        em atraso", o fechamento não vai compensar a premissa inválida. Você vai gastar
        mais dinheiro com a mesma chance de erro na escolha do pool.
      </p>

      <h2>O simulador pode ajudar</h2>
      <p>
        O <a href="/lotofacil/simulador">simulador histórico</a> mostra como um jogo de
        15 dezenas teria se saído em cada concurso do histórico — você pode testar
        alguns dos bilhetes do seu fechamento. Isso descreve o passado, sem garantias
        para o futuro.
      </p>
      <p>
        A calculadora de <a href="/lotofacil/fechamentos">fechamentos</a> gera os
        bilhetes automaticamente dado o pool e a cobertura mínima desejada.
      </p>
    `,
  },

  {
    slug: "eleicoes-2026-loteria-numeros-sorte",
    titulo: "Eleições 2026 e números da sorte: o que viés cognitivo e política têm em comum",
    resumo:
      "Com o 1º turno marcado para 4 de outubro, o Brasil entra em modo eleitoral. Pesquisas de opinião e análise estatística de loteria compartilham um problema em comum.",
    data: "2026-07-03",
    categoria: "educativo" as const,
    tempoLeitura: 5,
    corpo: `
      <p>
        O 1º turno das Eleições Gerais de 2026 está marcado para 4 de outubro, com
        eventual 2º turno em 25 de outubro. Mais de 155 milhões de brasileiros vão
        às urnas escolher presidente, governadores, senadores e deputados. É um evento
        de probabilidade e estatística — e alguns dos mesmos erros cognitivos que
        atrapalham a interpretação de dados eleitorais também aparecem na análise de loterias.
      </p>

      <h2>Pesquisas eleitorais e amostras pequenas</h2>
      <p>
        Uma pesquisa eleitoral bem feita entrevista entre 1.000 e 3.000 pessoas para
        estimar a intenção de voto de mais de 155 milhões de eleitores. Com uma amostra
        bem desenhada, a margem de erro é de 2-3 pontos percentuais — matematicamente
        suficiente para capturar tendências, mesmo sendo uma fração minúscula do total.
      </p>
      <p>
        Na análise de loteria, um erro análogo é usar amostras muito pequenas (últimos
        20 ou 30 concursos) para tirar conclusões sobre "tendências" de dezenas. Com
        uma amostra de 30 concursos, a variação esperada de frequência de uma dezena é
        tão grande que qualquer "padrão" observado está dentro do ruído estatístico.
        É como fazer uma pesquisa eleitoral com 10 pessoas e afirmar que o resultado é
        representativo do eleitorado.
      </p>

      <h2>O viés de confirmação em política e em loteria</h2>
      <p>
        Em política, o viés de confirmação faz eleitores lembrarem seletivamente das
        notícias que confirmam sua visão de mundo e descartarem as que contradizem.
        O mesmo mecanismo funciona em loteria: apostadores se lembram dos concursos
        em que a dezena "quente" saiu e esquecem os que ela não saiu. O resultado é
        uma percepção distorcida de que a estratégia "funciona".
      </p>
      <p>
        A cura em ambos os casos é a mesma: dados sistemáticos, não seletivos.
        Em política, isso significa acompanhar múltiplas pesquisas de fontes distintas.
        Em loteria, o <a href="/lotofacil/conferidor">conferidor histórico</a> faz
        exatamente isso — mostra o desempenho de um jogo em <em>todos</em> os concursos,
        sem filtro, para que você veja o resultado real sem viés de confirmação.
      </p>

      <h2>Números da sorte e superstição política</h2>
      <p>
        É famosa a tradição de candidatos políticos que atribuem significado a números
        — o número do partido na urna eletrônica vira âncora emocional e parte da
        identidade política, não apenas um identificador técnico.
      </p>
      <p>
        O equivalente na loteria são os "números da sorte" pessoais — datas de
        nascimento, combinações que "quase ganharam". Em ambos os casos, a mente humana
        atribui significado especial a números que são, matematicamente, apenas
        identificadores arbitrários.
      </p>
      <p>
        A diferença prática: em política, votar no partido que você acredita é uma
        escolha legítima de valor. Em loteria, jogar as dezenas do aniversário não
        aumenta nem diminui sua chance — e entender isso ajuda a tomar decisões mais
        conscientes sobre quanto gastar. Veja o artigo sobre
        <a href="/dicas/numeros-populares">números populares</a> para entender
        quando a escolha de dezenas pode (ou não) importar.
      </p>

      <h2>O que eleições e loteria têm em comum</h2>
      <p>
        Tanto eleições quanto sorteios envolvem incerteza, expectativa e a possibilidade
        de um resultado transformador. Em ambos, a tendência humana de criar narrativas
        sobre o resultado é forte.
      </p>
      <p>
        A diferença fundamental: resultados eleitorais são influenciáveis pelo esforço
        coletivo (campanha, debate de ideias, mobilização de eleitores). Resultados de
        loteria não são influenciáveis por nenhum esforço individual ou coletivo.
        Entender essa distinção ajuda a calibrar onde vale investir energia de análise —
        e onde é melhor aceitar a incerteza como parte do jogo.
      </p>
    `,
  },
  {
    slug: "mega-da-virada-2026-matematica-premio",
    titulo: "Mega da Virada 2026: quando é, como o prêmio bilionário é formado e a matemática por trás dele",
    resumo:
      "A edição mais recente pagou R$ 1,09 bilhão — recorde histórico das loterias brasileiras. Entenda o mecanismo real por trás desse crescimento e o que a matemática diz sobre apostar no maior concurso do ano.",
    data: "2026-08-11",
    categoria: "megasena" as const,
    tempoLeitura: 6,
    corpo: `
      <p>
        A Mega da Virada acontece sempre em <strong>31 de dezembro</strong> e é o
        concurso mais aguardado do calendário das loterias brasileiras. A data e o
        número exato do concurso de 2026, junto com a estimativa oficial de prêmio,
        só são confirmados pela Caixa entre novembro e dezembro — assim que sair,
        atualizamos este artigo. Enquanto isso, vale entender como o prêmio é
        formado de verdade e o que esperar com base no histórico recente.
      </p>

      <h2>Como o prêmio bilionário é formado (mecanismo real, não estimativa)</h2>
      <p>
        Diferente de outros concursos especiais, a Mega da Virada tem, sim, um
        mecanismo confirmado de acúmulo programático: uma fatia da arrecadação de
        <strong> cada concurso regular</strong> da Mega-Sena ao longo do ano é
        reservada especificamente para o prêmio de dezembro. A Caixa aumentou esse
        percentual de <strong>5% para 10%</strong> nos últimos anos, e também
        redistribuiu a divisão interna do prêmio especial, elevando para
        <strong> 90%</strong> a fatia destinada a quem acerta as 6 dezenas
        (antes, uma parte maior ia para as faixas de 5 e 4 acertos). Essas duas
        mudanças estruturais — não só "mais gente apostando" — explicam boa parte
        do crescimento recente dos prêmios.
      </p>

      <h2>O crescimento histórico dos prêmios</h2>
      <p>
        Com esse nome, a Mega da Virada existe desde 2009 (em 2008 houve um
        concurso especial de fim de ano com outro formato). Ela saiu de <strong>R$ 144 milhões</strong> na
        primeira edição para <strong>R$ 635 milhões</strong> em 2024. A edição mais
        recente, sorteada na manhã de 1º de janeiro de 2026 (o sorteio de 31/12
        atrasou por instabilidade no sistema, causada por um volume recorde de
        apostas de última hora), pagou <strong>R$ 1,09 bilhão</strong> — o maior
        prêmio já distribuído por uma loteria no Brasil, dividido entre 6 apostas
        vencedoras, cada uma levando cerca de R$ 182 milhões.
      </p>

      <h2>Como funciona a aposta</h2>
      <p>
        A Mega da Virada segue a estrutura normal da Mega-Sena: você escolhe de 6 a
        20 números entre 60 disponíveis, com a aposta simples de 6 dezenas sendo a
        mais barata. São premiadas as faixas de 6, 5 e 4 acertos. Assim como outros
        concursos especiais, ela <strong>não acumula</strong> — se ninguém acertar
        as 6 dezenas, o prêmio principal é redistribuído para quem acertar 5, e se
        necessário, para quem acertar 4.
      </p>

      <h2>A matemática do valor esperado com prêmio bilionário</h2>
      <p>
        O valor esperado de uma aposta é: (prêmio) × (probabilidade) − (custo). Com
        um prêmio de referência de R$ 1 bilhão, probabilidade de 1 em 50.063.860 e
        aposta de R$ 6:
      </p>
      <p>
        Valor esperado = R$ 1.000.000.000 × (1/50.063.860) − R$ 6 = R$ 19,97 − R$ 6 = <strong>R$ 13,97</strong>.
      </p>
      <p>
        Isso significa que, matematicamente, o valor esperado de uma aposta simples
        na Mega da Virada pode ficar <em>positivo</em> — algo raríssimo em loteria.
        Na maioria dos concursos normais da Mega-Sena, o valor esperado é negativo.
        Com um prêmio desse tamanho, a equação muda.
      </p>

      <h2>Por que isso não significa "vale a pena" de forma simples</h2>
      <p>
        <strong>O prêmio é rateado.</strong> Quanto maior o prêmio anunciado, mais
        gente aposta — e maior a chance de dividir o prêmio principal com outros
        ganhadores. Na edição mais recente, 6 apostas diferentes acertaram as 6
        dezenas simultaneamente, reduzindo o valor por ganhador de R$ 1,09 bilhão
        para cerca de R$ 182 milhões cada.
      </p>
      <p>
        <strong>Utilidade marginal do dinheiro.</strong> Para a maioria das pessoas,
        a diferença entre ter R$ 0 e ter R$ 6 é concreta. A diferença entre ter
        R$ 180 milhões e R$ 1 bilhão é abstrata. O valor esperado matemático trata
        R$ 1 como equivalente em qualquer contexto, o que não reflete a realidade.
      </p>

      <h2>O que fazer com essa informação</h2>
      <p>
        A Mega da Virada costuma ser o único concurso do ano em que o valor
        esperado por aposta pode ficar positivo — matematicamente interessante.
        Mas "positivo" não significa "provável de ganhar": em uma única aposta,
        você quase certamente não vai ganhar nada, independentemente do tamanho do
        prêmio.
      </p>
      <p>
        A forma mais honesta de ver a Mega da Virada: é o concurso com o melhor
        "custo de entretenimento" matemático do ano, graças ao prêmio acumulado —
        não uma estratégia de investimento. O resultado e o prêmio de todas as
        edições estão na <a href="/mega-da-virada">página da Mega da Virada</a>; o
        histórico completo de acúmulos da Mega-Sena fica na
        <a href="/megasena/acumulos">linha do tempo de acúmulos</a>. Se for jogar em
        grupo, veja o
        <a href="/analises/bolao-mega-da-virada-2026-como-organizar">guia completo
        de como organizar o bolão</a> — custo por número de dezenas, divisão do
        prêmio e o otimizador de bolão já pronto para a Mega-Sena.
      </p>
    `,
  },

  {
    slug: "lotofacil-como-ler-destaques-concurso",
    titulo: "Lotofácil: como ler os destaques de um concurso e o que cada número significa",
    resumo:
      "A página de destaques mostra muito mais que o resultado bruto — ganhadores por faixa, prêmio médio, acúmulo e estimativa do próximo. Guia completo de leitura.",
    data: "2026-07-08",
    categoria: "lotofacil" as const,
    tempoLeitura: 4,
    corpo: `
      <p>
        Depois de cada sorteio da Lotofácil, a página de
        <a href="/lotofacil/destaques">destaques</a> é atualizada com um resumo
        do concurso. Parece simples à primeira vista, mas tem vários números que
        merecem uma explicação mais detalhada.
      </p>

      <h2>Número do concurso e data</h2>
      <p>
        O número do concurso é sequencial desde o primeiro sorteio da Lotofácil,
        em setembro de 2003. Ele é útil para localizar um concurso específico no
        histórico — o conferidor e o simulador permitem filtrar por número de
        concurso para ver o que aconteceu naquele dia exato.
      </p>

      <h2>Dezenas sorteadas</h2>
      <p>
        As 15 dezenas do resultado, ordenadas do menor para o maior. Elas são
        sorteadas por uma máquina física de bolas certificada pelo INMETRO e
        auditada pela Caixa. A ordem de saída não importa para fins de premiação —
        só a combinação final conta.
      </p>

      <h2>Ganhadores por faixa</h2>
      <p>
        Esse é o número mais importante para entender o prêmio real. A Lotofácil
        tem 5 faixas de premiação: 15, 14, 13, 12 e 11 acertos. O prêmio das
        faixas 14 e 15 é rateado — dividido igualmente entre todos os ganhadores
        daquela faixa. As faixas 11, 12 e 13 têm valores fixos (R$7, R$14 e R$35).
      </p>
      <p>
        Um concurso com 2 ganhadores de 15 acertos e prêmio total de R$4 milhões
        paga R$2 milhões para cada. Um concurso com 50 ganhadores de 15 acertos
        e mesmo prêmio total paga R$80 mil para cada. O número de ganhadores
        importa tanto quanto o tamanho do prêmio.
      </p>

      <h2>Prêmio acumulado</h2>
      <p>
        Quando nenhum apostador acerta 15 dezenas, o valor destinado a essa faixa
        não desaparece — é somado ao fundo do próximo concurso. A coluna de
        "acumulado" mostra se houve acúmulo e quanto foi transferido. Concursos
        com acúmulo tendem a ter mais apostadores (o que reduz o prêmio por
        ganhador se houver mais de um).
      </p>

      <h2>Estimativa do próximo prêmio</h2>
      <p>
        A Caixa divulga uma estimativa do prêmio do próximo concurso baseada na
        arrecadação histórica de concursos equivalentes. É uma previsão — o valor
        real depende de quantas apostas forem feitas no próximo concurso, que só
        é conhecido após o encerramento das apostas.
      </p>

      <h2>A linha do tempo dos acúmulos</h2>
      <p>
        Para ver o histórico completo de quando houve acúmulo, quantos concursos
        durou cada sequência e os prêmios pagos ao final, a
        <a href="/lotofacil/acumulos">linha do tempo de acúmulos</a> mostra tudo
        visualmente desde o primeiro concurso da Lotofácil.
      </p>
    `,
  },
  {
    slug: "indice-equilibrio-para-que-serve",
    titulo: "Índice de Equilíbrio: o que é, como é calculado e para que serve",
    resumo:
      "Uma nota de 0 a 100 que mede o quão 'típico' é um jogo em 7 dimensões estatísticas ao mesmo tempo. Entenda o que a nota diz — e o que ela não diz.",
    data: "2026-07-11",
    categoria: "educativo" as const,
    tempoLeitura: 5,
    corpo: `
      <p>
        O <a href="/lotofacil/equilibrio">Índice de Equilíbrio</a> é uma das
        ferramentas mais originais do LotoAnalítica — e também uma das que mais
        precisa de explicação para ser usada corretamente. A ideia central é simples:
        em vez de olhar para sete métricas estatísticas separadamente, combinar todas
        em uma única nota de 0 a 100.
      </p>

      <h2>Os 7 critérios avaliados</h2>
      <p>
        Para cada jogo analisado, o índice calcula:
      </p>
      <ul>
        <li><strong>Soma das dezenas</strong> — quão comum é a faixa da soma (a média é 195)</li>
        <li><strong>Distribuição par/ímpar</strong> — quão comum é a divisão (a mais comum é 7-8)</li>
        <li><strong>Maior sequência consecutiva</strong> — quão comum é o tamanho dela</li>
        <li><strong>Moldura vs. centro</strong> — quão comum é a divisão</li>
        <li><strong>Números primos</strong> — quão comum é a quantidade (média de 5,4 por jogo)</li>
        <li><strong>Múltiplos de 3</strong> — quão comum é a quantidade (média de 4,8 por jogo)</li>
        <li><strong>Números de Fibonacci</strong> — quão comum é a quantidade (média de 4,2 por jogo)</li>
      </ul>
      <p>
        Cada critério é avaliado contra o histórico de concursos já sorteados: o
        índice verifica em quantos % dos concursos apareceu o mesmo valor do seu
        jogo (na soma, a mesma faixa de 10 em 10). Um valor que aparece em 12% ou
        mais dos concursos recebe nota máxima naquele critério; abaixo disso, a
        nota cai na mesma proporção. Na Lotofácil, qualquer soma entre 180 e 219
        já tira nota máxima; uma soma perto de 120 tira nota próxima de zero.
      </p>

      <h2>Como a nota final é calculada</h2>
      <p>
        As notas dos critérios são combinadas numa média ponderada. Na Lotofácil,
        os pesos são: soma 25%, pares e ímpares 20%, maior sequência 15%, e 10%
        para cada um dos outros quatro (primos, Fibonacci, múltiplos de 3,
        moldura e centro).
      </p>
      <p>
        Como a comparação é com o histórico, a nota pode mudar um pouco conforme
        entram novos concursos — normalmente muito pouco, porque o histórico já
        tem milhares de sorteios.
      </p>

      <h2>O que a nota diz</h2>
      <p>
        As faixas são: 75 ou mais, típico; 55 a 74, equilibrado; 35 a 54,
        razoável; abaixo de 35, atípico. Na Lotofácil, cerca de 94% de todas as
        combinações possíveis caem na faixa "típico" — e quase um terço tira nota
        100. Ou seja, a nota alta é a regra, não a exceção.
      </p>
      <p>
        Nota baixa: o jogo é estatisticamente incomum em pelo menos um critério —
        soma muito extrema, distribuição par/ímpar muito desbalanceada, ou outra
        característica rara. Isso não o torna pior para jogar, só mais distante do
        perfil típico.
      </p>

      <h2>O que a nota não diz</h2>
      <p>
        A nota não tem nenhuma relação com a probabilidade de ganhar. Um jogo com
        nota 95 tem exatamente a mesma chance de acertar 15 dezenas que um jogo
        com nota 15: 1 em 3.268.760. O índice mede tipicidade estatística, não
        sorte. Use-o como ferramenta de curiosidade e caracterização — não como
        critério de seleção de jogos.
      </p>
      <p>
        Para ver cada critério separado com detalhes, use o
        <a href="/lotofacil/analisador">Analisador de jogo</a>, que mostra a
        posição percentil de qualquer jogo em cada dimensão individualmente.
      </p>
    `,
  },
  {
    slug: "copa-2026-matematica-zebras-loteria",
    titulo: "Copa 2026: a matemática das zebras — o que futebol e loteria têm em comum",
    resumo:
      "Na Copa 2026 com 48 seleções, zebras são mais prováveis do que nunca. A mesma matemática que explica surpresas no futebol ajuda a entender por que loteria é diferente.",
    data: "2026-07-14",
    categoria: "educativo" as const,
    tempoLeitura: 5,
    corpo: `
      <p>
        A Copa do Mundo 2026, com 48 seleções e 104 jogos, é a maior edição da
        história do torneio. Com mais seleções e um formato que avança 32 times
        para o mata-mata, a probabilidade de zebras — resultados inesperados —
        aumentou em relação às edições anteriores. A matemática por trás disso
        tem paralelos interessantes com a forma como probabilidade funciona (e
        não funciona) em loteria.
      </p>

      <h2>Por que zebras acontecem em futebol</h2>
      <p>
        Uma zebra no futebol acontece quando o time com menor probabilidade estimada
        vence. Com 48 seleções de nível bem variado, a diferença de qualidade entre
        os times na fase de grupos é maior do que nas edições com 32 seleções. Mas
        futebol tem alta variância — o gol aleatório, o erro defensivo no pior momento,
        as condições do campo. Mesmo com 80% de chance de vitória estimada, o favorito
        perde 20% das vezes.
      </p>
      <p>
        Com 104 jogos na Copa 2026, estatisticamente espera-se aproximadamente 15 a 20
        resultados que seriam considerados "zebra" — não por falha no modelo, mas porque
        variância faz parte de qualquer sistema com incerteza. Isso é esperado,
        não surpresa.
      </p>

      <h2>O que é diferente na loteria</h2>
      <p>
        Em futebol, "zebra" significa que o time com menor probabilidade ganhou.
        Em loteria, não existe time com menor probabilidade — toda combinação
        específica tem exatamente 1 em 3.268.760 de chance. Não há "favorito".
      </p>
      <p>
        Quando um resultado da Lotofácil parece improvável ("como saíram 7 dezenas
        seguidas?"), não é uma zebra — é só um dos 3.268.760 resultados possíveis,
        todos igualmente prováveis. A surpresa está na nossa expectativa, não na
        probabilidade real do evento.
      </p>

      <h2>O erro de interpretar surpresas como padrão</h2>
      <p>
        No futebol, quando uma seleção considerada fraca vai longe na Copa, analistas
        revisam os modelos: talvez a diferença de qualidade fosse menor do que se
        pensava, ou houve fatores não modelados. É uma atualização legítima baseada
        em nova informação.
      </p>
      <p>
        Em loteria, quando uma combinação "improvável" sai (como sequências longas),
        não há nada a revisar — a probabilidade era igual à de qualquer outra combinação,
        e continua sendo igual no próximo concurso. Interpretar o resultado inesperado
        como "sinal" de alguma tendência é o erro central que o artigo sobre
        <a href="/dicas/vieses-cognitivos">vieses cognitivos</a> descreve.
      </p>

      <h2>O que dá para aprender com a Copa para jogar melhor</h2>
      <p>
        A lição mais útil da Copa para apostadores de loteria não é sobre probabilidade
        — é sobre diversão. A Copa é seguida apaixonadamente mesmo por quem sabe que
        não pode prever o resultado. A loteria funciona melhor quando tratada da mesma
        forma: como entretenimento com incerteza embutida, não como sistema de geração
        de renda. Defina seu orçamento, jogue com prazer, e use as
        <a href="/lotofacil/tabelas/frequencia">tabelas do site</a> para curiosidade
        histórica, não como guia preditivo.
      </p>
    `,
  },
  {
    slug: "mega-sena-combinacoes-mais-apostadas",
    titulo: "Mega-Sena: as combinações mais apostadas — e por que isso pode custar caro",
    resumo:
      "Milhões de apostadores escolhem as mesmas combinações sem saber. Se uma dessas combinações sair, o prêmio é dividido entre centenas ou milhares de ganhadores.",
    data: "2026-07-18",
    categoria: "megasena" as const,
    tempoLeitura: 5,
    corpo: `
      <p>
        A Mega-Sena tem 50.063.860 combinações possíveis — mas não todas são apostadas
        com a mesma frequência. Alguns padrões são escolhidos por muito mais apostadores
        do que outros, e isso tem uma consequência direta: se uma dessas combinações
        populares for sorteada, o prêmio é dividido entre muitos ganhadores.
      </p>

      <h2>O que faz uma combinação ser popular</h2>
      <p>
        A maioria das apostas manuais segue padrões previsíveis ditados pelo cérebro
        humano, não por aleatoriedade. As combinações mais apostadas tendem a ter:
      </p>
      <ul>
        <li>Números entre 1 e 31 (datas de calendário — aniversários, datas comemorativas)</li>
        <li>Padrões visuais no volante (diagonais, bordas, formas geométricas)</li>
        <li>Sequências simples como 5, 10, 15, 20, 25, 30</li>
        <li>Múltiplos de um número (2, 4, 6, 8, 10, 12)</li>
        <li>Combinações amplamente divulgadas em grupos de WhatsApp</li>
      </ul>
      <p>
        A Caixa não divulga quais combinações foram mais apostadas em cada concurso,
        mas a evidência indireta é clara: concursos cujo resultado tem muitos números
        baixos (abaixo de 31) tendem a ter mais ganhadores do que concursos com
        números altos — exatamente o que se esperaria se uma grande fatia dos
        apostadores concentrasse escolhas nessa faixa.
      </p>

      <h2>O custo real de dividir o prêmio</h2>
      <p>
        Imagine um concurso com prêmio acumulado de R$200 milhões. Se a combinação
        sorteada for uma das mais populares e 500 apostadores tiverem aquele bilhete,
        cada um recebe R$400.000 — significativo, mas muito diferente de R$200 milhões.
      </p>
      <p>
        Já uma combinação que quase ninguém escolheu — como 33, 41, 47, 52, 58, 59 —
        tem a mesma probabilidade de ser sorteada, mas se sair, o ganhador único leva
        os R$200 milhões inteiros. A escolha da combinação não muda sua chance de ganhar,
        mas pode mudar drasticamente quanto você ganha se ganhar.
      </p>

      <h2>Como o gerador ajuda</h2>
      <p>
        O <a href="/megasena/gerador">gerador de jogos da Mega-Sena</a> produz
        combinações com distribuição estatisticamente típica, incluindo dezenas
        distribuídas por toda a faixa de 1 a 60 — não concentradas no intervalo
        de datas. Isso não aumenta sua chance de ganhar, mas reduz a probabilidade
        de você estar apostando a mesma combinação que milhares de outras pessoas.
      </p>
      <p>
        Para referência, o artigo sobre
        <a href="/dicas/numeros-populares">números populares</a> explora esse tema
        em profundidade — incluindo a evidência histórica de que a distribuição de
        ganhadores por concurso é consistente com uma concentração de apostas nos
        números mais "humanos".
      </p>
    `,
  },
  {
    slug: "lotofacil-como-gerador-escolhe-dezenas",
    titulo: "Lotofácil: como o gerador inteligente escolhe dezenas — por dentro do algoritmo",
    resumo:
      "O gerador não é um simples sorteador aleatório. Ele aplica filtros de combinatória para produzir jogos com perfil estatístico típico. Veja como funciona cada etapa.",
    data: "2026-07-21",
    categoria: "lotofacil" as const,
    tempoLeitura: 5,
    corpo: `
      <p>
        O <a href="/lotofacil/gerador">gerador de jogos</a> do LotoAnalítica tem dois
        modos: simples e avançado. No modo simples, ele gera combinações aleatórias
        dentro das 3.268.760 possíveis. No modo avançado, aplica filtros configuráveis.
        Este artigo explica o que acontece por dentro — e por que isso importa
        (e por que também não importa tanto quanto parece).
      </p>

      <h2>Modo simples: aleatoriedade real</h2>
      <p>
        No modo simples, o gerador usa o gerador de números aleatórios criptográfico
        do navegador (window.crypto) para selecionar 15 dezenas de 25. Isso garante
        que cada uma das 3.268.760 combinações tem exatamente a mesma probabilidade
        de ser gerada — sem viés para números "quentes", sem preferências humanas,
        sem padrões implícitos.
      </p>
      <p>
        É matematicamente equivalente a um sorteio físico honesto, mas feito em
        milissegundos. O resultado tem as propriedades estatísticas esperadas: em
        média, 9 dezenas da moldura e 6 do centro, distribuição par/ímpar próxima
        de 7-8, soma próxima de 195, e sequências de 4-5 dezenas consecutivas.
      </p>

      <h2>Modo avançado: filtros de combinatória</h2>
      <p>
        No modo avançado, o gerador primeiro gera uma combinação aleatória e depois
        verifica se ela passa em todos os filtros configurados. Se não passar, gera
        outra, e repete o processo até encontrar uma que atenda a todos os critérios.
        Os filtros disponíveis incluem:
      </p>
      <ul>
        <li><strong>Faixa de soma:</strong> aceita só combinações com soma dentro do intervalo especificado (ex: 180-210)</li>
        <li><strong>Distribuição par/ímpar:</strong> aceita só combinações com exatamente N dezenas pares</li>
        <li><strong>Primos, Fibonacci, múltiplos de 3:</strong> aceita só combinações com N dezenas de cada tipo</li>
        <li><strong>Atraso mínimo:</strong> exige que pelo menos N dezenas do jogo não tenham saído nos últimos X concursos</li>
        <li><strong>Ciclo atual:</strong> pode incluir ou excluir dezenas que já saíram no ciclo atual</li>
      </ul>

      <h2>O que os filtros fazem de verdade</h2>
      <p>
        Cada filtro aplicado reduz o espaço de combinações possíveis. Um filtro de
        soma 180-210 aceita aproximadamente 58% das combinações; um filtro de
        distribuição 7-8 pares aceita cerca de 57%. Combinar dois filtros pode
        aceitar apenas 30-40% das combinações — e cada filtro adicionado reduz
        mais ainda.
      </p>
      <p>
        O resultado é uma combinação que pertence ao subconjunto filtrado — não
        necessariamente "melhor", mas diferente das que ficaram de fora. Dentro
        desse subconjunto, todas as combinações têm a mesma probabilidade de ganhar.
        Os filtros não identificam combinações "mais prováveis de sair" — identificam
        combinações com certas características estatísticas.
      </p>

      <h2>Por que usar o gerador mesmo assim</h2>
      <p>
        A vantagem prática não é probabilística — é comportamental. Combinações
        geradas aleatoriamente tendem a ser diferentes das combinações que a maioria
        dos apostadores escolhe manualmente, o que reduz a probabilidade de dividir
        o prêmio com outros ganhadores caso você acerte. Esse é o único argumento
        concreto para usar um gerador, e ele está explicado em detalhes no artigo
        sobre <a href="/dicas/numeros-populares">números populares</a>.
      </p>
    `,
  },
  {
    slug: "mega-sena-rateio-premio-anunciado",
    titulo: "O que é rateio — e por que o prêmio da Mega-Sena quase nunca é o valor anunciado",
    resumo:
      "O prêmio anunciado é uma estimativa. O que você recebe de verdade depende de quantas pessoas apostaram e quantas ganharam. A diferença pode ser enorme.",
    data: "2026-07-25",
    categoria: "megasena" as const,
    tempoLeitura: 4,
    corpo: `
      <p>
        "Mega-Sena acumulada em R$150 milhões" — essa manchete leva milhões de
        brasileiros a apostar. Mas o número que aparece na manchete quase nunca
        é o que o ganhador recebe. Entender por que é entender como a Mega-Sena
        realmente funciona.
      </p>

      <h2>A diferença entre estimativa e prêmio real</h2>
      <p>
        O valor anunciado pela Caixa antes do sorteio é uma <em>estimativa</em>
        baseada no histórico de arrecadação de concursos similares. O prêmio real
        de qualquer concurso só é conhecido depois que as apostas encerram — porque
        ele é calculado como uma porcentagem da arrecadação daquele concurso
        específico, somada aos acúmulos anteriores.
      </p>
      <p>
        Se a Caixa estima R$150 milhões mas o concurso arrecada mais do que o
        esperado (o que acontece em concursos com prêmio alto, quando mais pessoas
        apostam), o prêmio real pode ser R$180 milhões. Se arrecada menos, pode
        ser R$130 milhões. A estimativa tem margem de erro que pode chegar a
        10-20% para cima ou para baixo.
      </p>

      <h2>O que é rateio e como ele reduz o prêmio por ganhador</h2>
      <p>
        Rateio significa que o valor disponível para a faixa principal é dividido
        igualmente entre todos os ganhadores daquela faixa. Se o prêmio real é
        R$150 milhões e há 3 ganhadores de sena, cada um recebe R$50 milhões.
        Se há 10 ganhadores, cada um recebe R$15 milhões.
      </p>
      <p>
        O número de ganhadores é completamente imprevisível — depende de quantas
        apostas foram feitas e quais combinações foram escolhidas. Em concursos com
        prêmio muito alto (que atraem muito mais apostadores), a chance de haver
        múltiplos ganhadores é bem maior do que em concursos normais.
      </p>

      <h2>O efeito perverso do prêmio alto</h2>
      <p>
        Concursos com prêmio acumulado muito alto atraem um volume enorme de apostas
        — às vezes 5 ou 10 vezes mais do que um concurso normal. Isso aumenta a
        arrecadação (e portanto o prêmio real), mas também aumenta drasticamente
        a probabilidade de múltiplos ganhadores. O prêmio por ganhador pode ser
        muito menor do que o estimado, mesmo com o prêmio bruto maior.
      </p>
      <p>
        Entender isso ajuda a calibrar expectativas: o "prêmio recorde de R$500
        milhões" pode resultar em vários ganhadores recebendo R$80 milhões cada —
        ainda transformador, mas bem diferente dos R$500 milhões da manchete. O
        histórico completo de prêmios pagos está na
        <a href="/megasena/acumulos">linha do tempo de acúmulos</a>.
      </p>
    `,
  },
  {
    slug: "bolao-como-dividir-apostas-eficientemente",
    titulo: "Bolão: como dividir as apostas de forma eficiente entre os participantes",
    resumo:
      "Um bolão bem organizado não é só juntar dinheiro — é distribuir combinações de forma que cada real apostado cubra o máximo possível. Veja como fazer isso.",
    data: "2026-07-28",
    categoria: "educativo" as const,
    tempoLeitura: 5,
    corpo: `
      <p>
        Bolão de loteria parece simples: cada um coloca R$20, compram-se bilhetes
        e dividem-se os prêmios. Mas a forma como os bilhetes são escolhidos
        e distribuídos faz diferença real na eficiência da cobertura. Este guia
        explica as principais abordagens.
      </p>

      <h2>Bolão de apostas independentes</h2>
      <p>
        A forma mais comum: cada participante sugere combinações, todas são apostadas,
        e qualquer prêmio é dividido proporcionalmente à contribuição. Funciona, mas
        tem um problema: as combinações podem se sobrepor — dois participantes podem
        sugerir jogos com 12 dezenas iguais, desperdiçando cobertura. Sem coordenação,
        o grupo acaba cobrindo um espaço menor do que poderia com o mesmo dinheiro.
      </p>

      <h2>Bolão com fechamento reduzido</h2>
      <p>
        A alternativa organizada: o grupo escolhe um pool de dezenas (ex: 18 dezenas)
        e usa um fechamento reduzido para garantir que, se as dezenas sorteadas
        estiverem dentro do pool, pelo menos um bilhete do grupo capture uma boa
        pontuação. O <a href="/lotofacil/bolao">otimizador de bolão</a> faz esse
        cálculo por você — basta escolher o pool, o orçamento e o nível de cobertura
        desejado.
      </p>
      <p>
        A vantagem sobre apostas independentes: zero sobreposição desperdiçada,
        cobertura sistemática do pool escolhido. A desvantagem: depende da qualidade
        da escolha do pool — se as dezenas sorteadas ficarem fora do pool, nenhum
        bilhete ganha na faixa principal.
      </p>

      <h2>Como gerenciar a distribuição entre participantes</h2>
      <p>
        Em grupos maiores, é útil documentar formalmente quem participou, quanto
        cada um contribuiu e quais bilhetes pertencem ao bolão. O
        <a href="/lotofacil/bolao">gerador de bolão</a> produz um PDF com todos os
        bilhetes e a lista de participantes — ideal para compartilhar no grupo do
        WhatsApp antes do sorteio e evitar disputas caso haja ganhador.
      </p>

      <h2>A regra de ouro do bolão</h2>
      <p>
        Independente do formato escolhido, o mais importante é documentar tudo antes
        do sorteio. Prêmios grandes revelam desentendimentos que não existiam antes —
        "eu participei sim", "esse bilhete era do bolão sim". Um registro simples com
        nome, valor contribuído e número dos bilhetes resolve esses problemas antes
        que eles apareçam.
      </p>
    `,
  },
  {
    slug: "lotofacil-independencia-2026-o-que-esperar",
    titulo: "Lotofácil da Independência 2026: por que o prêmio de R$ 300 milhões não vem de nenhum \"fundo secreto\"",
    resumo:
      "Não existe um acúmulo automático de 15% guardado desde janeiro. Entenda de onde realmente vem o prêmio recorde da Independência — e se apostar mais nesse concurso faz sentido.",
    data: "2026-08-04",
    categoria: "lotofacil" as const,
    tempoLeitura: 4,
    corpo: `
      <p>
        Um mito comum sobre a Lotofácil da Independência: a ideia de que a Caixa
        separa uma porcentagem fixa de cada concurso regular ao longo do ano,
        guardando esse valor num "fundo especial" até setembro. Não é assim que
        funciona. Vale entender a mecânica real antes de decidir quanto apostar
        no concurso 3.780, marcado para 15 de setembro de 2026.
      </p>

      <h2>De onde vem o prêmio de verdade</h2>
      <p>
        O prêmio estimado em R$ 300 milhões da edição de 2026 — o maior da
        história da modalidade — vem principalmente da arrecadação do próprio
        concurso especial, que é muito maior que a de um concurso comum. Isso
        acontece porque milhões de apostadores que não jogam Lotofácil
        regularmente compram um volante específico só para essa edição, atraídos
        pela cobertura na mídia e pelo tamanho do prêmio anunciado. É o mesmo
        princípio por trás do crescimento do prêmio da Mega da Virada a cada
        edição.
      </p>
      <p>
        A Caixa divulga uma estimativa inicial (os R$ 300 milhões) com base no
        histórico de arrecadação de edições anteriores, e esse valor pode subir
        ao longo das semanas de vendas, conforme mais apostas entram — mas não
        existe acúmulo prévio: cada concurso regular da Lotofácil ao longo do
        ano financia só a si mesmo, normalmente.
      </p>

      <h2>Por que o concurso não acumula</h2>
      <p>
        Assim como a Mega da Virada, a Independência é desenhada para
        <strong> sempre</strong> distribuir o prêmio principal neste concurso —
        se ninguém acertar as 15 dezenas, o valor desce para a faixa de 14
        pontos, depois 13, depois 12, depois 11, até encontrar um ganhador.
        Isso significa que, diferente de um concurso regular que pode passar
        semanas acumulando, aqui o dinheiro sai garantido em uma única data.
      </p>

      <h2>Faz sentido apostar mais nesse concurso?</h2>
      <p>
        Do ponto de vista do valor esperado, um prêmio maior de fato melhora
        ligeiramente o retorno esperado por aposta — mas a mesma ressalva de
        sempre se aplica: o volume muito maior de apostantes aumenta bastante a
        chance de o prêmio ser dividido entre vários ganhadores de 15 pontos, o
        que reduz o valor recebido por pessoa. O retorno esperado de qualquer
        aposta de loteria continua sendo negativo — o concurso especial não muda
        essa conta, só o tamanho dos números envolvidos.
      </p>
      <p>
        A forma mais honesta de encarar o concurso especial: é um bom momento
        para jogar se você já aposta regularmente, com o mesmo orçamento de
        sempre. Apostar 10 vezes mais "porque o prêmio é maior" não muda a
        matemática a seu favor. Para os detalhes práticos — data exata,
        horário, e a partir de quando dá para apostar — veja o
        <a href="/analises/lotofacil-independencia-2026-guia-completo">guia
        completo da Lotofácil da Independência 2026</a>.
      </p>
    `,
  },
  {
    slug: "simulador-historico-jogar-mesmo-jogo-10-anos",
    titulo: "O que acontece se você jogar o mesmo jogo na Lotofácil por 10 anos?",
    resumo:
      "O simulador histórico responde com dados reais: custo total, prêmios ganhos, faixas acertadas e saldo final de qualquer combinação em todo o histórico.",
    data: "2026-08-04",
    categoria: "educativo" as const,
    tempoLeitura: 5,
    corpo: `
      <p>
        Uma das dúvidas mais comuns entre apostadores regulares: "se eu jogar sempre
        o mesmo jogo, eventualmente vou ganhar?" O
        <a href="/lotofacil/simulador">simulador histórico</a> responde essa pergunta
        com dados reais — não com estimativas, mas com o resultado concurso por concurso
        de qualquer combinação em toda a história da Lotofácil.
      </p>

      <h2>O experimento: jogar sempre o mesmo jogo</h2>
      <p>
        Escolha qualquer combinação de 15 dezenas. O simulador vai calcular, para
        cada um dos 3.700+ concursos da Lotofácil, quantas dezenas desse jogo
        coincidiram com o resultado e se houve premiação. No final, você vê:
      </p>
      <ul>
        <li>Quantas vezes o jogo teve 11, 12, 13, 14 e 15 acertos</li>
        <li>O total gasto (número de concursos × R$3,50)</li>
        <li>O total recebido em prêmios</li>
        <li>O saldo final (quase sempre negativo)</li>
        <li>A evolução do saldo ao longo do tempo</li>
      </ul>

      <h2>O que o resultado típico mostra</h2>
      <p>
        Para um jogo de 15 dezenas conferido contra todo o histórico (cerca de 3.800
        concursos), o custo total fica perto de R$8.300 — o simulador cobra o preço
        de cada época, que foi de R$1,00 em 2003 até os R$3,50 atuais. Em média, os
        prêmios recebidos somam cerca de R$3.300 (perto de 40% do gasto), e o saldo
        final fica negativo em torno de R$5.000.
      </p>
      <p>
        Em média, isso inclui cerca de 336 concursos com 11 acertos, 64 com 12
        acertos, 5 ou 6 com 13 acertos e, quase sempre, nenhum com 14 ou 15. Os
        prêmios fixos de 11, 12 e 13 acertos hoje são R$7, R$14 e R$35, mas já foram
        menores (R$2, R$4 e R$10 em 2003), o que puxa o total para baixo. É um retrato
        honesto do que acontece na prática.
      </p>

      <h2>Jogar sempre o mesmo jogo vs. trocar todo concurso</h2>
      <p>
        Matematicamente, não faz diferença. A probabilidade de cada concurso é
        independente — jogar a mesma combinação por 100 concursos não aumenta
        a chance de acertar no 101º. É o mesmo que comprar 100 bilhetes de rifa
        diferentes vs. comprar 100 bilhetes com o mesmo número: a probabilidade
        total é idêntica.
      </p>
      <p>
        A única diferença é emocional: jogar sempre o mesmo jogo cria a sensação
        de que "o jogo está quase ganhando" quando acerta 13 ou 14 dezenas. Esse
        apego emocional pode levar a gastar mais do que o planejado. O simulador
        ajuda a ver esses momentos no contexto do histórico completo, sem o viés
        da memória seletiva.
      </p>

      <h2>Como usar o simulador</h2>
      <p>
        Acesse <a href="/lotofacil/simulador">Lotofácil → Simulador</a>, selecione
        as dezenas no volante e clique em simular. A versão gratuita mostra os
        últimos 100 concursos; assinantes Premium têm acesso ao histórico completo
        de mais de 3.700 concursos.
      </p>
    `,
  },
  {
    slug: "mega-sena-ganhadores-por-concurso-media",
    titulo: "Mega-Sena: quantos ganhadores por concurso, em média — e o que os dados revelam",
    resumo:
      "A distribuição de ganhadores por concurso da Mega-Sena é altamente assimétrica. Na maioria dos sorteios não há ganhador de sena — mas quando há, pode haver vários.",
    data: "2026-08-08",
    categoria: "megasena" as const,
    tempoLeitura: 4,
    corpo: `
      <p>
        A pergunta parece simples: em média, quantas pessoas ganham a sena por
        concurso? A resposta revela algo interessante sobre como o volume de apostas
        afeta a distribuição de prêmios.
      </p>

      <h2>A distribuição assimétrica</h2>
      <p>
        Na Mega-Sena, o normal é ninguém acertar. Dos 3.084 concursos até novembro
        de 2026, só 21,5% tiveram ganhador da sena; nos outros 78,5%, o prêmio
        acumulou. Logo depois de um prêmio pago, quando o valor volta ao mínimo e
        atrai menos apostas, a chance é ainda menor: de 2016 a 2026, só cerca de
        1 em cada 10 desses concursos teve ganhador. A média geral é de 0,32
        ganhador por concurso.
      </p>
      <p>
        Quando há acúmulo prolongado e o prêmio fica muito alto, o volume de apostas
        pode multiplicar por 5 ou 10. Isso aumenta a probabilidade de haver um
        ganhador — mas também aumenta drasticamente a chance de múltiplos ganhadores.
        Dos 22 concursos que pagaram R$ 200 milhões ou mais, 12 tiveram 3 ou mais
        ganhadores; o recorde é de 52 ganhadores na Mega da Virada de 2018.
      </p>

      <h2>O paradoxo do prêmio alto</h2>
      <p>
        Prêmios altos atraem mais apostadores, o que por si só aumenta a arrecadação
        e portanto o prêmio bruto. Mas os mesmos apostadores extras aumentam a
        probabilidade de que alguém escolheu a mesma combinação que você — reduzindo
        o prêmio por ganhador. É um efeito que vai na direção oposta ao que a
        intuição sugere.
      </p>
      <p>
        Em valor esperado, a aposta continua perdedora mesmo com prêmio muito alto.
        Para uma aposta de R$ 6,00 empatar, o prêmio de cada ganhador da sena
        precisaria passar de cerca de R$ 260 milhões, já sem o imposto (é
        assim que a Caixa divulga) e sem dividir com ninguém. Como prêmios assim atraem muito mais apostas, a chance
        de dividir também sobe. E a variância é enorme: o mesmo acerto pode render
        o prêmio inteiro ou uma pequena fração dele.
      </p>

      <h2>O histórico real</h2>
      <p>
        Olhando os dados históricos disponíveis na
        <a href="/megasena/acumulos">linha do tempo de acúmulos</a>, os maiores
        prêmios individuais da Mega-Sena foram pagos em concursos com ganhador
        único — o que acontece quando o prêmio é alto mas o volume de apostas
        não foi grande o suficiente para multiplicar muito a base. Concursos com
        prêmio muito amplamente divulgado tendem a ter mais ganhadores e portanto
        prêmio por pessoa menor.
      </p>
    `,
  },
  {
    slug: "lotofacil-5-filtros-gerador-avancado",
    titulo: "Lotofácil: 5 filtros do gerador avançado explicados — o que cada um faz",
    resumo:
      "O modo avançado do gerador tem mais de 10 parâmetros configuráveis. Veja os 5 mais usados, o que cada um faz matematicamente e quando faz sentido ativá-los.",
    data: "2026-08-11",
    categoria: "lotofacil" as const,
    tempoLeitura: 5,
    corpo: `
      <p>
        O <a href="/lotofacil/gerador">gerador de jogos da Lotofácil</a> em modo
        avançado oferece mais de 10 filtros configuráveis. Para usuários Premium,
        esses filtros podem ser combinados livremente. Aqui estão os 5 mais usados
        com explicação de como cada um funciona matematicamente.
      </p>

      <h2>1. Filtro de soma (180–210)</h2>
      <p>
        Aceita apenas combinações cuja soma das 15 dezenas esteja dentro do intervalo
        configurado. O intervalo padrão de 180-210 cobre aproximadamente 58% de todas
        as combinações possíveis — excluindo as somas mais extremas que raramente
        aparecem no histórico real. Como explicado no artigo sobre
        <a href="/dicas/soma">soma das dezenas</a>, isso não aumenta a chance de
        ganhar, mas gera jogos com perfil mais "típico".
      </p>

      <h2>2. Filtro par/ímpar (6-9 pares)</h2>
      <p>
        Aceita apenas combinações com entre 6 e 9 dezenas pares (e portanto 6 a 9
        ímpares). As distribuições 7-8 e 8-7 são as mais comuns historicamente,
        cobrindo ~57% de todas as combinações. Filtrar para 6-9 pares cobre ~89%
        das combinações — um filtro amplo que só exclui os extremos mais raros.
      </p>

      <h2>3. Filtro de primos (4-7 primos)</h2>
      <p>
        Aceita apenas combinações com entre 4 e 7 números primos entre as 15 dezenas.
        Com média esperada de 5,4 primos por jogo, esse intervalo cobre a faixa central
        da distribuição. Os extremos (0-2 primos ou 8-9 primos) são raros e o filtro
        os exclui.
      </p>

      <h2>4. Filtro de atraso mínimo</h2>
      <p>
        Exige que pelo menos N dezenas do jogo não tenham saído nos últimos X concursos.
        Por exemplo: "pelo menos 5 dezenas com atraso maior que 3". Esse filtro é
        baseado na ideia de incluir dezenas "descansadas" — mas como explicado no
        artigo sobre <a href="/dicas/atraso">atraso</a>, isso não tem base matemática
        para prever o próximo concurso. É uma preferência pessoal, não uma estratégia.
      </p>

      <h2>5. Filtro de ciclo atual</h2>
      <p>
        O ciclo atual mostra quais dezenas já saíram desde que o último ciclo fechou
        (todas as 25 dezenas apareceram pelo menos uma vez). O filtro permite incluir
        ou excluir dezenas que ainda não saíram no ciclo atual. Matematicamente, isso
        tem o mesmo problema do filtro de atraso — o ciclo não prevê nada sobre o
        próximo concurso. Mas é uma forma diferente de organizar a escolha de dezenas
        se você aprecia essa perspectiva visual.
      </p>

      <h2>Como combinar filtros sem travar o gerador</h2>
      <p>
        Cada filtro adicionado reduz o espaço de combinações válidas. Com muitos filtros
        restritivos combinados, o gerador pode não encontrar nenhuma combinação válida
        dentro do limite de tentativas — e vai avisar. A recomendação é começar com 1
        ou 2 filtros e adicionar mais gradualmente, verificando se o gerador ainda
        produz resultados. O modo simples sempre funciona como fallback.
      </p>
    `,
  },
  {
    slug: "eleicoes-2026-supersticao-numeros-candidatos",
    titulo: "Eleições 2026: números de candidatos, superstição e o que a psicologia diz",
    resumo:
      "Com a campanha eleitoral aquecendo, os números dos candidatos viram fetiches e talismãs. A mesma psicologia que cria 'números da sorte' opera aqui — e a ciência explica por quê.",
    data: "2026-08-15",
    categoria: "educativo" as const,
    tempoLeitura: 5,
    corpo: `
      <p>
        Com as eleições de outubro se aproximando e a propaganda eleitoral começando
        em 16 de agosto, o Brasil entra no ciclo dos números de candidatos — o 13,
        o 22, o 45, o 55. Esses números viram parte da identidade política de milhões
        de pessoas. A psicologia por trás desse fenômeno é a mesma que cria "números
        da sorte" em loteria — e é fascinante entender por quê.
      </p>

      <h2>Como números viram símbolos</h2>
      <p>
        Em política, o número do partido na urna eletrônica é um identificador
        técnico — ele diz ao sistema qual candidato você está votando. Mas para o
        eleitor, esse número rapidamente se carrega de significado emocional: ele
        está associado a um candidato que você admira, a vitórias passadas, a uma
        comunidade de pessoas que pensam como você. O número vira símbolo.
      </p>
      <p>
        O mesmo processo acontece em loteria: o número do aniversário, a combinação
        que "quase ganhou", os números que você joga há anos — todos acumulam
        significado emocional que vai muito além de sua função matemática (que é
        zero — nenhum número tem propriedade especial em um sorteio honesto).
      </p>

      <h2>A psicologia do "meu número"</h2>
      <p>
        Pesquisas em psicologia cognitiva mostram que as pessoas atribuem
        características pessoais a números com os quais têm associações — o número
        do time, o número do candidato favorito, a data de nascimento. Esse fenômeno
        é chamado de "efeito de posse" cognitivo: tratamos o número como "nosso",
        e por isso o percebemos como mais valioso, mais provável, mais especial.
      </p>
      <p>
        Em política, isso é parte legítima do processo democrático — criar identidade
        em torno de símbolos (incluindo números) ajuda a mobilizar eleitores e
        construir coesão em torno de causas. Em loteria, o mesmo mecanismo cria
        uma ilusão de probabilidade que não existe — o "meu número" não tem mais
        chance de sair do que qualquer outro.
      </p>

      <h2>O que fazer com essa informação</h2>
      <p>
        Em outubro, quando você for votar, o número do candidato vai funcionar
        perfeitamente como identificador — é para isso que existe. Em loteria,
        se você quer jogar os números do seu candidato favorito, tudo bem —
        mas saiba que a motivação é emocional, não matemática. A chance de ganhar
        é exatamente a mesma de qualquer outra combinação.
      </p>
      <p>
        O artigo sobre <a href="/dicas/vieses-cognitivos">vieses cognitivos</a>
        explora em profundidade os mecanismos psicológicos que fazem certas
        combinações parecerem "melhores" do que outras — e por que resistir a
        esses vieses é difícil mesmo quando você sabe que eles existem.
      </p>
    `,
  },
  {
    slug: "conferidor-foto-como-funciona",
    titulo: "Como funciona o conferidor por foto do bilhete da Lotofácil",
    resumo:
      "Fotografe o bilhete físico da lotérica e o conferidor identifica as dezenas automaticamente via OCR. Veja como usar, o que funciona bem e as limitações.",
    data: "2026-08-18",
    categoria: "lotofacil" as const,
    tempoLeitura: 4,
    corpo: `
      <p>
        Apostou na lotérica, pegou o bilhete físico e quer conferir sem digitar
        dezena por dezena? O <a href="/lotofacil/conferidor">conferidor por foto</a>
        faz isso automaticamente — você fotografa o bilhete, o sistema lê as dezenas
        e confere contra o último resultado (ou qualquer concurso do histórico).
      </p>

      <h2>Como o reconhecimento funciona</h2>
      <p>
        O sistema usa OCR (Optical Character Recognition) via Google Cloud Vision —
        a mesma tecnologia usada para digitalizar documentos e extrair texto de
        imagens. A foto é enviada para a API, que retorna o texto reconhecido,
        e o sistema então interpreta quais números correspondem às dezenas do jogo.
      </p>
      <p>
        Para que o reconhecimento funcione bem, o bilhete precisa estar bem
        iluminado, sem dobras que distorçam os números, e a câmera precisa
        estar centralizada sobre o bilhete. Fotos tiradas de lado, com sombra
        forte ou muito longe do bilhete tendem a ter menor taxa de acerto.
      </p>

      <h2>O que o sistema faz com o texto reconhecido</h2>
      <p>
        Após extrair o texto, o sistema procura padrões numéricos que correspondam
        a dezenas válidas da Lotofácil (1 a 25). Filtra números fora desse intervalo
        (como o número do concurso, a data, o valor pago) e monta a lista de dezenas
        do jogo. Se reconhecer exatamente 15 dezenas válidas sem ambiguidade, confere
        automaticamente. Se houver dúvida, pede confirmação antes de processar.
      </p>

      <h2>Limitações importantes</h2>
      <p>
        O OCR não é infalível. Bilhetes velhos, amassados, molhados ou com tinta
        borrada podem produzir erros de reconhecimento. O sistema sempre mostra as
        dezenas reconhecidas antes de confirmar a conferência — revise se os números
        batem com o bilhete físico antes de aceitar o resultado.
      </p>
      <p>
        O conferidor por foto está disponível para assinantes Premium. A versão
        gratuita usa o conferidor manual, onde você seleciona as dezenas no volante
        digital.
      </p>

      <h2>Conferência contra o histórico</h2>
      <p>
        Além de conferir contra o último concurso, você pode usar as dezenas
        reconhecidas para verificar o desempenho histórico daquele jogo em todos
        os concursos — o mesmo recurso do conferidor manual. Útil para ver se
        aquele bilhete que você guarda há anos "quase ganhou" quantas vezes de
        verdade (a resposta honesta costuma ser diferente da impressão).
      </p>
    `,
  },
  {
    slug: "mega-sena-chance-real-quina-vs-sena",
    titulo: "Mega-Sena: a chance real de acertar quina vs sena — e o retorno de cada faixa",
    resumo:
      "Acertar 5 dezenas na Mega-Sena é 324 vezes mais fácil que acertar 6. Mas o prêmio é também muito menor. Veja a relação entre probabilidade e retorno em cada faixa.",
    data: "2026-08-22",
    categoria: "megasena" as const,
    tempoLeitura: 4,
    corpo: `
      <p>
        A Mega-Sena tem 3 faixas de premiação: sena (6 acertos), quina (5 acertos)
        e quadra (4 acertos). A diferença de probabilidade entre elas é enorme —
        e a relação entre probabilidade e retorno esperado por faixa é uma das
        análises mais reveladoras sobre como as loterias são estruturadas.
      </p>

      <h2>As probabilidades exatas</h2>
      <p>
        Para uma aposta simples de 6 dezenas:
      </p>
      <ul>
        <li><strong>Sena (6 acertos):</strong> 1 em 50.063.860 — probabilidade de 0,000002%</li>
        <li><strong>Quina (5 acertos):</strong> 1 em 154.518 — probabilidade de 0,00065%</li>
        <li><strong>Quadra (4 acertos):</strong> 1 em 2.332 — probabilidade de 0,043%</li>
      </ul>
      <p>
        A quina é 324 vezes mais provável que a sena. A quadra é 21.500 vezes mais
        provável que a sena. Esses números mostram por que a maioria dos apostadores
        que alguma vez recebeu algum prêmio da Mega-Sena acertou a quadra — é a faixa
        acessível em escala humana de apostas.
      </p>

      <h2>O retorno esperado por faixa</h2>
      <p>
        Do valor arrecadado, 43,79% formam o prêmio bruto. Dele, 40% vão para a
        sena, 10% para a quina e 10% para a quadra; os outros 25% são reservados
        para os concursos de final 0 ou 5 e 15% para a Mega da Virada. Combinando
        probabilidade com o prêmio de cada faixa:
      </p>
      <ul>
        <li>Sena: altíssima variância, prêmio pode ser de milhões a bilhões</li>
        <li>Quina: de 2023 a 2026, 8 em cada 10 concursos pagaram entre R$ 25 mil e R$ 80 mil, conforme o rateio</li>
        <li>Quadra: no mesmo período, 8 em cada 10 concursos pagaram entre R$ 650 e R$ 1.400, mais estável</li>
      </ul>
      <p>
        O prêmio da quina e da quadra variam muito porque também são rateados —
        muitos apostadores acertam essas faixas por concurso, e o fundo disponível
        é dividido entre todos eles.
      </p>

      <h2>Faz sentido apostar "para acertar quina"?</h2>
      <p>
        Matematicamente não existe estratégia que melhore a chance de acertar
        qualquer faixa específica — cada dezena tem exatamente a mesma probabilidade.
        O que você pode fazer é usar apostas com mais dezenas (7, 8, 9 dezenas),
        que aumentam proporcionalmente a chance de acertar todas as faixas,
        mas custam proporcionalmente mais. Veja o artigo sobre
        <a href="/dicas/mais-dezenas-vale-a-pena">apostar mais dezenas</a> para
        a análise completa de custo vs. probabilidade.
      </p>
    `,
  },
  {
    slug: "lotofacil-resultados-mais-improvaveis-historia",
    titulo: "Lotofácil: os concursos com resultado mais improvável da história",
    resumo:
      "Alguns resultados históricos da Lotofácil têm combinações de características estatísticas rarísimas. Quais são e o que eles revelam sobre aleatoriedade.",
    data: "2026-08-25",
    categoria: "lotofacil" as const,
    tempoLeitura: 5,
    corpo: `
      <p>
        Toda combinação da Lotofácil tem a mesma probabilidade de ser sorteada:
        1 em 3.268.760. Mas algumas combinações são "improváveis" em outro sentido —
        elas têm um perfil estatístico muito distante do típico: soma extremamente
        baixa ou alta, distribuição par/ímpar incomum, sequências longas incomuns.
        Olhar para esses concursos é uma forma fascinante de entender o que
        "improvável" realmente significa em um sistema aleatório.
      </p>

      <h2>O que torna um resultado "improvável"</h2>
      <p>
        Um resultado é estatisticamente incomum quando seu perfil cai em regiões
        raras da distribuição combinatória. Por exemplo: um resultado com soma
        abaixo de 160 é incomum porque só cerca de 2,4% de todas as combinações têm
        essa propriedade. Um resultado com 10 dezenas pares é incomum porque apenas
        2,6% das combinações têm distribuição 10-5.
      </p>
      <p>
        Mas é importante separar dois tipos de "improvável": improvável de existir
        (pouquíssimas combinações têm aquela característica) vs. improvável de sair
        (toda combinação específica tem a mesma chance baixíssima). O resultado com
        soma 155 não tem menos chance de sair do que o resultado com soma 195 — ele
        simplesmente tem poucas "irmãs" com a mesma característica.
      </p>

      <h2>Exemplos históricos notáveis</h2>
      <p>
        Ao longo de 3.720+ concursos, a Lotofácil já produziu resultados com:
      </p>
      <ul>
        <li>Somas abaixo de 158 (cerca de 1,8% das combinações)</li>
        <li>Somas acima de 233 (cerca de 1,5% das combinações)</li>
        <li>9 ou mais dezenas pares (cerca de 14,4% das combinações têm 9+ pares)</li>
        <li>Sequências de 8 ou mais dezenas consecutivas (cerca de 6,5% das combinações)</li>
        <li>Nenhuma dezena prima ou apenas 1 primo (menos de 0,1% das combinações)</li>
      </ul>
      <p>
        Todos esses eventos já aconteceram no histórico real — exatamente na frequência
        que a combinatória prevê. Isso é, ao mesmo tempo, esperado (a combinatória
        prevê que eventos raros vão acontecer em uma amostra grande) e revelador
        (mostra que o sorteio realmente gera todas as combinações, não só as "típicas").
      </p>

      <h2>O Índice de Equilíbrio dos concursos mais improváveis</h2>
      <p>
        Usando o <a href="/lotofacil/equilibrio">Índice de Equilíbrio</a>, você pode
        calcular a nota de qualquer resultado histórico. Os concursos com resultados
        mais "improváveis" no sentido estatístico teriam notas muito baixas —
        indicando que o resultado é incomum em múltiplas dimensões ao mesmo tempo.
        Mas a nota baixa não os tornou menos prováveis de sair: aconteceram como
        qualquer outro.
      </p>
      <p>
        Esse é um dos exemplos mais concretos de por que "improvável" em estatística
        não significa "difícil de acontecer" — significa apenas "raro no espaço de
        possibilidades". Com 3.720 tentativas, até os eventos com probabilidade de
        0,1% de existir aparecem várias vezes.
      </p>
    `,
  },
  {
    slug: "lotofacil-independencia-2026-guia-completo",
    titulo: "Lotofácil da Independência: R$ 300 milhões, dia 15/09 — tudo sobre o sorteio",
    resumo:
      "O sorteio é dia 15 de setembro, concurso 3.780, com prêmio estimado em R$ 300 milhões. Veja a partir de quando dá para apostar, o horário do sorteio e como funciona a premiação.",
    data: "2026-08-04",
    categoria: "lotofacil" as const,
    tempoLeitura: 6,
    corpo: `
      <p>
        A Lotofácil da Independência 2026 é o concurso especial mais aguardado do
        ano pelos apostadores da Lotofácil — e, pela primeira vez, ele não vai
        acontecer perto do feriado de 7 de setembro como de costume. Este ano, a
        Caixa escolheu uma data simbólica diferente. Veja abaixo tudo o que já foi
        confirmado oficialmente.
      </p>

      <h2>Quando é o sorteio da Lotofácil da Independência 2026?</h2>
      <p>
        O sorteio será na <strong>terça-feira, 15 de setembro de 2026, às 11h
        (horário de Brasília)</strong>. É o concurso <strong>nº 3.780</strong>, a
        15ª edição da Lotofácil da Independência. A data foi escolhida por
        coincidir com o aniversário de 64 anos das Loterias Caixa — por isso o
        sorteio deste ano quebra a tradição de acontecer no sábado mais próximo
        do feriado de 7 de setembro (em anos anteriores, a data giraria em torno
        de 5 ou 12 de setembro). O sorteio acontece no Espaço da Sorte, em São
        Paulo, com transmissão ao vivo pelos canais oficiais da Caixa e pelo G1.
      </p>

      <h2>A partir de quando dá para apostar?</h2>
      <p>
        As vendas já estão abertas desde <strong>domingo, 19 de julho de 2026,
        ao meio-dia</strong>, nas casas lotéricas, no site e no aplicativo
        Loterias Caixa. Até <strong>3 de setembro</strong>, as apostas da
        Independência correm em paralelo com os concursos regulares da Lotofácil
        (a Caixa realiza cerca de 40 concursos normais nesse meio-tempo, já que a
        Lotofácil sorteia diariamente). A partir de <strong>3 de setembro</strong>
        até a véspera do sorteio (<strong>14 de setembro</strong>), as vendas
        passam a ser exclusivas do concurso especial — ou seja, todas as apostas
        feitas nesse período vão direto para a Independência, sem opção de
        escolher um concurso regular.
      </p>

      <h2>Qual o prêmio estimado?</h2>
      <p>
        A Caixa estima um prêmio de <strong>R$ 300 milhões</strong> — o maior já
        colocado em jogo na história da Lotofácil da Independência, cerca de 30%
        maior que o R$ 231 milhões da edição de 2025. Esse valor é uma estimativa
        inicial e pode subir ao longo das semanas conforme mais pessoas apostam,
        exatamente como acontece com a Mega da Virada.
      </p>
      <p>
        Vale entender de onde vem esse valor: diferente do que muita gente pensa,
        não existe nenhum "fundo separado" acumulando uma porcentagem de cada
        concurso regular ao longo do ano. O prêmio da Independência é formado
        principalmente pela arrecadação do próprio concurso especial — que é
        muito maior que a de um concurso comum, porque milhões de pessoas que não
        apostam com frequência participam especificamente dessa edição.
      </p>

      <h2>Como funciona a aposta</h2>
      <p>
        O jogo usa um volante específico da Lotofácil da Independência. Você
        escolhe de <strong>15 a 20 números entre os 25 disponíveis</strong> —
        exatamente como numa aposta normal da Lotofácil, só que num volante à
        parte. Também dá para apostar pela <strong>Teimosinha</strong> (repete a
        mesma aposta em concursos seguidos) ou pela <strong>Surpresinha</strong>
        (o sistema escolhe as dezenas por você).
      </p>

      <h2>Como funciona a premiação (e por que ela não acumula)</h2>
      <p>
        Assim como a Mega da Virada, a Lotofácil da Independência <strong>não
        acumula</strong>: o prêmio principal é obrigatoriamente distribuído neste
        concurso, mesmo que ninguém acerte as 15 dezenas. Se isso acontecer, a
        premiação desce, nessa ordem, para quem fizer 14 pontos; se também não
        houver ganhador em 14, desce para 13; depois para 12; e, no limite, para
        11 — até encontrar pelo menos um ganhador.
      </p>
      <p>
        A distribuição segue uma regra própria dessa edição: <strong>87% do
        valor destinado aos prêmios variáveis vai para quem acerta 15 dezenas, e
        13% para quem acerta 14</strong>. As faixas de 11, 12 e 13 pontos têm
        valores fixos definidos pela Caixa, independentes do tamanho do prêmio
        principal.
      </p>

      <h2>O que muda em relação a um concurso normal</h2>
      <ul>
        <li>Prêmio muito maior — mas o valor por ganhador pode ser bem menor que o total anunciado, já que muito mais gente aposta</li>
        <li>Não acumula: o prêmio é sempre distribuído neste concurso, mesmo que ninguém cravar as 15 dezenas</li>
        <li>Volante e vendas exclusivos a partir de 3 de setembro</li>
        <li>Probabilidades continuam idênticas às de qualquer aposta da Lotofácil — nenhuma dezena tem mais chance de sair por ser um concurso especial</li>
      </ul>

      <h2>Vale apostar mais nesse concurso?</h2>
      <p>
        O concurso especial não é uma oportunidade de "furar" a matemática da
        loteria — é um concurso com prêmio maior, mas também com muito mais
        concorrentes, o que aumenta a chance de o prêmio ser dividido entre vários
        ganhadores. A recomendação mais honesta: participe com o mesmo orçamento
        que usaria em qualquer concurso que te interessa. Apostar 10 vezes mais
        "porque o prêmio é maior" não muda a probabilidade a seu favor — só
        aumenta proporcionalmente o quanto você arrisca perder.
      </p>
      <p>
        Se for jogar em grupo, o <a href="/lotofacil/bolao">otimizador de bolão</a>
        monta o plano completo — escolha o pool de dezenas, o orçamento e o nível
        de cobertura desejado. E o <a href="/lotofacil/acumulos">histórico de
        acúmulos</a> mostra os prêmios pagos nas edições anteriores da
        Independência, incluindo a de 2025.
      </p>
    `,
  },

  {
    slug: "quina-como-funciona-probabilidades",
    titulo: "Quina: como funciona e quais são as probabilidades de cada faixa",
    resumo:
      `5 de 80 dezenas, ${SORTEIOS_QUINA} sorteios por semana e 4 faixas de premiação, a partir de 2 acertos. Veja as probabilidades exatas e o que esperar de cada faixa.`,
    data: "2026-07-08",
    categoria: "quina" as const,
    tempoLeitura: 5,
    corpo: `
      <p>
        A Quina é uma das loterias mais antigas do Brasil — existe desde 1994, antes
        mesmo da Mega-Sena. São ${SORTEIOS_QUINA} sorteios por semana (${AGENDA_QUINA}), o mesmo
        ritmo da Lotofácil e do Dia de Sorte. E tem algumas características matemáticas
        que a tornam interessante de analisar.
      </p>

      <h2>Como funciona</h2>
      <p>
        O apostador escolhe entre 5 e 15 números de 1 a 80. A Caixa sorteia 5 dezenas.
        Há 4 faixas de premiação:
      </p>
      <ul>
        <li><strong>Quina (5 acertos):</strong> 1 em 24.040.016</li>
        <li><strong>Quadra (4 acertos):</strong> 1 em 64.107</li>
        <li><strong>Terno (3 acertos):</strong> 1 em 866</li>
        <li><strong>Duque (2 acertos):</strong> 1 em 36</li>
      </ul>
      <p>
        O duque paga com apenas 2 acertos, com probabilidade de 1 em 36. Não é a faixa
        mais fácil da Caixa: os 11 acertos da Lotofácil saem em 1 a cada 11 apostas. E o
        prêmio é pequeno, geralmente de R$ 4 a R$ 6, pouco acima do preço da aposta.
      </p>

      <h2>Comparação com Mega-Sena e Lotofácil</h2>
      <p>
        A probabilidade de acertar a Quina completa (1 em 24 milhões) fica entre a
        Lotofácil (1 em 3,2 milhões) e a Mega-Sena (1 em 50 milhões). Mas o que torna
        a Quina diferente é a combinação de frequência alta (${SORTEIOS_QUINA} sorteios por semana)
        com prêmio a partir de 2 acertos.
      </p>
      <p>
        O prêmio principal da Quina costuma ser menor que o da Mega-Sena: desde 2024, a
        mediana foi de cerca de R$ 10 milhões por aposta ganhadora, contra R$ 53 milhões
        na Mega. Já o acúmulo é tão comum quanto: nesse período, cerca de 86% dos
        concursos das duas terminaram sem ganhador na faixa principal.
        <a href="/analises/quina-acumulos-e-volume-de-apostas">Entenda por quê</a>.
      </p>

      <h2>As probabilidades exatas para aposta simples (5 dezenas)</h2>
      <p>
        Com 80 dezenas disponíveis e 5 sorteadas, o total de combinações possíveis é
        C(80,5) = 24.040.016. As faixas intermediárias:
      </p>
      <ul>
        <li>Terno: C(5,3) × C(75,2) ÷ C(80,5) = 1 em 866</li>
        <li>Quadra: C(5,4) × C(75,1) ÷ C(80,5) = 1 em 64.107</li>
        <li>Duque: C(5,2) × C(75,3) ÷ C(80,5) = 1 em 36</li>
      </ul>
      <p>
        Em média, quem joga a Quina regularmente acerta o duque a cada 36 concursos.
        Com ${SORTEIOS_QUINA} sorteios por semana, isso dá uma vez a cada 6 semanas, para quem joga em
        todos. O terno acontece a cada 866 concursos, quase 3 anos de jogo regular.
      </p>

      <h2>Acompanhe na plataforma</h2>
      <p>
        Os resultados, tabelas estatísticas e ferramentas da Quina estão disponíveis em
        <a href="/quina/resultados">Quina → Resultados</a>. Use o
        <a href="/quina/conferidor">conferidor</a> para ver como qualquer combinação
        teria se saído no histórico completo, ou o
        <a href="/quina/simulador">simulador</a> para ver o resultado financeiro real
        de jogar sempre o mesmo jogo.
      </p>
    `,
  },
  {
    slug: "lotomania-a-loteria-dos-50-numeros",
    titulo: "Lotomania: a lógica inversa da loteria que você marca 50 números para acertar 20",
    resumo:
      "Na Lotomania, o apostador marca 50 de 100 números — e a Caixa sorteia 20. Você ganha tanto acertando muitos quanto acertando zero. A matemática por trás dessa peculiaridade.",
    data: "2026-07-11",
    categoria: "lotomania" as const,
    tempoLeitura: 6,
    corpo: `
      <p>
        A Lotomania tem uma mecânica completamente diferente de todas as outras loterias
        federais — e por isso é frequentemente mal entendida. Este artigo explica como
        ela funciona, por que a faixa de "0 acertos" existe e o que os números reais
        dizem sobre as probabilidades.
      </p>

      <h2>A mecânica básica</h2>
      <p>
        O apostador marca exatamente 50 números de 0 a 99 (100 números no total).
        A Caixa sorteia 20 números. Você então compara suas 50 marcações com os 20
        sorteados. As faixas de premiação são:
      </p>
      <ul>
        <li><strong>20 acertos:</strong> suas 50 marcações contêm todos os 20 sorteados</li>
        <li><strong>19 acertos:</strong> 19 dos 20 sorteados estão entre suas 50 marcações</li>
        <li><strong>18, 17, 16, 15 acertos:</strong> faixas intermediárias</li>
        <li><strong>0 acertos:</strong> nenhum dos 20 sorteados está entre suas 50 marcações</li>
      </ul>
      <p>
        A faixa de 0 acertos é a mais peculiar: você ganha um prêmio por não acertar
        nenhuma das 20 dezenas sorteadas. Isso é possível porque, ao marcar 50 de 100
        números, há uma chance real de que todos os 20 sorteados caiam nos 50 que você
        <em>não</em> marcou.
      </p>

      <h2>Por que a faixa de 0 acertos existe matematicamente</h2>
      <p>
        A probabilidade de seus 50 números não incluírem nenhum dos 20 sorteados é
        calculada assim: dos 100 números, você marcou 50 e deixou 50 de fora. Para
        que nenhum dos 20 sorteados esteja entre seus 50 marcados, todos os 20 precisam
        cair nos seus 50 não-marcados.
      </p>
      <p>
        A probabilidade exata: C(50,20) ÷ C(100,20) ≈ 1 em 11.372.636, exatamente a
        mesma de acertar as 20. É tão rara quanto a faixa principal, mas acontece.
      </p>

      <h2>Qual faixa é mais provável?</h2>
      <p>
        Com 50 marcações e 20 sorteados de 100, a média esperada de acertos é
        50 × 20 ÷ 100 = 10. A distribuição é centrada em 10 acertos, e as faixas
        premiadas (15 a 20 acertos) ficam bem acima da média esperada — por isso
        são raras.
      </p>
      <ul>
        <li>15 acertos: 1 em 112</li>
        <li>16 acertos: 1 em 473</li>
        <li>17 acertos: 1 em 2.777</li>
        <li>18 acertos: 1 em 24.236</li>
        <li>19 acertos: 1 em 352.552</li>
        <li>20 acertos: 1 em 11.372.636</li>
      </ul>

      <h2>A Lotomania é uma boa escolha?</h2>
      <p>
        A Lotomania tem menos apostadores que Mega-Sena e Lotofácil, o que significa
        que quando há ganhador da faixa principal, o prêmio raramente é dividido com
        muitas pessoas. Por outro lado, o prêmio acumula com frequência e pode chegar
        a valores altos para uma loteria de menor volume.
      </p>
      <p>
        O retorno ao apostador é o mesmo de qualquer loteria federal (~43% da
        arrecadação em prêmios). A peculiaridade da faixa de 0 acertos não muda o
        retorno esperado — é apenas uma forma diferente de distribuir prêmios que
        torna a mecânica mais interessante.
      </p>
      <p>
        Acompanhe os resultados e estatísticas em
        <a href="/lotomania/resultados">Lotomania → Resultados</a>.
      </p>
    `,
  },

  {
    slug: "dia-de-sorte-guia-completo",
    titulo: "Dia de Sorte: guia completo para entender a loteria do mês",
    resumo:
      `Com ${SORTEIOS_DIA} sorteios por semana e o menor universo de dezenas (1-31), o Dia de Sorte tem as faixas intermediárias mais acessíveis das loterias federais.`,
    data: "2026-07-09",
    categoria: "diadesorte" as const,
    tempoLeitura: 5,
    corpo: `
      <p>
        O Dia de Sorte foi lançado em maio de 2018 e desde então acumula mais de
        1.200 concursos. Com dezenas de 1 a 31 e um mês sorteado como elemento extra,
        tem a mecânica mais diferente entre as loterias de formato simples.
      </p>

      <h2>O universo pequeno muda tudo</h2>
      <p>
        Com apenas 31 dezenas disponíveis e 7 sorteadas por concurso, a proporção
        é de 22,6% — bem acima dos 10% da Mega-Sena e ainda abaixo dos 60% da
        Lotofácil. O efeito prático: acertar 4 dezenas tem probabilidade de 1 em 37,
        o que torna a 4ª faixa bem mais frequente do que na maioria das loterias.
      </p>
      <p>
        Para quem quer ganhar alguma coisa com mais regularidade, o Dia de Sorte
        oferece as faixas intermediárias mais acessíveis entre as loterias que não
        são a Lotofácil.
      </p>

      <h2>O Mês da Sorte na prática</h2>
      <p>
        A 5ª faixa paga um prêmio pequeno só por acertar o mês — sem precisar acertar
        nenhuma dezena. Com probabilidade de 1 em 12, quem joga em todos os
        concursos acerta o mês, em média, uma vez a cada ${Math.round(12 / SORTEIOS_DIA)} semanas. É um detalhe que torna o
        jogo mais frequentemente "lucrativo" em pequena escala.
      </p>
      <p>
        Os resultados completos, incluindo o Mês da Sorte sorteado, estão disponíveis
        em <a href="/diadesorte/resultados">Dia de Sorte → Resultados</a>.
      </p>

      <h2>Acompanhe as estatísticas</h2>
      <p>
        O <a href="/diadesorte/heatmap">heatmap do Dia de Sorte</a> mostra a frequência
        de cada dezena ao longo dos mais de 1.200 concursos. Como em todas as loterias,
        a variação observada está dentro do esperado por pura aleatoriedade — mas é
        visualmente interessante comparar o comportamento dos últimos 50 concursos
        com o histórico completo.
      </p>
    `,
  },
  {
    slug: "mais-milionaria-trevos-matematica",
    titulo: "+Milionária: a matemática dos trevos e por que eles importam mais do que parecem",
    resumo:
      "Os 2 trevos da +Milionária têm probabilidade de 1 em 15 de acertar os dois certos. Entenda como eles se combinam com as dezenas para criar as 10 faixas.",
    data: "2026-07-10",
    categoria: "maismilionaria" as const,
    tempoLeitura: 5,
    corpo: `
      <p>
        A +Milionária é a loteria federal mais nova (lançada em 2022) e a única que
        combina dois tipos de elemento: dezenas (1-50) e trevos (1-6). Essa combinação
        cria uma estrutura de premiação com 10 faixas que depende de acertos em ambos
        os componentes.
      </p>

      <h2>Por que os trevos importam</h2>
      <p>
        Diferente das dezenas, onde acertar 6 de 50 é 1 em 15.890.700, acertar os
        2 trevos certos de 6 possíveis tem probabilidade de apenas 1 em 15. Isso
        significa que os trevos têm um impacto desproporcional na probabilidade de
        cada faixa.
      </p>
      <p>
        Acertar 3 dezenas sem os trevos não paga nada. Acertar 3 dezenas e 1 trevo
        paga a 8ª faixa. Acertar 3 dezenas e 2 trevos paga a 7ª faixa. Os trevos
        determinam qual das duas faixas é atingida — e a diferença de prêmio entre
        elas pode ser de 2 a 5 vezes.
      </p>

      <h2>A faixa principal mais rara do Brasil</h2>
      <p>
        A 1ª faixa da +Milionária (6 dezenas + 2 trevos) tem probabilidade de 1 em
        238.360.656 — a mais rara entre todas as loterias federais ativas. Por isso
        o prêmio tende a acumular mais e chegar a valores excepcionalmente altos.
        O recorde histórico já ultrapassou R$100 milhões.
      </p>

      <h2>Como conferir seu jogo com trevos</h2>
      <p>
        O <a href="/maismilionaria/conferidor">conferidor da +Milionária</a> neste site
        inclui um seletor de trevos. Além das 6 dezenas, selecione os 2 trevos do seu
        jogo para que o conferidor calcule corretamente em qual faixa cada concurso
        histórico teria sido premiado.
      </p>
      <p>
        Os resultados recentes, com os trevos sorteados destacados em vermelho, estão
        em <a href="/maismilionaria/resultados">+Milionária → Resultados</a>.
      </p>
    `,
  },
  {
    slug: "timemania-time-coracao-analise",
    titulo: "Timemania: análise histórica do Time do Coração e das dezenas de 1 a 80",
    resumo:
      "Com mais de 2.400 concursos desde 2008, a Timemania tem um histórico rico. O que os dados dizem sobre distribuição de dezenas, frequência de acúmulos e o Time do Coração.",
    data: "2026-07-13",
    categoria: "timemania" as const,
    tempoLeitura: 5,
    corpo: `
      <p>
        A Timemania existe desde setembro de 2008 — uma das loterias com maior histórico
        depois da Mega-Sena e da Quina. Com mais de 2.400 concursos e um universo de
        80 dezenas, tem características únicas em relação às outras loterias.
      </p>

      <h2>O maior universo entre as loterias de formato simples</h2>
      <p>
        Com 80 dezenas disponíveis e apenas 7 sorteadas, a Timemania tem a menor
        proporção de dezenas sorteadas por concurso: apenas 8,75%. Isso tem
        consequências diretas:
      </p>
      <ul>
        <li>Dezenas ficam mais tempo sem sair — atrasos longos são normais</li>
        <li>Sequências consecutivas são mais raras do que em outras loterias</li>
        <li>O ciclo completo (todas as 80 dezenas saírem ao menos uma vez) leva muito mais concursos</li>
      </ul>
      <p>
        O <a href="/timemania/tabelas/atraso">histórico de atraso da Timemania</a>
        mostra os recordes por dezena — valores bem maiores do que os da Lotofácil,
        o que é esperado pela proporção menor de dezenas sorteadas.
      </p>

      <h2>O Time do Coração no histórico</h2>
      <p>
        O Time do Coração sorteado aparece nos resultados da Timemania da mesma forma
        que o Mês da Sorte aparece no Dia de Sorte. A lista de times participantes
        varia ao longo dos anos, conforme clubes entram e saem do programa de
        arrecadação da Caixa.
      </p>
      <p>
        A faixa do Time do Coração paga um prêmio fixo pequeno independente das
        dezenas. Quem escolhe seu time e joga regularmente vai acertar essa faixa
        com uma frequência proporcional ao número de times na lista atual.
      </p>

      <h2>Explore os dados</h2>
      <p>
        O <a href="/timemania/heatmap">heatmap da Timemania</a> mostra a frequência
        de cada dezena de 1 a 80. Com 2.400+ concursos no histórico, a distribuição
        está bem próxima da esperada — o que confirma que o sorteio é honesto e que
        qualquer variação visível é ruído estatístico normal.
      </p>
    `,
  },
  {
    slug: "dupla-sena-dois-sorteios-estrategia",
    titulo: "Dupla Sena: como dois sorteios por concurso afetam sua estratégia",
    resumo:
      "Com dois sorteios independentes por aposta, a Dupla Sena dobra aproximadamente suas chances. Mas isso é equivalente a comprar dois bilhetes da Mega-Sena?",
    data: "2026-07-16",
    categoria: "duplasena" as const,
    tempoLeitura: 5,
    corpo: `
      <p>
        A Dupla Sena existe desde 2001 e tem uma mecânica que a diferencia: cada
        aposta é conferida em dois sorteios distintos realizados no mesmo concurso.
        O que isso significa na prática para probabilidades e estratégia?
      </p>

      <h2>Dois sorteios, dobro de chances?</h2>
      <p>
        Tecnicamente sim, mas com uma nuance. A probabilidade de acertar a sena em
        pelo menos um dos dois sorteios é:
      </p>
      <p>
        1 − (1 − 1/15.890.700)² ≈ 1 em 7.945.350
      </p>
      <p>
        Isso é quase o dobro da probabilidade de um único sorteio — e é matematicamente
        equivalente a jogar dois bilhetes diferentes numa loteria de sorteio único. A
        diferença real é que você não precisa escolher duas combinações: com um único
        jogo, você já está coberto nos dois sorteios.
      </p>

      <h2>Comparação com a Mega-Sena</h2>
      <p>
        A Dupla Sena usa dezenas de 1 a 50 (não 1-60 como a Mega-Sena), então o
        universo é menor e a probabilidade de acertar é maior por sorteio. Um único
        sorteio da Dupla Sena tem probabilidade de 1 em 15.890.700 — mais de 3 vezes
        mais provável que a Mega-Sena. Com o segundo sorteio incluído, fica 1 em
        ~7.945.350 — ainda mais de 6 vezes mais provável que a Mega.
      </p>

      <h2>As 8 faixas na prática</h2>
      <p>
        Com 4 faixas por sorteio (sena, quina, quadra e terno), cada faixa existe
        em duplicata. É possível, em teoria, ganhar em ambos os sorteios no mesmo
        concurso — dois prêmios pelo preço de uma aposta.
      </p>
      <p>
        Confira o histórico completo dos dois sorteios em
        <a href="/duplasena/resultados">Dupla Sena → Resultados</a>, onde o 1º e
        o 2º sorteio aparecem separados visualmente.
      </p>
    `,
  },
  {
    slug: "super-sete-colunas-independentes-curiosidades",
    titulo: "Super Sete: as curiosidades matemáticas de uma loteria com 7 colunas independentes",
    resumo:
      "Com 10 milhões de combinações possíveis e dezenas que podem se repetir, a Super Sete tem propriedades estatísticas completamente diferentes de todas as outras loterias.",
    data: "2026-07-17",
    categoria: "supersete" as const,
    tempoLeitura: 5,
    corpo: `
      <p>
        A Super Sete foi lançada em outubro de 2020 e já tem quase 900 concursos.
        Sua mecânica de 7 colunas independentes cria propriedades estatísticas únicas
        que não aparecem em nenhuma outra loteria federal.
      </p>

      <h2>O mesmo dígito em múltiplas colunas</h2>
      <p>
        Porque cada coluna é sorteada independentemente, o mesmo dígito pode aparecer
        em várias colunas no mesmo concurso. No concurso 869, o resultado foi
        [8, 7, 4, 3, 9, 6, 6] — o dígito 6 apareceu nas colunas C6 e C7.
      </p>
      <p>
        No histórico da Super Sete, resultados com dois dígitos iguais são comuns —
        com probabilidade de exatamente 63% para qualquer par de colunas ter o mesmo
        dígito (pelo problema do aniversário aplicado a 7 escolhas de 10 opções).
        Resultados com três ou mais repetições existem mas são mais raros.
      </p>

      <h2>A soma mais previsível de todas as loterias</h2>
      <p>
        Com apenas 22 somas possíveis (de 0+0+0+0+0+0+0=0 a 9+9+9+9+9+9+9=63),
        a distribuição de somas da Super Sete é a mais compacta entre todas as loterias.
        A soma média esperada é 31,5 (média de cada coluna × 7 = 4,5 × 7).
        No <a href="/supersete/tabelas/soma">histograma de somas</a>, você pode ver
        como a distribuição real se compara com o esperado.
      </p>

      <h2>O heatmap por coluna</h2>
      <p>
        O <a href="/supersete/heatmap">heatmap da Super Sete</a> neste site usa uma
        visualização especial: em vez de colorir dezenas num volante linear, ele mostra
        a frequência de cada dígito (0-9) numa grade de 10 × 7. Isso permite ver,
        por exemplo, se o dígito 9 aparece com mais frequência na coluna C3 do que nas
        outras — o que seria evidência de viés, mas que (como esperado) não existe
        nos dados reais.
      </p>

      <h2>3 números por coluna: quando faz sentido</h2>
      <p>
        Escolher 3 números em vez de 1 por coluna aumenta a probabilidade de acertar
        aquela coluna de 10% para 30% — um aumento de 3 vezes. Mas o custo também
        aumenta 3 vezes (para uma coluna) ou 3⁷ = 2.187 vezes (para todas as 7
        colunas com 3 números cada). Como em todas as loterias, a eficiência por real
        gasto é idêntica independente da estratégia de aposta.
      </p>
    `,
  },

  {
    slug: "quina-acumulos-e-volume-de-apostas",
    titulo: "Quina: com que frequência ela acumula, e por quê",
    resumo:
      "Desde 2024, 86% dos concursos da Quina terminaram sem ganhador nas 5 dezenas, praticamente o mesmo que na Mega-Sena. O motivo está no volume de apostas.",
    data: "2026-09-05",
    categoria: "quina" as const,
    tempoLeitura: 5,
    corpo: `
      <p>
        A Quina sorteia 5 dezenas entre 80 números, ${SORTEIOS_QUINA} vezes por semana:
        ${AGENDA_QUINA}. Na aposta mínima, de 5 dezenas, a chance de acertar a quina é de
        1 em 24.040.016, cerca do dobro da chance de acertar a sena da Mega-Sena
        (1 em 50.063.860). Mesmo assim, ela acumula quase sempre.
      </p>

      <h2>O que o histórico mostra</h2>
      <div class="tabela-scroll">
        <table class="tabela-dados">
          <thead>
            <tr><th>Concursos sem ganhador na faixa principal</th><th class="num">Quina</th><th class="num">Mega-Sena</th></tr>
          </thead>
          <tbody>
            <tr><td>Todo o histórico</td><td class="num">63,1%</td><td class="num">78,5%</td></tr>
            <tr><td>Desde 2024</td><td class="num">86,0%</td><td class="num">85,5%</td></tr>
          </tbody>
        </table>
      </div>
      <p>
        No histórico completo, a Quina acumulou menos que a Mega-Sena. Essa diferença
        desapareceu: desde 2024, as duas ficam sem ganhador em cerca de 6 de cada 7
        concursos. Já houve 28 concursos seguidos da Quina sem ganhador, em 2026. Veja
        todas as sequências na <a href="/quina/acumulos">linha do tempo de acúmulos da
        Quina</a>. <em>Dados até o concurso 7193.</em>
      </p>

      <h2>Por que ela acumula tanto</h2>
      <p>
        O que decide se alguém acerta é quantas combinações diferentes foram apostadas
        naquele concurso. Num concurso comum de 2026, a arrecadação da Quina equivale a
        cerca de 3,2 milhões de apostas simples, para 24 milhões de combinações
        possíveis: por volta de 13%. Com essa cobertura, o esperado é que quase 9 em
        cada 10 concursos terminem sem ganhador, e é o que acontece.
      </p>
      <p>
        Ter mais sorteios por semana não muda isso. A Quina tem ${SORTEIOS_QUINA}, contra 3 da
        Mega-Sena, então há mais oportunidades de sair um prêmio ao longo do ano. Mas a
        chance de cada concurso depende só das apostas feitas para ele.
      </p>
      <p>
        As exceções são a Quina de São João, em junho, que atrai muito mais apostas, e
        a Quina Friday: elas não acumulam. Se ninguém fizer 5 acertos, o prêmio passa
        para a faixa seguinte.
      </p>

      <h2>As outras 3 faixas de premiação</h2>
      <p>
        A Quina paga a partir de apenas 2 acertos, com probabilidade de 1 em 36 na
        aposta mínima. Vem daí a fama de "pagar mais fácil". Mas o duque rende pouco,
        geralmente de R$ 4 a R$ 6, e outras loterias têm faixas mais prováveis, como os
        11 acertos da Lotofácil (1 em 11).
      </p>
      <div class="tabela-scroll">
        <table class="tabela-dados">
          <thead>
            <tr><th>Acertos</th><th class="num">Probabilidade (aposta de 5 dezenas)</th></tr>
          </thead>
          <tbody>
            <tr><td>5 (Quina)</td><td class="num">1 em 24.040.016</td></tr>
            <tr><td>4 (Quadra)</td><td class="num">1 em 64.107</td></tr>
            <tr><td>3 (Terno)</td><td class="num">1 em 866</td></tr>
            <tr><td>2 (Duque)</td><td class="num">1 em 36</td></tr>
          </tbody>
        </table>
      </div>

      <h2>O que a tabela de frequência mostra (e não mostra)</h2>
      <p>
        Com mais de 7 mil concursos realizados desde 1994, a Quina tem o maior
        histórico entre as loterias da Caixa — o suficiente para que a frequência
        de cada dezena já esteja próxima do esperado: 1 saída a cada 16 concursos, em
        média. A <a href="/quina/tabelas/frequencia">tabela de frequência da Quina</a>
        mostra esse histórico completo — útil para curiosidade, não para prever o
        próximo sorteio.
      </p>

      <h2>Conclusão</h2>
      <p>
        A Quina é mais fácil de acertar que a Mega-Sena, mas também recebe menos
        apostas por concurso. O resultado é que as duas acumulam na mesma proporção. E o
        fato de estar acumulada não muda a sua chance: ela continua sendo de 1 em 24
        milhões por aposta simples.
      </p>
    `,
  },

  {
    slug: "lotomania-quantos-concursos-para-premiar",
    titulo: "Lotomania: em quantos concursos, em média, você teria alguma faixa premiada",
    resumo:
      "Apostando o mínimo de 50 dezenas repetidamente, quantos concursos você precisaria acompanhar até acertar 15 ou mais — ou zero? Os números exatos.",
    data: "2026-09-06",
    categoria: "lotomania" as const,
    tempoLeitura: 5,
    corpo: `
      <p>
        Na Lotomania, o apostador marca 50 números de 100, e a Caixa sorteia 20.
        As faixas premiadas vão de 15 a 20 acertos — e também incluem 0 acertos,
        a faixa mais curiosa da loteria.
      </p>

      <h2>A simetria entre acertar tudo e não acertar nada</h2>
      <p>
        Um detalhe pouco conhecido: a probabilidade de acertar 0 das 20 dezenas
        sorteadas é exatamente igual à de acertar as 20 — ambas em torno de
        1 em 11.372.636. Isso é consequência direta da simetria da distribuição
        hipergeométrica quando o apostador marca metade do universo (50 de 100):
        cada dezena sorteada tem exatamente a mesma chance de estar dentro ou fora
        do seu cartão.
      </p>
      <p>
        Na prática, isso significa que "tentar acertar zero de propósito" não é
        mais fácil nem mais difícil do que tentar acertar tudo — e escolher os
        números de forma aparentemente estratégica não muda nenhuma das duas
        probabilidades.
      </p>

      <h2>Probabilidades de cada faixa (aposta mínima de 50 dezenas)</h2>
      <div class="tabela-scroll">
        <table class="tabela-dados">
          <thead>
            <tr><th>Acertos</th><th class="num">Probabilidade</th></tr>
          </thead>
          <tbody>
            <tr><td>20</td><td class="num">1 em 11.372.636</td></tr>
            <tr><td>19</td><td class="num">1 em 352.552</td></tr>
            <tr><td>18</td><td class="num">1 em 24.236</td></tr>
            <tr><td>17</td><td class="num">1 em 2.777</td></tr>
            <tr><td>16</td><td class="num">1 em 473</td></tr>
            <tr><td>15</td><td class="num">1 em 112</td></tr>
            <tr><td>0</td><td class="num">1 em 11.372.636</td></tr>
          </tbody>
        </table>
      </div>
      <p>
        A faixa de 15 acertos é, de longe, a mais acessível — em média, 1 a cada
        112 cartões de 50 dezenas acerta pelo menos essa faixa. É por isso que a
        Lotomania costuma ter muito mais ganhadores nas faixas intermediárias do
        que a Mega-Sena ou a Quina têm nas suas.
      </p>

      <h2>Quantos concursos até "algum" prêmio</h2>
      <p>
        Combinando todas as faixas premiadas (0, 15 a 20 acertos), a chance de um
        único cartão ser premiado em algum nível, num único concurso, fica
        em torno de 1 em 88. Jogando o mesmo cartão em todos os concursos (a Lotomania
        sorteia ${agendaPorExtenso("lotomania")}), isso equivale, em expectativa, a
        um prêmio a cada 7 meses, quase sempre o de 15 acertos —
        um número útil para calibrar expectativa, não uma promessa: cada concurso
        continua sendo um evento independente, sem nenhuma "conta" acumulada a seu
        favor.
      </p>
      <p>
        Acompanhe o histórico de acúmulos na <a href="/lotomania/acumulos">linha do
        tempo de acúmulos da Lotomania</a> e a distribuição real das dezenas na
        <a href="/lotomania/tabelas/frequencia"> tabela de frequência</a>.
      </p>
    `,
  },

  {
    slug: "dia-de-sorte-qual-mes-sai-mais",
    titulo: "Dia de Sorte: qual mês sai mais (e por que isso não muda sua estratégia)",
    resumo:
      "Com 12 meses possíveis e centenas de concursos no histórico, algum mês naturalmente lidera o ranking de frequência. O que isso significa de verdade.",
    data: "2026-09-07",
    categoria: "diadesorte" as const,
    tempoLeitura: 4,
    corpo: `
      <p>
        O Mês da Sorte tem só 12 opções possíveis — um universo bem menor que as
        dezenas de qualquer loteria. Isso faz com que, no histórico acumulado desde
        2018, alguns meses apareçam visivelmente mais que outros. É tentador ler
        significado nisso, mas a matemática conta uma história mais simples.
      </p>

      <h2>A variação esperada num universo pequeno</h2>
      <p>
        Com apenas 12 categorias possíveis, a variação natural entre elas é
        proporcionalmente maior do que entre as 25 dezenas da Lotofácil ou as 60 da
        Mega-Sena. Com centenas de concursos realizados, cada mês deveria aparecer
        aproximadamente a mesma quantidade de vezes (1/12 do total) — mas o desvio
        padrão relativo de um universo de 12 opções é maior que o de universos
        maiores, então diferenças de alguns pontos percentuais entre o mês "líder"
        e o "lanterna" são inteiramente esperadas, não evidência de viés.
      </p>

      <h2>Por que o mês líder muda com o tempo</h2>
      <p>
        Se você olhar o ranking de meses mais sorteados hoje e comparar com o
        ranking de um ano atrás, o mês líder provavelmente já mudou. Isso é o
        comportamento esperado de qualquer processo aleatório de 12 categorias:
        a liderança "passeia" entre as opções conforme mais concursos acontecem,
        sem nenhuma categoria ter vantagem real.
      </p>

      <h2>O que muda de verdade: a faixa do mês</h2>
      <p>
        A única coisa que importa matematicamente é que a probabilidade de acertar
        o mês sorteado é sempre 1 em 12, independentemente de qual mês você escolhe
        ou de qual saiu recentemente. Escolher "o mês que está devendo" não aumenta
        nem diminui essa chance — ela é fixa em 1/12 para qualquer mês, em qualquer
        concurso.
      </p>
      <p>
        Veja a distribuição completa na <a href="/diadesorte/tabelas/frequencia">
        tabela de frequência do Dia de Sorte</a>, que inclui tanto as dezenas quanto
        o Mês da Sorte.
      </p>

      <h2>Conclusão</h2>
      <p>
        Com um universo pequeno de 12 meses, é normal ver algum "líder" no
        histórico — mas essa liderança é ruído estatístico esperado, não sinal.
        A chance de qualquer mês sair no próximo concurso continua sendo,
        sempre, 1 em 12.
      </p>
    `,
  },

  {
    slug: "mais-milionaria-vale-pagar-mais-caro",
    titulo: "+Milionária: vale pagar mais caro pela aposta? Comparando custo e probabilidade real",
    resumo:
      "A aposta da +Milionária custa mais que a maioria das outras loterias. O que esse valor extra compra em termos de probabilidade e estrutura de prêmios.",
    data: "2026-09-08",
    categoria: "maismilionaria" as const,
    tempoLeitura: 5,
    corpo: `
      <p>
        A aposta mínima da +Milionária (6 dezenas de 1 a 50, mais 2 trevos de 1 a 6)
        custa R$ 6,00 — o mesmo preço da aposta simples da Mega-Sena e bem mais
        que a Lotofácil. Vale a pena o preço extra?
      </p>

      <h2>O que o preço extra compra</h2>
      <p>
        O valor mais alto financia duas coisas que as outras loterias não têm: os
        2 trevos (um sorteio adicional e independente de 1 a 6) e um prêmio mínimo
        garantido na faixa principal de R$ 10 milhões — bem acima do que a Mega-Sena
        garante como prêmio mínimo. A estrutura de 10 faixas de premiação também é
        a mais ampla entre as loterias de dezenas, com prêmios a partir de apenas
        1 trevo acertado (sem nenhuma dezena).
      </p>

      <h2>Comparando a probabilidade da faixa principal</h2>
      <div class="tabela-scroll">
        <table class="tabela-dados">
          <thead>
            <tr><th>Loteria</th><th class="num">Preço</th><th class="num">Prob. faixa principal</th></tr>
          </thead>
          <tbody>
            <tr><td>Mega-Sena</td><td class="num">R$ 6,00</td><td class="num">1 em 50.063.860</td></tr>
            <tr><td>+Milionária</td><td class="num">R$ 6,00</td><td class="num">1 em 238.360.500</td></tr>
          </tbody>
        </table>
      </div>
      <p>
        A faixa principal da +Milionária (6 dezenas + 2 trevos) é quase 5 vezes
        mais difícil que a sena da Mega-Sena — resultado de multiplicar a
        probabilidade das dezenas (1 em 15.890.700) pela dos 2 trevos (1 em 15).
        Pelo mesmo preço da Mega-Sena, a faixa principal fica bem mais difícil;
        em troca vêm um prêmio mínimo maior e faixas extras de premiação.
      </p>

      <h2>Os trevos isoladamente</h2>
      <p>
        Acertar os 2 trevos sozinhos, sem nenhuma dezena, já paga um prêmio fixo —
        com probabilidade de 1 em 15. É a faixa mais acessível da +Milionária,
        parecida com o papel que o "acerto do mês" tem no Dia de Sorte: um prêmio
        de consolação alcançável, isolado da dificuldade das dezenas.
      </p>

      <h2>Conclusão</h2>
      <p>
        O preço mais alto da +Milionária não torna a faixa principal mais fácil —
        pelo contrário. O que ele compra é uma estrutura de prêmios mais ampla e um
        piso mínimo garantido maior. Se o objetivo é maximizar a chance de ganhar
        qualquer prêmio, vale comparar a <a href="/maismilionaria/probabilidades">
        tabela de probabilidades por faixa</a> antes de decidir onde apostar.
      </p>
    `,
  },

  {
    slug: "timemania-custo-por-faixa-comparado",
    titulo: "Timemania: o que o Time do Coração realmente muda nas suas chances",
    resumo:
      "A Timemania tem uma faixa premiada exclusiva para quem acerta o Time do Coração sorteado — mesmo sem nenhuma dezena. O que essa faixa vale de fato.",
    data: "2026-09-09",
    categoria: "timemania" as const,
    tempoLeitura: 5,
    corpo: `
      <p>
        A Timemania sorteia 7 dezenas de 1 a 80, mas tem uma peculiaridade que
        nenhuma outra loteria da Caixa tem: além das dezenas, o apostador escolhe
        um "Time do Coração" entre uma lista de times de futebol, e há uma faixa de
        prêmio exclusiva para quem acerta o time sorteado — mesmo com zero dezenas.
      </p>

      <h2>Probabilidades por faixa (aposta mínima de 10 dezenas)</h2>
      <div class="tabela-scroll">
        <table class="tabela-dados">
          <thead>
            <tr><th>Acertos</th><th class="num">Probabilidade</th></tr>
          </thead>
          <tbody>
            <tr><td>7 (principal)</td><td class="num">1 em 26.472.637</td></tr>
            <tr><td>6</td><td class="num">1 em 216.103</td></tr>
            <tr><td>5</td><td class="num">1 em 5.220</td></tr>
            <tr><td>4</td><td class="num">1 em 276</td></tr>
            <tr><td>3</td><td class="num">1 em 29</td></tr>
            <tr><td>Time do Coração</td><td class="num">depende do nº de times cadastrados</td></tr>
          </tbody>
        </table>
      </div>
      <p>
        A faixa do Time do Coração funciona de forma diferente das outras: em vez
        de uma probabilidade combinatória fixa, ela depende de quantos times estão
        na lista oficial da Caixa (atualmente mais de 80) e de quantos apostadores
        escolheram o mesmo time. Escolher um time menos popular não muda a
        probabilidade de ele ser sorteado, mas pode significar dividir o prêmio
        com menos gente, caso ele saia.
      </p>

      <h2>Por que 3 acertos já premia</h2>
      <p>
        Com a menor faixa premiada em apenas 3 acertos (probabilidade de 1 em 29),
        a Timemania tem uma das faixas de entrada mais acessíveis entre as
        loterias federais — parecida com a faixa de 2 acertos da Quina. Isso ajuda
        a explicar por que a Timemania tem, proporcionalmente, um número alto de
        ganhadores em faixas menores a cada concurso.
      </p>

      <h2>Conclusão</h2>
      <p>
        O Time do Coração não muda a matemática das dezenas — é uma faixa
        completamente separada, com sua própria mecânica de premiação. Escolher
        um time não é uma "aposta extra" que aumenta sua chance nas dezenas; é uma
        segunda chance, independente, de ganhar algo mesmo com zero acertos.
        Veja o histórico completo na <a href="/timemania/tabelas/frequencia">tabela
        de frequência da Timemania</a>.
      </p>
    `,
  },

  {
    slug: "dupla-sena-repeticao-entre-sorteios",
    titulo: "Dupla Sena: com que frequência as mesmas dezenas saem nos dois sorteios do mesmo concurso",
    resumo:
      "Cada concurso da Dupla Sena tem dois sorteios independentes, com as mesmas 50 bolinhas usadas nos dois. Isso significa que os mesmos números podem se repetir — e os dados mostram com que frequência isso já aconteceu.",
    data: "2026-09-10",
    categoria: "duplasena" as const,
    tempoLeitura: 5,
    corpo: `
      <p>
        Na Dupla Sena, cada concurso tem dois sorteios de 6 dezenas entre 50
        números — o 1º e o 2º sorteio. As bolinhas usadas no 1º sorteio voltam
        para a esfera antes do 2º, o que significa que uma mesma dezena pode, sim,
        ser sorteada nos dois sorteios do mesmo concurso.
      </p>

      <h2>Qual a chance de repetição entre os dois sorteios</h2>
      <p>
        Se os dois sorteios fossem completamente independentes (o que são), a
        quantidade esperada de dezenas repetidas entre o 1º e o 2º sorteio segue
        uma distribuição hipergeométrica: em média, 6 × (6/50) = 0,72 dezenas
        repetidas por concurso. Ou seja, é comum que nenhuma dezena se repita, e
        relativamente raro que duas ou mais se repitam no mesmo concurso.
      </p>
      <p>
        Isso é visível na <a href="/duplasena/tabelas/repetidas">tabela de
        repetidas da Dupla Sena</a>, que compara diretamente o 1º e o 2º sorteio de
        cada concurso — uma tabela que não existe nas loterias de sorteio único.
      </p>

      <h2>Dois sorteios não são o mesmo que duas apostas</h2>
      <p>
        Uma dúvida comum é se apostar na Dupla Sena "dobra" a chance de ganhar,
        como se fossem dois bilhetes da Mega-Sena. Não exatamente: são duas
        chances independentes de ganhar com o mesmo conjunto de dezenas escolhido,
        o que de fato aumenta a chance de acertar <em>algo</em> no concurso — mas
        cada sorteio individual mantém a mesma probabilidade combinatória de
        1 em 15.890.700 para a sena (aposta mínima de 6 dezenas).
      </p>
      <div class="tabela-scroll">
        <table class="tabela-dados">
          <thead>
            <tr><th>Acertos</th><th class="num">Probabilidade (por sorteio)</th></tr>
          </thead>
          <tbody>
            <tr><td>6 (sena)</td><td class="num">1 em 15.890.700</td></tr>
            <tr><td>5 (quina)</td><td class="num">1 em 60.192</td></tr>
            <tr><td>4 (quadra)</td><td class="num">1 em 1.120</td></tr>
            <tr><td>3 (terno)</td><td class="num">1 em 60</td></tr>
          </tbody>
        </table>
      </div>

      <h2>Conclusão</h2>
      <p>
        A repetição de dezenas entre o 1º e o 2º sorteio é um evento estatístico
        esperado, não uma coincidência rara — e não indica nenhum padrão a ser
        explorado. Com dois sorteios genuinamente independentes, a estratégia mais
        honesta continua sendo escolher as dezenas uma vez e deixar a matemática
        seguir seu curso nos dois sorteios.
      </p>
    `,
  },

  {
    slug: "super-sete-repeticao-por-coluna",
    titulo: "Super Sete: o que a repetição de dígitos entre colunas revela (e não revela)",
    resumo:
      "Com 7 colunas sorteadas de forma independente entre 0 e 9, é comum ver o mesmo dígito aparecer duas ou mais vezes num resultado. Veja o que os números dizem sobre isso.",
    data: "2026-09-11",
    categoria: "supersete" as const,
    tempoLeitura: 4,
    corpo: `
      <p>
        Diferente de todas as outras loterias da Caixa, a Super Sete não sorteia
        dezenas únicas de um conjunto — ela sorteia um dígito de 0 a 9,
        independentemente, para cada uma das 7 colunas. Isso muda completamente
        a estatística do jogo.
      </p>

      <h2>Cada coluna é um sorteio próprio</h2>
      <p>
        Como cada coluna tem sua própria urna de 0 a 9, a probabilidade de acertar
        um dígito numa única coluna é sempre 10% (1 em 10) — independentemente do
        que saiu nas outras colunas ou em concursos anteriores. Não existe conceito
        de "atraso" entre colunas diferentes, porque tecnicamente são 7 sorteios
        separados acontecendo ao mesmo tempo.
      </p>

      <h2>Por que dígitos repetidos são tão comuns</h2>
      <p>
        Pelo problema do aniversário aplicado a 7 sorteios de 10 opções, a chance
        de pelo menos duas das 7 colunas saírem com o mesmo dígito no mesmo
        concurso é de aproximadamente 88% — ou seja, é o resultado mais comum, não
        uma coincidência. Resultados com todos os 7 dígitos diferentes entre si
        são, na verdade, a minoria dos concursos.
      </p>
      <p>
        Isso é bem diferente das loterias de dezenas únicas (Mega-Sena, Lotofácil
        etc.), onde por definição nenhuma dezena se repete dentro do mesmo
        sorteio. Compare com a <a href="/supersete/tabelas/repetidas">tabela de
        repetição por coluna da Super Sete</a> para ver a distribuição real.
      </p>

      <h2>O que isso significa para apostar em mais de 1 número por coluna</h2>
      <p>
        Apostar em 2 ou 3 números na mesma coluna aumenta proporcionalmente a
        chance de acertar aquela coluna (de 10% para 20% ou 30%), mas o custo sobe
        na mesma proporção. Como em qualquer loteria, o retorno esperado por real
        gasto continua sendo o mesmo — a decisão de quantas colunas "reforçar" é
        sobre orçamento e apetite ao risco, não sobre uma vantagem matemática
        escondida.
      </p>

      <h2>Conclusão</h2>
      <p>
        Dígitos repetidos entre colunas na Super Sete não são um sinal nem uma
        anomalia — são o resultado esperado de 7 sorteios independentes de apenas
        10 opções cada. Entender isso ajuda a interpretar os resultados sem cair
        na tentação de ver padrão onde só existe combinatória.
      </p>
    `,
  },

  {
    slug: "como-jogar-lotofacil-regras-completas",
    titulo: "Como jogar na Lotofácil: regras e preço",
    resumo:
      "15 a 20 dezenas de 1 a 25, sorteios de segunda a sexta e aos domingos, aposta a partir de R$ 3,50. O guia rápido com tudo que você precisa saber antes de apostar.",
    data: "2026-08-24",
    categoria: "lotofacil" as const,
    tempoLeitura: 4,
    perguntasFrequentes: [
      { pergunta: "Quanto custa jogar na Lotofácil?", resposta: "A aposta mínima, com 15 dezenas, custa R$ 3,50. Marcar mais dezenas (até o máximo de 20) multiplica o preço pelo número de jogos de 15 contidos nela: 16 dezenas valem 16 apostas (R$ 56,00) e 20 dezenas valem 15.504 apostas (R$ 54.264,00)." },
      { pergunta: "Que dia é o sorteio da Lotofácil?", resposta: "De segunda a sexta, às 21h, e aos domingos, às 11h (horário de Brasília). Desde 19/07/2026 o sorteio de sábado passou para domingo." },
      { pergunta: "Quantos números eu escolho na Lotofácil?", resposta: "De 15 a 20 números, entre 1 e 25. A Caixa sorteia 15 dezenas." },
      { pergunta: "Com quantos pontos a Lotofácil já paga prêmio?", resposta: "A partir de 11 acertos das 15 dezenas sorteadas." },
    ],
    corpo: `
      <p>
        A Lotofácil está entre as loterias com mais sorteios por semana da Caixa
        (seis) e tem uma das faixas de premiação mais generosas do país — você já ganha algo
        acertando "só" 11 das 15 dezenas sorteadas.
      </p>

      <h2>Como funciona a aposta</h2>
      <p>
        Você escolhe de <strong>15 a 20 números entre 1 e 25</strong>. A Caixa
        sorteia 15 dezenas. A aposta mínima (15 números) custa <strong>R$ 3,50</strong>;
        marcar mais números aumenta o preço e o número de combinações cobertas
        na mesma proporção — sem "desconto": 16 números cobrem 16 jogos de 15
        (R$ 56,00); 20 números cobrem 15.504 (R$ 54.264,00).
      </p>

      <h2>Quando é o sorteio</h2>
      <p>
        <strong>De segunda a sexta, às 21h, e aos domingos, às 11h</strong>
        (horário de Brasília). Desde 19/07/2026, o sorteio que era no sábado passou
        para domingo de manhã.
      </p>

      <h2>Faixas de premiação</h2>
      <div class="tabela-scroll">
        <table class="tabela-dados">
          <thead><tr><th>Acertos</th><th class="num">Probabilidade (aposta mínima)</th></tr></thead>
          <tbody>
            <tr><td>15</td><td class="num">1 em 3.268.760</td></tr>
            <tr><td>14</td><td class="num">1 em 21.792</td></tr>
            <tr><td>13</td><td class="num">1 em 692</td></tr>
            <tr><td>12</td><td class="num">1 em 60</td></tr>
            <tr><td>11</td><td class="num">1 em 11</td></tr>
          </tbody>
        </table>
      </div>

      <h2>Onde apostar</h2>
      <p>
        Em qualquer casa lotérica credenciada, ou pelo site/aplicativo Loterias
        Caixa. Dá para escolher os números manualmente, pela Surpresinha (sistema
        escolhe por você) ou pela Teimosinha (repete a mesma aposta em vários
        concursos seguidos).
      </p>
      <p>
        Quer entender a matemática por trás das faixas de premiação e por que
        alguns padrões de jogo parecem mais comuns? Veja o artigo de
        <a href="/dicas/frequencia">frequência das dezenas</a> e a
        <a href="/lotofacil/gerador">ferramenta de geração de jogos</a>.
      </p>
    `,
  },

  {
    slug: "como-jogar-mega-sena-regras-completas",
    titulo: "Como jogar na Mega-Sena: regras e preço",
    resumo:
      "6 a 20 dezenas de 1 a 60, sorteios às terças, quintas e domingos, aposta a partir de R$ 6,00. O guia rápido com tudo sobre a loteria mais famosa do Brasil.",
    data: "2026-08-24",
    categoria: "megasena" as const,
    tempoLeitura: 4,
    perguntasFrequentes: [
      { pergunta: "Quanto custa jogar na Mega-Sena?", resposta: "A aposta mínima, com 6 dezenas, custa R$ 6,00. Marcar mais dezenas (até o máximo de 20) aumenta o preço proporcionalmente." },
      { pergunta: "Que dia é o sorteio da Mega-Sena?", resposta: "Terças e quintas, às 21h, e domingos, às 11h (horário de Brasília). Desde 19/07/2026 o sorteio de sábado passou para domingo. Concursos especiais, como a Mega da Virada, têm data própria." },
      { pergunta: "Quantos números eu escolho na Mega-Sena?", resposta: "De 6 a 20 números, entre 1 e 60. A Caixa sorteia 6 dezenas." },
      { pergunta: "O que acontece se ninguém acertar as 6 dezenas?", resposta: "O prêmio acumula e é somado ao prêmio do próximo concurso." },
    ],
    corpo: `
      <p>
        A Mega-Sena é a loteria mais conhecida do país — e também a que concentra
        os maiores prêmios, especialmente na tradicional Mega da Virada, em 31 de
        dezembro.
      </p>

      <h2>Como funciona a aposta</h2>
      <p>
        Você escolhe de <strong>6 a 20 números entre 1 e 60</strong>. A Caixa
        sorteia 6 dezenas. A aposta mínima (6 números) custa <strong>R$ 6,00</strong>.
        Apostar em mais números aumenta proporcionalmente o preço e a cobertura de
        combinações.
      </p>

      <h2>Quando é o sorteio</h2>
      <p>
        <strong>Terças e quintas, às 21h, e domingos, às 11h</strong> (horário de
        Brasília). Desde 19/07/2026, o sorteio que era no sábado passou para
        domingo de manhã. Concursos especiais, como a Mega da Virada, têm data
        própria fora dessa agenda regular.
      </p>

      <h2>Faixas de premiação</h2>
      <div class="tabela-scroll">
        <table class="tabela-dados">
          <thead><tr><th>Acertos</th><th class="num">Probabilidade (aposta mínima)</th></tr></thead>
          <tbody>
            <tr><td>6 (sena)</td><td class="num">1 em 50.063.860</td></tr>
            <tr><td>5 (quina)</td><td class="num">1 em 154.518</td></tr>
            <tr><td>4 (quadra)</td><td class="num">1 em 2.332</td></tr>
          </tbody>
        </table>
      </div>
      <p>
        Se ninguém acertar as 6 dezenas, o prêmio acumula para o próximo concurso
        — é esse acúmulo que faz os prêmios da Mega-Sena chegarem a valores tão
        altos.
      </p>

      <h2>Onde apostar</h2>
      <p>
        Em qualquer casa lotérica credenciada, ou pelo site/aplicativo Loterias
        Caixa, com opção de Surpresinha e Teimosinha. Veja a
        <a href="/analises/mega-da-virada-2026-matematica-premio">matemática por
        trás do prêmio da Mega da Virada</a> e a
        <a href="/megasena/gerador">ferramenta de geração de jogos</a>.
      </p>
    `,
  },

  {
    slug: "como-jogar-quina-regras-completas",
    titulo: "Como jogar na Quina: regras e preço",
    resumo:
      `5 a 15 dezenas de 1 a 80, ${SORTEIOS_QUINA} sorteios por semana, aposta a partir de R$ 3,00 — e prêmio a partir de apenas 2 acertos. Tudo o que você precisa saber.`,
    data: "2026-08-24",
    categoria: "quina" as const,
    tempoLeitura: 4,
    perguntasFrequentes: [
      { pergunta: "Quanto custa jogar na Quina?", resposta: "A aposta mínima, com 5 dezenas, custa R$ 3,00. Marcar mais dezenas (até o máximo de 15) aumenta o preço proporcionalmente." },
      { pergunta: "Que dia é o sorteio da Quina?", resposta: `De ${AGENDA_QUINA} (horário de Brasília).` },
      { pergunta: "Quantos números eu escolho na Quina?", resposta: "De 5 a 15 números, entre 1 e 80. A Caixa sorteia 5 dezenas." },
      { pergunta: "Com quantos pontos a Quina já paga prêmio?", resposta: "A partir de apenas 2 acertos (duque), com chance de 1 em 36 na aposta de 5 dezenas." },
    ],
    corpo: `
      <p>
        A Quina é uma das loterias mais antigas da Caixa (desde 1994) e já paga
        prêmio a quem acerta apenas 2 números.
      </p>

      <h2>Como funciona a aposta</h2>
      <p>
        Você escolhe de <strong>5 a 15 números entre 1 e 80</strong>. A Caixa
        sorteia 5 dezenas. A aposta mínima (5 números) custa <strong>R$ 3,00</strong>.
      </p>

      <h2>Quando é o sorteio</h2>
      <p>
        <strong>De ${AGENDA_QUINA}</strong> (horário de Brasília). São ${SORTEIOS_QUINA}
        sorteios por semana, como na Lotofácil e no Dia de Sorte.
      </p>

      <h2>Faixas de premiação</h2>
      <div class="tabela-scroll">
        <table class="tabela-dados">
          <thead><tr><th>Acertos</th><th class="num">Probabilidade (aposta mínima)</th></tr></thead>
          <tbody>
            <tr><td>5 (quina)</td><td class="num">1 em 24.040.016</td></tr>
            <tr><td>4 (quadra)</td><td class="num">1 em 64.107</td></tr>
            <tr><td>3 (terno)</td><td class="num">1 em 866</td></tr>
            <tr><td>2 (duque)</td><td class="num">1 em 36</td></tr>
          </tbody>
        </table>
      </div>

      <h2>Onde apostar</h2>
      <p>
        Em qualquer casa lotérica credenciada, ou pelo site/aplicativo Loterias
        Caixa. Veja
        <a href="/analises/quina-acumulos-e-volume-de-apostas">com que frequência a
        Quina acumula</a>, e por quê.
      </p>
    `,
  },

  {
    slug: "como-jogar-lotomania-regras-completas",
    titulo: "Como jogar na Lotomania: regras e preço",
    resumo:
      "Marque 50 dos 100 números do volante (00 a 99) — e ganhe acertando muitos ou nenhum dos 20 sorteados. A mecânica mais incomum das loterias da Caixa.",
    data: "2026-08-24",
    categoria: "lotomania" as const,
    tempoLeitura: 5,
    perguntasFrequentes: [
      { pergunta: "Quanto custa jogar na Lotomania?", resposta: "A aposta, sempre com 50 números, custa R$ 3,00 — não há opção de marcar mais ou menos números." },
      { pergunta: "Que dia é o sorteio da Lotomania?", resposta: "Segundas, quartas e sextas-feiras, às 21h (horário de Brasília)." },
      { pergunta: "Posso ganhar acertando zero números na Lotomania?", resposta: "Sim. Acertar 0 das 20 dezenas sorteadas paga prêmio, com a mesma probabilidade de acertar as 20 — uma consequência de marcar metade do universo de números (50 de 100)." },
      { pergunta: "Como são numeradas as dezenas da Lotomania?", resposta: "De 00 a 99, onde o \"00\" representa a dezena 100." },
    ],
    corpo: `
      <p>
        A Lotomania tem a mecânica mais diferente de todas as loterias da Caixa:
        você marca 50 números, a Caixa sorteia 20 — e ganha tanto quem acerta
        muitos quanto quem <strong>não acerta nenhum</strong>.
      </p>

      <h2>Como funciona a aposta</h2>
      <p>
        Você marca exatamente <strong>50 números, escolhidos entre os 100
        disponíveis no volante (numerados de 00 a 99, onde o "00" representa a
        dezena 100)</strong> — não há opção de marcar mais ou menos. A Caixa
        sorteia 20 dezenas. A aposta custa <strong>R$ 3,00</strong>.
      </p>

      <h2>Quando é o sorteio</h2>
      <p>
        <strong>Segundas, quartas e sextas-feiras, às 21h</strong> (horário de
        Brasília).
      </p>

      <h2>Faixas de premiação</h2>
      <div class="tabela-scroll">
        <table class="tabela-dados">
          <thead><tr><th>Acertos</th><th class="num">Probabilidade</th></tr></thead>
          <tbody>
            <tr><td>20</td><td class="num">1 em 11.372.636</td></tr>
            <tr><td>19</td><td class="num">1 em 352.552</td></tr>
            <tr><td>18</td><td class="num">1 em 24.236</td></tr>
            <tr><td>17</td><td class="num">1 em 2.777</td></tr>
            <tr><td>16</td><td class="num">1 em 473</td></tr>
            <tr><td>15</td><td class="num">1 em 112</td></tr>
            <tr><td>0</td><td class="num">1 em 11.372.636</td></tr>
          </tbody>
        </table>
      </div>
      <p>
        Sim, <strong>acertar zero das 20 dezenas sorteadas também paga prêmio</strong> —
        e tem exatamente a mesma probabilidade de acertar as 20. É uma consequência
        matemática de marcar metade do universo de números (50 de 100), não uma
        pegadinha.
      </p>

      <h2>Onde apostar</h2>
      <p>
        Em qualquer casa lotérica credenciada, ou pelo site/aplicativo Loterias
        Caixa. Entenda melhor
        <a href="/dicas/lotomania">por que acertar 0 e 20 têm a mesma chance</a>.
      </p>
    `,
  },

  {
    slug: "como-jogar-dia-de-sorte-regras-completas",
    titulo: "Como jogar no Dia de Sorte: regras e preço",
    resumo:
      `7 a 15 dezenas de 1 a 31, mais um Mês da Sorte — ${SORTEIOS_DIA} sorteios por semana. Entenda como essa loteria, menos conhecida, funciona de verdade.`,
    data: "2026-08-24",
    categoria: "diadesorte" as const,
    tempoLeitura: 4,
    perguntasFrequentes: [
      { pergunta: "Quanto custa jogar no Dia de Sorte?", resposta: "A aposta mínima, com 7 dezenas, custa R$ 2,50 — uma das mais baratas entre todas as loterias da Caixa." },
      { pergunta: "Que dia é o sorteio do Dia de Sorte?", resposta: `Dias de sorteio: ${AGENDA_DIA} (horário de Brasília). A agenda foi ampliada de 3 para 6 sorteios semanais em 29/06/2026, e desde 19/07/2026 o sorteio de sábado passou para domingo.` },
      { pergunta: "O que é o Mês da Sorte?", resposta: "Além das dezenas, você escolhe um dos 12 meses do ano. Há uma faixa de prêmio própria para quem acerta só o mês, mesmo sem acertar nenhuma dezena." },
      { pergunta: "Quantos números eu escolho no Dia de Sorte?", resposta: "De 7 a 15 números, entre 1 e 31, mais 1 mês entre os 12 disponíveis." },
    ],
    corpo: `
      <p>
        O Dia de Sorte é uma das loterias menos conhecidas da Caixa, mas tem uma
        característica única: além das dezenas, você escolhe também um "Mês da
        Sorte" — com uma faixa de prêmio própria para quem acerta só o mês.
      </p>

      <h2>Como funciona a aposta</h2>
      <p>
        Você escolhe de <strong>7 a 15 números entre 1 e 31</strong>, mais um dos
        12 meses do ano (o Mês da Sorte). A Caixa sorteia 7 dezenas e 1 mês. A
        aposta mínima custa <strong>R$ 2,50</strong> — uma das mais baratas entre
        todas as loterias.
      </p>

      <h2>Quando é o sorteio</h2>
      <p>
        Dias de sorteio: <strong>${AGENDA_DIA}</strong> (horário de Brasília). O Dia
        de Sorte passou de 3 para 6 sorteios semanais em 29/06/2026, e desde
        19/07/2026 o sorteio de sábado passou para domingo de manhã.
      </p>

      <h2>Faixas de premiação</h2>
      <p>
        Há faixas para quem acerta de 4 a 7 das dezenas, mais uma faixa própria
        para quem acerta <strong>apenas o Mês da Sorte</strong> — mesmo sem acertar
        nenhuma dezena. A chance de acertar o mês é sempre 1 em 12, independente
        de qual mês você escolher.
      </p>

      <h2>Onde apostar</h2>
      <p>
        Em qualquer casa lotérica credenciada, ou pelo site/aplicativo Loterias
        Caixa. Veja
        <a href="/analises/dia-de-sorte-qual-mes-sai-mais">por que "o mês que está
        devendo" não existe de verdade</a> nessa loteria.
      </p>
    `,
  },

  {
    slug: "como-jogar-mais-milionaria-regras-completas",
    titulo: "Como jogar na +Milionária: regras e preço",
    resumo:
      "6 a 12 dezenas de 1 a 50, mais 2 a 6 trevos de 1 a 6 — a única loteria federal com dois sorteios em um. Prêmio mínimo garantido de R$ 10 milhões.",
    data: "2026-08-24",
    categoria: "maismilionaria" as const,
    tempoLeitura: 5,
    perguntasFrequentes: [
      { pergunta: "Quanto custa jogar na +Milionária?", resposta: "A aposta mínima, com 6 dezenas e 2 trevos, custa R$ 6,00." },
      { pergunta: "Que dia é o sorteio da +Milionária?", resposta: `Dias de sorteio: ${AGENDA_MILIONARIA} (horário de Brasília). Desde 19/07/2026 o sorteio de sábado passou para domingo.` },
      { pergunta: "O que são os trevos da +Milionária?", resposta: "Um segundo sorteio independente das dezenas: você escolhe de 2 a 6 trevos entre 1 e 6, e a Caixa sorteia 2. Há inclusive uma faixa de prêmio para quem acerta só os trevos." },
      { pergunta: "Qual o prêmio mínimo garantido da +Milionária?", resposta: "R$ 10 milhões para a faixa principal (6 dezenas + 2 trevos) — o maior piso garantido entre as loterias da Caixa." },
    ],
    corpo: `
      <p>
        A +Milionária é a loteria mais nova da Caixa (lançada em 2022) e a única
        que combina dois sorteios independentes num único bilhete: dezenas e
        trevos.
      </p>

      <h2>Como funciona a aposta</h2>
      <p>
        Você escolhe de <strong>6 a 12 números entre 1 e 50</strong>, mais de
        <strong>2 a 6 trevos entre 1 e 6</strong>. A Caixa sorteia 6 dezenas e 2
        trevos. A aposta mínima (6 dezenas + 2 trevos) custa <strong>R$ 6,00</strong>.
      </p>

      <h2>Quando é o sorteio</h2>
      <p>
        Dias de sorteio: <strong>${AGENDA_MILIONARIA}</strong> (horário de Brasília)
        — ${SORTEIOS_MILIONARIA} sorteios semanais. Desde 19/07/2026 o sorteio de
        sábado passou para domingo de manhã.
      </p>

      <h2>Faixas de premiação</h2>
      <p>
        São 10 faixas ao todo, cruzando acertos de dezenas e trevos — inclusive
        uma faixa exclusiva para quem acerta <strong>só os 2 trevos</strong>, sem
        nenhuma dezena (probabilidade de 1 em 15). A faixa principal (6 dezenas +
        2 trevos) tem probabilidade de 1 em 238.360.500 e garante prêmio mínimo de
        <strong>R$ 10 milhões</strong> — o maior piso garantido entre as loterias
        da Caixa.
      </p>

      <h2>Onde apostar</h2>
      <p>
        Em qualquer casa lotérica credenciada, ou pelo site/aplicativo Loterias
        Caixa. Veja se
        <a href="/analises/mais-milionaria-vale-pagar-mais-caro">vale pagar mais
        caro</a> por essa aposta.
      </p>
    `,
  },

  {
    slug: "como-jogar-timemania-regras-completas",
    titulo: "Como jogar na Timemania: regras e preço",
    resumo:
      "7 a 15 dezenas de 1 a 80, mais o Time do Coração — uma faixa de prêmio que paga mesmo sem acertar nenhuma dezena. Entenda essa loteria pouco conhecida.",
    data: "2026-08-24",
    categoria: "timemania" as const,
    tempoLeitura: 4,
    perguntasFrequentes: [
      { pergunta: "Quanto custa jogar na Timemania?", resposta: "A aposta mínima, com 10 dezenas, custa R$ 3,50." },
      { pergunta: "Que dia é o sorteio da Timemania?", resposta: `Dias de sorteio: ${AGENDA_TIMEMANIA} (horário de Brasília). Desde 19/07/2026 o sorteio de sábado passou para domingo.` },
      { pergunta: "O que é o Time do Coração na Timemania?", resposta: "Além das dezenas, você escolhe um time de futebol entre os cadastrados pela Caixa. Há uma faixa de prêmio exclusiva para quem acerta o time sorteado, mesmo com zero dezenas certas." },
      { pergunta: "Com quantos pontos a Timemania já paga prêmio?", resposta: "A partir de 3 acertos das 7 dezenas sorteadas." },
    ],
    corpo: `
      <p>
        A Timemania tem uma peculiaridade que nenhuma outra loteria da Caixa tem:
        além das dezenas, você escolhe um "Time do Coração" — e pode ganhar prêmio
        acertando só o time.
      </p>

      <h2>Como funciona a aposta</h2>
      <p>
        Você escolhe de <strong>10 a 15 números entre 1 e 80</strong>, mais um
        time de futebol entre os cadastrados oficialmente pela Caixa. A Caixa
        sorteia 7 dezenas e 1 time. A aposta mínima custa <strong>R$ 3,50</strong>.
      </p>

      <h2>Quando é o sorteio</h2>
      <p>
        Dias de sorteio: <strong>${AGENDA_TIMEMANIA}</strong> (horário de Brasília).
        Desde 19/07/2026 o sorteio de sábado passou para domingo de manhã.
      </p>

      <h2>Faixas de premiação</h2>
      <p>
        Faixas de 3 a 7 acertos nas dezenas, mais uma faixa exclusiva para quem
        acerta o <strong>Time do Coração</strong> sorteado — mesmo com zero
        dezenas certas. A faixa mínima (3 acertos) tem probabilidade de 1 em 29,
        uma das mais acessíveis entre as loterias da Caixa.
      </p>

      <h2>Onde apostar</h2>
      <p>
        Em qualquer casa lotérica credenciada, ou pelo site/aplicativo Loterias
        Caixa. Entenda
        <a href="/dicas/timemania">o que o Time do Coração muda de verdade</a> nas
        suas chances.
      </p>
    `,
  },

  {
    slug: "como-jogar-dupla-sena-regras-completas",
    titulo: "Como jogar na Dupla Sena: regras e preço",
    resumo:
      "6 a 15 dezenas de 1 a 50, com dois sorteios independentes no mesmo concurso — duas chances de ganhar por um único bilhete. Veja como funciona.",
    data: "2026-08-24",
    categoria: "duplasena" as const,
    tempoLeitura: 4,
    perguntasFrequentes: [
      { pergunta: "Quanto custa jogar na Dupla Sena?", resposta: "A aposta mínima, com 6 dezenas, custa R$ 3,00 — e vale para os dois sorteios do concurso." },
      { pergunta: "Que dia é o sorteio da Dupla Sena?", resposta: "Segundas, quartas e sextas-feiras, às 21h (horário de Brasília)." },
      { pergunta: "Como funcionam os dois sorteios da Dupla Sena?", resposta: "O mesmo bilhete concorre em dois sorteios de 6 dezenas cada, dentro do mesmo concurso — duas chances independentes de acertar cada faixa de prêmio." },
      { pergunta: "Quantos números eu escolho na Dupla Sena?", resposta: "De 6 a 15 números, entre 1 e 50. A Caixa sorteia 6 dezenas em cada um dos dois sorteios." },
    ],
    corpo: `
      <p>
        A Dupla Sena é a única loteria da Caixa que sorteia <strong>duas vezes no
        mesmo concurso</strong> — o mesmo bilhete concorre nos dois sorteios,
        dobrando as chances de ganhar algo.
      </p>

      <h2>Como funciona a aposta</h2>
      <p>
        Você escolhe de <strong>6 a 15 números entre 1 e 50</strong>. A Caixa
        realiza dois sorteios de 6 dezenas cada, no mesmo concurso. A aposta
        mínima custa <strong>R$ 3,00</strong> e vale para os dois sorteios.
      </p>

      <h2>Quando é o sorteio</h2>
      <p>
        <strong>Segundas, quartas e sextas-feiras, às 21h</strong> (horário de
        Brasília).
      </p>

      <h2>Faixas de premiação</h2>
      <div class="tabela-scroll">
        <table class="tabela-dados">
          <thead><tr><th>Acertos</th><th class="num">Probabilidade (por sorteio)</th></tr></thead>
          <tbody>
            <tr><td>6 (sena)</td><td class="num">1 em 15.890.700</td></tr>
            <tr><td>5 (quina)</td><td class="num">1 em 60.192</td></tr>
            <tr><td>4 (quadra)</td><td class="num">1 em 1.120</td></tr>
            <tr><td>3 (terno)</td><td class="num">1 em 60</td></tr>
          </tbody>
        </table>
      </div>
      <p>
        Essas probabilidades valem para cada um dos dois sorteios — ou seja, seu
        bilhete tem duas chances independentes de acertar cada faixa.
      </p>

      <h2>Onde apostar</h2>
      <p>
        Em qualquer casa lotérica credenciada, ou pelo site/aplicativo Loterias
        Caixa. Veja
        <a href="/analises/dupla-sena-repeticao-entre-sorteios">com que frequência
        as mesmas dezenas saem nos dois sorteios</a> do mesmo concurso.
      </p>
    `,
  },

  {
    slug: "como-jogar-super-sete-regras-completas",
    titulo: "Como jogar no Super Sete: regras e preço",
    resumo:
      "7 colunas, cada uma com um dígito de 0 a 9 sorteado de forma independente. A loteria mais diferente de todas — sem dezenas, sem universo compartilhado.",
    data: "2026-08-24",
    categoria: "supersete" as const,
    tempoLeitura: 4,
    perguntasFrequentes: [
      { pergunta: "Quanto custa jogar no Super Sete?", resposta: "A aposta simples (1 dígito por coluna) custa R$ 3,00." },
      { pergunta: "Que dia é o sorteio do Super Sete?", resposta: "Segundas, quartas e sextas-feiras, às 21h (horário de Brasília)." },
      { pergunta: "Como funciona a aposta no Super Sete?", resposta: "O volante tem 7 colunas, cada uma com dígitos de 0 a 9. Você marca 1 dígito por coluna na aposta simples, podendo marcar mais de um por coluna para aumentar a cobertura." },
      { pergunta: "Com quantas colunas certas o Super Sete já paga prêmio?", resposta: "A partir de 3 colunas certas das 7 sorteadas." },
    ],
    corpo: `
      <p>
        O Super Sete não se parece com nenhuma outra loteria da Caixa: em vez de
        escolher dezenas de um universo compartilhado, você escolhe um dígito
        para cada uma de 7 colunas independentes.
      </p>

      <h2>Como funciona a aposta</h2>
      <p>
        O volante tem <strong>7 colunas</strong>, cada uma com dígitos de
        <strong>0 a 9</strong>. Na aposta simples, você marca 1 dígito por coluna
        — mas pode marcar mais de um dígito na mesma coluna, aumentando o preço e
        a cobertura. A aposta simples (1 dígito por coluna) custa
        <strong>R$ 3,00</strong>.
      </p>

      <h2>Quando é o sorteio</h2>
      <p>
        <strong>Segundas, quartas e sextas-feiras, às 21h</strong> (horário de
        Brasília). A Caixa sorteia um dígito para cada uma das 7 colunas,
        independentemente.
      </p>

      <h2>Faixas de premiação</h2>
      <p>
        Você ganha acertando de 3 a 7 colunas — quanto mais colunas certas, maior
        o prêmio. Como cada coluna tem só 10 dígitos possíveis, a probabilidade de
        acertar uma coluna específica é sempre <strong>1 em 10</strong>,
        independente do que sai nas outras colunas ou em concursos anteriores.
      </p>

      <h2>Onde apostar</h2>
      <p>
        Em qualquer casa lotérica credenciada, ou pelo site/aplicativo Loterias
        Caixa. Entenda
        <a href="/dicas/super-sete">por que dígitos repetidos entre colunas são
        tão comuns</a> nessa loteria.
      </p>
    `,
  },

  {
    slug: "bolao-mega-da-virada-2026-como-organizar",
    titulo: "Bolão da Mega da Virada 2026: como organizar o do seu grupo",
    resumo:
      "Quanto custa cada nível de aposta, como funciona a divisão do prêmio e o passo a passo pra montar o bolão do escritório, da família ou do grupo de amigos — com o otimizador de bolão já configurado pra Mega-Sena.",
    data: "2026-09-21",
    categoria: "megasena" as const,
    tempoLeitura: 7,
    perguntasFrequentes: [
      { pergunta: "Até quando dá pra entrar no bolão da Mega da Virada?", resposta: "As apostas costumam fechar no fim da tarde do dia 31 de dezembro (historicamente por volta das 19h de Brasília), mas o ideal é fechar o bolão com bem mais antecedência — reunir dinheiro e conferir a lista de participantes de última hora é o maior motivo de bolão sair errado." },
      { pergunta: "O prêmio da Mega da Virada acumula se ninguém acertar as 6 dezenas?", resposta: "Não. É o único tipo de concurso da Mega-Sena que nunca acumula: se ninguém fizer a sena, o prêmio principal desce pra quem fez a quina (5 acertos) e, se necessário, pra quadra (4 acertos). Não há prêmio pra terno." },
      { pergunta: "Quanto custa um bolão de 10 dezenas na Mega da Virada?", resposta: "Uma aposta múltipla de 10 dezenas custa R$ 1.260 (são 210 combinações de 6 dezenas dentro das 10 escolhidas, a R$ 6 cada). Dividido por 10 cotas de R$ 126, por exemplo." },
      { pergunta: "Como o prêmio é dividido entre os participantes do bolão?", resposta: "Proporcionalmente ao número de cotas de cada pessoa — quem entrou com 2 cotas de um bolão de 20 recebe 2/20 do prêmio total. O valor divulgado pela Caixa já vem sem o imposto de renda, então é ele que se divide." },
    ],
    corpo: `
      <p>
        A Mega da Virada é o concurso mais assistido do ano — e também o que mais
        gente organiza em grupo, porque o prêmio mínimo já nasce alto e a aposta
        completa (20 dezenas) custa dezenas de milhares de reais sozinha. Este guia
        é sobre a parte prática: quanto custa, como dividir e como organizar sem
        brigar com ninguém depois. Para entender como o prêmio bilionário é formado
        e a matemática por trás dele, veja
        <a href="/analises/mega-da-virada-2026-matematica-premio">este outro artigo</a>.
      </p>

      <h2>Quando é e até quando dá pra apostar</h2>
      <p>
        A Mega da Virada acontece sempre em <strong>31 de dezembro</strong>, com o
        sorteio à noite. A data e o horário exatos do concurso de 2026, junto com a
        estimativa oficial do prêmio, só são confirmados pela Caixa entre novembro e
        dezembro — historicamente, as apostas fecham no fim da tarde do dia 31
        (por volta das 19h-20h de Brasília) e o sorteio acontece por volta das 22h.
        Assim que a Caixa confirmar as datas de 2026, atualizamos este guia.
      </p>
      <p>
        Na prática, isso significa que o bolão precisa estar <strong>fechado bem
        antes</strong> do fim da tarde do dia 31 — deixar pra última hora é o jeito
        mais comum de um bolão dar errado (gente que não pagou a tempo, aposta feita
        com menos cotas do que o combinado).
      </p>

      <h2>Como funciona a premiação (e por que não acumula)</h2>
      <p>
        A Mega da Virada segue a estrutura normal da Mega-Sena — de 6 a 20 dezenas
        entre 60 disponíveis — mas com uma regra especial: <strong>nunca
        acumula</strong>. Se ninguém acertar as 6 dezenas, o prêmio principal desce
        pra quem acertou 5 (quina); se ainda assim ninguém acertar, desce pra quem
        acertou 4 (quadra). Não existe prêmio pra 3 acertos (terno) nesse concurso.
        Isso é diferente do dia a dia da Mega-Sena, onde o prêmio principal
        realmente acumula quando ninguém cravar a sena.
      </p>

      <h2>Quanto custa cada nível de aposta</h2>
      <p>
        A aposta simples (6 dezenas) custa <strong>R$ 6,00</strong>. Marcar mais
        dezenas aumenta o preço porque você está comprando todas as combinações
        possíveis de 6 dentro do que marcou:
      </p>
      <div class="tabela-scroll">
        <table class="tabela-dados">
          <thead><tr><th>Dezenas marcadas</th><th class="num">Combinações de 6</th><th class="num">Custo da aposta</th></tr></thead>
          <tbody>
            <tr><td>6 (simples)</td><td class="num">1</td><td class="num">R$ 6,00</td></tr>
            <tr><td>7</td><td class="num">7</td><td class="num">R$ 42,00</td></tr>
            <tr><td>8</td><td class="num">28</td><td class="num">R$ 168,00</td></tr>
            <tr><td>9</td><td class="num">84</td><td class="num">R$ 504,00</td></tr>
            <tr><td>10</td><td class="num">210</td><td class="num">R$ 1.260,00</td></tr>
            <tr><td>12</td><td class="num">924</td><td class="num">R$ 5.544,00</td></tr>
            <tr><td>15</td><td class="num">5.005</td><td class="num">R$ 30.030,00</td></tr>
          </tbody>
        </table>
      </div>
      <p>
        É por isso que apostas de 10+ dezenas quase sempre são feitas em bolão — o
        custo cresce muito mais rápido que o número de dezenas marcadas. Veja o
        custo exato de qualquer combinação na
        <a href="/calculadoras/custo-aposta-multipla">calculadora de custo de aposta múltipla</a>.
      </p>

      <h2>Como dividir entre os participantes</h2>
      <p>
        O jeito mais simples e mais justo: definir um valor fixo por cota (ex.: R$
        20, R$ 50) e dividir o custo total da aposta por esse valor pra saber
        quantas cotas o bolão comporta. Quem quiser mais de uma cota, compra mais de
        uma. Se o bolão ganhar, o prêmio é dividido <strong>proporcionalmente ao
        número de cotas de cada pessoa</strong> — nunca em partes iguais se alguém
        entrou com mais cotas que os outros. O <strong>prêmio divulgado pela Caixa
        já vem sem os 30% de imposto de renda</strong>, então é esse valor que se
        divide — a <a href="/calculadoras/imposto-premio-loteria">calculadora de
        imposto sobre prêmio de loteria</a> mostra quanto foi retido.
      </p>
      <p>
        Registre por escrito (mesmo que só numa lista simples) quem entrou com
        quantas cotas antes do fechamento da aposta — evita qualquer discussão
        depois, principalmente em bolões grandes com gente que se conhece pouco.
      </p>

<!--BOLAO_WIDGET-->

      <h2>Histórico das Viradas anteriores</h2>
      <p>
        A Mega da Virada existe com esse nome desde 2009, quando pagou <strong>R$ 144
        milhões</strong> na primeira edição. Em 2024, o prêmio chegou a
        <strong> R$ 635 milhões</strong>. A edição mais recente, sorteada na manhã
        de 1º de janeiro de 2026 (o sorteio de 31/12 atrasou por causa de um volume
        recorde de apostas de última hora), pagou <strong>R$ 1,09 bilhão</strong> —
        o maior prêmio já distribuído por uma loteria no Brasil, dividido entre 6
        apostas vencedoras, cada uma levando cerca de R$ 182 milhões. O resultado e o
        prêmio de cada edição estão na <a href="/mega-da-virada">página da Mega da
        Virada</a>, com as dezenas que mais saíram.
      </p>

      <h2>Antes de apostar mais forte "porque é a Virada"</h2>
      <p>
        Nenhuma dezena tem mais chance de sair por ser um concurso especial — as
        probabilidades são <a href="/megasena/probabilidades">exatamente as
        mesmas</a> de qualquer outro sorteio da Mega-Sena. O prêmio maior atrai
        muito mais apostadores, o que aumenta a chance de dividir o prêmio principal
        com outras pessoas caso ele saia. Participe com o orçamento que faz sentido
        pro seu grupo — o bolão existe pra dividir custo e ampliar cobertura de
        dezenas, não pra "aumentar a chance" além do que a matemática permite. Veja
        também por que, no longo prazo, o <a href="/dicas/retorno-ao-apostador">
        retorno esperado ao apostador</a> continua sendo o mesmo, prêmio grande ou
        pequeno.
      </p>
    `,
  },
  {
    slug: "mega-semana-mega-sena-cinco-sorteios-em-cinco-dias",
    titulo: "Mega Semana da Mega-Sena: 5 sorteios de 26 a 30/10 (3076 a 3080)",
    resumo:
      "Mega-Sena sorteia de segunda a sexta (26 a 30/10), às 21h: concursos 3.076 a 3.080. Veja o calendário, as regras e a chance de apostar nos cinco dias.",
    data: "2026-10-26",
    categoria: "megasena" as const,
    tempoLeitura: 5,
    perguntasFrequentes: [
      { pergunta: "Quando acontece a Mega Semana da Mega-Sena?", resposta: "De segunda-feira (26) a sexta-feira (30) de outubro de 2026, com um sorteio por dia, sempre às 21h (horário de Brasília). Serão os concursos 3.076, 3.077, 3.078, 3.079 e 3.080." },
      { pergunta: "A Mega Semana muda as regras ou as chances de ganhar?", resposta: "Não. Os valores das apostas, as probabilidades e as faixas de premiação são os mesmos da Mega-Sena tradicional. Muda apenas o calendário: em vez de terça, quinta e domingo, há sorteio todos os dias úteis da semana." },
      { pergunta: "Qual a chance de acertar a sena em um jogo simples?", resposta: "Em uma aposta simples de 6 dezenas, que custa R$ 6, a chance de acertar a sena é de 1 em 50.063.860, segundo a Caixa." },
      { pergunta: "Até que horas dá pra apostar?", resposta: "As apostas em lotéricas e no site e aplicativo Loterias Caixa vão até as 20h (horário de Brasília). Os bolões digitais podem ser comprados até as 20h30, exclusivamente pelo portal Loterias Online e pelo aplicativo." },
    ],
    corpo: `
      <p>
        Começa nesta segunda-feira (26) a <strong>Mega Semana</strong> da Mega-Sena:
        cinco sorteios consecutivos na última semana de outubro de 2026, um por dia,
        de segunda a sexta-feira. O primeiro concurso da série deve pagar
        <strong>R$ 300 milhões</strong> de prêmio estimado, segundo a divulgação
        noticiada pelo g1.
      </p>

      <h2>Calendário dos cinco concursos</h2>
      <p>
        Segundo a Caixa, serão realizados os concursos <strong>3.076, 3.077, 3.078,
        3.079 e 3.080</strong>, todos às <strong>21h (horário de Brasília)</strong>.
        Normalmente a Mega-Sena sorteia às terças, quintas e domingos; nesta semana, a
        programação especial altera temporariamente esse calendário.
      </p>
      <div class="tabela-scroll">
        <table class="tabela-dados">
          <thead><tr><th>Dia</th><th class="num">Concurso</th></tr></thead>
          <tbody>
            <tr><td>Segunda-feira, 26/10</td><td class="num">3.076</td></tr>
            <tr><td>Terça-feira, 27/10</td><td class="num">3.077</td></tr>
            <tr><td>Quarta-feira, 28/10</td><td class="num">3.078</td></tr>
            <tr><td>Quinta-feira, 29/10</td><td class="num">3.079</td></tr>
            <tr><td>Sexta-feira, 30/10</td><td class="num">3.080</td></tr>
          </tbody>
        </table>
      </div>

      <h2>O que não muda</h2>
      <p>
        Apesar do nome, a Mega Semana não mexe nas regras: o valor das apostas, as
        probabilidades de acerto e as faixas de premiação continuam as mesmas da
        Mega-Sena tradicional. A aposta mínima, de 6 dezenas, custa
        <strong>R$ 6</strong>. Os jogos podem ser feitos até as <strong>20h</strong>
        em qualquer lotérica ou pelo site e aplicativo Loterias Caixa, e os bolões
        digitais até as <strong>20h30</strong>, exclusivamente pelo portal Loterias
        Online e pelo aplicativo. O pagamento online pode ser feito via Pix, cartão de
        crédito ou internet banking (para correntistas da Caixa), e é preciso ter 18
        anos ou mais.
      </p>

      <h2>Quais são as chances</h2>
      <p>
        Em um jogo simples de 6 dezenas, a probabilidade de acertar a sena é de
        <strong>1 em 50.063.860</strong>. Na aposta máxima, de 20 dezenas, que custa
        R$ 232.560,00, a chance sobe para 1 em 1.292 — porque você passa a cobrir
        38.760 combinações de 6 dezenas ao mesmo tempo. Você pode simular qualquer
        quantidade de dezenas na
        <a href="/calculadoras/probabilidade-loteria">calculadora de probabilidade</a>
        ou ver a tabela completa em
        <a href="/megasena/probabilidades">probabilidades da Mega-Sena</a>.
      </p>

      <h2>Apostar nos cinco dias melhora muito a chance?</h2>
      <p>
        Cada sorteio é independente: a bola não "lembra" do concurso anterior. Se você
        fizer um jogo simples em cada um dos cinco dias, gasta R$ 30 e tem cinco
        chances separadas de 1 em 50.063.860 — algo em torno de 1 em 10 milhões no
        total. É uma melhoria real em relação a apostar uma vez só, mas continua sendo
        uma chance minúscula, e o custo cresce na mesma proporção. Por isso, o mais
        sensato é decidir de antemão quanto cabe no orçamento e manter esse limite
        durante a semana inteira, sem "correr atrás" de concursos anteriores.
      </p>
      <p>
        Quem prefere dividir o custo pode organizar um
        <a href="/megasena/bolao">bolão</a> e acompanhar os resultados de cada dia
        em <a href="/megasena/resultados">resultados da Mega-Sena</a>. Para entender
        por que o retorno esperado de qualquer aposta é o mesmo, com prêmio grande ou
        pequeno, veja também o artigo sobre
        <a href="/dicas/retorno-ao-apostador">retorno ao apostador</a>.
      </p>
      <p>
        <em>Fonte das informações de calendário, valores e regras: g1 / CAIXA
        Loterias, 26/10/2026. Prêmios estimados podem mudar a cada concurso.</em>
      </p>
    `,
  },

];

export function getAnalise(slug: string): Analise | undefined {
  return ANALISES.find((a) => a.slug === slug);
}

export function getAnalisesRecentes(limit?: number): Analise[] {
  const ordenadas = [...ANALISES].sort(
    (a, b) => new Date(b.data).getTime() - new Date(a.data).getTime()
  );
  return limit ? ordenadas.slice(0, limit) : ordenadas;
}

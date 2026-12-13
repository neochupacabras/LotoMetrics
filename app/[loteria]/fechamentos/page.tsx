import { notFound } from "next/navigation";
import type { Metadata } from "next";
import FechamentoClient from "@/components/FechamentoClient";
import BreadcrumbJsonLd from "@/components/BreadcrumbJsonLd";
import TelemetriaBeacon from "@/components/TelemetriaBeacon";
import { getLoteriaPorCodigo } from "@/lib/queries";
import { isCodigoLoteriaValido } from "@/lib/format";
import { NOME_LOTERIA, metadataPagina } from "@/lib/seo";
import { OPCOES_BOLAO } from "@/lib/bolao-opcoes";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ loteria: string }>;
}): Promise<Metadata> {
  const { loteria: codigoLoteria } = await params;
  if (!isCodigoLoteriaValido(codigoLoteria)) return {};
  const nome = NOME_LOTERIA[codigoLoteria] ?? codigoLoteria;
  return metadataPagina(
    codigoLoteria,
    "/fechamentos",
    `Fechamento de dezenas — ${nome}`,
    `O que é fechamento, como funciona e o que ele não faz — explicado de forma simples, com exemplos.`
  );
}

// O total do fechamento reduzido vem de OPCOES_BOLAO (saída real e verificada
// de gerarFechamentoReduzido) em vez de ser digitado aqui: o número escrito à
// mão para a Lotofácil (156) divergia do que o algoritmo gera (164) —
// auditoria da Lotofácil, LF-39.
const EXEMPLOS_BASE: Record<
  string,
  { pool: number; completo: number; k: number; sorteadas: number }
> = {
  lotofacil:      { pool: 18, completo: 816, k: 12, sorteadas: 15 },
  megasena:       { pool: 10, completo: 210, k: 4,  sorteadas: 6  },
  quina:          { pool: 8,  completo: 56,  k: 3,  sorteadas: 5  },
  diadesorte:     { pool: 9,  completo: 36,  k: 5,  sorteadas: 7  },
  maismilionaria: { pool: 8,  completo: 28,  k: 4,  sorteadas: 6  },
  timemania:      { pool: 11, completo: 330, k: 4,  sorteadas: 7  },
  duplasena:      { pool: 8,  completo: 28,  k: 4,  sorteadas: 6  },
};

function exemploFechamento(codigoLoteria: string) {
  const base = EXEMPLOS_BASE[codigoLoteria];
  if (!base) return null;
  const opcao = OPCOES_BOLAO[codigoLoteria]?.find(
    (o) => o.tamanhoPool === base.pool && o.garantia === base.k
  );
  return opcao ? { ...base, reduzido: opcao.totalJogos } : null;
}

export default async function FechamentosPage({
  params,
}: {
  params: Promise<{ loteria: string }>;
}) {
  const { loteria: codigoLoteria } = await params;
  if (!isCodigoLoteriaValido(codigoLoteria)) notFound();

  const loteria = await getLoteriaPorCodigo(codigoLoteria);
  if (!loteria) notFound();

  const ex = exemploFechamento(codigoLoteria);

  return (
    <>
      <TelemetriaBeacon tool="fechamentos" lottery={codigoLoteria} />
      <BreadcrumbJsonLd
        itens={[
          { nome: loteria.nome, caminho: `/${codigoLoteria}/resultados` },
          { nome: "Fechamentos", caminho: `/${codigoLoteria}/fechamentos` },
        ]}
      />
    <div className="container secao">
      <p className="eyebrow">{loteria.nome}</p>
      <h1 className="titulo-edicao">Fechamentos</h1>

      <FechamentoClient
        codigoLoteria={codigoLoteria}
        dezenaMin={loteria.dezenaMin}
        dezenaMax={loteria.dezenaMax}
        qtdDezenasSorteadas={loteria.qtdDezenasSorteadas}
        nomeLoteria={loteria.nome}
      />

      <div className="aviso-legal">
        O fechamento é uma técnica de organização de bilhetes — não uma forma de
        prever sorteios ou aumentar a probabilidade de acerto. A probabilidade de
        qualquer dezena ser sorteada é sempre a mesma, independente do sistema usado.
      </div>

      <div className="bloco fechamento-explicacao" style={{ maxWidth: 680, marginTop: 40 }}>

        <h2 className="bloco__titulo">O que é um fechamento?</h2>
        {ex ? (
          <>
            <p>
              Imagine que você está de olho em {ex.pool} dezenas da {loteria.nome},
              mas só pode jogar algumas delas em cada bilhete. O problema é: e se
              as {ex.sorteadas} dezenas sorteadas caírem espalhadas no meio do seu
              grupo de {ex.pool}? Você pode ter escolhido certo, mas se elas
              ficaram divididas entre bilhetes diferentes, nenhum bilhete
              individual acerta muitos pontos.
            </p>
            <p>
              O fechamento resolve exatamente isso. Ele organiza as combinações de
              jogos de um jeito inteligente, para que, <strong>se as dezenas sorteadas
              estiverem dentro do grupo que você escolheu</strong>, pelo menos um dos
              seus bilhetes vai ter uma boa pontuação — independente de como elas
              aparecerem espalhadas.
            </p>

            <h2 className="bloco__titulo" style={{ marginTop: 28 }}>
              Como funciona na prática?
            </h2>
            <p>
              Pensa assim: você escolheu {ex.pool} dezenas. Para cobrir{" "}
              <em>absolutamente todas</em> as combinações de {ex.sorteadas} dezenas
              possíveis dentro desse grupo, precisaria de {ex.completo} jogos. Isso é
              o <strong>fechamento completo</strong> — caro, mas não deixa nenhum buraco.
            </p>
            <p>
              O <strong>fechamento reduzido</strong> é a versão inteligente: em vez de
              jogar todas as {ex.completo} combinações possíveis, o sistema escolhe
              apenas {ex.reduzido} jogos. Com esses {ex.reduzido} jogos, se pelo menos{" "}
              {ex.k} das suas {ex.pool} dezenas estiverem entre as sorteadas, um dos
              seus bilhetes vai ter pelo menos {ex.k} pontos — mesmo que as dezenas
              estejam espalhadas de formas diferentes.
            </p>
            <p>
              Os {ex.reduzido} jogos são o que o nosso algoritmo encontra, e a garantia
              é conferida caso a caso antes de aparecer na tela. Mas o número não é
              necessariamente o menor possível: montar o menor fechamento é um problema
              difícil, e para alguns tamanhos existem coberturas conhecidas com menos
              jogos. A ferramenta mostra, junto do resultado, o mínimo teórico para
              comparar.
            </p>

            <h2 className="bloco__titulo" style={{ marginTop: 28 }}>
              O que o fechamento <em>não</em> faz
            </h2>
            <p>
              Isso é a parte mais importante. O fechamento <strong>não aumenta a
              chance de as suas dezenas serem sorteadas</strong>. Escolher {ex.pool}{" "}
              dezenas não faz com que elas apareçam mais no sorteio — a probabilidade
              é exatamente a mesma que qualquer outra combinação de {ex.pool} dezenas
              teria.
            </p>
            <p>
              O que o fechamento faz é simples: <strong>organiza seus bilhetes</strong>{" "}
              para que você não desperdice um bom resultado por azar de distribuição.
              Se suas dezenas saírem, você vai capturar isso. Se não saírem, nenhum
              sistema no mundo ajudaria.
            </p>
            <p>
              Outra coisa importante: o fechamento reduzido cobre faixas de premiação
              menores, não o prêmio máximo. Para cobrir o máximo, precisaria do
              fechamento completo — com todos os {ex.completo} jogos.
            </p>
          </>
        ) : (
          <>
            <p>
              A técnica de fechamento parte de escolher <em>mais dezenas do que o
              mínimo</em> exigido pela aposta, e organizar jogos que garantem um
              prêmio mínimo se um certo número dessas dezenas sair. A {loteria.nome}{" "}
              não se encaixa nesse modelo:{" "}
              {loteria.qtdDezenasSorteadas === 20
                ? "a aposta aqui já é sempre um número fixo de 50 dezenas, sem opção de escolher mais."
                : "o formato de aposta dela (colunas independentes) é diferente do de escolher dezenas de um universo comum."}
            </p>
            <p>
              Se quiser aumentar sistematicamente a cobertura de uma aposta na{" "}
              {loteria.nome}, veja o{" "}
              <a href={`/${codigoLoteria}/gerador`}>gerador de jogos</a> ou o{" "}
              <a href={`/${codigoLoteria}/bolao`}>otimizador de bolão</a>.
            </p>
          </>
        )}

      </div>
    </div>
    </>
  );
}

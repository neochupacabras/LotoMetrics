import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import BolaoClient from "@/components/BolaoClient";
import BreadcrumbJsonLd from "@/components/BreadcrumbJsonLd";
import TelemetriaBeacon from "@/components/TelemetriaBeacon";
import { getLoteriaPorCodigo } from "@/lib/queries";
import { isCodigoLoteriaValido } from "@/lib/format";
import { NOME_LOTERIA, metadataPagina } from "@/lib/seo";
import { exemploBolao, temOpcoesBolao } from "@/lib/bolao-opcoes";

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
    "/bolao",
    `Otimizador de bolão ${nome} — planos por orçamento`,
    `Organize um bolão de ${nome} com fechamento de dezenas: diga o orçamento do grupo e o sistema gera os bilhetes em PDF pronto pra compartilhar.`
  );
}

export default async function BolaoPage({
  params,
}: {
  params: Promise<{ loteria: string }>;
}) {
  const { loteria: codigoLoteria } = await params;
  if (!isCodigoLoteriaValido(codigoLoteria)) notFound();

  const loteria = await getLoteriaPorCodigo(codigoLoteria);
  if (!loteria) notFound();

  const disponivel = temOpcoesBolao(codigoLoteria);
  const exemplo = exemploBolao(codigoLoteria);

  return (
    <>
      <TelemetriaBeacon tool="bolao" lottery={codigoLoteria} />
      <BreadcrumbJsonLd
        itens={[
          { nome: loteria.nome, caminho: `/${codigoLoteria}/resultados` },
          { nome: "Bolão", caminho: `/${codigoLoteria}/bolao` },
        ]}
      />
    <div className="container secao">
      <p className="eyebrow">{loteria.nome}</p>
      <h1 className="titulo-edicao">Otimizador de bolão</h1>

      {disponivel && (
        <div style={{ maxWidth: 660 }}>
          <p className="subtitulo-edicao">
            Para quem joga em grupo: diga quanto o grupo quer gastar e o sistema
            organiza os bilhetes usando fechamento de dezenas — um conjunto de jogos
            arranjados para que, se as dezenas escolhidas aparecerem no sorteio, pelo
            menos um bilhete capture uma boa pontuação.
          </p>
          <p className="subtitulo-edicao">
            No final, gera um PDF completo para compartilhar com o grupo, com todos
            os bilhetes e o valor por participante.
          </p>
          {codigoLoteria === "megasena" && (
            <p className="subtitulo-edicao">
              Organizando o bolão da Mega da Virada?{" "}
              <Link href="/analises/bolao-mega-da-virada-2026-como-organizar">
                Veja o guia completo
              </Link>{" "}
              — custo por número de dezenas, como dividir o prêmio e as regras do
              concurso especial — e o histórico de todas as edições na{" "}
              <Link href="/mega-da-virada">página da Mega da Virada</Link>.
            </p>
          )}
        </div>
      )}

      {disponivel ? (
        <>
          <BolaoClient
            codigoLoteria={codigoLoteria}
            nomeLoteria={loteria.nome}
            dezenaMin={loteria.dezenaMin}
            dezenaMax={loteria.dezenaMax}
          />

          <div className="aviso-legal">
            <strong>O que é o fechamento usado aqui:</strong> uma forma de organizar os
            bilhetes do grupo para que, se as dezenas escolhidas estiverem entre as
            sorteadas, pelo menos um bilhete capture uma boa pontuação. Isso é diferente
            de "aumentar a chance de ganhar" — a probabilidade de qualquer dezena ser
            sorteada é sempre a mesma para todo mundo, independente do sistema usado.
            <br /><br />
            Se quiser entender o funcionamento do fechamento com mais detalhes, veja a
            aba <strong>Fechamentos</strong> ou o{" "}
            <a href="/dicas/fechamento" style={{ color: "var(--pine)" }}>
              artigo explicativo
            </a>.
          </div>

          <div className="ferramenta-explicacao" style={{ maxWidth: 680, marginTop: 40 }}>
            <h2 className="bloco__titulo">Como montar um bolão com fechamento</h2>
            <p>
              Um bolão com fechamento funciona assim: o grupo escolhe um conjunto maior de
              dezenas ("o pool") — por exemplo, {exemplo?.tamanhoPool ?? "algumas"} dezenas
              que o grupo acredita serem boas candidatas para o próximo sorteio. O sistema então gera um conjunto de bilhetes
              que cobre esse pool de forma sistemática, garantindo que se as dezenas sorteadas
              estiverem dentro do pool, pelo menos um bilhete vai capturar uma boa pontuação.
            </p>
            <p>
              A vantagem em relação a jogar bilhetes avulsos é a cobertura: ao invés de
              vários bilhetes com dezenas sobrepostas por acaso, o fechamento distribui as
              combinações de forma a não deixar "buracos" na cobertura do pool. Cada plano
              garante uma pontuação mínima, sempre abaixo do prêmio máximo
              {exemplo && (
                <>
                  : com {exemplo.tamanhoPool} dezenas no pool e garantia de{" "}
                  {exemplo.garantia}, se pelo menos {exemplo.garantia} das{" "}
                  {loteria.qtdDezenasSorteadas} dezenas sorteadas estiverem no pool, pelo
                  menos um bilhete faz {exemplo.garantia} pontos — e esse plano tem{" "}
                  {exemplo.totalJogos} jogos
                </>
              )}
              . O prêmio máximo só fica garantido com o
              fechamento completo (todas as combinações do pool), que o otimizador não
              oferece por ser caro demais.
            </p>
            <p>
              O otimizador acima gera planos de bolão por orçamento: diga quanto o grupo
              quer gastar, escolha as dezenas do pool e o sistema seleciona o fechamento mais
              eficiente para aquele orçamento — com o maior nível de cobertura possível pelo
              valor disponível. No final, um PDF com todos os bilhetes pode ser gerado para
              compartilhar com os participantes.
            </p>
            <h2 className="bloco__titulo" style={{ marginTop: 28 }}>
              Organizador de bolão x Bolão oficial da Caixa
            </h2>
            <p>
              O organizador do site serve para um grupo de amigos dividir os custos: cada
              um paga a sua parte, alguém registra os jogos e o prêmio é rateado entre
              os participantes. Ele <strong>não é o Bolão CAIXA</strong>. O bolão oficial
              é registrado numa lotérica, que emite um recibo de cota para cada
              participante; a Caixa define, para cada loteria, quantas cotas e quantas
              apostas cabem num bolão, e a lotérica pode cobrar uma tarifa de serviço.
              Um fechamento grande daqui pode não caber num único bolão oficial — nesse
              caso os jogos precisam ser divididos em vários bolões ou registrados como
              apostas comuns, e a divisão do prêmio fica por conta do grupo.
            </p>
            <p>
              Para entender a fundo como funciona o fechamento e o que ele pode e não pode
              fazer, veja o{" "}
              <a href={`/dicas/fechamento`} className="breadcrumb">
                artigo explicativo sobre fechamentos
              </a>.
            </p>
          </div>
        </>
      ) : (
        <div className="ferramenta-explicacao" style={{ maxWidth: 680 }}>
          <h2 className="bloco__titulo">Por que não há otimizador de bolão para {loteria.nome}</h2>
          <p>
            O bolão organizado aqui depende de fechamento de dezenas — escolher{" "}
            <em>mais dezenas do que o mínimo</em> exigido pela aposta. A{" "}
            {loteria.nome} não se encaixa nesse modelo:{" "}
            {loteria.qtdDezenasSorteadas === 20
              ? "a aposta aqui já é sempre um número fixo de 50 dezenas, sem opção de escolher mais."
              : "o formato de aposta dela (colunas independentes) é diferente do de escolher dezenas de um universo comum."}
          </p>
          <p>
            Para organizar um bolão em grupo na {loteria.nome} hoje, a alternativa é
            dividir o custo de vários bilhetes simples entre os participantes — veja o{" "}
            <a href={`/${codigoLoteria}/gerador`}>gerador de jogos</a> para gerar as
            combinações.
          </p>
        </div>
      )}
    </div>
    </>
  );
}

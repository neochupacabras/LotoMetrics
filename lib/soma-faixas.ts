// Regras puras sobre o histograma da soma (faixas de 10 do banco).

export interface FaixaSoma {
  faixaInicio: number;
  faixaFim: number;
  ocorrencias: number;
}

// O banco só devolve faixas com ocorrência; sem as vazias, o gráfico liga
// 290–299 direto a 310–319 e a cauda parece contínua (auditoria da
// Mega-Sena, MS-36). Preenche os buracos entre a primeira e a última faixa.
export function preencherFaixasVazias(hist: FaixaSoma[], largura = 10): FaixaSoma[] {
  if (hist.length === 0) return [];
  const ordenado = [...hist].sort((a, b) => a.faixaInicio - b.faixaInicio);
  const porInicio = new Map(ordenado.map((h) => [h.faixaInicio, h]));
  const resultado: FaixaSoma[] = [];
  const ultimo = ordenado[ordenado.length - 1].faixaInicio;
  for (let ini = ordenado[0].faixaInicio; ini <= ultimo; ini += largura) {
    resultado.push(porInicio.get(ini) ?? { faixaInicio: ini, faixaFim: ini + largura - 1, ocorrencias: 0 });
  }
  return resultado;
}

// Faixa "mais comum" usada pelo filtro do gerador: parte da faixa com mais
// ocorrências e cresce para o vizinho mais frequente até juntar `qtd`
// faixas contíguas. Antes pegava o mínimo e o máximo das 3 maiores faixas,
// que podem não ser vizinhas: na Mega-Sena saía 170–209, incluindo 190–199,
// que não estava entre as 3 (auditoria da Mega-Sena, MS-19).
export function faixaSomaComum(hist: FaixaSoma[], qtd = 3): { min: number; max: number } {
  const faixas = preencherFaixasVazias(hist);
  if (faixas.length === 0) return { min: 0, max: 9999 };
  let i = faixas.reduce((melhor, h, idx) => (h.ocorrencias > faixas[melhor].ocorrencias ? idx : melhor), 0);
  let j = i;
  while (j - i + 1 < Math.min(qtd, faixas.length)) {
    const esquerda = i > 0 ? faixas[i - 1].ocorrencias : -1;
    const direita = j < faixas.length - 1 ? faixas[j + 1].ocorrencias : -1;
    if (direita > esquerda) j++;
    else i--;
  }
  return { min: faixas[i].faixaInicio, max: faixas[j].faixaFim };
}

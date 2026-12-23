// C(n, k) exato, em inteiros. A calculadora usava logaritmos e errava os
// últimos dígitos em números grandes: C(80, 15) tem 16 algarismos (auditoria
// da Quina, QN-18). Cada divisão é exata: o produto parcial é sempre C(m, i).
export function combinacoes(n: number, k: number): bigint {
  if (!Number.isInteger(n) || !Number.isInteger(k) || k < 0 || k > n) return BigInt(0);
  const menor = Math.min(k, n - k);
  let r = BigInt(1);
  for (let i = 1; i <= menor; i++) r = (r * BigInt(n - menor + i)) / BigInt(i);
  return r;
}

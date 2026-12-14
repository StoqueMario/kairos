export type Notas = { nota_yasmin: number | null; nota_mario: number | null }

export function mediaNotas(item: Notas) {
  const notas = [item.nota_yasmin, item.nota_mario].filter((n): n is number => n != null).map(Number)
  return notas.length ? notas.reduce((a, b) => a + b, 0) / notas.length : null
}

/** Selo Mariduana: os dois deram estrelas (1 a 5) e a média passou de 4. */
export const temSelo = (item: Notas) => item.nota_yasmin != null && item.nota_mario != null && mediaNotas(item)! > 4


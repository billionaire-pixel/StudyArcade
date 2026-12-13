export const dirs = [
  [0, -1],
  [1, 0],
  [0, 1],
  [-1, 0],
]
export function slideLine(a: number[]) {
  const numbers = a.filter(Boolean),
    out = []
  let score = 0
  for (let j = 0; j < numbers.length; j++) {
    if (numbers[j] === numbers[j + 1]) {
      out.push(numbers[j] * 2)
      score += numbers[j++] * 2
    } else out.push(numbers[j])
  }
  while (out.length < a.length) out.push(0)
  return { out, score }
}
export function moveBoard(board: number[], dir: number) {
  const copy = board.slice()
  let plus = 0
  for (let n = 0; n < 4; n++) {
    const ids = Array.from({ length: 4 }, (_, j) => (dir % 2 ? n * 4 + j : j * 4 + n))
    if (dir === 1 || dir === 2) ids.reverse()
    const { out, score } = slideLine(ids.map((i) => board[i]))
    plus += score
    ids.forEach((id, j) => (copy[id] = out[j]))
  }
  return { copy, plus, moved: copy.some((x, i) => x !== board[i]) }
}
export function neighbor(n: number, a: number, b: number) {
  return Math.abs((a % n) - (b % n)) + Math.abs(Math.floor(a / n) - Math.floor(b / n)) === 1
}
export function randomBoard(n: number) {
  let a = Array.from({ length: n * n }, (_, i) => i),
    z = a.length - 1,
    last = -1
  for (let k = 0; k < (n === 2 ? 5 : n * 12 + 1); k++) {
    const choices = a.map((_, i) => i).filter((i) => neighbor(n, z, i) && i !== last)
    const j = choices[Math.floor(Math.random() * choices.length)]
    ;[a[z], a[j]] = [a[j], a[z]]
    last = z
    z = j
  }
  return a
}

export type Pair = [string, string]
export function shuffle<T>(a: T[]) {
  const b = a.slice()
  for (let i = b.length - 1; i > 0; i--) {
    const k = Math.floor(Math.random() * (i + 1))
    ;[b[k], b[i]] = [b[i], b[k]]
  }
  return b
}
export function parsePairs(text: string) {
  const pairs: Pair[] = []
  for (const line of text.split(/\r?\n/)) {
    const m = line.match(/^(.+?)[:：=\t](.+)$/)
    if (!m) continue
    const [term, hint] = m.slice(1).map((s) => s.trim())
    if (term && hint && !pairs.some(([x, y]) => x.toLowerCase() === term.toLowerCase() || y === hint))
      pairs.push([term, hint])
    if (pairs.length === 60) break
  }
  return pairs
}
export const packs = {
  'Operations Research': [
    ['Duality', 'The primal and its paired optimization problem have linked bounds.'],
    ['Slack', 'Unused capacity in a less-than-or-equal constraint.'],
    ['Shadow price', 'Marginal change in optimal value per extra resource unit within a valid range.'],
    ['Degeneracy', 'A basic feasible solution has at least one zero basic variable.'],
    ['Convexity', 'Any line segment between two feasible points stays feasible.'],
    ['Simplex', 'An LP algorithm that pivots between bases.'],
    ['Reduced cost', 'Objective coefficient minus the dual valuation of a variable’s resource column.'],
  ],
  'Data science': [
    ['Variance', 'Expected squared distance from the mean.'],
    ['Overfitting', 'The training error falls but validation error increases.'],
    ['Recall', 'True positives divided by all actual positives.'],
    ['Precision', 'True positives divided by all predicted positives.'],
    ['Bayes', 'Update a prior using evidence and its likelihood.'],
    ['Entropy', 'Expected information content of an outcome.'],
    ['Median', 'The 50th percentile.'],
  ],
  Economics: [
    ['Tariff', 'A tax on imported goods.'],
    ['Supply', 'How much producers are willing to sell at different prices.'],
    ['GDP', 'Value of final goods and services produced within a country.'],
    ['Elasticity', 'Percentage response divided by percentage change in a driver.'],
    ['Inflation', 'A sustained rise in the general price level.'],
    ['Monopsony', 'A market with a single buyer.'],
    ['Arbitrage', 'Exploiting price differences for the same asset across markets.'],
    ['Externality', 'A cost or benefit experienced by a third party.'],
    ['Sunk cost', 'A past cost that cannot be recovered.'],
  ],
  Computing: [
    ['Deadlock', 'Each process waits indefinitely for a resource held by another.'],
    ['Recursion', 'A function solves a smaller instance by calling itself.'],
    ['Stack', 'A last-in, first-out data structure.'],
    ['Queue', 'A first-in, first-out data structure.'],
    ['Hashing', 'Map keys to values in a fixed range for lookup.'],
    ['Heap', 'A tree where every parent has priority over its children.'],
  ],
} satisfies Record<string, Pair[]>
export function battle(pairs: Pair[], advanced: boolean) {
  const a = shuffle(pairs)
  return a.slice(0, 5).map(([term, hint], i) => {
    const reverse = advanced && i % 2 === 1
    const correct = reverse ? hint : term
    return {
      ask: reverse ? term : hint,
      answer: correct,
      explanation: term + ' — ' + hint,
      options: shuffle([
        correct,
        ...shuffle(a.filter((p) => p[0] !== term))
          .slice(0, advanced ? 3 : 2)
          .map((p) => p[reverse ? 1 : 0]),
      ]),
    }
  })
}
export function mathPack(level: number, zh: boolean) {
  const pick = (n: number) => Math.floor(Math.random() * n) + 2
  return shuffle([0, 1, 2, 3, 4]).map((kind) => {
    const a = pick(7),
      b = pick(8),
      k = pick(5)
    let ask: string, answer: number, explanation: string
    if (level === 0) {
      ask = a + ' × ' + b + ' + ' + k
      answer = a * b + k
      explanation = a * b + ' + ' + k + ' = ' + answer
    } else if (level === 1) {
      ask = a + 'x + ' + k + ' = ' + (a * b + k) + ', x = ?'
      answer = b
      explanation = '(' + (a * b + k) + ' − ' + k + ') ÷ ' + a + ' = ' + b
    } else
      switch (kind) {
        case 0:
          ask = 'f(x) = ' + a + 'x³ − ' + b + 'x² + ' + k + 'x.  f′(2) = ?'
          answer = 12 * a - 4 * b + k
          explanation = 'f′(x) = ' + 3 * a + 'x² − ' + 2 * b + 'x + ' + k + ' → ' + answer
          break
        case 1:
          ask =
            (zh ? '求行列式 ' : 'Find the determinant of ') +
            '[ [ ' +
            a +
            ', ' +
            k +
            ' ], [ ' +
            (k + 2) +
            ', ' +
            b +
            ' ] ]'
          answer = a * b - k * (k + 2)
          explanation = a + ' × ' + b + ' − ' + k + ' × ' + (k + 2) + ' = ' + answer
          break
        case 2:
          ask =
            (zh ? '最大化 ' : 'Maximize ') +
            'Z = ' +
            (b + 2) +
            'x + ' +
            b +
            'y, x+y ≤ ' +
            (a + k) +
            ', x ≤ ' +
            a +
            ', x,y ≥ 0. Z* = ?'
          answer = (b + 2) * a + b * k
          explanation =
            (zh
              ? '每单位 x 的贡献多 2，先分配给 x。'
              : 'Each unit of x earns 2 more. Allocate x first. ') +
            'x = ' +
            a +
            ', y = ' +
            k +
            ', Z = ' +
            answer
          break
        case 3:
          ask = zh
            ? '随机变量 X 服从二项分布 B(' + 25 * a + ', 0.2)，方差是多少？'
            : 'X ~ Binomial(' + 25 * a + ', 0.2). Var(X) = ?'
          answer = 4 * a
          explanation = 'np(1−p) = ' + 25 * a + ' × 0.2 × 0.8 = ' + answer
          break
        default:
          ask = '∫₀² (' + 3 * a + 'x² + ' + b + 'x + ' + k + ') dx = ?'
          answer = 8 * a + 2 * b + 2 * k
          explanation = '[' + a + 'x³ + ' + b + 'x²/2 + ' + k + 'x]₀² = ' + answer
      }
    return {
      ask,
      answer: String(answer),
      explanation,
      options: shuffle([answer, answer - a, answer + b, answer + b + k].map(String)),
    }
  })
}
export function makeGrid(pairs: Pair[], hard: boolean) {
  const size = hard ? 12 : 8
  const list = shuffle(pairs)
    .map(([name, hint]) => ({ name, hint, word: name.replace(/[^\p{L}\p{N}]/gu, '').toUpperCase() }))
    .filter((p) => p.word.length >= 2 && p.word.length <= size)
  const cells = Array(size * size).fill(''),
    targets = []
  const directions = hard
    ? [
        [1, 1],
        [-1, -1],
        [-1, 1],
        [1, -1],
        [-1, 0],
        [0, -1],
        [1, 0],
        [0, 1],
      ]
    : [
        [1, 0],
        [0, 1],
      ]
  const cn = list.some((v) => /[\u3400-\u9fff]/.test(v.word))
  const bag = cn ? list.map((v) => v.word).join('') : 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
  for (const entry of list) {
    if (targets.length >= (hard ? 6 : 4)) break
    if (targets.some((e) => e.word === entry.word)) continue
    for (let k = 0; k < 160; k++) {
      const [dx, dy] = k >= 140 ? [1, 0] : directions[Math.floor(Math.random() * directions.length)]
      const length = entry.word.length
      const start = (v: number) =>
        Math.floor(Math.random() * (v ? size - length + 1 : size)) + (v < 0 ? length - 1 : 0)
      const x = k >= 140 ? 0 : start(dx),
        y = k >= 140 ? k % size : start(dy)
      const path = Array.from({ length }, (_, j) => (y + j * dy) * size + x + j * dx)
      if (path.some((i, j) => cells[i] && cells[i] !== entry.word[j])) continue
      path.forEach((i, j) => (cells[i] = entry.word[j]))
      targets.push({ ...entry, path })
      break
    }
  }
  return {
    size,
    hard,
    cells: cells.map((c) => c || bag[Math.floor(Math.random() * bag.length)]),
    targets,
    found: [] as number[],
    first: null,
  }
}

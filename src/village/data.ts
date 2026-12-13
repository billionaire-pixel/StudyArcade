import { pets, type Save } from '../domain.ts'
export const worlds = ['Blossom Park', 'Coral Bay', 'Maple Grove', 'Snowfall']
export const styles = ['Straw hut', 'Pine cottage', 'Rose villa', 'Clock tower', 'Star castle']
export const colors = ['Original', 'Cherry', 'Lagoon', 'Iris', 'Honey']
export const yards = ['Meadow', 'Daisy fence', 'Lanterns', 'Wishing well']
export const costs = [0, 65, 195, 425, 805]
export type Look = { house: number; tint: number; yard: number }
export type Point = { x: number; y: number }
export type Home = Look &
  Point & {
    id: string
    nick: string
    species: string
    wear: string
    world: number
    zone: number
    live: number
    mine: number
    minutes: number | null
    demo?: boolean
    question?: string
    letter?: string
    hint?: string
  }
export const starter = { house: 0, tint: 0, yard: 0 }
const valid = (n: number, m: number) => Number.isInteger(n) && n >= 0 && n <= m
export function exterior(d: Save): Look {
  const i = d.inventory
  const house = valid(i.facade, 4) && i.facade <= i.tier ? i.facade : 0
  const tint = valid(i.tint, 4) && i['paint' + i.tint] ? i.tint : 0
  const yard = valid(i.yard, 3) && i['garden' + i.yard] ? i.yard : 0
  return { house, tint, yard }
}
export function prices(d: Save, v: Look) {
  const i = d.inventory
  const tier = valid(i.tier, 4) ? i.tier : 0
  return [
    Math.max(0, costs[v.house] - costs[tier]),
    v.tint && !i['paint' + v.tint] ? 20 : 0,
    v.yard && !i['garden' + v.yard] ? [0, 25, 45, 80][v.yard] : 0,
  ]
}
export function totalPrice(d: Save, v: Look) {
  return prices(d, v).reduce((a, b) => a + b, 0)
}
export function decorate(d: Save, v: Look) {
  if (!valid(v.house, 4) || !valid(v.tint, 4) || !valid(v.yard, 3)) return false
  const price = totalPrice(d, v)
  if (price > d.coins) return false
  d.coins -= price
  const i = d.inventory
  i.tier = Math.max(valid(i.tier, 4) ? i.tier : 0, v.house)
  i.facade = v.house
  i.tint = v.tint
  i.yard = v.yard
  if (v.tint) i['paint' + v.tint] = 1
  if (v.yard) i['garden' + v.yard] = 1
  return true
}
export const width = 1080,
  height = 640
export const plots = [
  [351, 174],
  [729, 174],
  [328, 307],
  [752, 307],
  [180, 163],
  [900, 163],
  [160, 310],
  [920, 310],
  [459, 432],
  [621, 432],
  [271, 469],
  [809, 469],
  [140, 493],
  [940, 493],
  [379, 564],
  [701, 564],
]
export const gates = [
  [409, 107],
  [495, 97],
  [585, 97],
  [671, 107],
]
export const spawn = { x: 540, y: 274 }
export function walkTarget(x: number, y: number) {
  const a = Math.round(Math.max(66, Math.min(width - 66, x)))
  const b = Math.round(Math.max(110, Math.min(height - 40, y)))
  const plot = plots.find(([u, v]) => Math.abs(a - u) < 42 && b > v - 57 && b < v + 12)
  if (plot) return { x: a, y: plot[1] + 23 }
  if (((a - 540) / 45) ** 2 + ((b - 209) / 33) ** 2 < 1) return { x: a, y: 245 }
  return { x: a, y: b }
}
export function travel(p: Point, q: Point, delta: number) {
  const dx = q.x - p.x,
    dy = q.y - p.y
  const step = Math.min(1, (delta * 115) / (Math.hypot(dx, dy) || 1))
  return { x: p.x + dx * step, y: p.y + dy * step }
}
export function readable(min: number, cn: boolean) {
  const hr = Math.floor(min / 60),
    m = min % 60
  return (hr ? hr + (cn ? '小时' : 'h ') : '') + (!hr || m ? m + (cn ? '分' : 'm') : '')
}
const names = [
  'Nori Miso Maple Luna Pip Kiwi Bo Taro Yuki Bao Faye Coco',
  'Sunny Finn Pearl Marina Kelp Rio Otto Coral Lulu Wave Mo Sol',
  'Hazel Berry Sage Theo Sora Chai Ash Poppy Oak Honey Nutmeg Fern',
  'Snow Nova Mint Frost Ivy Gale Glace Robin Sky Aspen Nell Blue',
]
const cnNames = [
  '糯米 味噌 小枫 露娜 皮皮 奇异果 小波 芋圆 小雪 包子 小菲 可可',
  '晴晴 飞鱼 珍珠 小海 海带 里欧 奥豆 珊瑚 露露 浪花 小沫 阳阳',
  '榛子 莓莓 鼠尾草 西奥 小空 奶茶 灰灰 罂粟 橡果 蜜糖 肉桂 蕨叶',
  '雪团 星星 薄荷 霜霜 常青 小风 冰晶 知更 天蓝 白杨 奈奈 小蓝',
]
// Fictional residents are local examples only. Each exchange has a study prompt, hint and letter.
const chat = [
  [
    'What is a shadow price?',
    '影子价格是什么？',
    'Within the allowable range, how much does the optimal value change for one more unit of a resource?',
    '在允许范围内，资源增加一单位时，最优目标值改变多少？',
    'I finally got my bakery model to run! I still mix up the sensitivity report columns.',
    '面包店的模型终于跑通了！灵敏度报告里那几列我还是容易看混。',
  ],
  [
    'How do you start a proof?',
    '证明题怎么开始？',
    'Write down the assumptions and the exact conclusion. Try a small example.',
    '先写下已知条件和要证的结论，再试一个简单例子。',
    'I finished a chapter on the train home. A little progress counts.',
    '今天在回家的车上看完一章。慢慢来，也有进步。',
  ],
  [
    'Why does variance use squares?',
    '方差为什么要平方？',
    'Squaring keeps positive and negative deviations from cancelling each other.',
    '平方能避免正负偏差相互抵消。',
    'Studied with a friend today. We each picked one problem to teach.',
    '今天和朋友约好，一人挑一道题讲给对方听。',
  ],
  [
    'What does slack tell us?',
    '松弛变量怎么看？',
    'Subtract the amount used from the available capacity for a ≤ constraint.',
    '对于小于等于的约束，用可用量减掉实际用量。',
    'I rested a bit and the answer finally clicked.',
    '出去散了会儿步，回来突然就会做了。',
  ],
  [
    'How do I revise vocabulary?',
    '怎么复习单词？',
    'Try recalling a word from its meaning before turning over the card.',
    '先根据释义回想单词，再把卡片翻过来。',
    'I got a little nervous presenting in class. I am proud that I still finished.',
    '课堂报告时有点紧张，但我还是讲完了。',
  ],
  [
    'What is a sunk cost?',
    '什么叫沉没成本？',
    'Think about money already spent that cannot be recovered.',
    '想一想已经付出且无法收回的成本。',
    'I have two deadlines this week. I wrote down one tiny next step for each.',
    '这周有两份作业要交，我给每份都写了一个小目标。',
  ],
  [
    'Can integration check a derivative?',
    '怎么检查求导结果？',
    'Integrate your derivative and compare up to an additive constant.',
    '把求导结果积分，看看原函数是否只差一个常数。',
    'Today I switched my phone off for twenty minutes. It helped.',
    '今天关掉手机二十分钟，终于能静下来了。',
  ],
  [
    'How do I spot overfitting?',
    '怎样发现过拟合？',
    'Compare training and validation errors as you keep training.',
    '看看继续训练时训练误差与验证误差的变化。',
    'My code finally works. I was missing one bracket!',
    '程序终于能跑了，原来漏了一个括号！',
  ],
  [
    'How do I cite a book?',
    '书籍引用要记什么？',
    'Save the author, publication year, title, edition and publisher. Then check your style guide.',
    '先记下作者、出版年、书名、版次和出版社，再对照引用格式。',
    'I found a quiet seat by the window in the library.',
    '在图书馆找到了一个安静的靠窗位置。',
  ],
  [
    'Why is the determinant zero?',
    '行列式为什么等于零？',
    'Check whether one row is a linear combination of the others.',
    '检查是否有一行可以写成其他行的线性组合。',
    'I made a mistake sheet today. It is already more useful than rereading.',
    '今天整理了错题本，比反复读笔记更有用。',
  ],
  [
    'What is the dual of a max LP?',
    '最大化问题的对偶呢？',
    'For max cᵀx with Ax ≤ b and x ≥ 0, minimize bᵀy with Aᵀy ≥ c and y ≥ 0.',
    '原问题最大化 cᵀx，Ax ≤ b，x ≥ 0。对偶最小化 bᵀy，Aᵀy ≥ c，y ≥ 0。',
    'I kept mixing signs up so I made myself a little table.',
    '符号老是搞混，所以我给自己画了一张对照表。',
  ],
  [
    'How do I start this essay?',
    '论文开头怎么写？',
    'Try drafting one question and a sentence explaining why it matters.',
    '试着写下研究问题，再用一句话说明它的重要性。',
    'I have a first draft! I will come back to the introduction later.',
    '初稿完成啦！打算晚点再回来改引言。',
  ],
]
export function examples(zone: number, cn: boolean): Home[] {
  const j = cn ? 1 : 0
  return (cn ? cnNames : names)[zone].split(' ').map((nick, i) => {
    const row = chat[(i + zone * 3) % chat.length]
    return {
      id: 'demo-' + zone + '-' + i,
      nick,
      world: zone,
      zone,
      x: 0,
      y: 0,
      mine: 0,
      live: 0,
      demo: true,
      species: pets[[2, 1, 5, 4, 3, 0][(i + zone) % 6]],
      wear: ['flower', 'bow', 'none', 'hat', 'none', 'crown'][i % 6],
      house: [2, 1, 4, 3, 0, 2, 1, 3, 1, 0, 4, 2][i],
      tint: [1, 2, 3, 4, 1, 0, 2, 3, 1, 4, 3, 0][(i + zone) % 12],
      yard: (i + zone + 1) % 4,
      minutes: 35 + ((i * 53 + 68 + zone * 19) % 279),
      question: row[j],
      hint: row[2 + j],
      letter: row[4 + j],
    }
  })
}

export function blocked(x: number, y: number, count = plots.length) {
  if (x < 67 || x > width - 67 || y < 112 || y > height - 42) return true
  if (((x - 540) / 47) ** 2 + ((y - 207) / 33) ** 2 < 1) return true
  for (let j = 0; j < count; j++) {
    const [u, v] = plots[j]
    if (Math.abs(x - u) < 40 && y > v - 52 && y < v + 9) return true
  }
  return false
}
// Eight-pixel navigation grid. Smooth straight runs once a valid route is found.
export function route(p: Point, q: Point, count = plots.length): Point[] {
  const clear = (a: Point, b: Point) => {
    const n = Math.ceil(Math.hypot(a.x - b.x, a.y - b.y) / 3)
    for (let k = 1; k <= n; k++)
      if (blocked(a.x + ((b.x - a.x) * k) / n, a.y + ((b.y - a.y) * k) / n, count)) return false
    return true
  }
  if (clear(p, q)) return [q]
  const size = 8,
    cols = width / size
  const from = (n: number) => ({ x: (n % cols) * size, y: Math.floor(n / cols) * size })
  const cell = (a: Point) => Math.round(a.y / size) * cols + Math.round(a.x / size)
  const start = cell(p),
    queue = [start],
    parent = new Map<number, number>([[start, start]])
  let end = start,
    best = Infinity
  for (let j = 0; j < queue.length; j++) {
    const id = queue[j],
      b = from(id),
      d = (q.x - b.x) ** 2 + (q.y - b.y) ** 2
    if (d < best) {
      best = d
      end = id
    }
    if (d < 65) break
    for (const dir of [1, -1, cols, -cols]) {
      const k = id + dir
      if (parent.has(k)) continue
      const a = from(k)
      if (blocked(a.x, a.y, count)) continue
      parent.set(k, id)
      queue.push(k)
    }
  }
  const nodes: Point[] = []
  if (clear(from(end), q)) nodes.push(q)
  while (end !== start) {
    nodes.push(from(end))
    end = parent.get(end)!
  }
  const path: Point[] = []
  let a = p
  while (nodes.length) {
    let idx = 0
    while (idx < nodes.length - 1 && !clear(a, nodes[idx])) idx++
    a = nodes[idx]
    path.push(a)
    nodes.splice(idx)
  }
  return path.length ? path : [p]
}

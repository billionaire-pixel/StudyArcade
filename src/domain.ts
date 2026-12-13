export const pets = ['Cat', 'Dog', 'Rabbit', 'Hamster', 'Penguin', 'Dragon']
export const petNames = ['Mochi', 'Waffles', 'Clover', 'Pip', 'Frost', 'Ember']
export const traits = ['Curious', 'Cheerful', 'Gentle', 'Playful', 'Patient', 'Brave']
export const uid = () =>
  crypto.randomUUID?.() ??
  Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join(
    '',
  )
export function day(at = Date.now()) {
  const date = new Date(at)
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-')
}
export function dateAfter(offset: number) {
  const d = new Date()
  d.setDate(d.getDate() + offset)
  return day(+d)
}
export const clamp = (v: number, max = 100, min = 0) => Math.max(min, Math.min(max, v))
export const mmss = (s: number) =>
  [Math.floor(s / 60), Math.floor(s % 60)].map((x) => String(x).padStart(2, '0')).join(':')
export type Task = {
  id: string
  title: string
  kind: string
  subject: string
  due: string
  minutes: number
  priority: number
  paid: boolean
  done: boolean
  progress: number
  note: string
}
export type Timer = {
  id: string
  kind: 'focus' | 'break'
  total: number
  end: number
  left: number
  task: string
  pet: number
  elapsed: number
}
export type Session = {
  id: string
  at: number
  kind: string
  task: string
  title: string
  subject: string
  seconds: number
}
export const species = () =>
  petNames.map((name, i) => ({
    name,
    species: pets[i],
    xp: 0,
    joy: 80,
    energy: 90,
    hygiene: 75,
    fullness: 68,
    wear: 'none',
    adopted: i === 0,
  }))
export const items = [
  ['apple', 'Honey apple', 'An extra snack for your pet', 6],
  ['flower', 'Daisy clip', 'Wear a daisy on one ear', 35],
  ['hat', 'Sun hat', 'A straw hat for sunny days', 55],
  ['bow', 'Berry bow', 'A pink ribbon for your pet', 40],
  ['crown', 'Golden crown', 'A royal accessory', 125],
  ['plant', 'Potted fern', 'Decorate your pet’s room', 30],
  ['chest', 'Oak chest', 'A cosy storage chest for home', 45],
  ['star', 'Star lamp', 'Light up the room', 50],
  ['drop', 'Lucky lure', 'Wider fishing catch window', 65],
  ['carrot', 'Carrot seeds', 'Plant in a garden plot', 4],
  ['berry', 'Berry seeds', 'Plant in a garden plot', 5],
] as const
export const initial = () => ({
  version: 1,
  rev: 0,
  coins: 100,
  active: 0,
  pets: species(),
  inventory: { apple: 3, carrot: 3, berry: 2 } as Record<string, number>,
  found: {} as Record<string, number>,
  decor: {} as Record<string, number>,
  tasks: [] as Task[],
  selected: '',
  note: '',
  goal: 60,
  minutes: 25,
  rest: 5,
  timer: null as Timer | null,
  notice: null as null | { kind: string; coins: number; xp: number; id: string; pet?: number },
  sessions: [] as Session[],
  paid: {} as Record<string, boolean>,
  earnings: 0,
  records: {} as Record<string, { best: number; plays: number; seconds: number }>,
  plots: [null, null, null] as (null | { seed: string; ready: number })[],
  harvest: 0,
  lang: 'en',
  sound: true,
  motion: true,
  contrast: false,
  large: false,
  theme: 'day',
  volume: 0.35,
  ambience: 'Off',
  accessories: [] as string[],
  seen: [] as string[],
  outfits: [] as string[],
})
export type Save = ReturnType<typeof initial>
export function newTimer(d: Save, kind: Timer['kind'], mins: number, now = Date.now()): Timer {
  const total = clamp(Math.round(mins), 180, 1) * 60000
  return {
    id: uid(),
    kind,
    total,
    end: now + total,
    left: total,
    elapsed: 0,
    task: d.selected,
    pet: d.active,
  }
}
export function remaining(t: Timer, now = Date.now()) {
  return Math.max(0, t.end ? Math.min(t.end - now, t.left) : t.left)
}
export function pause(t: Timer, now = Date.now()) {
  if (t.end) {
    t.left = remaining(t, now)
    t.end = 0
  } else t.end = now + t.left
}
export function extend(t: Timer, now = Date.now()) {
  t.left = remaining(t, now) + 60000
  t.total += 60000
  t.end = now + t.left
}
export function finishTimer(d: Save, now = Date.now(), early = false) {
  const t = d.timer
  if (!t || (!early && remaining(t, now) > 0) || d.paid[t.id]) return false
  const task = d.tasks.find((x) => x.id === t.task)
  const focus = t.kind === 'focus',
    seconds = Math.floor((t.total - remaining(t, now)) / 1000)
  if (early && focus) return false
  const at = Math.min(now, t.end || now)
  d.sessions.push({
    id: t.id,
    at,
    kind: t.kind,
    seconds,
    task: t.task,
    subject: task?.subject || 'General',
    title: task?.title || 'Free focus',
  })
  d.paid[t.id] = true
  const mins = Math.floor(seconds / 60),
    coins = focus ? mins * 2 : 0
  let xp = focus ? mins : 0
  if (focus) {
    if (task) task.progress = Math.min(task.minutes, task.progress + mins)
    d.earnings = 0
    const key = 'goal-' + day(at)
    if (!d.paid[key] && focusMinutes(d, day(at)) >= d.goal) {
      xp += 10
      d.paid[key] = true
    }
    const p = d.pets[t.pet]
    p.xp += xp
    p.joy = clamp(p.joy + 5)
    p.fullness = clamp(p.fullness - 3)
    p.energy = clamp(p.energy - 4)
    d.coins += coins
  }
  d.timer = null
  d.notice = { kind: t.kind, coins, xp, id: t.id, pet: t.pet }
  return true
}
export const focusMinutes = (d: Save, date: string) =>
  d.sessions
    .filter((s) => s.kind === 'focus' && day(s.at) === date)
    .reduce((a, s) => a + s.seconds / 60, 0)
export function toggleTask(d: Save, id: string) {
  const task = d.tasks.find((t) => t.id === id)
  if (!task) return 0
  task.done = !task.done
  if (task.done && !task.paid) {
    task.paid = true
    const amt = task.kind === 'Assignment' ? 80 : 15
    d.coins += amt
    return amt
  }
  return 0
}
export const add = (d: Save, k: string, n = 1) => (d.inventory[k] = (d.inventory[k] || 0) + n)
export function buy(d: Save, key: string) {
  const item = items.find((i) => i[0] === key)
  if (!item || item[3] > d.coins || (!['apple', 'carrot', 'berry'].includes(key) && d.inventory[key]))
    return false
  d.coins -= item[3]
  add(d, key)
  return true
}
export function award(d: Save, id: string, name: string, score: number, seconds: number, coins = 4) {
  if (d.paid[id]) return null
  const r = d.records[name] || { best: 0, plays: 0, seconds: 0 }
  d.records[name] = { best: Math.max(score, r.best), plays: r.plays + 1, seconds: r.seconds + seconds }
  const amount = Math.max(0, Math.min(15 - d.earnings, coins))
  d.coins += amount
  d.earnings += amount
  d.paid[id] = true
  const pet = d.pets[d.active]
  pet.joy = clamp(pet.joy + 3)
  return amount
}
export const games = [
  [
    'Cozy Fishing',
    'Relax',
    'fish',
    2,
    'Cast your line. Reel in when the float reaches the green zone.',
  ],
  ['Garden Harvest', 'Relax', 'plant', 1, 'Plant seeds, water them and pick your produce.'],
  ['Bubble Pop', 'Relax', 'drop', 1, 'Pop twelve bubbles at your own pace.'],
  ['Memory Match', 'Puzzle', 'paw', 3, 'Turn over two cards at a time. Match every pair.'],
  [
    'Number Grove',
    'Puzzle',
    'star',
    3,
    'Swipe or use arrow keys to merge tiles. Reach 2048 or bank your score.',
  ],
  [
    'Sliding Puzzle',
    'Puzzle',
    'bag',
    3,
    'Slide adjacent tiles to rebuild the picture in number order.',
  ],
  [
    'Orchard Trail',
    'Arcade',
    'apple',
    2,
    'Cross any edge to wrap around. Avoid your tail. Use arrows or swipe.',
  ],
  ['Pet Jump', 'Arcade', 'moon', 1, 'Jump over the logs. Use Space or tap the meadow.'],
  [
    'Fruit Catch',
    'Arcade',
    'berry',
    1,
    'Move your basket under falling fruit with touch or arrow keys.',
  ],
  [
    'Pet Cooking',
    'Pet',
    'cake',
    1,
    'Take orders, cook the right dish and serve your guests before they leave.',
  ],
  ['Pet Bath', 'Pet', 'drop', 1, 'Soap up, pop all the suds and rinse your pet.'],
  ['Pet Dress Up', 'Pet', 'hat', 1, 'Try on an owned accessory and save the look.'],
  ['Math Rush', 'Learn', 'timer', 2, 'Choose a level and solve five questions with worked solutions.'],
  [
    'Word Hunt',
    'Learn',
    'book',
    3,
    'Use the clues. Tap the first and last letters in a straight line.',
  ],
  [
    'Quiz Battle',
    'Learn',
    'trophy',
    2,
    'Practice with a study pack or build a quiz from your own notes.',
  ],
] as const
export const moods = ['Mentally tired', 'Stressed', 'Bored', 'Energetic', 'Relaxed', 'Can’t focus']
export const picks = [
  [0, 2, 1, 10],
  [1, 10, 2, 0],
  [3, 4, 9, 5, 2, 8],
  [6, 7, 8, 12, 2],
  [0, 1, 11, 9],
  [2, 1, 8, 3],
]
export function recommendations(m: number, min: number) {
  const order = m < 0 ? [0, 2, 3, 1, 10] : picks[m]
  return [...new Set([...order, ...games.map((_, i) => i)])]
    .filter((i) => games[i][3] <= min)
    .slice(0, 3)
}

export function themeAt(hour: number) {
  return hour >= 7 && hour < 19 ? 'day' : 'night'
}
export function wrapped(head: number, dx: number, dy: number) {
  return ((Math.floor(head / 10) + dy + 10) % 10) * 10 + (((head % 10) + 10 + dx) % 10)
}

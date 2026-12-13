import { gates, plots, width, height, type Look } from './data'

// Draw at one pixel per world unit. The camera enlarges a single cached landscape.
export function brush(canvas: HTMLCanvasElement, seed = 27) {
  const c = canvas.getContext('2d')!
  c.imageSmoothingEnabled = false
  c.clearRect(0, 0, canvas.width, canvas.height)
  function r(n: number) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return Math.floor((seed / 4294967296) * n)
  }
  function box(x: number, y: number, w: number, h: number, t: string) {
    c.fillStyle = t
    c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h))
  }
  function disk(x: number, y: number, w: number, h: number, t: string) {
    for (let i = -h; i <= h; i++) {
      const j = Math.round(w * Math.sqrt(1 - (i / (h + 0.35)) ** 2))
      box(x - j, y + i, j * 2 + 1, 1, t)
    }
  }
  function line(x: number, y: number, u: number, v: number, t: string, w = 1) {
    const n = Math.max(Math.abs(x - u), Math.abs(y - v), 1)
    for (let i = 0; i <= n; i++) box(x + (i * (u - x)) / n, y + (i * (v - y)) / n, w, w, t)
  }
  function star(x: number, y: number, t: string, n = 3) {
    box(x - n, y, 2 * n + 1, 1, t)
    box(x, y - n, 1, 2 * n + 1, t)
    box(x - 1, y - 1, 3, 3, t)
    box(x, y, 1, 1, '#fffddd')
  }
  function glow(x: number, y: number, radius: number, t: string) {
    let g = c.createRadialGradient(x, y, 0, x, y, radius)
    g.addColorStop(0, t)
    g.addColorStop(1, 'transparent')
    c.save()
    c.globalCompositeOperation = 'lighter'
    c.fillStyle = g
    c.fillRect(x - radius, y - radius, 2 * radius, 2 * radius)
    c.restore()
  }
  function flower(x: number, y: number, t: string) {
    box(x - 1, y + 1, 2, 3, '#478655')
    box(x - 2, y + 2, 2, 1, '#6eae45')
    box(x - 2, y - 1, 5, 2, t)
    box(x - 1, y - 2, 2, 5, t)
    box(x - 1, y - 1, 2, 2, '#f99337')
    box(x - 1, y - 1, 1, 1, '#fff4a1')
  }
  return { c, box, r, disk, line, star, glow, flower }
}
const shade = '#3348554d',
  ink = '#502d35',
  bark = '#854233',
  wood = '#be7240',
  gold = '#f4b645',
  cream = '#ffedbb'
const trees = [
  ['#873c64', '#bd4d79', '#e67899', '#ffa8ba', '#ffccd1', '#fff0da'],
  ['#184e58', '#197064', '#299977', '#53b962', '#98da5b', '#d7ef78'],
  ['#743747', '#ab4240', '#db6033', '#ff903f', '#ffbf51', '#ffdf77'],
  ['#34558c', '#4273ac', '#6da2ce', '#94cded', '#cfecff', '#fffef4'],
  ['#275d46', '#317d50', '#549c41', '#87c345', '#b0dd59', '#dbef87'],
]
const terrains = [
  ['#98d764', '#94ce55', '#b3e86d', '#76b955', '#6ca654', '#e9fea5', '#e77a9e'],
  ['#ffda91', '#f8cc84', '#ffe8a7', '#e8b677', '#eeab69', '#fff3b6', '#ff835e'],
  ['#e8b449', '#e2a542', '#fbc854', '#c8893c', '#b97a3b', '#ffe181', '#cf5438'],
  ['#daeeff', '#c9e4ff', '#f7fbff', '#a6cdf2', '#799fd9', '#fffefa', '#75b6f9'],
]
export const roofPaint = [
  ['#59353e', '#955039', '#ba6739', '#df8b3c', '#f5b959', '#ffdd88'],
  ['#632940', '#9a3147', '#c64254', '#ef6162', '#ff8a75', '#ffb393'],
  ['#243c5c', '#225677', '#277d95', '#32aaa9', '#61cdc2', '#a5efd5'],
  ['#473066', '#5a4285', '#8657ad', '#a777d1', '#ce9bee', '#f1c4f6'],
  ['#673832', '#af5634', '#d78229', '#f4a831', '#ffd460', '#fff0a0'],
]
export function landscape(canvas: HTMLCanvasElement, w: number) {
  const { c, r, box, disk, line, star, glow, flower } = brush(canvas, 289 + w)
  const g = terrains[w],
    snow = w === 3,
    beach = w === 1
  const sea = beach ? '#32cddd' : snow ? '#6fbee7' : '#44c2d2'
  box(0, 0, width, height, sea)
  for (let i = 0; i < 3600; i++) {
    const x = r(width),
      y = r(height)
    box(x, y, 4 + r(17), 1 + r(2), ['#096ea339', '#abf7eb6b', '#1378af40', '#28a3bd65'][r(4)])
    if (i % 14 === 0) star(x, y, '#ffffd2', 2)
  }
  const wave = (x: number) => 6 * Math.sin(x / 11) + 8 * Math.sin(x / 26) + 16 * Math.sin(x / 61)
  for (let x = 0; x < width; x += 2) {
    const edge = Math.min(x, width - x)
    const d = Math.max(0, 85 - edge)
    if (edge < 31 + 7 * Math.sin(x / 18)) continue
    const y = beach ? 35 + wave(x) * 0.7 + d * 2 : -4 + d * 3
    const end = height - (beach ? 39 : 10) + wave(x) * 0.73 - d * 3
    const top = Math.round(y / 2) * 2,
      h = Math.round((end - y) / 2) * 2
    for (const [dy, col] of [
      [18, '#64e1e5'],
      [13, '#acfff0'],
      [10, '#faf6db'],
      [7, beach ? '#e99c5f' : '#8f5942'],
      [3, beach ? '#ffc879' : '#ca844a'],
      [0, g[0]],
    ] as const)
      box(x, top - dy, 2, h + dy * 2, col)
  }
  for (let i = 0; i < 6300; i++) {
    const x = 78 + r(width - 156),
      y = (beach ? 78 : 15) + r(beach ? 480 : 571)
    const sz = r(4)
    disk(x, y, 1 + r(6), sz, g[1 + r(2)] + '96')
  }
  for (let i = 0; i < 5900; i++) {
    const x = 71 + r(width - 142),
      y = (beach ? 77 : 22) + r(beach ? 480 : 568)
    if (beach || snow) {
      box(x, y, 1 + r(3), 1, g[2 + r(2)])
      continue
    }
    const color = [g[3], g[4], g[5], g[2]][r(4)]
    box(x, y, 1, 2, color)
    box(x + 2, y - 1, 1, 2, color)
    if (r(3) === 0) box(x - 1, y - 1, 1, 1, color)
  }
  function trail(x: number, y: number, u: number, v: number, n: number, t: string) {
    const steps = Math.ceil(Math.hypot(u - x, v - y) / 3)
    for (let i = 0; i <= steps; i++) {
      const f = i / steps
      disk(Math.round(x + (u - x) * f), Math.round(y + (v - y) * f), n, Math.round(n * 0.73), t)
    }
  }
  // Wide cobbled lanes meet a circular mosaic at the village fountain.
  for (const [m, col] of [
    [4, g[3]],
    [2, '#c38a62'],
    [1, '#efb97b'],
    [0, beach ? '#ffe9ba' : '#f5ce8d'],
  ] as const) {
    const path = (x: number, y: number, u: number, v: number, n = 11) => trail(x, y, u, v, n + m, col)
    path(90, 223, 990, 223, 14)
    path(85, 350, 995, 350)
    path(540, 120, 540, 591, 16)
    path(178, 221, 178, 540)
    path(902, 221, 902, 540)
    path(178, 538, 540, 511)
    path(902, 538, 540, 511)
    path(371, 344, 417, 460)
    path(417, 460, 668, 460)
    path(709, 344, 668, 460)
    path(408, 132, 672, 132, 13)
    for (const [x, y] of gates) path(x, y, x, 138)
    for (const [x, y] of plots)
      path(
        x,
        y,
        x,
        y + (y <= 310 ? (y <= 174 ? 223 - y : 350 - y) : y === 432 ? 30 : y === 564 ? -48 : 42),
        8,
      )
    path(379, 520, 379, 581, 9)
    path(379, 583, 701, 583)
    path(701, 520, 701, 581, 9)
    disk(540, 220, 110 + m, 76 + m, col)
  }
  const img = c.getImageData(0, 0, width, height).data
  for (let i = 0; i < 90000; i++) {
    const x = r(width),
      y = r(height),
      k = (y * width + x) * 4
    if (!((img[k] === 245 && img[k + 1] === 206) || (img[k] === 255 && img[k + 1] === 233))) continue
    const sz = r(6)
    box(x, y, sz + 1, 2, sz === 5 ? '#cf8b5c58' : '#d6824f36')
    box(x, y - 1, sz + 1, 1, '#fff5c580')
  }
  for (let i = 0; i < 26; i++) {
    const a = (i * Math.PI) / 13,
      x = 540 + Math.cos(a) * 86,
      y = 220 + Math.sin(a) * 58
    disk(x, y, 7, 4, '#d68f6b')
    disk(x, y - 1, 7, 4, '#ffebb5')
  }
  function canopy(x: number, y: number, n: number, pal: string[]) {
    const blobs = Array.from({ length: 17 }, (_, i) => {
      const a = i * 2.4,
        d = n * Math.sqrt(i / 17) * 0.91
      return {
        x: x + Math.round(Math.cos(a) * d),
        y: y + Math.round(Math.sin(a) * d * 0.76),
        s: Math.round(n * (0.32 + r(9) * 0.018)),
      }
    })
    for (const t of blobs) disk(t.x, t.y, t.s + 1, t.s + 1, pal[0])
    blobs.sort((a, b) => b.y - a.y)
    for (const b of blobs) {
      const j = (b.y < y ? 2 : 1) + (r(4) === 0 ? 1 : 0)
      disk(b.x, b.y, b.s, b.s, pal[j])
      disk(b.x - 1, b.y - 2, b.s - 1, Math.max(1, b.s - 2), pal[j + 1])
      for (let k = 0; k < b.s * 1.3; k++) {
        const a = r(60) / 10,
          d = (b.s * r(10)) / 11
        const v = Math.round(d * Math.sin(a)),
          u = Math.round(d * Math.cos(a))
        const color = v < 0 ? pal[j + 1 + r(2)] : pal[j + r(2)]
        box(b.x + u - 1, b.y + v - 2, 2 + r(3), 2, color)
      }
      box(b.x - 3, b.y - b.s, 4, 2, pal[5])
    }
  }
  function tree(x: number, y: number, n: number, p: number) {
    const pal = trees[p]
    disk(x, y, n, Math.floor(n / 3), shade)
    box(x - 5, y - 30, 10, 29, ink)
    box(x - 3, y - 26, 6, 24, bark)
    box(x - 3, y - 20, 2, 15, '#cd8460')
    line(x - 2, y - 8, x - 13, y - 20, ink, 3)
    line(x + 1, y - 13, x + 11, y - 21, ink, 3)
    box(x - 8, y - 2, 16, 2, bark)
    if (beach) {
      const yy = y - 38
      for (let q = -1; q <= 1; q += 2)
        for (let j = 0; j < 3; j++) {
          const h = j * 10
          for (let i = 0; i < 30 - j * 5; i++) {
            const a = x + i * q,
              b = yy + Math.round(i * 0.028 * (i - 30) + (0.55 - j * 0.7) * i)
            box(a, b, 2, Math.round(4 * Math.sin(i * 0.11)) + 4, pal[0])
            box(a, b, 2, Math.round(3 * Math.sin(i * 0.11)) + 3, pal[j + 1])
            box(a, b, 2, 2, pal[j + 3])
            if (i % 5 === 0) box(a, b + 3, 1, 4, pal[0])
          }
        }
      disk(x - 3, yy + 3, 4, 4, bark)
      disk(x + 3, yy + 2, 3, 3, wood)
      return
    }
    if (snow || (p === 4 && r(3) === 0)) {
      for (let k = 0; k < 3; k++) {
        const u = n + 4 - k * 5,
          base = y - 11 - k * 15
        for (let i = 0; i < u * 1.45; i++) {
          const f = Math.floor(u - i * 0.68),
            yy = base - i
          box(x - f, yy, 2 * f + 1, 2, pal[0])
          box(x - f + 1, yy, 2 * f - 1, 1, pal[2])
          if (i > 4) box(x - f + 2, yy, Math.max(1, 1.6 * f), 1, pal[4])
          if (i > 6) box(x - f + 2, yy, Math.max(1, 0.8 * f), 1, pal[5])
        }
        for (let l = -u + 3; l < u - 2; l += 6) disk(x + l, base - 3, 3, 2, pal[3])
      }
      return
    }
    canopy(x, y - n - 18, n, pal)
  }
  for (let i = 0; i < 170; i++) {
    const x = 80 + r(918),
      y = 70 + r(496)
    if (
      (y < 355 && x > 275 && x < 805) ||
      plots.some(([a, b]) => Math.abs(a - x) < 60 && Math.abs(b - y) < 45)
    )
      continue
    canopy(x, y, 6 + r(6), trees[beach ? 1 : snow ? 3 : 4])
  }
  for (let i = 0; i < 680; i++) {
    const x = 64 + r(946),
      y = 66 + r(507)
    if ((Math.abs(x - 540) < 115 && y < 301) || Math.abs(y - 220) < 14 || Math.abs(y - 350) < 11)
      continue
    if (snow) {
      star(x, y, '#ffffff', 1 + r(2))
      continue
    }
    for (let f = 0; f < 2 + r(3); f++)
      flower(x + r(16), y + r(11), ['#fffbe7', g[6], '#ffeb77', '#fff6e8'][r(4)])
  }
  for (let y = 30; y <= 83; y += 24)
    for (let x = 37; x < width - 25; x += 30 + r(22)) {
      if (beach && ((x > 365 && x < 705) || r(3) === 0 || y < 75)) continue
      if (y > 72 && x > 374 && x < 707) continue
      tree(x, y + r(9), 15 + r(12), w === 0 && r(3) === 0 ? 4 : w)
    }
  for (const x of [71, 1009])
    for (let y = 116; y < 610; y += 42 + r(18)) tree(x + r(26) - 13, y, 18 + r(10), w)
  for (const [x, y] of [
    [243, 180],
    [837, 180],
    [249, 302],
    [831, 302],
    [360, 435],
    [720, 435],
    [488, 542],
    [592, 542],
    [430, 302],
    [650, 302],
    [290, 111],
    [790, 111],
    [218, 458],
    [862, 458],
  ]) {
    tree(x, y, 20 + r(6), w)
    canopy(x - 17, y + 1, 8, trees[snow ? 3 : 4])
    canopy(x + 16, y + 2, 7, trees[snow ? 3 : 4])
  }
  for (let x = 98; x < 990; x += 38 + r(15)) if (x < 335 || x > 745) tree(x, 593 + r(37), 19 + r(11), w)
  for (let j = 0; j < 2; j++) {
    const x = j ? 685 : 395
    for (let i = -2; i <= 2; i++) {
      const a = x + i * 12
      box(a, 161, 3, 21, bark)
      box(a + 1, 162, 1, 19, gold)
    }
    box(x - 25, 166, 52, 3, wood)
    box(x - 25, 166, 52, 1, cream)
    for (let i = -2; i <= 2; i++) flower(x + i * 10, 180, ['#ff9894', '#fff7ae', '#fffaf5'][r(3)])
  }
  for (const [x, y] of [
    [408, 212],
    [672, 212],
    [396, 326],
    [684, 326],
    [520, 385],
    [560, 385],
    [267, 210],
    [813, 210],
    [534, 474],
    [553, 474],
  ]) {
    disk(x, y, 7, 3, shade)
    box(x - 2, y - 28, 5, 28, ink)
    box(x - 1, y - 20, 1, 17, wood)
    box(x - 4, y - 3, 9, 4, ink)
    box(x - 5, y - 31, 11, 13, ink)
    box(x - 3, y - 29, 7, 9, '#ffbf4c')
    box(x - 2, y - 28, 4, 7, '#fff8ba')
    box(x - 7, y - 32, 15, 3, ink)
    box(x - 4, y - 35, 9, 4, bark)
    box(x - 2, y - 37, 5, 3, ink)
    glow(x, y - 25, 20, '#ffaa437d')
  }
  // Trim lantern garlands across the canopy behind the gates.
  for (let i = 0; i < 6; i++) {
    const a = 282 + 86 * i
    const y = (u: number) => 38 + Math.round(Math.sin((Math.PI * u) / 86) * 8)
    for (let p = 0; p < 86; p++) box(a + p, y(p), 1, 1, '#58363d')
    for (let k = 7; k < 86; k += 12) {
      const t = ['#ffa066', '#ff6f87', '#6cddcd', '#fff0ab'][r(4)]
      for (let j = 0; j < 6; j++) box(a + k - 3 + (j >> 1), y(k) + 1 + j, 6 - (j >> 1) * 2, 1, t)
    }
  }
  // A terraced fountain on the round central plaza.
  disk(540, 222, 50, 22, shade)
  for (const [y, n, m, t] of [
    [218, 44, 18, '#5a485d'],
    [215, 43, 18, '#b98d73'],
    [211, 44, 18, '#705868'],
    [210, 42, 17, '#fff4ca'],
    [210, 38, 14, '#7298a4'],
    [212, 37, 12, '#35bfde'],
    [212, 34, 10, '#70efef'],
  ] as const)
    disk(540, y, n, m, t)
  for (let i = -3; i <= 3; i++) {
    const x = 540 + i * 11,
      y = 221 + Math.round(Math.cos(i * 0.4) * 6)
    box(x, y, 1, 5, '#7b6370')
    box(x + 1, y, 2, 5, '#efd0a8')
  }
  for (let k = 0; k < 18; k++) box(511 + r(55), 209 + r(8), 2 + r(5), 1, '#c9ffff')
  box(534, 184, 13, 31, '#805f6b')
  box(536, 186, 9, 27, '#eebf92')
  box(537, 189, 4, 22, cream)
  disk(540, 191, 20, 8, '#88697a')
  disk(540, 188, 22, 8, '#c29381')
  disk(540, 186, 23, 8, cream)
  disk(540, 186, 19, 6, '#43cadd')
  for (const side of [-1, 1])
    for (const dist of [13, 17, 23]) {
      const x = 540 + side * dist
      line(540 + side * 13, 186, x, 191, '#96fdff', 3)
      box(x, 192, 3, 21, '#42c1dc')
      box(x, 190, 2, 21, '#c5ffff')
      disk(x, 213, 4, 2, '#ddffff')
    }
  box(538, 170, 5, 17, '#689fbd')
  disk(540, 171, 7, 4, cream)
  if (w === 0) {
    for (let i = 0; i < 5; i++) {
      const x = 540 + Math.round(8 * Math.sin(i * 1.257)),
        y = 160 + Math.round(8 * Math.cos(i * 1.257))
      disk(x, y, 6, 6, '#a74167')
      disk(x, y - 1, 5, 5, '#ff83ad')
      disk(x - 1, y - 2, 4, 4, '#ffcccf')
    }
    disk(540, 160, 5, 5, '#e97e29')
    disk(540, 159, 4, 4, gold)
    star(540, 159, cream, 3)
  } else if (w === 1) {
    for (let i = -4; i <= 4; i++) {
      line(538, 165, 538 + i * 3, 151 + Math.round(i * i * 0.45), i % 2 ? '#ff895e' : '#ffd199', 4)
      disk(540 + i * 3, 153 + Math.round(i * i * 0.45), 2, 2, '#ffe7bb')
    }
    disk(540, 164, 6, 6, '#846f9c')
    disk(540, 163, 5, 5, '#edfaff')
    disk(538, 162, 2, 2, '#fffde4')
  } else if (w === 2) {
    disk(540, 160, 13, 10, '#a14b33')
    for (const x of [533, 547, 540]) {
      disk(x, 160, 6, 9, '#d65628')
      disk(x, 159, 5, 8, '#ff962b')
      box(x - 2, 153, 2, 6, '#ffd24a')
    }
    line(540, 152, 543, 146, bark, 2)
    disk(545, 149, 4, 2, '#5a9547')
  } else {
    disk(540, 161, 11, 11, '#6392ca')
    disk(540, 160, 10, 10, '#fffef5')
    box(535, 159, 2, 2, ink)
    box(544, 159, 2, 2, ink)
    line(540, 162, 544, 163, '#f88635', 2)
    box(530, 152, 20, 3, '#d7464f')
    box(532, 147, 16, 6, '#fd5c60')
    disk(541, 146, 3, 3, '#fff6ed')
    box(531, 168, 18, 3, '#e65a55')
  }
  glow(540, 161, 18, '#ffbc6466')
}

// Portal and cottage sprites use transparent canvases with fixed anchor points.
export function portal(canvas: HTMLCanvasElement, w: number) {
  const { box, disk, star, glow, flower } = brush(canvas)
  const p = [roofPaint[1], roofPaint[2], roofPaint[4], roofPaint[3]][w]
  const light = ['#ffd6ed', '#aaffff', '#ffeb7b', '#d1ebff'][w]
  disk(36, 67, 32, 4, shade)
  for (const [n, color] of [
    [24, ink],
    [22, p[1]],
    [21, p[4]],
    [19, p[3]],
    [16, p[1]],
    [15, '#fffadb'],
    [14, p[2]],
  ] as const) {
    disk(36, 33, n, n, color)
    box(36 - n, 33, n * 2 + 1, 30, color)
  }
  const grad = canvas.getContext('2d')!.createLinearGradient(0, 19, 0, 62)
  grad.addColorStop(0, p[2])
  grad.addColorStop(1, light)
  const c = canvas.getContext('2d')!
  c.fillStyle = grad
  c.fillRect(23, 30, 27, 32)
  for (let i = 0; i < 10; i++) {
    const a = Math.PI * (i / 9)
    box(35 + Math.round(Math.cos(a) * 19), 32 - Math.round(Math.sin(a) * 19), 3, 3, p[5])
  }
  for (let j of [-1, 1]) {
    const x = 36 + j * 20
    box(x - 7, 31, 15, 5, ink)
    box(x - 6, 32, 13, 2, cream)
    box(x - 3, 36, 3, 21, p[5])
    for (let n = 0; n < 4; n++) box(x - 4, 39 + n * 6, 9, 1, p[1])
    box(x - 7, 56, 15, 8, ink)
    box(x - 6, 57, 13, 5, p[3])
    box(x - 6, 58, 13, 2, p[5])
    for (let i = 0; i < 4; i++) {
      const a = x + j * (8 + (i % 2) * 3)
      disk(a, 57 - i * 4, 4, 4, trees[w][0])
      disk(a, 56 - i * 4, 3, 3, trees[w][3])
    }
    flower(x + j * 10, 53, p[5])
    flower(x + j * 13, 47, light)
  }
  box(8, 62, 57, 6, ink)
  box(10, 62, 53, 4, p[2])
  box(11, 62, 51, 2, cream)
  box(16, 59, 41, 4, ink)
  box(18, 59, 37, 3, p[5])
  for (const [x, y] of [
    [29, 37],
    [42, 48],
    [33, 55],
    [46, 31],
    [36, 42],
  ])
    star(x, y, '#fffddd', 2)
  disk(36, 12, 10, 10, ink)
  disk(36, 12, 9, 9, gold)
  disk(36, 12, 7, 7, p[1])
  if (w === 0) {
    for (let i = 0; i < 5; i++)
      disk(
        36 + Math.round(4 * Math.sin(i * 1.26)),
        12 + Math.round(4 * Math.cos(i * 1.26)),
        2,
        2,
        '#ffbadd',
      )
    disk(36, 12, 2, 2, cream)
  }
  if (w === 1) {
    disk(36, 13, 6, 4, '#95effb')
    disk(39, 11, 4, 3, p[1])
    disk(36, 10, 3, 2, cream)
  }
  if (w === 2) {
    box(35, 6, 3, 12, gold)
    box(32, 9, 9, 7, '#ffa03b')
    box(30, 11, 13, 3, gold)
    box(35, 8, 2, 9, cream)
  }
  if (w === 3) {
    star(36, 12, '#eaffff', 6)
    for (const j of [-1, 1]) for (const k of [-1, 1]) box(35 + j * 3, 11 + k * 3, 2, 2, '#b7faff')
  }
  glow(36, 47, 29, light + '73')
}
export function cottage(canvas: HTMLCanvasElement, v: Look) {
  const { r, box, line, disk, star, glow, flower } = brush(canvas, 313)
  const h = v.house,
    p = roofPaint[v.tint || [0, 2, 1, 4, 3][h]]
  const wall = [
    ['#e29944', '#ffce69'],
    ['#b96237', '#efab5b'],
    ['#faa780', '#ffefd1'],
    ['#c98874', '#ffe2a6'],
    ['#ba91c1', '#fff1eb'],
  ][h]
  disk(60, 89, 51, 9, shade)
  disk(60, 87, 34, 8, '#48213255')
  function roof(x: number, y: number, n: number, m: number, straw = false) {
    for (let i = 0; i < m; i++) {
      const a = Math.round(3 + ((n - 3) * i) / m)
      box(x - a - 2, y + i, 2 * a + 5, 4, p[0])
      box(x - a, y + i, 2 * a + 1, 2, p[2])
      box(x - a, y + i, Math.ceil(1.17 * a), 1, p[3])
      if (!straw) {
        const l = 6
        if (i % l === l - 1) box(x - a, y + i, 2 * a + 1, 1, p[1])
        else {
          for (let k = -n; k < n; k += 9) {
            const u = k + (Math.floor(i / l) % 2) * 4
            if (Math.abs(u) < a - 2) {
              box(x + u, y + i, 1, 1, i % l === 0 ? p[4] : p[2])
              if (i % l === 0 && u < a - 8) box(x + u + 1, y + i, 7, 1, p[4])
            }
          }
        }
      }
      box(x - a, y + i, 2, 1, p[5])
      box(x + a - 1, y + i, 2, 1, p[4])
    }
    if (straw) {
      for (let i = 0; i < 78; i++) {
        const k = r(n * 2 - 6) - n + 3,
          t = 3 + r(m - 5)
        line(x + Math.round((k * t) / m), y + t, x + k, y + m + r(3), p[2 + r(4)])
      }
    } else {
      box(x - n - 1, y + m, 2 * n + 3, 3, p[0])
      box(x - n + 1, y + m, 2 * n - 1, 1, p[4])
    }
  }
  function window(x: number, y: number, n = 6) {
    box(x - n - 2, y - 2, 2 * n + 5, 17, ink)
    box(x - n, y, 2 * n + 1, 12, '#ef8d43')
    box(x - n + 1, y + 1, 2 * n - 1, 9, '#ffe992')
    box(x - n + 2, y + 1, n - 2, 8, '#fffae3')
    box(x, y, 1, 12, bark)
    box(x - n, y + 5, n * 2, 1, bark)
    box(x - n - 3, y + 12, 2 * n + 7, 3, ink)
    box(x - n - 2, y + 12, 2 * n + 5, 1, cream)
    glow(x, y + 4, 12, '#ffaf4629')
  }
  function block(x: number, y: number, n: number, m: number) {
    box(x - n - 2, y - 2, 2 * n + 5, m + 5, ink)
    box(x - n, y, 2 * n + 1, m, wall[0])
    box(x - n, y, Math.floor(1.77 * n), m, wall[1])
    for (let k = y; k < y + m - 2; k += 5) {
      box(x - n, k, n * 2 + 1, 1, wall[0])
      box(x - n + 1, k + 1, n * 2 - 4, 1, '#fff4b435')
    }
    for (const j of [-1, 1]) {
      box(x + j * (n - 1) - 1, y, 3, m, bark)
      box(x + j * (n - 1) - 1, y, 1, m, wood)
    }
    box(x - n, y + m - 4, n * 2 + 1, 5, bark)
    box(x - n, y + m - 4, n * 2 + 1, 1, cream)
  }
  for (let i = 0; i < 2; i++) {
    const x = i ? 95 : 25
    disk(x, 82, 9, 7, '#315c44')
    disk(x - 2, 80, 7, 5, '#5ca04b')
    disk(x - 3, 78, 6, 3, '#96c957')
  }
  if (h === 4) {
    for (const x of [33, 87]) {
      block(x, 31, 11, 54)
      window(x, 39, 3)
      window(x, 63, 3)
      roof(x, 8, 14, 25)
      box(x, 1, 2, 8, ink)
      box(x + 2, 1, 7, 4, '#f75369')
      box(x + 3, 1, 4, 1, '#ffcb7d')
    }
  }
  if (h === 3) {
    block(84, 20, 11, 64)
    roof(84, 2, 15, 22)
    disk(84, 36, 9, 9, ink)
    disk(84, 36, 7, 7, cream)
    line(84, 36, 84, 31, ink)
    line(84, 36, 88, 37, ink)
  }
  const n = [23, 26, 30, 27, 22][h],
    y = [64, 57, 55, 52, 53][h],
    m = [26, 26, 28, 29, 36][h]
  block(60, y - 3, n, 88 - y + 3)
  if (h > 0 && h < 3) {
    box(76, y - m + 1, 10, 20, ink)
    box(78, y - m + 2, 6, 16, bark)
    box(75, y - m, 12, 5, ink)
    box(76, y - m + 1, 10, 2, cream)
  }
  roof(60, y - m, n + 7, m, h === 0)
  box(60 - n + 1, y + 3, n * 2 - 1, 3, '#69353861')
  if (h === 0) {
    box(56, y - m - 1, 9, 4, bark)
    line(58, y - m, 54, y - m - 7, p[2], 2)
    line(61, y - m, 64, y - m - 6, p[4], 2)
  } else {
    block(60, y - 13, 10, 15)
    roof(60, y - 23, 12, 12)
    if (h === 4) {
      star(60, 10, '#b97a38', 6)
      star(60, 10, '#ffea71', 5)
    }
    disk(60, y - 5, 6, 6, ink)
    disk(60, y - 5, 4, 4, '#fff2a0')
    box(60, y - 9, 1, 9, bark)
    box(56, y - 5, 9, 1, bark)
  }
  const door = h ? 70 : 73
  disk(60, door, 9, 9, ink)
  box(51, door, 19, 88 - door, ink)
  disk(60, door, 7, 7, p[2])
  box(53, door, 15, 87 - door, p[2])
  box(54, door, 11, 87 - door, p[3])
  for (let i = 55; i < 67; i += 4) box(i, door, 1, 87 - door, p[1])
  disk(60, door, 4, 4, ink)
  disk(60, door, 3, 3, '#ffecad')
  box(60, door - 3, 1, 7, bark)
  box(57, door, 7, 1, bark)
  box(63, 81, 3, 3, ink)
  box(63, 81, 2, 2, gold)
  box(48, 87, 25, 4, ink)
  box(49, 87, 23, 2, '#edac6a')
  box(46, 90, 29, 3, bark)
  box(46, 90, 29, 1, '#ffda88')
  for (const j of [-1, 1]) {
    const x = 60 + j * (n - 7)
    window(x, h === 0 ? 69 : 63, h === 0 || h === 4 ? 3 : 5)
    if (h === 2 || h === 3)
      for (let k = -1; k <= 1; k++) flower(x + k * 4, 75, k === 0 ? '#ff557a' : '#fff4c5')
  }
  for (let i = 0; i < 10; i++)
    flower(i < 5 ? 17 + r(14) : 89 + r(15), 79 + r(9), ['#fff6e2', '#ff8ba8', '#fceb76'][r(3)])
  if (v.yard === 1)
    for (const u of [8, 79]) {
      box(u, 85, 34, 5, bark)
      box(u, 85, 34, 3, '#fff0cd')
      for (let i = 0; i < 5; i++) {
        const x = u + i * 7
        box(x, 81, 5, 12, bark)
        box(x, 81, 4, 10, '#fff7dc')
        box(x + 1, 80, 2, 2, cream)
        flower(x, 92, i % 2 ? '#fff6c9' : '#ff7996')
      }
    }
  if (v.yard === 2)
    for (const x of [17, 103]) {
      box(x - 2, 60, 4, 31, ink)
      box(x - 1, 63, 1, 27, wood)
      box(x - 5, 66, 10, 11, ink)
      box(x - 4, 67, 8, 8, gold)
      box(x - 2, 67, 4, 7, '#fff2aa')
      box(x - 6, 63, 12, 3, ink)
      box(x - 3, 61, 6, 2, p[3])
      glow(x, 70, 15, '#ffae3bad')
    }
  if (v.yard === 3) {
    box(85, 80, 26, 12, ink)
    box(86, 81, 24, 9, '#9492a8')
    disk(98, 80, 13, 4, ink)
    disk(98, 80, 11, 3, '#e3ccac')
    disk(98, 80, 8, 2, '#46c9dd')
    for (let x of [88, 106]) box(x, 64, 3, 19, bark)
    roof(98, 56, 14, 10)
    box(97, 68, 1, 9, ink)
    box(95, 75, 6, 5, wood)
    star(86, 70, cream, 2)
  }
  if (!v.yard) {
    box(25, 82, 3, 10, ink)
    box(20, 76, 13, 8, ink)
    box(21, 77, 11, 5, '#f5574d')
    box(28, 75, 1, 5, ink)
    box(29, 75, 3, 2, gold)
  }
}

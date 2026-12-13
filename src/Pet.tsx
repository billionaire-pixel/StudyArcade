import React from 'react'
import './pet.css'

type PetProps = {
  species?: string
  size?: string | number
  action?: string
  accessory?: string
  className?: string
}

// Original sprites drawn on a 36 × 36 grid. Each silhouette is built up from
// horizontal runs, so the same geometry works from small badges to large pets.
const ink = '#462b34',
  cocoa = '#834638',
  cream = '#fff9e5',
  honey = '#ffb344',
  ginger = '#ec7526'
const sand = '#f5d3ae',
  rose = '#ff8882',
  plum = '#ba5953',
  mint = '#6ddd9f',
  sea = '#219e8c'
const palette = {
  Cat: [honey, ginger],
  Dog: ['#dc9251', '#aa5833'],
  Rabbit: ['#fffaf6', '#e5b8c3'],
  Hamster: ['#ffcb78', '#de853f'],
  Penguin: ['#3d5775', '#263454'],
  Dragon: [mint, sea],
}

type Run = [number, number, number, number, string]
function sprite(
  draw: (paint: {
    box: (x: number, y: number, w: number, h: number, color: string) => void
    band: (y: number, rows: string, color: string, edge?: string) => void
  }) => void,
) {
  const runs: Run[] = []
  function box(x: number, y: number, w: number, h: number, color: string) {
    runs.push([x, y, w, h, color])
  }
  function band(y: number, rows: string, color: string, edge = '') {
    const spans = rows.split(' ').map((row) => row.split('-').map(Number))
    if (edge)
      spans.forEach(([l, r], i) => {
        box(l - 1, y + i, r - l + 3, 1, edge)
        box(l, y + i - 1, r - l + 1, 3, edge)
      })
    spans.forEach(([l, r], i) => box(l, y + i, r - l + 1, 1, color))
  }
  draw({ box, band })
  // Resolve overlaps once and collapse equal pixels into a path for each colour.
  const grid = Array.from({ length: 40 }, () => Array<string>(36))
  for (const [x, y, w, h, c] of runs) for (let dy = 0; dy < h; dy++) grid[y + dy + 4].fill(c, x, x + w)
  const paths: Record<string, string> = {}
  grid.forEach((line, j) => {
    for (let x = 0; x < 36; ) {
      const c = line[x]
      let n = x + 1
      while (n < 36 && line[n] === c) n++
      if (c) paths[c] = (paths[c] || '') + 'M' + x + ' ' + (j - 4) + 'h' + (n - x) + 'v1H' + x + 'Z'
      x = n
    }
  })
  return Object.entries(paths).map(([fill, d]) => <path key={fill} d={d} fill={fill} />)
}

function companion(name: string) {
  const cat = name === 'Cat',
    rabbit = name === 'Rabbit',
    dog = name === 'Dog',
    penguin = name === 'Penguin',
    hamster = name === 'Hamster',
    dragon = name === 'Dragon'
  const [fur, dark] = palette[name] || palette.Cat
  const tail = sprite(({ box, band }) => {
    if (cat || dog) {
      band(
        20,
        '31-32 30-33 29-33 29-33 29-33 29-33 28-32 27-32 25-31 23-30 22-29 22-27 22-26',
        fur,
        ink,
      )
      band(20, '31-32 30-33 29-33 29-32 29-30', cream)
      band(24, '32-33 32-33 31-32 31-32 30-31 28-30 26-29 24-27 22-26', dark)
      if (cat) {
        box(29, 25, 3, 1, dark)
        box(28, 26, 2, 1, dark)
        box(26, 28, 2, 2, dark)
      }
    } else if (dragon) {
      band(21, '31-32 29-32 27-32 25-31 24-30 23-30 23-29 22-28 22-27', sea, ink)
      band(21, '31-32 29-31 27-30 25-28', mint)
      band(26, '33-33 32-33 31-33 28-32 24-31 22-30 21-28', mint, ink)
      band(29, '32-32 29-31 27-30 22-28', sea)
    } else if (rabbit) {
      band(25, '26-27 24-29 24-30 23-30 23-30 24-29 25-28', fur, ink)
      box(25, 30, 4, 1, dark)
    } else if (penguin) {
      band(24, '24-25 24-26 24-27 24-28 25-29 26-29 27-28', fur, ink)
      band(24, '7-8 6-8 5-8 4-7 3-6 3-5 4-5', fur, ink)
    }
  })
  const body = sprite(({ box, band }) => {
    band(21, '10-22 9-23 8-24 8-24 7-25 7-25 6-26 6-26 6-26 6-26 7-25 8-24 10-22', fur, ink)
    band(24, '22-24 22-25 23-25 23-26 23-26 22-26 22-26 21-25 20-24 10-22', dark)
    band(25, '11-18 10-19 9-20 9-20 9-20 9-20 10-20 11-19 12-18', dragon ? '#fff4ac' : cream)
    if (cat) {
      box(23, 27, 3, 1, cocoa)
      box(24, 28, 2, 1, cocoa)
    }
    const foot = penguin ? '#ffbc3c' : dragon ? mint : cream
    const shadow = penguin ? ginger : dragon ? sea : rabbit ? dark : sand
    band(31, '7-10 6-11 6-11', foot, ink)
    band(31, '21-24 20-25 20-25', foot, ink)
    box(6, 33, 6, 1, shadow)
    box(20, 33, 6, 1, shadow)
    if (!penguin) {
      box(10, 28, 1, 4, dark)
      box(19, 28, 1, 4, dark)
      band(30, '11-13 10-13 10-13 10-13', foot, ink)
      band(30, '16-18 16-19 16-19 16-19', foot, ink)
      box(10, 33, 4, 1, shadow)
      box(16, 33, 4, 1, shadow)
      box(11, 30, 3, 1, foot)
      box(16, 30, 3, 1, foot)
    }
    // Neckerchief with knotted ends and a gold bell.
    band(25, '9-20 11-20 12-18 13-16 14-15', '#ee4c40', ink)
    band(25, '20-23 20-24 21-24 22-25', '#f94444', ink)
    box(20, 26, 2, 1, '#ff9d66')
    box(22, 28, 4, 1, '#a72737')
    box(11, 26, 8, 1, '#ff8760')
    box(17, 27, 2, 1, '#ad283d')
    box(14, 27, 2, 2, '#ffdb45')
    box(14, 27, 1, 1, cream)
  })
  const head = sprite(({ box, band }) => {
    if (cat) {
      band(4, '5-6 4-7 4-8 4-9 3-10 3-11 3-12 3-11 3-10 3-9 4-9', fur, ink)
      band(3, '25-26 24-27 23-27 22-27 21-27 20-27 19-27 19-28 19-28 20-28 22-28 23-27', fur, ink)
      band(7, '5-5 5-6 5-7 5-8 5-9 5-8', '#e56950')
      band(8, '5-5 5-6 5-7 5-8 5-7', '#ffaaa3')
      band(6, '25-25 24-25 23-25 22-25 21-25 22-25', plum)
      band(7, '25-25 24-25 23-25 22-25 23-25', '#ffaaa3')
      box(4, 5, 1, 3, '#ffe489')
      box(26, 4, 1, 3, '#ffe489')
    }
    if (rabbit) {
      band(1, '7-9 6-10 5-10 5-11 5-11 5-11 5-11 5-11 6-11 6-12 6-12 7-12', fur, ink)
      band(0, '24-25 23-26 22-27 21-27 21-27 20-26 20-26 20-26 20-26 20-25 20-25 19-24', fur, ink)
      band(3, '7-8 7-9 7-9 7-9 7-9 7-10 8-10 8-10', '#ffadb2')
      band(2, '24-25 23-25 23-25 22-24 22-24 22-24 22-23 21-23 21-23', '#ffadb2')
    }
    if (hamster || dragon) {
      band(6, '5-8 4-10 3-11 3-11 3-11 3-10 4-10 5-10', fur, ink)
      band(6, '23-26 22-27 21-28 21-28 21-28 21-28 22-27 22-26', fur, ink)
      band(8, '5-8 5-9 5-9 6-9', dragon ? sea : '#ff9285')
      band(8, '24-26 23-26 23-26 23-25', dragon ? sea : '#ff9285')
    }
    if (dragon) {
      band(2, '9-9 8-10 8-11 8-12 8-12 8-13 9-13 9-14', '#ffcf4f', ink)
      band(2, '22-22 21-23 20-23 19-23 19-23 18-23 18-22 17-22', '#ffcf4f', ink)
      box(8, 6, 2, 3, '#ea813c')
      box(22, 6, 2, 3, '#ea813c')
      band(4, '15-16 14-17 14-17 13-18 13-18', '#f99655', ink)
    }
    if (penguin) {
      band(5, '16-18 14-17 12-17 11-20 9-22 8-23', fur, ink)
      box(14, 7, 2, 1, '#7c89ab')
    }
    if (dog) {
      band(7, '5-9 4-10 3-10 2-10 2-9 1-9 1-9 1-9 1-9 2-9 2-8 3-7', dark, ink)
      box(3, 10, 2, 6, '#f1aa5c')
    }
    const outline =
      '12-19 9-22 7-24 6-25 5-26 4-27 4-27 3-28 3-28 3-28 2-29 2-29 2-29 3-28 4-27 5-26 7-24 10-21'
    band(8, outline, fur, ink)
    if (cat) {
      // Let the orange fur flow into the pointed ears.
      band(9, '9-10 8-10 8-10 7-9 6-9 5-8 4-7 4-6 3-4', fur)
      band(8, '21-22 21-23 21-24 22-25 22-26 22-27 22-27 23-28', fur)
      box(3, 13, 1, 2, fur)
      band(8, '12-15 12-14 13-14 13-13', ginger)
      band(8, '17-19 17-19 17-18 17-17', ginger)
      band(9, '9-10 8-10 8-9 8-8', '#ffdb77')
      band(13, '25-26 26-27 26-28 27-28 27-28 26-29 26-29', ginger)
      box(4, 15, 3, 1, ginger)
      box(24, 15, 4, 1, ginger)
      box(25, 17, 4, 1, ginger)
    } else {
      band(
        9,
        '10-15 8-11 7-9 6-8 6-7',
        rabbit ? cream : penguin ? '#5a7291' : dragon ? '#abffc7' : '#ffde92',
      )
    }
    if (dog) {
      band(
        7,
        '22-26 21-27 21-28 22-29 22-29 23-30 23-30 24-30 24-30 24-30 24-30 25-29 26-28',
        dark,
        ink,
      )
      band(8, '22-26 22-27 23-28 24-28 24-28 25-28 25-27 26-27', fur)
      band(9, '13-15 12-16 12-16 12-16 12-16 12-16 12-16 12-16 12-17', cream)
    }
    if (penguin) {
      band(12, '9-11 7-12 6-13 5-14 5-16 5-16 4-17 4-17 5-18', cream)
      band(12, '18-20 17-22 16-23 15-23 14-24 14-24 14-25 14-25 14-25', cream)
    }
    if (rabbit) {
      box(7, 9, 4, 3, fur)
      box(20, 9, 5, 3, fur)
      box(26, 14, 1, 2, dark)
      box(27, 16, 2, 3, dark)
    }
    if (hamster) {
      band(16, '3-4 3-5 2-6 2-7 2-8 3-8', cream)
      band(16, '25-28 24-28 23-29 22-29 21-29 21-28', cream)
    }
    if (dragon) {
      box(13, 11, 2, 2, '#a9ffbc')
      box(16, 12, 2, 2, '#4cb28b')
      box(19, 11, 1, 1, sea)
      band(17, '13-16 11-18 10-19 9-20 9-20 9-20 10-19 11-18 12-17', '#fff2b5')
    } else {
      if (cat || hamster) band(14, '14-14 13-15 13-15 12-16 11-17', cream)
      if (penguin) band(19, '6-24 6-24 6-24 6-24 7-23 8-22 10-21', cream)
      else {
        band(18, '11-17 4-19 2-26 3-27 4-26 5-25 7-24 10-21', cream)
        if (!dog) box(21, 19, 5, 2, cream)
        if (!rabbit) {
          band(20, '27-29 26-28 24-27 22-26 20-24 11-21', sand)
        } else band(20, '28-29 27-28 26-27 24-26 21-24 11-21', dark)
      }
    }
    // Rosy cheeks, muzzle and nose.
    box(4, 20, 4, 2, rose)
    box(21, 20, 4, 2, rose)
    box(5, 20, 1, 1, '#ffb6aa')
    box(22, 20, 1, 1, '#ffb6aa')
    if (penguin) {
      band(19, '13-15 12-16 13-15 14-14', '#ffae27', cocoa)
      box(13, 19, 2, 1, '#ffe680')
    } else if (dragon) {
      box(12, 19, 1, 1, cocoa)
      box(16, 19, 1, 1, cocoa)
      box(12, 21, 1, 1, ink)
      box(13, 22, 3, 1, ink)
      box(16, 21, 1, 1, ink)
      box(12, 22, 1, 1, '#fff')
      box(16, 22, 1, 1, '#fff')
    } else {
      box(13, 19, 3, 1, dog ? ink : plum)
      box(14, 20, 1, 2, ink)
      box(12, 22, 2, 1, ink)
      box(15, 22, 2, 1, ink)
      box(11, 21, 1, 1, ink)
      box(17, 21, 1, 1, ink)
      if (dog) box(13, 23, 3, 2, rose)
      if (hamster) {
        box(13, 23, 3, 1, '#fff')
        box(14, 23, 1, 1, sand)
      }
    }
  })
  return { tail, body, head }
}

const companions = Object.fromEntries(Object.keys(palette).map((k) => [k, companion(k)]))
const eyes = sprite(({ box }) => {
  for (const x of [7, 18]) {
    box(x, 16, 4, 3, ink)
    box(x + 1, 15, 2, 5, ink)
    box(x + 1, 18, 2, 1, '#74433c')
    box(x + 1, 19, 2, 1, '#ba6748')
    box(x + 1, 16, 1, 2, '#fff')
    box(x + 2, 16, 1, 1, '#fff')
  }
})
const closed = sprite(({ box }) => {
  for (const x of [7, 18]) {
    box(x, 17, 1, 1, ink)
    box(x + 1, 18, 2, 1, ink)
    box(x + 3, 17, 1, 1, ink)
  }
})
const joy = sprite(({ box }) => {
  for (const x of [7, 18]) {
    box(x, 17, 1, 2, ink)
    box(x + 1, 16, 2, 1, ink)
    box(x + 3, 17, 1, 2, ink)
  }
  box(13, 22, 3, 2, plum)
  box(14, 23, 1, 1, rose)
})
const extras = {
  flower: sprite(({ box, band }) => {
    band(7, '24-26 24-26 22-28 22-28 22-28 24-26 24-26', '#ff869a', ink)
    box(23, 9, 2, 1, '#ffd8d4')
    box(24, 9, 3, 3, '#ffaa26')
    box(24, 9, 2, 2, '#fff482')
  }),
  bow: sprite(({ box, band }) => {
    band(7, '19-21 19-22 19-28 19-28 19-28 19-22 19-21', '#fb4a64', ink)
    band(7, '26-28 25-28 26-28 24-28 26-28 25-28 26-28', '#fb4a64')
    box(25, 6, 4, 1, ink)
    box(29, 7, 1, 7, ink)
    box(25, 13, 4, 1, ink)
    box(26, 13, 3, 1, '#fb4a64')
    box(26, 14, 3, 1, ink)
    box(23, 9, 2, 3, '#9f374b')
    box(20, 8, 2, 1, '#ffb8c3')
    box(26, 8, 2, 1, '#ffb8c3')
  }),
  crown: sprite(({ box, band }) => {
    band(6, '10-21 10-21 11-20 11-20', '#ffbd1c', ink)
    for (const x of [10, 15, 20]) {
      box(x - 1, 3, 4, 3, ink)
      box(x, 2, 2, 1, ink)
      box(x, 3, 2, 4, '#ffd83e')
      box(x, 3, 1, 1, '#fff7a4')
    }
    box(15, 7, 2, 2, '#f5485a')
    box(11, 8, 2, 1, cream)
    box(18, 8, 2, 1, cream)
  }),
  hat: sprite(({ box, band }) => {
    band(2, '13-19 11-21 10-22 10-22 10-22 10-22 6-26 6-26 8-24', '#ffce59', ink)
    box(10, 6, 13, 2, '#d9463b')
    box(9, 10, 16, 1, '#e88c30')
    box(11, 4, 5, 1, '#fff4ad')
  }),
}
const book = sprite(({ box, band }) => {
  band(28, '6-22 6-22 6-22 6-22 6-22 6-22 6-22', '#319981', ink)
  box(7, 28, 15, 2, '#fcf3cf')
  box(13, 29, 3, 6, '#246a64')
  box(5, 31, 3, 2, cream)
  box(21, 31, 3, 2, cream)
  box(9, 31, 3, 1, '#ffcb65')
})
const soap = sprite(({ box, band }) => {
  band(6, '13-16 10-19 9-19 8-20 8-20', cream, '#64b7de')
  band(3, '20-21 19-22 19-22 20-21', '#c1f6ff', '#64b7de')
  box(20, 4, 1, 1, '#fff')
  band(27, '6-8 5-10 5-11 4-27 3-28 3-29 4-28 6-27', '#e0fbff', '#64b7de')
})
export default function Pet({
  species = 'Cat',
  size = 120,
  action = 'idle',
  accessory = 'none',
  className = '',
}: PetProps) {
  const parts = companions[species] || companions.Cat
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 36 36"
      shapeRendering="crispEdges"
      className={'sa-pet sa-pet--' + action + ' ' + className}
      style={{ width: size }}
      xmlns="http://www.w3.org/2000/svg"
    >
      <g className="sa-pet-motion">
        <g className="sa-pet-tail">{parts.tail}</g>
        {parts.body}
        <g className="sa-pet-head">
          {parts.head}
          {action === 'sleep' ? (
            closed
          ) : action === 'happy' ? (
            joy
          ) : (
            <>
              <g className="sa-pet-open">{eyes}</g>
              <g className="sa-pet-blink">{closed}</g>
            </>
          )}
          {extras[accessory]}
        </g>
        {action === 'study' ? book : action === 'bath' ? soap : null}
      </g>
    </svg>
  )
}

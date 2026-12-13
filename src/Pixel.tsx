import React from 'react'

// Hand-pixelled on a 16 × 16 grid. Uppercase colours are generally the
// shadows of the matching lowercase colours. A dot is a transparent pixel.
const ink: Record<string, string> = {
  '#': '#47293b',
  k: '#733e40',
  w: '#fffefa',
  c: '#ffefc0',
  C: '#edc18f',
  y: '#ffda4e',
  Y: '#eb9826',
  o: '#ff9a38',
  O: '#cd5a25',
  t: '#c47a49',
  T: '#924836',
  r: '#ff534c',
  R: '#bf2d42',
  p: '#ff96a1',
  P: '#eb547e',
  f: '#ffced0',
  F: '#b03d65',
  g: '#a7e750',
  G: '#56aa4c',
  l: '#2c7448',
  a: '#70efd7',
  A: '#29b597',
  b: '#6ad5ff',
  B: '#398ee2',
  n: '#33487b',
  u: '#c5afff',
  U: '#8c71db',
  V: '#674899',
  s: '#c6e2ed',
  S: '#7995a7',
  m: '#ffbb75',
}

const art: Record<string, string> = {
  coin: `
.....######.....
...##ccyyyY##...
..#cwyyyyyyYY#..
.#cwyYOOOOYyYY#.
.#wyYoyyyyOYyY#.
#cyOoyyccyyOYyO#
#cyOyycwwyyOYyO#
#yyOyyYwcyyOYyO#
#yyOyyYcyyoOYyO#
#yyOoyYyoyoOYyO#
#YyYOoyyooOOYyO#
.#YyYOoooOOyyO#.
.#YYyyYYYyyyYO#.
..#OYYyyyyYYO#..
...##OYYYYO##...
.....######.....`,
  star: `
.......##.......
......#cc#......
......#cy#......
.....#wyyy#.....
.....#cyyy#.....
.####cyyyyY####.
#cccyyyyyyyyyYY#
#wycyyyyyyyyyYO#
.#ycyyyyyyyyYO#.
..#yyyyyyyyYO#..
...#yyyyyyyY#...
...#yyyyyyyY#...
..#yyYyYYyyYO#..
..#yYYO##OYYY#..
..#YO##..##YO#..
...##......##...`,
  heart: `
..####....####..
.#wffp#..#ffpp#.
#wffppp##fppppP#
#fwpppppppppppP#
#fpppppppppppPP#
#ppppppppppppPF#
#pppppppppppPPF#
.#pppppppppPPF#.
..#pppppppPPF#..
...#pppppPPF#...
....#pppPPF#....
.....#pPPF#.....
......#PF#......
.......##.......`,
  paw: `
.....##..##.....
....#wp##wp#....
....#pp##pp#....
.##.#pP##pP#.##.
#wp#.##..##.#wp#
#pp#........#pp#
#pP#..####..#pP#
.##..#ffpp#..##.
....#fwpppp#....
...#fppppppP#...
..#fpppppppPP#..
..#ppppppppPP#..
..#PppppppPPF#..
...#PPF##FPP#...
....###..###....`,
  book: `
..#####..#####..
.#wwwww##wwwww#.
##wwwwwcCwwwww##
#r#wCCCcCwCCC#r#
#r#wwwwcCwwww#r#
#r#wCCCcCwCCC#r#
#r#wwwwcCwwww#r#
#r#wCCCcCwCCC#r#
#r#wwwwcCwwww#r#
#r#ccccCCcccc#r#
#R#CCCCtTCRRCC##
#R#####TT#rr##R#
#Rrrrrr##RrrRrR#
.######RR#rR###.
.......###.#....`,
  bag: `
.....######.....
....#ToootT#....
...##t####T##...
..#mmyooooooO#..
.#myoooooooooO#.
.#mooooyyoooOO#.
.#OoooywwyoOOT#.
.#TOOoyyyyoOTk#.
##oTTTT##TTTTo##
#TooooyOOyoooOT#
#tk##########kt#
#T#mmmoooyyoo#T#
#t#moooooyOoo#t#
#T#ooooooOoOO#T#
.#OTTTTTTTTTTO#.
..############..`,
  tasks: `
......####......
.....#swwS#.....
..###sS##Ss###..
.#mO#wwsssS#Ot#.
.#oC########Ct#.
.#owwwwwwwwwwT#.
.#owwwGwwwwwwT#.
.#oGwGwTTTTwwT#.
.#owGwwwwwwwwT#.
.#owwwwwwwwwwT#.
.#owwwGwwwwwwT#.
.#oGwGwTTTTwwT#.
.#owGwwwwwwwcT#.
.#occcccccccCT#.
.#TOOOOOOOOOOT#.
..############..`,
  shop: `
...##########...
..#ppcrrrcppp#..
..#rrcwrwcprr#..
.#prccwrrwccrp#.
.#rrwwrrrrwwrr#.
#prrwwwrrwwwrrp#
#rrRcccRRcccRrr#
#RRkCCCkkCCCRRk#
.##T###TT###T##.
..#cTttttttTc#..
..#cTbbwnyyTc#..
..#cTsswOoyTc#..
.##T########T##.
.#mmmooooooooO#.
.#TOOOOOOOOOOT#.
..############..`,
  stats: `
............###.
...........#gag#
...........#ggG#
...........#ggG#
.......###.#ggG#
......#cmy##ggG#
......#yyY##ggG#
......#yyY##ggG#
..###.#yyY##ggG#
.#fpp##yyY##ggG#
.#ppP##yyY##ggG#
.#ppP##yyY##ggG#
.#PPF##YYO##GGl#
################
#tmmttttttttttT#
.##############.`,
  trophy: `
..############..
..#cwccccccyy#..
###yyyyyyyyyY###
#cy#cyyyyyyY#oy#
#y##cyycyyyY##Y#
#y##cYcccoyY##Y#
#Yy#yYocooyY#yY#
.#Yy#yyoyyY#yY#.
..###oyyyYO###..
.....#OYYO#.....
......#yy#......
......#yY#......
....##cyyY##....
...#TTTTTTTT#...
...#t#cyyy#T#...
...##########...`,
  timer: `
......##........
....##Gg#..##...
...#gglg###gG#..
....#GGgGlGl#...
...##llGgGl##...
..#pprrllrrrr#..
.#pwwrrrrrrrrR#.
.#pwrrwwwwrrrR#.
#prrrwcckwwrrrR#
#prrwccckccwrrR#
#rrrwccckkkwrRR#
#rrrwccccccwrRR#
.#rrrwccccwrRR#.
.#RrrrwwwwrrRR#.
..#RRrrrrrrRR#..
...##########...`,
  game: `
..####....####..
.#wwuu####uuuw#.
.#u#uuuuuuuuuu#.
#uU#UuuuuuuuruU#
#u###uuuuuguruU#
#uU#UuVVuuuguuU#
#uu#uuuuuuuuuUU#
#uuuuuUUUUuuuUU#
#UuuuV####VuuuV#
#VuuU#....#UuUV#
#VUU#......#UUV#
.###........###.`,
  home: `
.......##..###..
......#yy#.#r#..
.....#yrrr##R#..
....#yrrprr#R#..
...#yrrrRrrrR#..
..#yrrRrrrRrrR#.
.#prrrrRRrrrrrR#
#rrRRRRRRRRRRRR#
.##cctccccctc##.
..#wwccccccwc#..
..#c###cc###c#..
..#c#b#cc#t#c#..
..#c#s#cc#y#c#..
..#c###cc#T#c#..
..#TTTTTTTTTT#..
...##########...`,
  fish: `
......####......
.....#wbbB#.....
....#bbBbBB#..##
...###bbbbB###a#
..#waaabbBbB#aa#
.#waaaaaabBb#aA#
#wawwaaaabBbaAA#
#a##wawbBBBbAaA#
#a##aawbBBbaaaA#
#aaaaaAbbbBaBaA#
.#aaawwwbbBB#bA#
..#wwwwwwBB##bB#
...###bbbB#..###
......####......`,
  plant: `
.........######.
.......##ggggG#.
......#ggggggG#.
......#ggGGGl#..
.####.#gGlGG#...
#gggg##Gl###....
#ggGGg#l#.......
#GggGl#g#.......
.#GGGl#g#.......
..####Gg#.......
.....#Gg#.......
...###GG###.....
..#tmmtttTt#....
.#TmtttTttTT#...
..##########....`,
  apple: `
.......##..###..
......#t###ggG#.
......#T#ggGGG#.
....###T#Gll##..
...#ppr##rrr##..
..#pwwrrrrrrrR#.
.#pwwrrrrrrrrrR#
.#pwrrrrrrrrrrR#
.#prrrrrrrrrrrR#
.#rrrrrrrrrrrRR#
.#rrrrrrrrrrrRR#
..#rrrrrrrrrRR#.
..#RrrrrrrrRRR#.
...#RrrrrrRRR#..
....###RRR###...
.......###......`,
  hat: `
....########....
...#wccccyyy#...
...#cyyyyyyY#...
..#cyyYyyyyYY#..
..#yyycyyYyyY#..
..#pprrrrrrRR#..
.##rrrRRRrrrr##.
#wy##########yY#
#cyyyyYyyyyyyYY#
#YyyycyyyYyyYyO#
.#OYYYYYYYYYYO#.
..############..`,
  flower: `
......####......
.....#fppp#.....
..###fwpppP###..
.#fffpwppppppP#.
.#fwppp##ppppP#.
.#pppp#cy#ppPP#.
..#pp#cyyY#PP#..
...#pp#YY#pp#...
..#pppp##pppP#..
..#pppPPppppP#..
...#PP#l#PPP#...
....##Gg####....
..#gG#Gg#ggG#...
..#GggGggGG#....
...###GG###.....
......##........`,
  chest: `
..############..
.#mmcyyoooyyyo#.
#mtcYttttttcytO#
#tocYooooooYyoO#
#TtYYttttttYYtT#
################
#yYmmm####mmmYy#
#YYtt#cyyy#ttYY#
#Yytt#y##Y#ttYy#
#YYtt#yYYO#ttYY#
#YYTTT####TTTYY#
#OOOOOOOOOOOOOO#
.##############.`,
  moon: `
......####......
....##cwY#......
...#cwyY#.......
..#wcyyY#.......
..#cyyY#....##..
.#cyyyY#...#cy#.
.#yyyYY#....##..
.#yyYyY#........
.#yyoYYO#.......
.#YyyYyYO##..##.
..#yyyyYyyY##yY#
..#YyyyyyyyyyY#.
...#OyyYYYYYYO#.
....##OOOOOO##..
......######....`,
  sun: `
.......##.......
..##...##...##..
..#o#......#o#..
...#.######.#...
....#ccyyyY#....
...#cyyyyyyY#...
...#cyyyyyyY#...
##.#yyyyyyyy#.##
##.#yyyyyyYY#.##
...#yyyyyyYY#...
...#YyyyyYYO#...
....#OYYYOO#....
...#.######.#...
..#o#......#o#..
..##...##...##..
.......##.......`,
  drop: `
.......##.......
......#ww#......
......#ab#......
.....#wabB#.....
.....#abbB#.....
....#wabbBB#....
...#wabbBbbB#...
..#wabbbbbbbB#..
..#wbwbbbbbbB#..
..#abwbbbbbbB#..
..#abbbbbbbBB#..
..#BbbbbbbBBn#..
...#BbbbbBBn#...
....##BBnn##....
......####......`,
  cake: `
.......##.......
......#rR#......
.....#pprR#.....
....#wrrRR##....
...#cww##wwc##..
..#wccccwwccwc#.
.#wwwwwwcwwcwc#.
#cwwwwwwwwwwcC#.
#pcwwwwwwwwwcC#.
#PpcccwcwcwcCc#.
#crpppccpcpppP#.
#ccrppppppppPR#.
#CccrrRRRRRRRC#.
.##cccccccccC#..
...##########...`,
  carrot: `
...........##...
........###g#...
........#g#g####
........#gGgggG#
......##GlGGl##.
.....#mm#ll##...
....#cooo##O#...
...#cOooyooO#...
...#moooOooO#...
..#moyooOOO#....
..#moOOooO#.....
.#moyooOO#......
.#mOooO##.......
#moOO##.........
#oO##...........
.##.............`,
  berry: `
.......##.......
...####G#..##...
..#ggggG###gg#..
...#GGgggGGG#...
..##P#GGGl#p##..
.#pprr#G#rrrrR#.
.#fryrr#rrryrR#.
.#prrrryrrrrrR#.
.#rrryrrrryrRR#.
..#rrrryrrrrR#..
..#ryrrrryrRR#..
...#rrryrrRR#...
....#rrrrRR#....
.....#ryRR#.....
......#RR#......
.......##.......`,
  wood: `
.........####...
.......##mmmt#..
.....##mmttttT#.
...##mtttTTtttT#
..#mmtttTTtttTT#
.#ttttTTtttTTTt#
.#####tttTTTttT#
#ccmmC#ttTttTT#.
#cmTTmC#ttTT##..
#cTmmTm#TT##....
#cTmTTm###......
#Cmttmm#........
.#CCmm#.........
..####..........`,
}

// Coalesce contiguous pixels of a colour into paths, once per icon.
const paths = Object.fromEntries(
  Object.entries(art).map(([name, sprite]) => {
    const layers: Record<string, string> = {}
    const lines = sprite.trim().split('\n')
    const dy = Math.floor((16 - lines.length) / 2)
    lines.forEach((row, y) => {
      for (let x = 0; x < row.length; ) {
        const key = row[x]
        const start = x++
        while (row[x] === key) x++
        if (key !== '.')
          layers[key] = (layers[key] || '') + `M${start} ${y + dy}h${x - start}v1H${start}Z`
      }
    })
    return [name, Object.entries(layers).map(([key, d]) => <path key={key} fill={ink[key]} d={d} />)]
  }),
)

type Props = { name: string; size?: number | string; className?: string }

export default function Pixel({ name, size = 32, className }: Props) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      className={className}
      shapeRendering="crispEdges"
      aria-hidden="true"
      focusable="false"
      style={{ flexShrink: 0 }}
    >
      {paths[name] || paths.star}
    </svg>
  )
}

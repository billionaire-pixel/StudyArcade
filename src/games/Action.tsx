import { t } from '../words'
import { useRef, useEffect, useState } from 'react'
import { ChevronUp, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react'
import { useTown, ring } from '../store'
import Pixel from '../Pixel'
import Pet from '../Pet'
import { wrapped, add } from '../domain'
import { dirs, neighbor, randomBoard, moveBoard } from './puzzle'
import type { GameProps } from './Arcade'
function inputHook(fn: (d: number) => void) {
  const touch = useRef([0, 0])
  useEffect(() => {
    const listen = (e: KeyboardEvent) => {
      const k = ['ArrowUp', 'ArrowRight', 'ArrowDown', 'ArrowLeft', ' '].indexOf(e.key)
      if (k >= 0) {
        if (k === 4 && e.target instanceof HTMLButtonElement) return
        e.preventDefault()
        fn(k)
      }
    }
    window.addEventListener('keydown', listen)
    return () => window.removeEventListener('keydown', listen)
  })
  return {
    onTouchStart: (e) => {
      const f = e.touches[0]
      touch.current = [f.clientX, f.clientY]
    },
    onTouchEnd: (e) => {
      const f = e.changedTouches[0],
        x = f.clientX - touch.current[0],
        y = f.clientY - touch.current[1]
      if (Math.max(Math.abs(x), Math.abs(y)) > 18)
        fn(Math.abs(x) > Math.abs(y) ? (x > 0 ? 1 : 3) : y > 0 ? 2 : 0)
    },
  }
}
function Pad({ move, only = false }) {
  return (
    <div className="row center">
      {[ChevronLeft, ChevronUp, ChevronDown, ChevronRight].map(
        (C, i) =>
          (!only || i === 0 || i === 3) && (
            <button
              key={i}
              className="minibtn"
              aria-label={t(['Left', 'Up', 'Down', 'Right'][i])}
              style={{ minWidth: 52, minHeight: 44 }}
              onClick={() => move([3, 0, 2, 1][i])}
            >
              <C />
            </button>
          ),
      )}
    </div>
  )
}
function spawn(board: number[]) {
  const ids = board.map((v, i) => (v ? null : i)).filter((i) => i !== null)
  if (ids.length) board[ids[Math.floor(Math.random() * ids.length)]] = Math.random() > 0.88 ? 4 : 2
  return board
}
export function Grove({ s, set, finish }: GameProps) {
  const { board, score = 0 } = s
  useEffect(() => {
    if (!board) set({ board: spawn(spawn(Array(16).fill(0))), score: 0 })
  }, [])
  function move(d: number) {
    if (d === 4 || !board) return
    const { copy, plus, moved } = moveBoard(board, d)
    if (moved) spawn(copy)
    if (copy.includes(2048)) return finish(score + plus, '2048 reached!', undefined, 10)
    if (!dirs.some((_, i) => moveBoard(copy, i).moved)) return finish(score + plus, 'Grove complete')
    if (moved) set({ board: copy, score: score + plus })
  }
  const touch = inputHook(move)
  return (
    <>
      <div className="numbers" {...touch}>
        {board?.map((n, i) => (
          <b
            key={i}
            style={{
              background: n
                ? [
                    '#fff2d4',
                    '#ffd77f',
                    '#ffab7d',
                    '#ff8a75',
                    '#c0dc77',
                    '#7fe1b8',
                    '#8cdeee',
                    '#cfb7ff',
                    '#fac6e6',
                  ][Math.min(8, Math.log2(n) - 1)]
                : '#bea787',
            }}
          >
            {n || ''}
          </b>
        ))}
      </div>
      <Pad move={move} />
      <button className="btn primary" disabled={!score} onClick={() => finish(score, 'Score saved')}>
        {t('Bank ')}
        {score}
        {t(' points')}
      </button>
    </>
  )
}
export function Sliding({ s, set, finish }: GameProps) {
  const { n, tiles, moves = 0 } = s,
    { p } = useTown()
  function slide(i: number) {
    const j = tiles.indexOf(n * n - 1)
    if (!neighbor(n, i, j)) return
    const copy = tiles.slice()
    ;[copy[j], copy[i]] = [copy[i], copy[j]]
    if (copy.every((v, i) => v === i))
      return finish(Math.max(1, n * 100 - moves - 1), 'Picture restored!')
    set({ n, tiles: copy, moves: moves + 1 })
  }
  if (!tiles)
    return (
      <div className="row center">
        {[2, 3, 4].map((n) => (
          <button key={n} className="btn" onClick={() => set({ n, tiles: randomBoard(n) })}>
            {n} × {n}
          </button>
        ))}
      </div>
    )
  return (
    <>
      <div className="sliding" style={{ gridTemplateColumns: 'repeat(' + n + ',1fr)' }}>
        {tiles.map((v, i) => (
          <button
            key={v}
            disabled={v === n * n - 1}
            aria-label={'Tile ' + (v + 1)}
            onClick={() => slide(i)}
          >
            {v !== n * n - 1 && (
              <>
                <div
                  style={{
                    width: n * 100 + '%',
                    position: 'absolute',
                    left: -(v % n) * 100 + '%',
                    top: -Math.floor(v / n) * 100 + '%',
                  }}
                >
                  <Pet size="100%" species={p.species} />
                </div>
                <small>{v + 1}</small>
              </>
            )}
          </button>
        ))}
      </div>
      <p>
        {t('Moves · ')}
        {moves}
      </p>
    </>
  )
}
const start = () => ({
  body: [55, 54, 53],
  dir: 1,
  fruit: 58,
  score: 0,
  tick: 0,
  x: 4,
  y: 0,
  vy: 0,
  log: 100,
  fall: -5,
  fx: 4,
  kind: 0,
  drops: 0,
})
export function Runner({ i, s, set, finish }: GameProps) {
  const [run, play] = useState(false),
    { p } = useTown(),
    state = useRef(s.body ? s : start()),
    frame = useRef(0),
    [, force] = useState(0),
    next = useRef<number | null>(null)
  const snake = i === 6,
    jump = i === 7
  function move(d: number) {
    if (!run) return
    const a = state.current
    if (snake) {
      if (d < 4 && a.dir % 2 !== d % 2) next.current = d
    } else if (jump) {
      if (a.y === 0) a.vy = 11
    } else if (d === 1 || d === 3) a.x = Math.max(0, Math.min(8, a.x + (d === 1 ? 1 : -1)))
  }
  const touch = inputHook(move)
  useEffect(() => {
    if (!run) return
    const a = state.current
    let over = false
    const end = (msg: string) => {
      over = true
      finish(
        a.score,
        !snake && !jump && a.score > 0 ? t(msg) + t(' · +1 fresh fruit') : msg,
        !snake && !jump && a.score > 0 ? (d) => add(d, 'fruit') : undefined,
        a.score > 0 ? 4 : 0,
      )
    }
    const tick = setInterval(
      () => {
        if (over) return
        a.tick++
        if (snake) {
          if (next.current !== null) {
            a.dir = next.current
            next.current = null
          }
          const head = a.body[0],
            [dx, dy] = dirs[a.dir],
            h = wrapped(head, dx, dy)
          if (a.body.slice(0, -1).includes(h)) return end('Trail complete')
          a.body.unshift(h)
          if (h === a.fruit) {
            a.score += 10
            ring()
            const choices = Array.from({ length: 100 }, (_, i) => i).filter((k) => !a.body.includes(k))
            if (!choices.length) return end('Perfect trail!')
            a.fruit = choices[Math.floor(Math.random() * choices.length)]
          } else a.body.pop()
        } else if (jump) {
          a.y = Math.max(0, a.y + a.vy)
          a.vy = a.y ? a.vy - 1.15 : 0
          a.log -= 2.45 + a.score * 0.009
          if (a.log < 28 && a.log > 10 && a.y < 13) return end('Jump run complete')
          if (a.log < -8) {
            a.score += 10
            ring()
            a.log = 100 + Math.random() * 25
            if (a.score >= 100) return end('Meadow cleared!')
          }
        } else {
          a.fall += 2.5 + a.drops * 0.1
          if (a.fall >= 79) {
            if (Math.abs(a.x - a.fx) <= 1) {
              a.score += [5, 10, 15][a.kind]
              ring()
            }
            a.drops++
            a.fall = -5
            a.fx = Math.floor(Math.random() * 9)
            a.kind = Math.floor(Math.random() * 3)
            if (a.drops >= 12) return end('Harvest complete!')
          }
        }
        force((v) => v + 1)
        if (snake || a.tick % 6 === 0) set(structuredClone(a))
      },
      snake ? 310 : 40,
    )
    return () => {
      clearInterval(tick)
      if (!over) set(structuredClone(a))
    }
  }, [run])
  const a = state.current
  return (
    <>
      <div className="row spread">
        <b>
          {t('Score · ')}
          {a.score}
        </b>
        <small>
          {snake
            ? t('Fruit × ') + a.score / 10
            : jump
              ? t('Logs ') + a.score / 10 + '/10'
              : t('Fruit ') + a.drops + '/12'}
        </small>
      </div>
      {snake ? (
        <div className="trail" {...touch}>
          {a.body.map((v, k) => (
            <i
              className={k ? '' : 'head'}
              key={v}
              style={{ top: Math.floor(v / 10) * 10 + '%', left: (v % 10) * 10 + '%' }}
            />
          ))}
          <div
            style={{
              position: 'absolute',
              top: Math.floor(a.fruit / 10) * 10 + '%',
              left: (a.fruit % 10) * 10 + '%',
              width: '10%',
            }}
          >
            <Pixel name="apple" size="100%" />
          </div>
        </div>
      ) : (
        <button
          className="runway"
          aria-label={jump ? t('Jump') : t('Catch fruit')}
          onClick={() => {
            if (jump) move(0)
          }}
          onPointerMove={(e) => {
            if (jump || !run) return
            const r = e.currentTarget.getBoundingClientRect()
            a.x = Math.max(0, Math.min(8, Math.floor(((e.clientX - r.left) / r.width) * 9)))
          }}
          onPointerDown={(e) => {
            if (!jump && run) {
              const r = e.currentTarget.getBoundingClientRect()
              a.x = Math.max(0, Math.min(8, Math.floor(((e.clientX - r.left) / r.width) * 9)))
            }
          }}
        >
          {jump ? (
            <>
              <span style={{ position: 'absolute', bottom: 8 + a.y + '%', left: '13%', width: '16%' }}>
                <Pet size="100%" species={p.species} />
              </span>
              <span style={{ position: 'absolute', left: a.log + '%', bottom: '7%', width: '10%' }}>
                <Pixel name="wood" size="100%" />
              </span>
            </>
          ) : (
            <>
              <span style={{ top: a.fall + '%', left: a.fx * 10 + 1 + '%', width: '10%' }}>
                <Pixel name={['apple', 'berry', 'carrot'][a.kind]} size="100%" />
              </span>
              <span className="basket" style={{ left: a.x * 10 - 5 + '%' }}>
                ▥
              </span>
            </>
          )}
        </button>
      )}
      {!run ? (
        <button
          className="btn primary"
          onClick={(e) => {
            e.currentTarget.blur()
            play(true)
          }}
        >
          {s.body ? t('Resume run') : t('Start round')}
        </button>
      ) : jump ? (
        <button className="btn primary" onClick={() => move(0)}>
          {t('Jump')}
        </button>
      ) : (
        <Pad only={!snake} move={move} />
      )}
    </>
  )
}

import { useState, useRef, useEffect } from 'react'
import { current, useTown, toast, go, change, ring } from '../store'
import { pets, add, award, uid, clamp } from '../domain'
import { t } from '../words'
import { Bar } from '../ui'
import Pixel from '../Pixel'
import Pet from '../Pet'
import type { GameProps } from './Arcade'

export function Fishing({ s, set, finish }: GameProps) {
  const { d, p } = useTown(),
    target = d.inventory.drop ? 30 : 21
  const [pos, move] = useState(0)
  const active = s.cast,
    easy = s.easy ?? !d.motion
  useEffect(() => {
    if (!active) return
    const start = performance.now(),
      x = setInterval(
        () =>
          move(
            easy
              ? Math.min(57, (performance.now() - start) / 40)
              : 50 - 49 * Math.cos((performance.now() - start) / 790),
          ),
        26,
      )
    return () => clearInterval(x)
  }, [active])
  function cast() {
    if (!active) {
      move(0)
      ring()
      set({ cast: true, easy })
      return
    }
    if (Math.abs(pos - 57) > target) {
      set({ miss: true, easy })
      move(0)
      return
    }
    const r = Math.random(),
      [name, rare, score] =
        r > 0.95
          ? ['Sun koi', 'Legendary', 120]
          : r > 0.78
            ? ['Moon trout', 'Rare', 75]
            : r > 0.55
              ? ['Jade perch', 'Uncommon', 45]
              : r > 0.28
                ? ['Silver carp', 'Common', 30]
                : ['Tiny minnow', 'Common', 20]
    finish(
      +score,
      t(rare) + ' · ' + t(name),
      (d) => {
        d.found[name] = (d.found[name] || 0) + 1
        add(d, 'fish')
      },
      5,
    )
  }
  return (
    <>
      <div className="pondScene">
        <div className="pier" />
        <Pet size="27%" species={p.species} accessory={p.wear} />
        {active && (
          <>
            <span className="fishingline" />
            <span className="float" />
          </>
        )}
      </div>
      <div className="tackle">
        <span style={{ left: 57 - target + '%', width: 2 * target + '%' }} />
        <b style={{ left: pos + '%' }} />
      </div>
      <small className="center" aria-live="polite">
        {s.miss
          ? t('Nearly! Try casting again.')
          : !active
            ? t('Cast when you’re ready.')
            : Math.abs(pos - 57) <= target
              ? t('Reel now!')
              : t('Wait for the green zone…')}
      </small>
      {!active && (
        <label className="row center">
          <input
            type="checkbox"
            checked={easy}
            onChange={(e) => set({ ...s, easy: e.target.checked })}
          />
          {t('Easy cast · hold in the green zone')}
        </label>
      )}
      <button className="btn big primary" onClick={cast}>
        {t(active ? 'Reel in' : 'Cast line')}
      </button>
      <div className="row spread">
        <small>
          {d.inventory.fish || 0}
          {t(' caught · ')}
          {d.inventory.drop ? t('Lucky lure') : t('Starter rod')}
        </small>
        <button className="flat" onClick={() => go('book')}>
          {t('Town Chronicles')}
        </button>
      </div>
    </>
  )
}
export function Garden({ finish }: GameProps) {
  const { d } = useTown(),
    [seed, choose] = useState('carrot'),
    [now, tick] = useState(Date.now())
  useEffect(() => {
    const i = setInterval(() => tick(Date.now()), 300)
    return () => clearInterval(i)
  }, [])
  function act(i: number) {
    const plot = current().plots[i]
    if (!plot) {
      if (!d.inventory[seed]) return toast(t('Choose another seed or visit the shop.'))
      change((x) => {
        if (!x.inventory[seed] || x.plots[i]) return false
        add(x, seed, -1)
        x.plots[i] = { seed, ready: 0 }
      })
    } else if (!plot.ready)
      change((x) => {
        if (x.plots[i]) x.plots[i].ready = Date.now() + 12000
      })
    else if (plot.ready <= Date.now()) {
      const type = plot.seed === 'carrot' ? 'Carrots' : 'Berries'
      finish(
        25,
        t(type) + t(' harvested!'),
        (x) => {
          if (x.plots[i]?.ready !== plot.ready) return
          x.harvest++
          x.plots[i] = null
          add(x, 'fruit')
          add(x, plot.seed)
          x.found[type] = (x.found[type] || 0) + 1
        },
        3,
      )
    }
    ring()
  }
  return (
    <>
      <div className="row center">
        {['carrot', 'berry'].map((k) => (
          <button
            key={k}
            className={'chip ' + (seed === k ? 'selected' : '')}
            onClick={() => choose(k)}
          >
            <Pixel name={k} size={25} />
            {k === 'berry' ? t('Berries') : t('Carrots')} × {d.inventory[k] || 0}
          </button>
        ))}
      </div>
      <div className="plots">
        {d.plots.map((v, i) => {
          const text = !v
            ? 'Plant'
            : !v.ready
              ? 'Water'
              : now >= v.ready
                ? 'Harvest'
                : Math.ceil((v.ready - now) / 1000) + 's'
          return (
            <button disabled={text.endsWith('s')} key={i} onClick={() => act(i)}>
              <div className="soil">
                {v && (
                  <Pixel
                    name={text === 'Harvest' ? v.seed : 'plant'}
                    size={text === 'Water' ? 31 : 48}
                  />
                )}
              </div>
              <span className="chip">{text.endsWith('s') ? text.slice(0, -1) + t('s') : t(text)}</span>
            </button>
          )
        })}
      </div>
      <div className="row spread">
        <small>
          {t('Grow in 12s · ')}
          {d.harvest}
          {t(' harvested')}
        </small>
        <button className="flat" onClick={() => go('shop')}>
          {t('Buy seeds')}
        </button>
      </div>
    </>
  )
}
export function Bubbles({ s, set, finish }: GameProps) {
  const popped: number[] = s.popped || []
  function pop(i: number) {
    if (popped.includes(i)) return
    ring()
    if (popped.length === 11) finish(12, 'All bubbles popped!')
    else set({ popped: [...popped, i] })
  }
  return (
    <>
      <div className="bubbles">
        {Array.from({ length: 12 }, (_, i) => (
          <button
            key={i}
            aria-label={t('Bubble ') + (i + 1)}
            onClick={() => pop(i)}
            disabled={popped.includes(i)}
            style={{ animationDelay: -i * 0.73 + 's' }}
          >
            {!popped.includes(i) && (
              <i
                style={{ width: 65 + ((i * 13) % 30) + '%', filter: 'hue-rotate(' + i * 27 + 'deg)' }}
              />
            )}
          </button>
        ))}
      </div>
      <div className="row">
        <div className="grow">
          <Bar v={popped.length} max={12} />
        </div>
        <b>{popped.length} / 12</b>
      </div>
    </>
  )
}
export function shuffle<T>(data: T[]) {
  const a = data.slice()
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}
export function Memory({ s, set, finish, seconds }: GameProps) {
  const { deck, matched = [], flips = [], moves = 0 } = s
  useEffect(() => {
    if (flips.length === 2) {
      const tm = setTimeout(() => set({ ...s, flips: [] }), 750)
      return () => clearTimeout(tm)
    }
  }, [flips.length])
  function flip(i: number) {
    if (matched.includes(i) || flips.includes(i) || flips.length > 1) return
    ring()
    if (!flips.length) return set({ ...s, flips: [i] })
    const same = deck[flips[0]] === deck[i]
    if (same && matched.length + 2 === deck.length)
      return finish(Math.max(1, deck.length * 20 - (moves + 1) * 4 - seconds), 'Every pair found!')
    set({
      ...s,
      flips: same ? [] : [flips[0], i],
      matched: same ? [...matched, flips[0], i] : matched,
      moves: moves + 1,
    })
  }
  if (!deck)
    return (
      <div className="stack center">
        <Pet size={100} action="happy" />
        <h3>{t('Choose a deck')}</h3>
        <div className="row wrap center">
          {[3, 6, 8].map((n) => (
            <button
              key={n}
              className="btn primary"
              onClick={() => set({ deck: shuffle(Array.from({ length: n * 2 }, (_, i) => i % n)) })}
            >
              {n}
              {t(' pairs')}
            </button>
          ))}
        </div>
      </div>
    )
  return (
    <>
      <div
        className="memory"
        style={{ gridTemplateColumns: 'repeat(' + (deck.length === 6 ? 3 : 4) + ',1fr)' }}
      >
        {deck.map((n, i) => {
          const open = matched.includes(i) || flips.includes(i)
          return (
            <button
              className={open ? 'open ' + (matched.includes(i) ? 'matched' : '') : ''}
              key={i}
              onClick={() => flip(i)}
              aria-label={open ? t(pets[n]) || t('Item ') + n : t('Card ') + (i + 1)}
            >
              {open ? (
                n < 6 ? (
                  <Pet species={pets[n]} size="84%" />
                ) : (
                  <Pixel name={n === 6 ? 'star' : 'flower'} size="65%" />
                )
              ) : (
                <Pixel name="paw" size="42%" />
              )}
            </button>
          )
        })}
      </div>
      <div className="row spread">
        <b>
          {t('Moves · ')}
          {moves}
        </b>
        <small>
          {matched.length / 2} / {deck.length / 2}
          {t(' pairs')}
        </small>
      </div>
    </>
  )
}

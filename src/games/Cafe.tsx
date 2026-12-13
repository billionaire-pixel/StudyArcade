import { useEffect } from 'react'
import { go, ring, toast } from '../store'
import { dishes } from '../collections'

import { t } from '../words'
import { pets, petNames, add } from '../domain'
import { Bar } from '../ui'
import Pixel from '../Pixel'
import Pet from '../Pet'
import type { GameProps } from './Arcade'
const methods = ['Bake', 'Blend', 'Simmer']
const guests = (num: number) =>
  Array.from({ length: num }, (_, i) => ({
    who: (i + Math.floor(Math.random() * 5)) % 6,
    meal: Math.floor(Math.random() * dishes.length),
  }))
export function Cafe({ s, set, seconds, finish }: GameProps) {
  const {
    orders,
    mode,
    queue = 0,
    passed = 0,
    served = 0,
    items = [],
    start = seconds,
    stove,
    ready = 0,
    score = 0,
    combo = 0,
    wrong = false,
    log = [],
  } = s
  const order = orders?.[queue],
    dish = dishes[order?.meal],
    left = mode - (seconds - start)
  function advance(ok: boolean) {
    const total = served + Number(ok),
      points = score + (ok ? 25 + 3 * combo + (mode ? Math.max(0, left) : 0) : 0)
    const next = ok ? [...log, dish[0]] : log
    if (ok) ring(true)
    if (queue === orders.length - 1) {
      finish(
        points,
        t('Guests served') + ' · ' + total + ' / ' + orders.length,
        (d) => {
          next.forEach((key) => (d.found[key] = (d.found[key] || 0) + 1))
          if (total) add(d, 'cake', total)
        },
        Math.min(10, total * 2),
      )
      return
    }
    toast(t(ok ? 'Order served!' : 'Guest left'))
    set({
      orders,
      mode,
      queue: queue + 1,
      start: seconds,
      score: points,
      served: total,
      combo: ok ? combo + 1 : 0,
      log: next,
    })
  }
  useEffect(() => {
    if (orders && mode && left <= 0) advance(false)
  }, [seconds, queue])
  if (!orders)
    return (
      <div className="stack center">
        <div className="counter">
          {[0, 2, 4].map((i) => (
            <Pet key={i} species={pets[i]} size="26%" action="happy" />
          ))}
        </div>
        <h3>{t('Open the café')}</h3>
        <p>{t('Each guest you serve earns one pet treat. Finish your shift to collect them.')}</p>
        {[0, 24, 13].map((n, j) => (
          <button
            key={n}
            className="btn primary"
            style={{ width: '100%' }}
            onClick={() => set({ orders: guests([3, 5, 7][j]), mode: n, start: seconds })}
          >
            {t(
              [
                'Practice · 3 guests · no timer',
                'Lunch · 5 guests · 24s each',
                'Rush · 7 guests · 13s each',
              ][j],
            )}
          </button>
        ))}
        <button className="flat" onClick={() => go('recipes')}>
          {t('Recipe book')}
        </button>
      </div>
    )
  const matches = dish[1].every((k) => items.includes(k)) && dish[2] === stove
  const countdown = ready - seconds
  return (
    <div className="stack">
      <div className="row spread">
        <b>
          {t('Order')} {queue + 1}/{orders.length}
        </b>
        <span>
          ★ {score} · {t('Combo')} ×{combo}
        </span>
      </div>
      <div className="counter">
        <Pet size="27%" species={pets[order.who]} />
        <div className="ticket">
          <small>{petNames[order.who]}</small>
          <h3>{t(dish[0])}</h3>
          <div className="row">
            <span className="srOrder">{dish[1].map(t).join(' + ')}</span>
            {dish[1].map((k) => (
              <Pixel key={k} name={k} size={30} />
            ))}
            <b>{t(dish[2])}</b>
          </div>
        </div>
        {orders[queue + 1] && (
          <div className="queuePet">
            <small>{t('Next')}</small>
            <Pet size="100%" species={pets[orders[queue + 1].who]} />
          </div>
        )}
      </div>
      {mode > 0 && (
        <div className="row">
          <div className="grow">
            <Bar v={Math.max(0, left)} max={mode} color={left < 6 ? '#f88363' : undefined} />
          </div>
          {left} {t('sec')}
        </div>
      )}
      <div className="row center">
        {['apple', 'carrot', 'berry', 'plant'].map((k) => (
          <button
            disabled={!!stove}
            key={k}
            aria-pressed={items.includes(k)}
            onClick={() =>
              set({
                ...s,
                items: items.includes(k)
                  ? items.filter((i) => i !== k)
                  : items.length < 2
                    ? [...items, k]
                    : items,
              })
            }
            className={'ingredient chip ' + (items.includes(k) ? 'selected' : '')}
          >
            <Pixel name={k} size={35} />
            <small>{t(k)}</small>
          </button>
        ))}
      </div>
      <div className="row">
        {methods.map((m) => (
          <button
            key={m}
            className={'btn grow ' + (stove === m ? 'primary' : '')}
            disabled={items.length !== 2 || !!stove}
            onClick={() => set({ ...s, stove: m, ready: seconds + 2 })}
          >
            {t(m)}
          </button>
        ))}
      </div>
      <div className="row">
        <button className="btn" onClick={() => set({ ...s, items: [], stove: null, ready: 0 })}>
          {t('Clear plate')}
        </button>
        <button
          className="btn primary grow"
          disabled={!stove || countdown > 0}
          onClick={() =>
            matches
              ? advance(true)
              : toast(t('Check the ingredients and method, then clear the plate.'))
          }
        >
          {t(!stove ? 'Select two ingredients' : countdown > 0 ? 'Cooking…' : 'Serve')}
          {countdown > 0 ? ' ' + countdown : ''}
        </button>
      </div>
    </div>
  )
}

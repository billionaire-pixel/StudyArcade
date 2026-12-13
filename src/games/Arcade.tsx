import { useState, useEffect, useRef } from 'react'
import { Play, Pause, RotateCcw, Gamepad2 } from 'lucide-react'
import { useTown, go, change, read, write, current, ring, toast } from '../store'
import { games, award, mmss, uid, pause, type Save } from '../domain'
import { Panel, Tabs, Cash } from '../ui'
import Pixel from '../Pixel'
import Pet from '../Pet'
import { t } from '../words'
import { Fishing, Bubbles, Garden, Memory } from './Meadow'
import { Grove, Sliding, Runner } from './Action'
import { Fish } from '../Chronicle'
import { fishList } from '../collections'
import { Cafe } from './Cafe'
import { Learning, Hunt } from './Practice'
import { PetPlay } from './Learn'
export function Arcade() {
  const { d } = useTown(),
    [cat, set] = useState('All')
  return (
    <Panel title="Arcade" icon="game" extra={<Cash />} wide>
      <div className="stack">
        <div className="row spread">
          <b>
            {games.filter(([key], i) => ![10, 11].includes(i) && d.records[key]).length} / 13{' '}
            {t('played')}
          </b>
          <button className="flat" onClick={() => go(d.timer ? 'focus' : 'breaks')}>
            {t(d.timer ? 'Focus' : 'Smart Break')}
          </button>
        </div>
        <Tabs options={['All', 'Relax', 'Puzzle', 'Arcade', 'Pet', 'Learn']} active={cat} set={set} />
        <div className="shelf">
          {games.map(
            ([name, c, icon, n], i) =>
              ![10, 11].includes(i) &&
              (cat === 'All' || c === cat) && (
                <button
                  className={'gameTile card ' + c}
                  key={name}
                  onClick={() => go('game' + i, 'arcade')}
                >
                  <div className={'cover cover' + i}>
                    <Pixel name={icon} size={52} />
                  </div>
                  <div>
                    <h3>{t(name)}</h3>
                    <small>
                      {read(([9, 12, 13, 14].includes(i) ? 'round2-' : 'round-') + i)
                        ? t('Resume') + t(' · ')
                        : ''}
                      {n}
                      {t(' min · ')}
                      {d.records[name] ? t('Best ') + d.records[name].best : t(c)}
                    </small>
                  </div>
                </button>
              ),
          )}
        </div>
        <small>
          {t(
            'Earn up to 15 game coins per study cycle. Studying replenishes the allowance. You can always play for fun.',
          )}
        </small>
      </div>
    </Panel>
  )
}
export type GameProps = {
  i: number
  s: any
  set: (v: any) => void
  seconds: number
  finish: (score: number, msg: string, effect?: (d: Save) => void, coins?: number) => void
}
const components = [
  Fishing,
  Garden,
  Bubbles,
  Memory,
  Grove,
  Sliding,
  Runner,
  Runner,
  Runner,
  Cafe,
  PetPlay,
  PetPlay,
  Learning,
  Hunt,
  Learning,
]
export function Game() {
  const { screen, previous, d, p } = useTown()
  const i = Number(screen.slice(4)),
    [name, cat, icon, n, instruction] = games[i],
    Module = components[i],
    key = ([9, 12, 13, 14].includes(i) ? 'round2-' : 'round-') + i
  useEffect(() => {
    if (current().timer?.kind === 'focus' && current().timer.end) {
      change((x) => {
        if (x.timer?.kind === 'focus' && x.timer.end) pause(x.timer)
      })
      toast(t('Focus paused while you play.'))
    }
  }, [])
  const [old] = useState(() => {
    try {
      const r = JSON.parse(read(key) || 'null')
      return r && !d.paid[r.id] ? r : null
    } catch {
      return null
    }
  })
  const [id] = useState(() => old?.id || uid()),
    [s, set] = useState(old?.s || {}),
    [seconds, clock] = useState(old?.seconds || 0),
    [stopped, stop] = useState(!!old),
    [result, end] = useState(null),
    [reset, ask] = useState(false)
  const done = useRef(false)
  useEffect(() => {
    if (!result && Object.keys(s).length) write(key, JSON.stringify({ s, seconds, id }))
  }, [s, seconds, result])
  useEffect(() => {
    const hide = () => {
      if (document.hidden) stop(true)
    }
    document.addEventListener('visibilitychange', hide)
    const tick = setInterval(() => {
      if (!stopped && !result && !reset) clock((v) => v + 1)
    }, 1000)
    return () => {
      document.removeEventListener('visibilitychange', hide)
      clearInterval(tick)
    }
  }, [stopped, result, reset])
  function restart() {
    write(key, '')
    go(screen, previous)
  }
  function finish(score: number, msg: string, effect?: (d: Save) => void, coins = 4) {
    if (done.current) return
    done.current = true
    let amt = 0
    change((x) => {
      const a = award(x, id, name, score, seconds, coins)
      if (a === null) return false
      amt = a
      effect?.(x)
    })
    write(key, '')
    end({ score, msg, amt })
    ring(true)
  }
  const fishIndex =
    result && i === 0 ? fishList.findIndex(([species]) => result.msg.endsWith(t(species))) : -1
  return (
    <Panel
      title={name}
      icon={icon}
      back={i === 10 || i === 11 ? 'home' : previous === 'book' ? 'book' : 'arcade'}
    >
      <div className="stack">
        {result ? (
          <div className="stack center result">
            {fishIndex >= 0 ? (
              <div style={{ width: 114 }}>
                <Fish index={fishIndex} />
              </div>
            ) : (
              <Pixel name={icon} size={68} />
            )}
            <h2>{t(result.msg)}</h2>
            {[0, 1, 9].includes(i) && (
              <button
                className="btn row"
                onClick={() => go(i === 9 ? 'recipes' : i === 1 ? 'gardenBook' : 'book')}
              >
                <Pixel name="book" size={24} />
                {t('Town Chronicles')}
              </button>
            )}
            <Pet size={100} species={p.species} accessory={p.wear} action="happy" />
            <p>
              {t('Score ')}
              {result.score} · {mmss(seconds)}
              {t(' · Best ')}
              {d.records[name]?.best || 0}
            </p>
            <span className="badge row">
              <Pixel name="coin" size={22} />{' '}
              {result.amt
                ? '+' + result.amt + t(' coins')
                : d.earnings >= 15
                  ? t('Coin cap reached · study to refill')
                  : t('Round saved')}
            </span>
            <div className="row wrap center">
              <button className="btn primary" onClick={restart}>
                {t('Play again')}
              </button>
              <button className="btn" onClick={() => go(d.timer ? 'focus' : 'world')}>
                {d.timer ? t(d.timer.kind === 'break' ? 'Break' : 'Focus') : t('Town')}
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="row spread">
              <small>
                {mmss(seconds)}
                {t(' · Best ')}
                {d.records[name]?.best || 0}
              </small>
              <div className="row">
                <button className="minibtn" aria-label={t('Restart round')} onClick={() => ask(true)}>
                  <RotateCcw size={17} />
                </button>
                <button
                  className="minibtn"
                  aria-label={stopped ? t('Resume game') : t('Pause')}
                  onClick={() => stop(!stopped)}
                >
                  {stopped ? <Play size={17} /> : <Pause size={17} />}
                </button>
              </div>
            </div>
            {reset ? (
              <div className="stack center card">
                {t('Restart this round?')}
                <div className="row">
                  <button className="btn" onClick={() => ask(false)}>
                    {t('Cancel')}
                  </button>
                  <button className="btn danger" onClick={restart}>
                    {t('Restart')}
                  </button>
                </div>
              </div>
            ) : stopped ? (
              <div className="stack center card">
                <Pixel name={icon} size={64} />
                <h3>{t('Round saved')}</h3>
                <button className="btn primary" onClick={() => stop(false)}>
                  {t('Resume')}
                </button>
              </div>
            ) : (
              <>
                <p className="small">{t(instruction)}</p>
                <Module {...{ i, s, set, finish, seconds }} />
              </>
            )}
          </>
        )}
      </div>
    </Panel>
  )
}

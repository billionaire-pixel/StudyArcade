import { useEffect, useState, useRef } from 'react'
import {
  Home as Hut,
  UsersRound,
  Mail,
  MessageCircleQuestion,
  Trophy,
  MapPinned,
  Heart,
  Clock3,
  ChevronDown,
  X,
  Footprints,
  Paintbrush,
  MapPin,
  Check,
  Compass,
} from 'lucide-react'
import { t } from '../words'
import { useTown, go, read, write, change, toast, ring } from '../store'
import { remaining, mmss } from '../domain'
import { Panel, Cash, Tabs } from '../ui'
import Pet from '../Pet'
import Pixel from '../Pixel'
import {
  worlds,
  styles,
  colors,
  yards,
  examples,
  plots,
  exterior,
  decorate,
  prices,
  totalPrice,
  spawn,
  readable,
  type Look,
  type Home,
} from './data'
import { roofPaint } from './art'
import { Gate, Cottage } from './Paint'
import { Explore } from './Explore'
import type { Note } from '../screens/Square'
import './village.css'

type Props = {
  homes: Home[]
  notes: Note[]
  status: string
  nick: string
  setNick: (v: string) => void
  request: (body: any) => Promise<any>
  send: (body: any) => Promise<boolean | undefined>
  busy: boolean
  total: number
  reading: boolean
  open: (tab: string, id?: string) => void
}
const dock = [
  ['My house', Hut],
  ['Neighbors', UsersRound],
  ['Letters', Mail],
  ['Ask a question', MessageCircleQuestion],
  ['Focus board', Trophy],
] as const
const views = ['House', 'Roof', 'Yard']
function showcase(look: Look, h: Pick<Home, 'species' | 'wear'>, zone: number) {
  return (
    <div className={'vShow vShow' + zone}>
      <span className="littleHill" />
      <div>
        <Cottage {...look} />
      </div>
      <Pet size={72} species={h.species} accessory={h.wear} />
    </div>
  )
}
function Workshop({ done }: { done: () => void }) {
  const { d, p } = useTown()
  const [v, edit] = useState(() => exterior(d)),
    [tab, select] = useState('House')
  const price = totalPrice(d, v),
    can = d.coins >= price
  const keys = ['house', 'tint', 'yard'] as const
  const idx = views.indexOf(tab),
    key = keys[idx]
  function apply() {
    let success = false
    change((s) => {
      if (!decorate(s, v)) return false
      success = true
    })
    if (success) {
      ring(true)
      toast(t('Your home is ready!'))
      done()
    } else toast(t('Not enough coins. Try a focus session!'))
  }
  return (
    <div className="stack">
      {showcase(v, p, Number(read('v-world')) || 0)}
      <div className="row spread">
        <h3>{t(styles[v.house])}</h3>
        <Cash />
      </div>
      <Tabs options={views} set={select} active={tab} />
      <div className="styleGrid">
        {[styles, colors, yards][idx].map((label, k) => {
          const option = { ...v, [key]: k },
            cost = prices(d, option)[idx]
          return (
            <button
              key={label}
              aria-pressed={v[key] === k}
              onClick={() => edit(option)}
              className={'card stack center ' + (v[key] === k ? 'selected' : '')}
            >
              {key === 'tint' ? (
                <span
                  className="dye"
                  style={{ background: roofPaint[k][3], borderColor: roofPaint[k][1] }}
                />
              ) : (
                <Cottage {...option} />
              )}
              <b>{t(label)}</b>
              <small className="row center">
                {cost ? (
                  <>
                    <Pixel name="coin" size={16} />
                    {cost}
                  </>
                ) : (
                  <>
                    <Check size={13} />
                    {t('Owned')}
                  </>
                )}
              </small>
            </button>
          )
        })}
      </div>
      <small>{t('Upgrading unlocks every earlier house. Owned styles can be reused for free.')}</small>
      <div className="row spread">
        <b>
          {t('Total')} · {price} {t('coins')}
        </b>
        <button disabled={!can} className="btn primary" onClick={apply}>
          {!can ? t('Need more coins') : price ? t('Buy and apply') : t('Apply design')}
        </button>
      </div>
      {!can && <small>{t('Finish a focus session to earn 2 coins per minute.')}</small>}
    </div>
  )
}
export function Village({
  homes,
  notes,
  status,
  nick,
  setNick,
  send,
  request,
  busy,
  total,
  reading,
  open,
}: Props) {
  const { d, p, screen, message } = useTown(),
    cn = d.lang === 'zh'
  const [zone, world] = useState(() => {
    const n = Number(read('v-world'))
    return worlds[n] ? n : 0
  })
  const [popup, set] = useState(screen === 'exterior' ? 'Exterior' : '')
  const [showExamples, toggle] = useState(() => read('v-samples') !== 'no')
  const [picked, choose] = useState(''),
    [guide, tell] = useState(true),
    [hint, reveal] = useState(false)
  const [page, flip] = useState(0),
    [zoom, setZoom] = useState(1)
  const [aim, center] = useState({ x: 540, y: 0 })
  const position = useRef({ ...spawn })
  const [likes, like] = useState(() => read('v-stars')?.split('|') || [])
  const mine = homes.find((h) => h.mine)
  const online = status === 'online'
  const look = exterior(d)
  const signed: Home = {
    id: mine?.id || 'self',
    nick: nick || p.name,
    species: p.species,
    wear: p.wear,
    ...look,
    minutes: total,
    world: mine?.world ?? zone,
    zone,
    mine: 1,
    live: 1,
    ...position.current,
  }
  const thread = (id: string, lane: string) =>
    notes.find((n) => !n.parent && n.home === id && n.lane === lane)
  const list = homes.map((h) =>
    h.mine
      ? signed
      : { ...h, question: thread(h.id, 'questions')?.body, letter: thread(h.id, 'letters')?.body },
  )
  const guests = list.filter((h) => h.zone === zone && h.live && !h.mine)
  const residents = list.filter((h) => h.world === zone)
  if (!mine) residents.push(signed)
  const slots = [...residents, ...(showExamples ? examples(zone, cn) : [])]
  const last = Math.max(0, Math.ceil(slots.length / plots.length) - 1)
  const part = Math.min(page, last)
  const people = slots.slice(part * plots.length, (part + 1) * plots.length)
  const chosen = slots.find((h) => h.id === picked) || guests.find((h) => h.id === picked)
  const [updated, mark] = useState(false)
  const dirty =
    mine &&
    (['house', 'yard', 'tint', 'wear', 'species', 'nick'] as const).some((k) => mine[k] !== signed[k])
  function close() {
    set('')
    choose('')
    reveal(false)
  }
  function helped() {
    if (guide) tell(false)
  }
  function setPage(n: number) {
    flip(n)
    center({ x: 540, y: 0 })
  }
  function arrive(j: number) {
    if (j !== zone) {
      ring()
      world(j)
      write('v-world', String(j))
      position.current = { ...spawn }
      setZoom(1)
      setPage(0)
      toast(t(worlds[j]))
    } else {
      setZoom(1)
      center({ x: 540, y: 0 })
    }
    helped()
    close()
  }
  function visit(h: Home) {
    helped()
    choose(h.id)
    set(h.mine ? 'My house' : 'Meet')
    reveal(false)
  }
  function openMenu(name: string, id?: string) {
    helped()
    if (['Ask a question', 'Letters', 'Focus board'].includes(name)) {
      close()
      open(name, id)
    } else set(name)
  }
  function locate(h: Home) {
    const i = slots.findIndex((u) => u.id === h.id)
    if (i >= 0) {
      flip(Math.floor(i / plots.length))
      const [x, y] = plots[i % plots.length]
      center({ x, y: y - 25 })
    } else center({ x: h.x, y: h.y })
    close()
  }
  function changeSample() {
    write('v-samples', showExamples ? 'no' : 'yes')
    toggle(!showExamples)
    setPage(0)
  }
  function sendHeart(id: string) {
    const next = likes.includes(id) ? likes.filter((v) => v !== id) : [...likes, id]
    if (next.includes(id)) ring()
    write('v-stars', next.join('|'))
    like(next)
  }
  const onlineId = online ? mine?.id : undefined
  useEffect(() => {
    if (!onlineId) return
    let sending = false,
      stop = false
    let prev = '',
      last = 0
    async function pulse() {
      if (document.hidden || sending || stop) return
      const x = Math.round(position.current.x),
        y = Math.round(position.current.y),
        dest = zone + '/' + x + '/' + y
      if (prev === dest && Date.now() - last < 8500) return
      sending = true
      try {
        await request({ action: 'move', id: onlineId, zone, x, y })
        prev = dest
        last = Date.now()
      } catch {
      } finally {
        sending = false
      }
    }
    pulse()
    const timer = setInterval(pulse, 1600)
    document.addEventListener('visibilitychange', pulse)
    return () => {
      stop = true
      clearInterval(timer)
      document.removeEventListener('visibilitychange', pulse)
    }
  }, [onlineId, zone])
  useEffect(() => {
    function esc(e: KeyboardEvent) {
      if (!popup && !reading && e.key === 'Escape') go('world')
    }
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [popup, reading])
  async function publish() {
    const ok = await send({
      action: 'home',
      ...look,
      species: p.species,
      wear: p.wear,
      world: zone,
      zone,
      x: Math.round(position.current.x),
      y: Math.round(position.current.y),
    })
    if (ok) {
      mark(true)
      setPage(0)
    }
  }
  const names = (h: Home) => (
    <div className="row spread wrap">
      <b>{h.mine ? t('My house') : h.nick}</b>
      <small>{h.demo ? t('Demo neighbor') : h.live ? t('In the square') : t('At home')}</small>
    </div>
  )
  function drawer() {
    if (popup === 'Exterior') return <Workshop done={() => set('My house')} />
    if (popup === 'World gates')
      return (
        <div className="stack">
          <div className="gateGrid">
            {worlds.map((w, j) => (
              <button
                key={w}
                className={'card stack center ' + (zone === j ? 'selected' : '')}
                onClick={() => arrive(j)}
              >
                <Gate world={j} />
                <b>{t(w)}</b>
                <small>{zone === j ? t('You are here') : t('Enter')}</small>
              </button>
            ))}
          </div>
          <p>
            {t('Tap the ground to walk. Drag to explore. Use WASD or the arrow keys on a keyboard.')}
          </p>
          <small>
            {t('Select a house or pet to visit. Your home stays in the world where you share it.')}
          </small>
        </div>
      )
    if (popup === 'My house')
      return (
        <div className="stack">
          {showcase(look, p, zone)}
          <div className="row spread">
            <h3>{t(styles[look.house])}</h3>
            <Cash />
          </div>
          <div className="row wrap">
            <button className="btn primary row grow" onClick={() => set('Exterior')}>
              <Paintbrush size={17} />
              {t('Decorate exterior')}
            </button>
            <button className="btn" onClick={() => go('homeRoom')}>
              {t('Room')}
            </button>
            {signed.world === zone ? (
              <button className="btn" onClick={() => locate(signed)}>
                {t('Find house')}
              </button>
            ) : (
              <button className="btn" onClick={() => arrive(signed.world)}>
                {t(worlds[signed.world])}
              </button>
            )}
          </div>
          <div className="stack card">
            <h3>{t('Share my house')}</h3>
            <small>
              {t(
                'People with access can see your nickname, home, pet and position in the game, plus your shared posts and any published focus total. Movement updates while you visit the square.',
              )}
            </small>
            <label>
              {t('Display nickname')}
              <input
                value={nick}
                disabled={busy}
                maxLength={24}
                onChange={(e) => {
                  setNick(e.target.value)
                  mark(false)
                }}
              />
            </label>
            {mine && (
              <small>
                {t('Home world')} · {t(worlds[mine.world])}{' '}
                {dirty ? ' · ' + t('Changes not shared yet') : updated ? ' · ' + t('Updated') : ''}
              </small>
            )}
            <div className="row wrap">
              <button
                className="btn primary grow"
                disabled={!online || !nick.trim() || busy}
                onClick={publish}
              >
                {t(
                  !mine
                    ? 'Share in this world'
                    : zone !== mine.world
                      ? 'Move here and update'
                      : 'Update my house',
                )}
              </button>
              {mine && (
                <button
                  className="btn"
                  disabled={!online || busy}
                  onClick={() => send({ action: 'hideHome' })}
                >
                  {t('Hide my house')}
                </button>
              )}
            </div>
            {!online && (
              <small>
                {t('Sharing needs the connected version. Your design stays on this device.')}
              </small>
            )}
            {mine && (
              <small>
                {t(
                  'Hiding removes your house and live pet. Existing posts and board totals stay until you remove them.',
                )}
              </small>
            )}
          </div>
        </div>
      )
    if (popup === 'Neighbors')
      return (
        <div className="stack">
          <div className="row spread wrap">
            <b>{t(worlds[zone])}</b>
            <button className="chip" aria-pressed={showExamples} onClick={changeSample}>
              {t(showExamples ? 'Hide demo neighbors' : 'Show demo neighbors')}
            </button>
          </div>
          {showExamples && (
            <small>
              {t(
                'Demo neighbors are fictional. Their times and questions are examples, separate from the focus board.',
              )}
            </small>
          )}
          {last > 0 && (
            <div className="row wrap">
              {Array.from({ length: last + 1 }, (_, j) => (
                <button
                  className="chip"
                  onClick={() => {
                    setPage(j)
                    close()
                  }}
                  key={j}
                >
                  {t('District')} {j + 1}
                </button>
              ))}
            </div>
          )}
          {guests
            .filter((v) => v.world !== zone)
            .map((v) => (
              <button key={v.id} className="card row" onClick={() => visit(v)}>
                <Pet size={48} species={v.species} />
                {v.nick} · {t('Visiting')}
              </button>
            ))}
          {slots
            .slice()
            .sort((a, b) => Number(likes.includes(b.id)) - Number(likes.includes(a.id)))
            .map((h) => (
              <button className="card row vRoster" key={h.id} onClick={() => visit(h)}>
                <Pet species={h.species} size={49} accessory={h.wear} />
                {likes.includes(h.id) && <Heart size={17} fill="#ff7a89" />}
                <div className="grow stack">
                  {names(h)}
                  <small>{h.mine ? t('My house') : h.question || h.letter || t(styles[h.house])}</small>
                </div>
                {h.minutes != null && <b>{readable(h.minutes, cn)}</b>}
              </button>
            ))}
        </div>
      )
    if (popup === 'Meet') {
      if (!chosen) return <p>{t('This neighbor has left the square.')}</p>
      const h = chosen,
        q = thread(h.id, 'questions'),
        letter = thread(h.id, 'letters')
      return (
        <div className="stack">
          {showcase(h, h, h.world)}
          {names(h)}
          <div className="row spread wrap">
            <small>
              {t(worlds[h.world])} · {t(styles[h.house])}
            </small>
            {h.minutes != null ? (
              <b className="row">
                <Clock3 size={17} />
                {t('Focus')} · {readable(h.minutes, cn)}
              </b>
            ) : (
              <small>{t('No shared time yet')}</small>
            )}
          </div>
          <div className="row wrap">
            <button className="btn row grow" onClick={() => locate(h)}>
              <MapPin size={17} />
              {t(h.world === zone ? 'Find house' : 'Find pet')}
            </button>
            <button
              className="btn row"
              onClick={() => sendHeart(h.id)}
              aria-pressed={likes.includes(h.id)}
            >
              <Heart size={17} fill={likes.includes(h.id) ? '#ff7a89' : 'none'} />
              {t(likes.includes(h.id) ? 'Saved locally' : 'Save favorite')}
            </button>
          </div>
          {h.demo && <small>{t('This is a demo neighbor. No messages are sent.')}</small>}
          {h.question && (
            <div className="card stack">
              <b className="row">
                <MessageCircleQuestion size={19} />
                {t('Question')}
              </b>
              <p>{h.question}</p>
              {q?.photo === 1 && (
                <img
                  className="vQuestion"
                  src={'/api/square?photo=' + q.id}
                  alt={t('Question photo')}
                />
              )}
              {h.demo ? (
                <>
                  {hint && <p>{h.hint}</p>}
                  <button className="btn" onClick={() => reveal(!hint)}>
                    {t(hint ? 'Hide hint' : 'Show hint')}
                  </button>
                </>
              ) : (
                <button className="btn primary" onClick={() => openMenu('Ask a question', q?.id)}>
                  {t('Read and reply')}
                </button>
              )}
            </div>
          )}
          {h.letter && (
            <div className="card stack">
              <b className="row">
                <Mail size={19} />
                {t('Letters')}
              </b>
              <p>{h.letter}</p>
              {!h.demo && (
                <button className="btn" onClick={() => openMenu('Letters', letter?.id)}>
                  {t('Read and reply')}
                </button>
              )}
            </div>
          )}
          {!h.question && !h.letter && <p>{t('No posts yet. You can be the first.')}</p>}
        </div>
      )
    }
  }
  return (
    <main className={'village w' + zone} aria-label={t('Study Square')}>
      <Explore
        key={zone}
        {...{
          zone,
          people,
          visitors: guests,
          arrive,
          visit,
          position,
          paused: !!popup || reading,
          aim,
          zoom,
          setZoom,
          guide,
          helped,
        }}
      />
      <div className="vHead">
        <div className="vPills">
          <button className="vTile" aria-label={t('Back to town')} onClick={() => go('world')}>
            <Pixel name="home" size={30} />
          </button>
          <button className="vTile vWhere" onClick={() => openMenu('World gates')}>
            <MapPinned size={21} />
            <strong>{t(worlds[zone])}</strong>
            <ChevronDown size={17} />
          </button>
        </div>
        <div className="vPills rightGroup">
          {d.timer && (
            <button className="vTile vTimer" onClick={() => go('focus')}>
              {mmss(Math.ceil(remaining(d.timer) / 1000))}
            </button>
          )}
          <span className="vTile vWallet">
            <Cash />
          </span>
          <button
            aria-label={t('World gates')}
            className="vTile vCompass"
            onClick={() => openMenu('World gates')}
          >
            <Compass size={26} />
          </button>
          <button className="vTile vClose" aria-label={t('Close')} onClick={() => go('world')}>
            <X size={24} />
          </button>
        </div>
      </div>
      <button className="vStatus" onClick={() => openMenu('Neighbors')}>
        <UsersRound size={16} />
        {online
          ? guests.length + 1 + ' ' + t('here')
          : status === 'loading'
            ? t('Connecting…')
            : t('Offline')}
        {showExamples ? ' · 12 ' + t('demo') : ''}
        {last > 0 ? ' · ' + t('District') + ' ' + (part + 1) : ''}
      </button>
      {guide && (
        <button className="vGuide" onClick={helped}>
          <Footprints size={16} />
          {t('Tap to walk · Drag to explore')}
          <X size={14} />
        </button>
      )}
      <nav className="vDock" aria-label={t('Study Square')}>
        {dock.map(([name, Icon], i) => (
          <button
            aria-label={t(name === 'Ask a question' ? 'Questions' : name)}
            className={'dock' + i}
            key={name}
            onClick={() => openMenu(name)}
          >
            <span>
              <Icon size={24} strokeWidth={2.4} />
            </span>
            <b>{t(name === 'Ask a question' ? 'Questions' : name)}</b>
          </button>
        ))}
      </nav>
      {popup && (
        <Panel
          title={popup}
          icon={
            popup === 'Neighbors' || popup === 'Meet'
              ? 'paw'
              : popup === 'World gates'
                ? 'star'
                : 'home'
          }
          onExit={close}
        >
          {drawer()}
        </Panel>
      )}
      {message && !popup && !reading && (
        <div className="toast" role="status">
          {message}
        </div>
      )}
    </main>
  )
}

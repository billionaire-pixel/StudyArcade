import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type MutableRefObject,
  type PointerEvent,
} from 'react'
import { Crosshair, Plus, Minus, Heart, MessageCircleQuestion, Clock3, Home as Hut } from 'lucide-react'
import { t } from '../words'
import { useTown } from '../store'
import Pet from '../Pet'
import { Gate, Cottage, Terrain } from './Paint'
import {
  worlds,
  gates,
  plots,
  width,
  height,
  spawn,
  travel,
  route,
  blocked,
  walkTarget,
  readable,
  type Point,
  type Home,
} from './data'

type Options = {
  zone: number
  people: Home[]
  visitors: Home[]
  arrive: (i: number) => void
  visit: (h: Home) => void
  position: MutableRefObject<Point>
  paused: boolean
  aim: Point
  zoom: number
  setZoom: (v: number) => void
  guide: boolean
  helped: () => void
}
const cap = (v: number, a: number, b: number) => Math.min(Math.max(v, a), b)
const walkKeys: Record<string, number[]> = {
  arrowleft: [-1, 0],
  a: [-1, 0],
  arrowright: [1, 0],
  d: [1, 0],
  arrowup: [0, -1],
  w: [0, -1],
  arrowdown: [0, 1],
  s: [0, 1],
}
export function Explore({
  zone,
  people,
  visitors,
  arrive,
  visit,
  position,
  paused,
  aim,
  zoom,
  setZoom,
  guide,
  helped,
}: Options) {
  const { d, p } = useTown(),
    cn = d.lang === 'zh'
  const host = useRef<HTMLDivElement>(null),
    player = useRef<HTMLButtonElement>(null),
    scene = useRef<HTMLDivElement>(null)
  const [size, resize] = useState({ w: 1280, h: 750 })
  const drag = useRef<{ id: number; start: Point; cam: Point; dragged: boolean; at: number } | null>(
    null,
  )
  const path = useRef<Point[]>([]),
    target = useRef({ ...position.current }),
    camera = useRef({ x: 540, y: 0 }),
    follow = useRef(false)
  const pressed = useRef(new Set<string>())
  const [ping, setPing] = useState<Point | null>(null)
  const { w, h } = size,
    mobile = w < 670,
    room = mobile ? 72 : 0,
    bottom = mobile ? 75 : 0
  const scale = Math.max(
    w / width,
    (h - room - bottom) / height,
    Math.min(Math.max(w / (mobile ? 438 : 650), 0.94), Math.max(0.97, (h - room - bottom) / 382)) *
      zoom,
  )
  const vw = w / scale,
    vh = (h - room - bottom) / scale
  function frame() {
    const cam = camera.current
    cam.x = cap(cam.x, vw / 2, width - vw / 2)
    cam.y = cap(cam.y, vh / 2, height - vh / 2)
    if (scene.current)
      scene.current.style.transform =
        'translate3d(' +
        Math.round(w / 2 - cam.x * scale) +
        'px,' +
        Math.round(room + (vh / 2 - cam.y) * scale) +
        'px,0)'
    if (player.current)
      player.current.style.transform =
        'translate3d(' +
        Math.round(position.current.x * scale) +
        'px,' +
        Math.round(position.current.y * scale) +
        'px,0)'
  }
  useLayoutEffect(() => {
    if (!host.current) return
    const ob = new ResizeObserver(([e]) => {
      const { width: w, height: h } = e.contentRect
      resize({ w, h })
    })
    ob.observe(host.current)
    return () => ob.disconnect()
  }, [])
  useLayoutEffect(() => {
    camera.current = { ...aim }
    follow.current = false
    frame()
  }, [aim])
  useLayoutEffect(() => {
    frame()
  }, [scale, w, h])
  const [moving, setMoving] = useState(false)
  const [wave, greet] = useState(false)
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase()
      if (paused || !walkKeys[k] || e.ctrlKey || e.metaKey || e.altKey) return
      e.preventDefault()
      pressed.current.add(k)
      follow.current = true
      if (guide) helped()
    }
    const release = (e: KeyboardEvent) => {
      pressed.current.delete(e.key.toLowerCase())
    }
    const clear = () => {
      pressed.current.clear()
      path.current = []
      target.current = { ...position.current }
    }
    const keys = pressed.current
    if (paused) {
      clear()
      setMoving(false)
      setPing(null)
      return
    }
    window.addEventListener('keydown', key)
    window.addEventListener('keyup', release)
    window.addEventListener('blur', clear)
    let anim = 0,
      before = performance.now(),
      walking = false
    function update(now: number) {
      const dt = Math.min(0.06, (now - before) / 1000)
      before = now
      const pos = position.current
      if (keys.size) {
        let x = 0,
          y = 0
        for (const k of keys) {
          x += walkKeys[k][0]
          y += walkKeys[k][1]
        }
        path.current = []
        const a = pos.x + x * dt * 115,
          b = pos.y + y * dt * 115
        const u = blocked(a, pos.y, people.length) ? pos.x : a
        target.current = { x: u, y: blocked(u, b, people.length) ? pos.y : b }
      }
      if (path.current.length && Math.hypot(pos.x - target.current.x, pos.y - target.current.y) < 0.15)
        target.current = path.current.shift()!
      const dest = target.current
      const isMoving = Math.hypot(pos.x - dest.x, pos.y - dest.y) > 0.1
      if (walking !== isMoving) {
        walking = isMoving
        setMoving(walking)
        if (!walking) setPing(null)
      }
      if (isMoving) {
        const a = d.motion || keys.size ? travel(pos, dest, dt) : dest
        if (player.current && Math.abs(a.x - pos.x) > 0.02)
          player.current.style.setProperty('--face', a.x < pos.x ? '-1' : '1')
        position.current = a
        if (follow.current) {
          const cam = camera.current
          const edgeX = Math.max(15, vw * 0.31),
            edgeY = Math.max(22, vh * 0.21)
          cam.x = cap(cam.x, a.x - edgeX, a.x + edgeX)
          cam.y = cap(cam.y, a.y - edgeY, a.y + edgeY)
        }
        frame()
      }
      anim = requestAnimationFrame(update)
    }
    setMoving(false)
    anim = requestAnimationFrame(update)
    return () => {
      cancelAnimationFrame(anim)
      keys.clear()
      window.removeEventListener('keydown', key)
      window.removeEventListener('keyup', release)
      window.removeEventListener('blur', clear)
    }
  }, [scale, w, h, paused, d.motion, guide, people.length])
  function down(e: PointerEvent<HTMLDivElement>) {
    if (e.button !== 0 || !e.isPrimary) return
    drag.current = {
      id: e.pointerId,
      start: { x: e.clientX, y: e.clientY },
      cam: { ...camera.current },
      dragged: false,
      at: Date.now(),
    }
  }
  function pan(e: PointerEvent<HTMLDivElement>) {
    const a = drag.current
    if (!a || e.pointerId !== a.id) return
    const x = e.clientX - a.start.x,
      y = e.clientY - a.start.y
    if (!a.dragged && Math.hypot(x, y) < 7) return
    if (!a.dragged) {
      e.currentTarget.setPointerCapture(e.pointerId)
      a.dragged = true
      follow.current = false
      helped()
    }
    camera.current = { x: a.cam.x - x / scale, y: a.cam.y - y / scale }
    frame()
  }
  function up(e: PointerEvent<HTMLDivElement>) {
    const a = drag.current
    if (!a || e.pointerId !== a.id) return
    drag.current = null
    if (a.dragged || (e.target as Element).closest('button')) return
    const rect = scene.current!.getBoundingClientRect()
    const dest = walkTarget((e.clientX - rect.left) / scale, (e.clientY - rect.top) / scale)
    path.current = route(position.current, dest, people.length)
    target.current = path.current.shift() || position.current
    follow.current = true
    setPing(dest)
    helped()
  }
  useEffect(() => {
    if (!ping) return
    const i = setTimeout(() => setPing(null), 2300)
    return () => clearTimeout(i)
  }, [ping])
  useEffect(() => {
    if (!wave) return
    const i = setTimeout(() => greet(false), 2100)
    return () => clearTimeout(i)
  }, [wave])
  const place = (x: number, y: number) => ({ left: Math.round(x * scale), top: Math.round(y * scale) })
  const sizeOfPet = cap(scale * 33, 34, 100)
  const pet = (h: Home, x: number, y: number, i: number, live = false) => {
    const question = h.question
    const explorer = h.demo && [5, 6, 8].includes(i)
    const featured = i === 1 || i === 2
    const right = x > 540
    return (
      <button
        key={'pet' + h.id}
        aria-label={t('Meet') + ' ' + h.nick}
        style={{
          ...place(x, y),
          width: sizeOfPet,
          zIndex: live ? 9 : 5,
          animationDelay: -(i % 6) * 1.3 + 's',
        }}
        className={
          'vpPet ' + (live ? 'realWalk' : explorer ? 'walker wander' + i : h.demo ? 'stroll' : '')
        }
        onClick={() => visit(h)}
      >
        <span className="vpShadow" />
        <Pet species={h.species} accessory={h.wear} size="100%" />
        {live ? (
          <span className="visName">{h.nick}</span>
        ) : question && featured ? (
          <span className={'bubbleTalk ' + (right ? 'flip' : '')}>
            <MessageCircleQuestion size={16} />
            <span>{question}</span>
          </span>
        ) : question ? (
          <span className="qMark">?</span>
        ) : null}
      </button>
    )
  }
  return (
    <>
      <div
        className="playField"
        ref={host}
        onPointerDown={down}
        onPointerMove={pan}
        onPointerUp={up}
        onPointerCancel={() => (drag.current = null)}
      >
        <div
          ref={scene}
          className={'vMap biome' + zone}
          style={{ width: width * scale, height: height * scale }}
        >
          <Terrain world={zone} />
          <div className="vSunset" />
          {gates.map(([x, y], j) => (
            <button
              className={'portalDoor ' + (zone === j ? 'here' : '')}
              style={{ ...place(x, y), width: scale * 72 }}
              key={j}
              onClick={() => arrive(j)}
              aria-label={t('Enter') + ' ' + t(worlds[j])}
            >
              <Gate world={j} />
              <i />
              <span>{t(worlds[j])}</span>
            </button>
          ))}
          {Array.from({ length: 6 }, (_, i) => (
            <i
              key={i}
              className="spritz"
              style={{
                ...place(540 + [-23, -17, -13, 13, 17, 23][i], 207),
                animationDelay: -0.13 * i + 's',
              }}
            />
          ))}
          <i className="spGlow" style={place(540, 161)} />
          {people.map((h, i) => {
            const [x, y] = plots[i]
            const tag = h.mine ? t('My house') : h.nick
            return (
              <button
                key={h.id}
                className={'plotHouse ' + (h.mine ? 'owned' : '')}
                style={{ ...place(x, y), width: scale * 120 }}
                onClick={() => visit(h)}
                aria-label={tag + ' · ' + t('Exterior')}
              >
                <Cottage {...h} />
                <span className="homeLabel">
                  {h.mine ? (
                    <Hut size={15} />
                  ) : h.demo ? (
                    <i>{t('Demo')}</i>
                  ) : h.live ? (
                    <span className="liveSpot" />
                  ) : null}
                  <b>{tag}</b>
                  {h.minutes != null && h.minutes > 0 && !h.mine ? (
                    <em>
                      <Clock3 size={12} />
                      {readable(h.minutes, cn)}
                    </em>
                  ) : null}
                </span>
              </button>
            )
          })}
          {people.map((h, i) => {
            if (h.mine || h.live) return null
            const [x, y] = plots[i]
            if (h.demo && i === 5) return pet(h, 446, 222, i)
            if (h.demo && i === 6) return pet(h, 629, 279, i)
            if (h.demo && i === 8) return pet(h, 502, 356, i)
            const dx = i < 4 ? (x > 540 ? -70 : 70) : i % 2 === 0 ? -65 : 65
            return pet(h, x + dx, y + (i === 1 ? 43 : i === 2 ? 12 : i > 7 ? 17 : 25), i)
          })}
          {visitors.map((h, i) => {
            const nearby = Math.abs(h.x - 540) < 35 && Math.abs(h.y - 274) < 29
            return pet(
              h,
              nearby ? 540 + (i % 2 === 0 ? 1 : -1) * (43 + (Math.floor(i / 2) % 3) * 38) : h.x,
              nearby ? 284 + Math.floor(i / 6) * 36 : h.y,
              i,
              true,
            )
          })}
          {ping && <span className="tapMark" style={place(ping.x, ping.y)} />}
          <button
            className={'playerPet ' + (moving ? 'moving' : '')}
            ref={player}
            style={{ width: sizeOfPet * 1.26 }}
            aria-label={t('Wave')}
            onClick={() => greet(true)}
          >
            <span className="vpShadow" />
            <span className="youPet">
              <Pet
                species={p.species}
                accessory={p.wear}
                size="100%"
                action={wave ? 'happy' : 'idle'}
              />
            </span>
            <b className="youName">
              {p.name} · {t('You')}
            </b>
            {wave && (
              <span className="vHeart">
                <Heart fill="#ff6e89" stroke="#762e41" />
              </span>
            )}
          </button>
        </div>
        <div aria-hidden className="weather">
          {Array.from({ length: 34 }, (_, i) => (
            <i
              key={i}
              style={{
                left: ((i * 31.7) % 100) + '%',
                animationDelay: -(i % 11) + '.' + (i % 9) + 's',
                animationDuration: 7 + (i % 6) + 's',
              }}
            />
          ))}
        </div>
      </div>
      <div className="vZoom">
        <button
          className="vTile"
          aria-label={t('Zoom in')}
          disabled={zoom >= 1.76}
          onClick={() => {
            camera.current.y = Math.max(vh * 0.38, camera.current.y)
            setZoom(Math.min(1.8, zoom + 0.23))
            helped()
          }}
        >
          <Plus />
        </button>
        <button
          className="vTile"
          aria-label={t('Find my pet')}
          onClick={() => {
            camera.current = { ...position.current }
            frame()
            follow.current = true
            helped()
          }}
        >
          <Crosshair />
        </button>
        <button
          className="vTile"
          aria-label={t('Zoom out')}
          disabled={zoom <= 0.6 || scale <= Math.max(w / width, (h - room - bottom) / height)}
          onClick={() => {
            setZoom(Math.max(0.56, zoom - 0.23))
            helped()
          }}
        >
          <Minus />
        </button>
      </div>
    </>
  )
}

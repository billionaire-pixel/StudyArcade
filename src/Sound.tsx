import { useState, useEffect, useRef } from 'react'
import { useTown, change, audio } from './store'
import { tracks, scenes, pickNext, perform } from './music'
import { t } from './words'
import { Music, SkipForward, Play, Square } from 'lucide-react'

let preview = false,
  seed = 0,
  track = Math.floor(Math.random() * tracks.length)
const listeners = new Set<() => void>()
function refreshMusic() {
  listeners.forEach((f) => f())
}
function useMusic() {
  const [, rerender] = useState(0)
  useEffect(() => {
    const update = () => rerender((n) => n + 1)
    listeners.add(update)
    return () => {
      listeners.delete(update)
    }
  }, [])
}
function next() {
  track = pickNext(track)
  seed++
  refreshMusic()
}
export function MusicEngine() {
  useMusic()
  const { d, screen } = useTown()
  const playing = !!(d.timer?.kind === 'focus' && d.timer.end)
  const engine = useRef<ReturnType<typeof perform>>(null)
  useEffect(() => {
    if (screen !== 'focus' || d.timer) {
      preview = false
      refreshMusic()
    }
  }, [screen, d.timer?.id])
  const enabled =
    d.sound && d.ambience !== 'Off' && (playing || (!d.timer && screen === 'focus' && preview))
  useEffect(() => {
    if (!enabled) return
    const c = audio()
    if (!c) return
    const id =
      d.ambience === 'Random music'
        ? track
        : d.ambience === 'Café'
          ? 3
          : Math.max(0, tracks.indexOf(d.ambience))
    const handle = perform(c, d.ambience, id, d.volume, (n) => {
      track = n
      refreshMusic()
    })
    engine.current = handle
    return () => {
      handle.stop()
      engine.current = null
    }
  }, [enabled, d.ambience, seed])
  useEffect(() => {
    engine.current?.volume(d.volume)
  }, [d.volume])
  return null
}
export function Sound() {
  const { d } = useTown()
  useMusic()
  const random = d.ambience === 'Random music'
  const playing = d.timer ? !!d.timer.end : preview
  return (
    <div className="card stack soundBox">
      <div className="row">
        <Music size={19} />
        <b>{t('Study audio')}</b>
      </div>
      <div className="row">
        <select
          className="grow"
          aria-label={t('Study audio')}
          value={d.ambience}
          onChange={(e) => {
            audio()
            preview = !d.timer && e.target.value !== 'Off'
            if (e.target.value === 'Random music') next()
            change((x) => {
              x.ambience = e.target.value
              x.sound = true
            })
          }}
        >
          {scenes.map((m) => (
            <option key={m} value={m}>
              {t(m)}
            </option>
          ))}
        </select>
        {!d.timer && d.ambience !== 'Off' && (
          <button
            className="btn row"
            onClick={() => {
              audio()
              preview = !preview || !d.sound
              if (preview && !d.sound)
                change((x) => {
                  x.sound = true
                })
              refreshMusic()
            }}
          >
            {playing && d.sound ? <Square size={16} /> : <Play size={16} />}
            {t(playing && d.sound ? 'Stop' : 'Preview')}
          </button>
        )}
      </div>
      {random && (
        <div className="row spread">
          <span>♫ {t(tracks[track])}</span>
          <button
            className="chip row"
            onClick={() => {
              audio()
              if (!d.timer) preview = true
              next()
            }}
          >
            <SkipForward size={16} />
            {t('Next track')}
          </button>
        </div>
      )}
      {d.ambience !== 'Off' && (
        <div className="row">
          <small>{t('Volume')}</small>
          <input
            type="range"
            aria-label={t('Volume')}
            value={d.volume}
            className="grow"
            min="0"
            max="1"
            step=".01"
            onChange={(e) =>
              change((x) => {
                x.volume = +e.target.value
              })
            }
          />
          <small>{Math.round(d.volume * 100)}%</small>
        </div>
      )}
    </div>
  )
}

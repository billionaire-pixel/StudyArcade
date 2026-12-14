import { useSyncExternalStore } from 'react'
import { initial, type Save, finishTimer, remaining, day } from './domain.ts'
import { prefix } from './local.ts'
const key = 'studyarcade-v1'
const subs = new Set<() => void>()
const memory = new Map<string, string>()
let storageOK = true
export function read(k: string) {
  k = prefix + k
  try {
    return storageOK ? localStorage.getItem(k) : memory.get(k)
  } catch {
    storageOK = false
    return memory.get(k)
  }
}
export function write(k: string, v: string) {
  k = prefix + k
  memory.set(k, v)
  try {
    if (storageOK) localStorage.setItem(k, v)
  } catch {
    storageOK = false
  }
}
function retrieve(): Save {
  try {
    const raw = JSON.parse(read(key) || 'null')
    if (valid(raw)) {
      if (raw.lang === 'ms') raw.lang = 'en'
      return raw
    }
  } catch {}
  return initial()
}
import { valid } from './profile.ts'
export { valid }
let save = retrieve()
let screen = 'world',
  previous = 'world',
  message = '',
  tid: number,
  now = Date.now(),
  stamp = 0,
  revision = 0
const notify = () => {
  revision++
  subs.forEach((f) => f())
}
export function toast(s: string) {
  message = s
  clearTimeout(tid)
  tid = window.setTimeout(() => {
    message = ''
    notify()
  }, 2700)
  notify()
}
export const current = () => save
export function change(fn: (d: Save) => unknown) {
  const latest = retrieve()
  const d = structuredClone(latest.rev > save.rev ? latest : save)
  const result = fn(d)
  if (result === false) return
  d.rev++
  save = d
  write(key, JSON.stringify(save))
  notify()
}
export function go(to: string, back?: string) {
  previous = back || 'world'
  screen = to
  stamp++
  notify()
}
export function close() {
  go(previous)
}
export function getScreen() {
  return screen
}
export function settle() {
  now = Date.now()
  let t = save.timer
  if (!t || remaining(t, now) > 0 || !t.end) return
  const id = t.id
  const work = () => {
    change((d) => {
      if (d.timer?.id !== id || !finishTimer(d, Date.now())) return false
    })
    if (save.notice?.id === id) {
      ring(true)
      go('finished')
    }
  }
  if (navigator.locks) void navigator.locks.request('sa-clock', work)
  else work()
}
export function startClock() {
  if (save.notice) screen = 'finished'
  setInterval(() => {
    now = Date.now()
    if (save.timer) {
      settle()
      notify()
    }
  }, 500)
  document.addEventListener('visibilitychange', settle)
  window.addEventListener('storage', (e) => {
    if (e.key === prefix + key) {
      save = retrieve()
      if (save.notice) go('finished')
      else if (screen === 'finished') go('world')
      notify()
    }
  })
}
export function useTown() {
  useSyncExternalStore(
    (fn) => {
      subs.add(fn)
      return () => {
        subs.delete(fn)
      }
    },
    () => revision,
    () => revision,
  )
  return { d: save, p: save.pets[save.active], screen, previous, message, stamp, storageOK, now }
}
let ctx: AudioContext | undefined
export function audio() {
  if (!window.AudioContext) return
  ctx ??= new AudioContext()
  if (ctx.state === 'suspended') void ctx.resume()
  return ctx
}
export function ring(bonus = false) {
  if (!save.sound) return
  const ac = audio()
  if (!ac) return
  const t = ac.currentTime
  ;(bonus ? [523, 659, 784, 1046] : [660, 880]).forEach((hz, i) => {
    const o = ac.createOscillator(),
      g = ac.createGain(),
      s = t + i * (bonus ? 0.1 : 0.045)
    o.type = 'sine'
    o.frequency.value = hz
    g.gain.setValueAtTime(0.021, s)
    g.gain.exponentialRampToValueAtTime(0.0001, s + (bonus ? 0.36 : 0.12))
    o.connect(g).connect(ac.destination)
    o.start(s)
    o.stop(s + 0.4)
  })
}

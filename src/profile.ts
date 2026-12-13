import { initial, pets, type Save } from './domain.ts'

// Validate the shape before replacing the active profile. Exports are portable user data.
const dict = (v: any) =>
  !!v &&
  typeof v === 'object' &&
  !Array.isArray(v) &&
  !['__proto__', 'constructor', 'prototype'].some((k) => Object.hasOwn(v, k))
const number = (n: any, max = Number.MAX_SAFE_INTEGER, min = 0) =>
  Number.isSafeInteger(n) && n >= min && n <= max
const text = (s: any) => typeof s === 'string'
const bool = (v: any) => typeof v === 'boolean'
const kind = (s: any) => s === 'focus' || s === 'break'
const mapOf = (m: any, fn: (value: any) => boolean) => dict(m) && Object.values(m).every((v) => fn(v))
const strings = (a: any) => Array.isArray(a) && a.every(text)
export function valid(raw: any): raw is Save {
  if (
    !dict(raw) ||
    raw.version !== 1 ||
    !number(raw.rev) ||
    !number(raw.coins) ||
    !number(raw.active, 5) ||
    !number(raw.harvest) ||
    !number(raw.earnings, 15)
  )
    return false
  if (
    !Object.entries(initial()).every(
      ([k, v]) =>
        Object.hasOwn(raw, k) && (v === null || (typeof raw[k] === typeof v && raw[k] != null)),
    )
  )
    return false
  if (
    !Array.isArray(raw.pets) ||
    raw.pets.length !== 6 ||
    !raw.pets.every(
      (p: any, i: number) =>
        dict(p) &&
        text(p.name) &&
        p.name.trim() &&
        p.species === pets[i] &&
        text(p.wear) &&
        number(p.xp) &&
        bool(p.adopted) &&
        [p.hygiene, p.fullness, p.joy, p.energy].every((n) => number(n, 100)),
    )
  )
    return false
  if (
    !raw.pets[raw.active].adopted ||
    !['en', 'zh', 'ms'].includes(raw.lang) ||
    !['day', 'night'].includes(raw.theme)
  )
    return false
  if (
    !number(raw.minutes, 180, 1) ||
    !number(raw.rest, 180, 1) ||
    !number(raw.goal, 720, 1) ||
    !Number.isFinite(raw.volume) ||
    raw.volume < 0 ||
    raw.volume > 1
  )
    return false
  if (
    !Array.isArray(raw.tasks) ||
    !raw.tasks.every(
      (a: any) =>
        dict(a) &&
        [a.id, a.title, a.subject, a.kind, a.due, a.note].every(text) &&
        bool(a.paid) &&
        bool(a.done) &&
        number(a.priority, 3, 1) &&
        number(a.minutes, 1440, 1) &&
        number(a.progress),
    )
  )
    return false
  if (
    !Array.isArray(raw.sessions) ||
    !raw.sessions.every(
      (a: any) =>
        dict(a) &&
        kind(a.kind) &&
        [a.title, a.id, a.task, a.subject].every(text) &&
        number(a.at) &&
        number(a.seconds),
    )
  )
    return false
  if (
    !Array.isArray(raw.plots) ||
    raw.plots.length !== 3 ||
    !raw.plots.every(
      (p: any) => p === null || (dict(p) && ['carrot', 'berry'].includes(p.seed) && number(p.ready)),
    )
  )
    return false
  if (
    ![raw.accessories, raw.seen, raw.outfits].every(strings) ||
    !mapOf(raw.paid, bool) ||
    !mapOf(raw.records, (x) => dict(x) && [x.best, x.plays, x.seconds].every((v) => number(v)))
  )
    return false
  if (
    !mapOf(raw.decor, (n) => number(n, 3, -1)) ||
    ![raw.inventory, raw.found].every((m) => mapOf(m, (n) => number(n)))
  )
    return false
  const t = raw.timer,
    b = raw.notice
  if (
    t !== null &&
    (!dict(t) ||
      !kind(t.kind) ||
      !text(t.id) ||
      raw.paid[t.id] ||
      !text(t.task) ||
      !number(t.pet, 5) ||
      !number(t.total, Number.MAX_SAFE_INTEGER, 1) ||
      !number(t.left, t.total) ||
      !number(t.end))
  )
    return false
  return (
    b === null ||
    (!t &&
      dict(b) &&
      kind(b.kind) &&
      text(b.id) &&
      number(b.xp) &&
      number(b.coins) &&
      (b.pet === undefined || number(b.pet, 5)))
  )
}

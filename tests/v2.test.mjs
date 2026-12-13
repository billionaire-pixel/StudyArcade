import test from 'node:test'
import assert from 'node:assert/strict'
import { DatabaseSync } from 'node:sqlite'
import { readFileSync, readdirSync } from 'node:fs'
import { themeAt, wrapped, initial, games, items } from '../src/domain.ts'
import { valid } from '../src/profile.ts'
import { pickNext, notes, tracks } from '../src/music.ts'
import { parsePairs, mathPack, makeGrid, battle, packs } from '../src/games/studyPack.ts'
import worker from '../worker/index.mjs'
import { phrases } from '../src/words.ts'
test('the local day switches at 07:00 and 19:00', () => {
  assert.deepEqual([0, 6, 7, 12, 18, 19, 23].map(themeAt), [
    'night',
    'night',
    'day',
    'day',
    'day',
    'night',
    'night',
  ])
})
test('cross an edge in either direction while preserving the other coordinate', () => {
  for (let i = 0; i < 10; i++) {
    assert.equal(wrapped(i * 10 + 9, 1, 0), i * 10)
    assert.equal(wrapped(i * 10, -1, 0), i * 10 + 9)
    assert.equal(wrapped(i, 0, -1), 90 + i)
    assert.equal(wrapped(i + 90, 0, 1), i)
  }
})
test('non-repeating music transitions and bounded note parameters', () => {
  for (let i = 0; i < tracks.length; i++) {
    for (let r of [0, 0.2, 0.77, 0.999999]) assert.notEqual(pickNext(i, r), i)
    for (let bar = 0; bar < 24; bar++)
      for (let [o, n, d, g] of notes(i, bar))
        assert.ok(o >= 0 && o < 4 && n > 25 && n < 95 && g > 0 && g < 0.2 && d > 0)
  }
})
test('legacy save data, including fish and older language values, validates', () => {
  let data = initial()
  data.lang = 'ms'
  data.found['Sun koi'] = 1
  assert.ok(valid(JSON.parse(JSON.stringify(data))))
})
test('Mandarin catalogue includes activities, store, learning pack and instructions', () => {
  const keys = [
    ...games.flatMap((g) => [g[0], g[4]]),
    ...items.flatMap((a) => [a[1], a[2]]),
    ...Object.values(packs).flat(2),
    ...tracks,
  ]
  for (const k of keys) assert.match(phrases[k] || '', /[\u3400-\u9fff]/, k)
})
test('personalized question packs reject incomplete pairs and duplicates', () => {
  const a = parsePairs(
    'First:one\nSecond：two\nFirst=fake\nThird=three\nFourth\tfour\nNo definition\nNext:three',
  )
  assert.equal(a.length, 4)
  for (const q of battle(a, true)) {
    assert.equal(q.options.length, 4)
    assert.ok(q.options.includes(q.answer))
    assert.equal(new Set(q.options).size, 4)
  }
  assert.deepEqual(parsePairs('  '), [])
})
test('university math packs have distinct answers with explanations', () => {
  for (let n = 0; n < 25; n++)
    for (const level of [0, 1, 2]) {
      const qs = mathPack(level, n % 2 === 0)
      assert.equal(qs.length, 5)
      for (const q of qs) {
        assert.equal(q.options.length, 4)
        assert.equal(new Set(q.options).size, 4)
        assert.ok(q.options.includes(q.answer))
        assert.ok(q.explanation.endsWith(q.answer))
      }
    }
})
test('every word has a legal path and survives overlapping placements', () => {
  for (let n = 0; n < 50; n++)
    for (const hard of [true, false])
      for (const list of [
        ...Object.values(packs),
        parsePairs('代数：计算\n学习：读书\n微积分：求导'),
      ]) {
        const g = makeGrid(list, hard)
        assert.ok(g.targets.length >= 2)
        for (let v of g.targets) {
          assert.equal(v.path.map((i) => g.cells[i]).join(''), v.word)
          assert.ok(v.path.every((k) => k >= 0 && k < g.cells.length))
        }
      }
})
function classroom() {
  const db = new DatabaseSync(':memory:')
  for (const f of readdirSync('drizzle')
    .filter((a) => a.endsWith('.sql'))
    .sort())
    db.exec(readFileSync('drizzle/' + f, 'utf8'))
  const objects = new Map()
  const env = {
    DB: {
      prepare(sql) {
        const q = db.prepare(sql)
        return {
          bind: (...a) => ({
            first: async () => q.get(...a),
            all: async () => ({ results: q.all(...a) }),
            run: async () => ({ meta: q.run(...a) }),
          }),
        }
      },
      batch: async (queries) => Promise.all(queries.map((q) => q.all())),
    },
    BUCKET: {
      put: async (k, v) => objects.set(k, v),
      get: async (k) => ({ body: objects.get(k) }),
      delete: async (k) => objects.delete(k),
    },
  }
  return (user, body, params = '', origin = 'https://class.test') =>
    worker.fetch(
      new Request('https://class.test/api/square' + params, {
        method: body ? 'POST' : 'GET',
        headers: { 'content-type': 'application/json', origin, 'oai-authenticated-user-id': user },
        body: body ? JSON.stringify(body) : undefined,
      }),
      env,
    )
}
test('only authenticated visitors can read or post to the square', async () => {
  const client = classroom()
  assert.equal((await client('')).status, 401)
  assert.equal(
    (await client('A', { action: 'post', body: 'test' }, '', 'https://other.test')).status,
    403,
  )
  assert.equal(
    (await client('A', { action: 'post', nick: 'One', body: '  ', lane: 'letters' })).status,
    400,
  )
})
test('two accounts can share, update and withdraw one ranking per person', async () => {
  const client = classroom()
  for (let [who, n] of [
    ['a', 44],
    ['b', 51],
    ['a', 60],
  ])
    assert.ok((await client(who, { action: 'share', nick: 'user', minutes: n })).ok)
  const r = await (await client('b')).json()
  assert.deepEqual(
    r.ranking.map((x) => x.minutes),
    [60, 51],
  )
  assert.equal(r.ranking[1].mine, 1)
  assert.ok(!('owner' in r.ranking[1]))
  await client('b', { action: 'withdraw' })
  assert.equal((await (await client('b')).json()).ranking.length, 1)
})
test('letters and threaded replies preserve ownership and deletion semantics', async () => {
  const client = classroom()
  assert.equal(
    (await client('A', { action: 'post', nick: 'One', lane: 'letters', body: '今日复习' })).status,
    201,
  )
  const {
    notes: [post],
  } = await (await client('B')).json()
  assert.equal(post.mine, 0)
  assert.equal(post.body, '今日复习')
  assert.equal(
    (await client('B', { action: 'post', nick: 'Two', parent: post.id, body: '加油' })).status,
    201,
  )
  assert.equal((await client('B', { action: 'remove', id: post.id })).status, 403)
  assert.equal((await (await client('A')).json()).notes.length, 2)
  await client('A', { action: 'remove', id: post.id })
  assert.equal((await (await client('B')).json()).notes.length, 0)
})
test('question attachments require JPEG, are restricted, and removed with their post', async () => {
  const client = classroom()
  const image = Buffer.from([255, 216, 255, ...Array(120).fill(2), 255, 217])
  const data = {
    action: 'post',
    nick: 'One',
    lane: 'questions',
    body: 'Help with this step',
    photo: 'data:image/jpeg;base64,' + image.toString('base64'),
  }
  assert.equal((await client('A', { ...data, photo: 'data:text/html,bad' })).status, 400)
  assert.equal((await client('A', data)).status, 201)
  const {
    notes: [post],
  } = await (await client('B')).json()
  const query = '?photo=' + post.id
  assert.equal((await client('', null, query)).status, 401)
  assert.deepEqual(Buffer.from(await (await client('B', null, query)).arrayBuffer()), image)
  await client('A', { action: 'remove', id: post.id })
  assert.equal((await client('B', null, query)).status, 404)
})
import { fishList, dishes, speciesDiscovered } from '../src/collections.ts'
test('discovered fish and café records have translated details and distinct counters', () => {
  const found = { 'Silver carp': 1, Carrots: 4, Berries: 7, 'Berry tart': 3, 'Herb pie': 1 }
  assert.equal(speciesDiscovered(found), 1)
  for (const [name, rarity, , , detail] of fishList)
    for (const key of [name, rarity, detail]) assert.match(phrases[key], /[\u3400-\u9fff]/)
  for (const [name, ingredients, method] of dishes)
    for (const key of [name, ...ingredients, method]) assert.match(phrases[key], /[\u3400-\u9fff]/)
})

import {
  examples,
  exterior,
  starter,
  prices,
  totalPrice,
  decorate,
  walkTarget,
  route,
  spawn,
  blocked,
  travel,
  plots,
} from '../src/village/data.ts'
test('legacy profiles have free starter homes and upgrades survive save and restore', () => {
  const d = initial()
  assert.deepEqual(exterior(d), starter)
  const style = { house: 1, tint: 0, yard: 1 }
  assert.equal(totalPrice(d, style), 90)
  assert.ok(decorate(d, style))
  assert.equal(d.coins, 10)
  const next = JSON.parse(JSON.stringify(d))
  assert.equal(valid(next), true)
  assert.deepEqual(exterior(next), style)
  assert.equal(totalPrice(next, { ...style, house: 2 }), 130)
  assert.equal(totalPrice(next, starter), 0)
  assert.ok(decorate(next, starter))
  assert.ok(decorate(next, style))
  assert.equal(next.coins, 10)
})
test('design previews and invalid or unaffordable combinations never charge coins', () => {
  const d = initial(),
    raw = JSON.stringify(d)
  assert.deepEqual(prices(d, { house: 2, tint: 2, yard: 3 }), [195, 20, 80])
  for (const v of [
    { house: 2, tint: 2, yard: 3 },
    { house: -1, tint: 0, yard: 0 },
    { house: 0, tint: 7, yard: 0 },
    { house: 1, tint: 0, yard: -3 },
  ]) {
    assert.equal(decorate(d, v), false)
    assert.equal(JSON.stringify(d), raw)
  }
  d.coins = 1000
  assert.ok(decorate(d, { house: 4, tint: 3, yard: 3 }))
  assert.equal(d.coins, 95)
  for (const house of [0, 1, 2, 3, 4]) assert.equal(totalPrice(d, { house, tint: 3, yard: 3 }), 0)
})
test('each world has 12 unique labeled examples with matching bilingual profiles', () => {
  const ids = new Set()
  for (let i = 0; i < 4; i++) {
    const cn = examples(i, true),
      en = examples(i, false)
    assert.equal(cn.length, 12)
    for (let j = 0; j < 12; j++) {
      const n = cn[j]
      assert.equal(n.id, en[j].id)
      assert.ok(n.demo && n.live === 0 && n.minutes > 0 && n.question && n.hint && n.letter)
      assert.match(n.question, /[\u3400-\u9fff]/)
      assert.notEqual(n.nick, en[j].nick)
      ids.add(n.id)
    }
  }
  assert.equal(ids.size, 48)
})
test('tap-to-walk respects the fountain, doorsteps and island boundaries', () => {
  assert.equal(blocked(540, 210), true)
  assert.equal(blocked(0, 0), true)
  const steps = route(spawn, { x: 540, y: 120 })
  assert.ok(steps.length >= 2)
  let point = spawn
  for (const to of steps) {
    for (let i = 0; i < 1000 && Math.hypot(point.x - to.x, point.y - to.y) > 0.01; i++) {
      point = travel(point, to, 0.02)
      assert.equal(blocked(point.x, point.y), false)
    }
  }
  assert.ok(Math.abs(point.y - 120) < 0.1)
  for (const [x, y] of plots) assert.ok(!blocked(...Object.values(walkTarget(x, y))))
})
const property = {
  action: 'home',
  nick: 'Petal',
  species: 'Cat',
  wear: 'flower',
  world: 0,
  zone: 0,
  x: 540,
  y: 274,
  house: 1,
  tint: 2,
  yard: 1,
}
test('published homes connect a post and optional ranking by private identity even for identical names', async () => {
  const client = classroom()
  await client('first-user', { action: 'post', lane: 'questions', body: 'Help with LP', nick: 'Petal' })
  await client('second-user', { action: 'share', nick: 'Petal', minutes: 65 })
  assert.equal((await client('first-user', property)).status, 200)
  assert.equal((await client('second-user', { ...property, species: 'Dog' })).status, 200)
  const data = await (await client('second-user')).json()
  assert.equal(data.homes.length, 2)
  assert.ok(!JSON.stringify(data).includes('first-user'))
  const a = data.homes.find((h) => h.mine === 0),
    b = data.homes.find((h) => h.mine === 1)
  assert.equal(a.minutes, null)
  assert.equal(b.minutes, 65)
  assert.equal(data.notes[0].home, a.id)
  assert.notEqual(data.notes[0].home, b.id)
  assert.equal(a.live, 1)
  assert.equal(
    (await client('second-user', { action: 'move', id: a.id, x: 17, y: 17, zone: 2 })).status,
    404,
  )
  assert.equal(
    (await client('first-user', { action: 'move', id: a.id, x: 410, y: 240, zone: 2 })).status,
    200,
  )
  const room = await (await client('second-user', null, '?village=1')).json()
  assert.deepEqual(Object.keys(room), ['homes'])
  const pet = room.homes.find((h) => h.id === a.id)
  assert.deepEqual([pet.x, pet.y, pet.zone, pet.world], [410, 240, 2, 0])
  await client('first-user', { ...property, house: 4, world: 2, zone: 2 })
  const update = await (await client('second-user')).json()
  assert.equal(update.homes.length, 2)
  assert.equal(update.homes.find((h) => h.id === a.id).house, 4)
  assert.equal(update.notes[0].home, a.id)
  await client('first-user', { action: 'hideHome' })
  const hidden = await (await client('second-user')).json()
  assert.equal(hidden.homes.length, 1)
  assert.equal(hidden.notes[0].home, null)
  assert.equal(hidden.ranking[0].minutes, 65)
  assert.equal(
    (await client('first-user', { action: 'move', id: a.id, x: 100, y: 300, zone: 2 })).status,
    404,
  )
})
test('private village rejects unknown pets, invalid layouts and unauthorized writes', async () => {
  const client = classroom()
  for (const item of [
    { house: 8 },
    { tint: -3 },
    { world: 6 },
    { x: -1 },
    { y: 1.5 },
    { zone: 404 },
    { wear: 'scarf' },
    { nick: '   ' },
    { species: 'fake' },
  ])
    assert.equal((await client('a', { ...property, ...item })).status, 400)
  assert.equal((await client('', property)).status, 401)
  assert.equal((await client('a', property, '', 'https://other.test')).status, 403)
  assert.equal((await (await client('a')).json()).homes.length, 0)
})

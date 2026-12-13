import test from 'node:test'
import assert from 'node:assert/strict'
import {
  day,
  dateAfter,
  games,
  initial,
  uid,
  award,
  finishTimer,
  newTimer,
  pause,
  remaining,
  buy,
  toggleTask,
  recommendations,
  focusMinutes,
} from '../src/domain.ts'
import { randomBoard, slideLine, neighbor, moveBoard } from '../src/games/puzzle.ts'
import { solvePlan } from '../src/plan.ts'
const at = Date.now()
const task = (minutes, due, priority) => ({
  id: uid(),
  title: 'Revise',
  subject: 'Maths',
  minutes,
  due,
  priority,
  progress: 0,
  paid: false,
  kind: 'Assignment',
  done: false,
  note: 'Find pivot',
})
test('background focus expiry and reload settle once', () => {
  const d = initial()
  d.selected = 'a'
  d.timer = newTimer(d, 'focus', 25, at)
  assert.equal(finishTimer(d, at + 1499999), false)
  const copy = JSON.parse(JSON.stringify(d))
  assert.ok(finishTimer(copy, at + 2000000))
  assert.equal(copy.coins, 150)
  assert.equal(copy.pets[0].xp, 25)
  assert.equal(finishTimer(copy, at + 2500000), false)
  assert.equal(copy.sessions.length, 1)
  assert.equal(copy.sessions[0].at, at + 1500000)
})
test('pause, long delay, resume, active pet and 50-minute payout', () => {
  const d = initial()
  d.timer = newTimer(d, 'focus', 50, at)
  pause(d.timer, at + 5000)
  assert.equal(remaining(d.timer, at + 6000000), 2995000)
  d.active = 1
  pause(d.timer, at + 6000000)
  finishTimer(d, at + 9000000)
  assert.equal(d.pets[0].xp, 50)
  assert.equal(d.coins, 200)
})
test('task stays associated with the session and cannot be farmed', () => {
  const d = initial()
  const a = task(60, day(), 3)
  d.tasks.push(a)
  d.selected = a.id
  d.timer = newTimer(d, 'focus', 1, at)
  finishTimer(d, at + 60000)
  assert.equal(a.progress, 1)
  assert.equal(d.sessions[0].task, d.selected)
  assert.equal(toggleTask(d, a.id), 80)
  toggleTask(d, a.id)
  assert.equal(toggleTask(d, a.id), 0)
  assert.equal(d.coins, 182)
})
test('retries, unique gear, insufficient funds', () => {
  const d = initial()
  assert.equal(buy(d, 'crown'), false)
  assert.equal(buy(d, 'flower'), true)
  assert.equal(buy(d, 'flower'), false)
  assert.equal(d.coins, 65)
  assert.equal(award(d, 'run1', 'Cozy Fishing', 10, 20), 4)
  assert.equal(award(d, 'run1', 'Cozy Fishing', 10, 20), null)
  assert.equal(d.records['Cozy Fishing'].plays, 1)
})
test('break time, early exit, zero payout', () => {
  const d = initial()
  d.timer = newTimer(d, 'break', 5, at)
  finishTimer(d, at + 17000, true)
  assert.equal(d.coins, 100)
  assert.equal(d.sessions[0].seconds, 17)
})
test('cap game currency and refill through studying', () => {
  const d = initial()
  for (let i = 0; i < 20; i++) award(d, uid(), 'A', i, 2)
  assert.equal(d.coins, 115)
  assert.equal(d.earnings, 15)
  d.timer = newTimer(d, 'focus', 25, at)
  finishTimer(d, at + 1500000)
  assert.equal(d.earnings, 0)
})
test('daily goal bonus only once', () => {
  const d = initial()
  d.goal = 1
  const noon = new Date().setHours(12, 0, 0, 0)
  for (let j = 0; j < 3; j++) {
    d.timer = newTimer(d, 'focus', 1, noon + j * 60000)
    finishTimer(d, noon + (j + 1) * 60000)
  }
  assert.equal(d.pets[0].xp, 13)
  assert.equal(focusMinutes(d, day(noon)), 3)
})
test('all moods fit all break lengths and return unique games', () => {
  assert.equal(games.length, 15)
  for (let m = -1; m <= 5; m++)
    for (const n of [1, 3, 5, 10, 17]) {
      const r = recommendations(m, n)
      assert.equal(new Set(r).size, 3)
      assert.ok(r.every((i) => games[i][3] <= n))
    }
})
test('merge tiles once and reject a duplicate move', () => {
  assert.deepEqual(slideLine([2, 2, 2, 2]), { out: [4, 4, 0, 0], score: 8 })
  assert.deepEqual(slideLine([2, 2, 4, 0]).out, [4, 4, 0, 0])
  assert.equal(moveBoard([2, ...Array(15).fill(0)], 3).moved, false)
})
test('sliding boards are valid permutations and do not wrap rows', () => {
  for (const n of [2, 3, 4])
    for (let i = 0; i < 40; i++) {
      const arr = randomBoard(n)
      assert.equal(new Set(arr).size, n * n)
      assert.ok(arr.some((v, j) => j !== v))
      assert.equal(neighbor(n, n - 1, n), false)
    }
})
test('LP optimizer returns all three planned what-if scores', () => {
  const tasks = [task(60, day(), 3), task(80, dateAfter(1), 2)]
  for (const [d1, d2, answer] of [
    [50, 60, 270],
    [70, 60, 320],
    [50, 80, 310],
    [0, 0, 0],
  ]) {
    const plan = solvePlan(tasks, d1, d2)
    assert.equal(plan[0].b, 0)
    assert.equal(
      plan.reduce((a, p) => a + (p.a + p.b) * p.task.priority, 0),
      answer,
    )
  }
})
test('no optimized time for expired or completed tasks', () => {
  const a = task(30, dateAfter(-1), 2),
    b = task(10, day(), 1)
  b.done = true
  assert.deepEqual(solvePlan([a, b], 50, 60), [{ task: a, a: 0, b: 0 }])
})

import { valid } from '../src/profile.ts'
test('profile roundtrips after timer pause, game and focus payout', () => {
  const d = initial()
  const a = task(30, day(), 1)
  d.selected = a.id
  d.tasks.push(a)
  d.timer = newTimer(d, 'focus', 1, at)
  pause(d.timer, at + 5000)
  assert.ok(valid(JSON.parse(JSON.stringify(d))))
  pause(d.timer, at + 7000)
  award(d, 'r', 'Fruit Catch', 10, 20)
  finishTimer(d, at + 63000)
  assert.ok(valid(JSON.parse(JSON.stringify(d))))
})
test('reject incomplete, corrupt and unsafe profile data before restore', () => {
  for (const patch of [
    { records: [] },
    { timer: { kind: 'focus' } },
    { tasks: [{}] },
    { sessions: [null] },
    { plots: [] },
    { inventory: { apple: -1 } },
    { lang: 'bad' },
    { active: 6 },
    { notice: { kind: 'focus', id: 'a' } },
    JSON.parse('{"__proto__":{}}'),
  ]) {
    const d = initial()
    assert.equal(valid({ ...d, ...patch }), false)
    assert.ok(valid(d))
  }
})

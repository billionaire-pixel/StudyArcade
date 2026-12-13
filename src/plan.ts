import solver from 'javascript-lp-solver'
import { type Task, dateAfter } from './domain.ts'
export function solvePlan(tasks: Task[], today: number, tomorrow: number) {
  const active = tasks.filter((t) => !t.done && t.progress < t.minutes)
  if (!active.length) return []
  const variables = {},
    constraints: any = { d0: { max: today }, d1: { max: tomorrow } }
  active.forEach((task, i) => {
    constraints['task' + i] = { max: task.minutes - task.progress }
    for (let j = 0; j < 2; j++) {
      if (task.due && task.due < dateAfter(j)) continue
      variables['x' + i + 'd' + j] = { value: task.priority, ['d' + j]: 1, ['task' + i]: 1 }
    }
  })
  const res = Object.keys(variables).length
    ? solver.Solve({ optimize: 'value', opType: 'max', constraints, variables })
    : { feasible: true }
  if (!res.feasible) throw Error('No feasible plan')
  return active.map((task, i) => ({
    task,
    a: Math.round(res['x' + i + 'd0'] || 0),
    b: Math.round(res['x' + i + 'd1'] || 0),
  }))
}

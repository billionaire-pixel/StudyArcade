import { Sound } from '../Sound'
import { useState, useMemo } from 'react'
import {
  Pencil,
  Trash2,
  Plus,
  Play,
  Check,
  Pause,
  RotateCcw,
  CalendarDays,
  Volume2,
} from 'lucide-react'
import { change, go, ring, toast, useTown, audio, current } from '../store'
import {
  remaining,
  mmss,
  uid,
  day,
  dateAfter,
  focusMinutes,
  moods,
  recommendations,
  newTimer,
  pause,
  finishTimer,
  toggleTask,
  games,
  type Task,
} from '../domain'
import { Panel, Tabs, Int, Bar } from '../ui'
import { t } from '../words'
import { Room } from './World'
import Pixel from '../Pixel'
import Pet from '../Pet'
import { Calendar, Cards } from './Tools'
import { solvePlan } from '../plan'

function Planner() {
  const { d } = useTown(),
    [a, A] = useState(50),
    [b, B] = useState(60)
  const plans = useMemo(() => {
    try {
      return solvePlan(d.tasks, a, b)
    } catch {
      return null
    }
  }, [a, b, d.tasks])
  if (!plans) return <p>{t("We couldn't solve this plan. Your tasks are safe.")}</p>
  if (!plans.length)
    return (
      <p className="card">{t('Add an unfinished task with remaining minutes to plan your time.')}</p>
    )
  return (
    <div className="stack">
      <div>
        <h3>{t('Two-day study plan')}</h3>
        <small>
          {t('Enter free study minutes after breaks. Adjust either day to compare schedules.')}
        </small>
      </div>
      <div className="grid">
        <Int label="Today" value={a} min={0} set={A} max={720} />
        <Int label="Tomorrow" value={b} min={0} set={B} max={720} />
      </div>
      <div className="card stack">
        <div className="row">
          <b className="grow">{t('Task')}</b>
          <b style={{ width: 60 }}>{t('Today')}</b>
          <b style={{ width: 88 }}>{t('Tomorrow')}</b>
        </div>
        {plans.map(({ task, a, b }) => (
          <div key={task.id}>
            <div className="row">
              <div className="grow">
                <p>{task.title}</p>
                <small>{task.due || t('No deadline')}</small>
              </div>
              <b style={{ width: 60 }}>
                {a}
                {t('m')}
              </b>
              <b style={{ width: 88 }}>
                {b}
                {t('m')}
              </b>
            </div>
            {task.minutes - task.progress > a + b && (
              <small className="danger">
                {task.minutes - task.progress - a - b}
                {t(' min unscheduled')}
                {task.due && task.due < day() ? t(' · due date passed') : ''}
              </small>
            )}
          </div>
        ))}
      </div>
      <h3>
        {t('Weighted score · ')}
        {plans.reduce((r, x) => r + (x.a + x.b) * x.task.priority, 0)}
      </h3>
      <small>
        {t(
          'Linear programming · Maximizes priority-weighted minutes within daily capacity, remaining work and due dates. Low = 1, medium = 2, high = 3. The score measures allocated time, not grades.',
        )}
      </small>
    </div>
  )
}
function emptyTask(): Task {
  return {
    id: uid(),
    title: '',
    kind: 'Revision',
    subject: '',
    due: '',
    priority: 2,
    minutes: 25,
    paid: false,
    done: false,
    progress: 0,
    note: '',
  }
}
export function Tasks() {
  const { d, screen } = useTown(),
    [tab, set] = useState('Task list'),
    [task, edit] = useState<Task | null>(() => (screen === 'newTask' ? emptyTask() : null)),
    [del, setDel] = useState(false)
  const save = () => {
    if (!task.title.trim() || !task.minutes) return toast(t('Add a title and estimated time.'))
    change((x) => {
      const i = x.tasks.findIndex((y) => y.id === task.id)
      task.title = task.title.trim()
      task.subject = task.subject.trim() || 'General'
      if (i >= 0) x.tasks[i] = task
      else {
        x.tasks.push(task)
        if (!x.timer) x.selected = task.id
      }
    })
    edit(null)
    if (screen === 'newTask') go('focus')
    toast(t('Task saved'))
  }
  const list = [...d.tasks].sort(
    (x, y) =>
      Number(x.done) - Number(y.done) ||
      (x.due || '9999').localeCompare(y.due || '9999') ||
      y.priority - x.priority,
  )
  return (
    <Panel
      title={
        task ? (d.tasks.some((a) => a.id === task.id) ? t('Edit task') : t('New task')) : t('Tasks')
      }
      icon="tasks"
    >
      {task ? (
        <form
          className="stack"
          onSubmit={(e) => {
            e.preventDefault()
            save()
          }}
        >
          <label>
            {t('Title')}
            <input
              autoFocus
              required
              maxLength={80}
              value={task.title}
              placeholder={t('Revise simplex pivots')}
              onChange={(e) => edit({ ...task, title: e.target.value })}
            />
          </label>
          <div className="grid">
            <label>
              {t('Subject')}
              <input
                value={task.subject}
                maxLength={36}
                placeholder={t('Operations Research')}
                onChange={(e) => edit({ ...task, subject: e.target.value })}
              />
            </label>
            <label>
              {t('Type')}
              <select value={task.kind} onChange={(e) => edit({ ...task, kind: e.target.value })}>
                {['Revision', 'Assignment', 'Exam', 'Quiz'].map((x) => (
                  <option key={x} value={x}>
                    {t(x)}
                  </option>
                ))}
              </select>
            </label>
            <label>
              {t('Due date')}
              <input
                type="date"
                value={task.due}
                onChange={(e) => edit({ ...task, due: e.target.value })}
              />
            </label>
            <label>
              {t('Priority')}
              <select
                value={task.priority}
                onChange={(e) => edit({ ...task, priority: +e.target.value })}
              >
                {['Low', 'Medium', 'High'].map((x, i) => (
                  <option key={x} value={i + 1}>
                    {t(x)}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <Int
            label="Estimated minutes"
            max={1440}
            value={task.minutes}
            set={(v) => edit({ ...task, minutes: v })}
          />
          <label>
            {t('Next step')}
            <input
              maxLength={130}
              value={task.note}
              placeholder={t('Find the pivot row')}
              onChange={(e) => edit({ ...task, note: e.target.value })}
            />
          </label>
          <div className="row">
            <button
              type="button"
              className="btn grow"
              onClick={() => (screen === 'newTask' ? go('focus') : edit(null))}
            >
              {t('Cancel')}
            </button>
            <button className="btn primary grow" type="submit">
              {t('Save')}
            </button>
          </div>
          {d.tasks.some((a) => a.id === task.id) && (
            <button
              type="button"
              className="flat danger"
              disabled={d.timer?.task === task.id}
              onClick={() => {
                if (!del) {
                  setDel(true)
                  return
                }
                change((x) => {
                  x.tasks = x.tasks.filter((a) => a.id !== task.id)
                  if (x.selected === task.id) x.selected = ''
                })
                edit(null)
              }}
            >
              {del ? t('Confirm deletion') : t('Delete')}
            </button>
          )}
        </form>
      ) : (
        <div className="stack">
          <Tabs options={['Task list', 'Planner', 'Calendar', 'Cards']} active={tab} set={set} />
          {tab === 'Planner' ? (
            <Planner />
          ) : tab === 'Calendar' ? (
            <Calendar />
          ) : tab === 'Cards' ? (
            <Cards />
          ) : (
            <>
              {!list.length && (
                <div className="stack center card">
                  <Pixel name="tasks" size={64} />
                  <h3>{t('What do you want to finish?')}</h3>
                  <small>
                    {t('Pick one small next step. Your pet will remember it after a break.')}
                  </small>
                </div>
              )}
              {list.map((a) => (
                <div className="stack card" key={a.id}>
                  <div className="row">
                    <input
                      type="checkbox"
                      style={{ width: 23, flex: 'none' }}
                      aria-label={t('Complete ') + a.title}
                      checked={a.done}
                      onChange={() =>
                        change((x) => {
                          const n = toggleTask(x, a.id)
                          if (n) {
                            ring(true)
                            toast(t('Task complete · +') + n + t(' coins'))
                          }
                        })
                      }
                    />
                    <div className="grow">
                      <p className={'task ' + (a.done ? 'done' : '')}>{a.title}</p>
                      <small>
                        {a.subject === 'General' ? t(a.subject) : a.subject} · {t(a.kind)} ·{' '}
                        {t(['Low', 'Medium', 'High'][a.priority - 1])}
                      </small>
                    </div>
                    <button
                      className="minibtn"
                      aria-label={t('Edit ') + a.title}
                      onClick={() => {
                        setDel(false)
                        edit({ ...a })
                      }}
                    >
                      <Pencil size={17} />
                    </button>
                  </div>
                  <Bar v={a.done ? a.minutes : a.progress} max={a.minutes} />
                  <div className="row spread">
                    <small>
                      {a.progress}/{a.minutes}
                      {t(' min ')}
                      {a.due && t(' · ') + a.due}
                    </small>
                    {!a.done && !d.timer && (
                      <button
                        className="btn primary"
                        onClick={() => {
                          change((x) => {
                            x.selected = a.id
                          })
                          go('focus')
                        }}
                      >
                        {t('Focus')}
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </>
          )}
          <button
            className="btn primary big"
            onClick={() => {
              setDel(false)
              edit(emptyTask())
            }}
          >
            <Plus size={19} />
            {t('Add task')}
          </button>
        </div>
      )}
    </Panel>
  )
}
function bookmark(d) {
  return d.selected ? d.tasks.find((a) => a.id === d.selected)?.note || '' : d.note
}
function Note() {
  const { d } = useTown()
  return (
    <label>
      {t('Next step')}
      <input
        placeholder={t('Where should we pick up?')}
        maxLength={130}
        value={bookmark(d)}
        onChange={(e) =>
          change((x) => {
            const a = x.tasks.find((y) => y.id === x.selected)
            if (a) a.note = e.target.value
            else x.note = e.target.value
          })
        }
      />
    </label>
  )
}
export function Study() {
  const { d, p } = useTown(),
    timer = d.timer,
    isBreak = timer?.kind === 'break'
  const [custom, show] = useState(
    !(
      (d.minutes === 25 && d.rest === 5) ||
      (d.minutes === 50 && d.rest === 10) ||
      (d.minutes === 1 && d.rest === 1)
    ),
  )
  const [a, A] = useState(d.minutes),
    [b, B] = useState(d.rest),
    [confirm, ask] = useState(false)
  const buddy = d.pets[timer?.pet ?? d.active]
  const label = d.tasks.find((x) => x.id === d.selected)?.title || t('Free focus')
  const start = () => {
    audio()
    change((x) => {
      if (x.timer) return false
      x.minutes = a
      x.rest = b
      x.timer = newTimer(x, 'focus', a)
    })
    ring()
  }
  return (
    <Panel
      title={timer ? (isBreak ? t('Break') : t('Focus')) : t('Study Room')}
      icon={isBreak ? 'plant' : 'book'}
    >
      <div className="stack">
        {timer ? (
          <>
            <Room act={isBreak ? 'happy' : 'study'} companion={buddy} />
            <div className="stack center clock">
              <h3>{isBreak ? t('Take a moment for yourself') : label}</h3>
              <div className="bigtime">{mmss(Math.ceil(remaining(timer) / 1000))}</div>
              <small>
                {timer.end
                  ? isBreak
                    ? t('Break remaining')
                    : buddy.name + t(' is studying with you')
                  : t('Paused')}
              </small>
            </div>
            <Bar v={timer.total - remaining(timer)} max={timer.total} />
            <div className="row">
              <button
                className="btn primary grow big"
                onClick={() => {
                  audio()
                  change((x) => {
                    if (x.timer) pause(x.timer)
                  })
                }}
              >
                {timer.end ? <Pause size={18} /> : <Play size={18} />}
                {timer.end ? t('Pause') : t('Resume')}
              </button>
              {isBreak ? (
                <button
                  className="btn grow big"
                  onClick={() => {
                    change((x) => finishTimer(x, Date.now(), true))
                    go('finished')
                  }}
                >
                  {t('End break')}
                </button>
              ) : (
                <button className="btn grow big" onClick={() => ask(true)}>
                  <RotateCcw size={18} />
                  {t('Reset')}
                </button>
              )}
            </div>
            {confirm && (
              <div className="card stack">
                {t('Reset this focus session? Unfinished time won’t earn rewards.')}
                <div className="row">
                  <button className="btn grow" onClick={() => ask(false)}>
                    {t('Keep going')}
                  </button>
                  <button
                    className="btn danger grow"
                    onClick={() => {
                      change((x) => {
                        x.timer = null
                      })
                      ask(false)
                    }}
                  >
                    {t('Reset timer')}
                  </button>
                </div>
              </div>
            )}
            {isBreak ? (
              <div className="row">
                <button className="btn grow" onClick={() => go('arcade')}>
                  {t('Arcade')}
                </button>
                <button
                  className="btn grow"
                  onClick={() =>
                    change((x) => {
                      if (x.timer) {
                        x.timer.left += 60000
                        x.timer.total += 60000
                        if (x.timer.end) x.timer.end += 60000
                      }
                    })
                  }
                >
                  {t('+1 min')}
                </button>
              </div>
            ) : (
              <Note />
            )}
          </>
        ) : (
          <>
            <div className="row spread">
              <h3>{t('Choose task')}</h3>
              <button className="flat" onClick={() => go('newTask')}>
                {t('Add task')}
              </button>
            </div>
            <select
              aria-label={t('Current task')}
              value={d.selected}
              onChange={(e) =>
                change((x) => {
                  x.selected = e.target.value
                })
              }
            >
              <option value="">{t('Free focus')}</option>
              {d.tasks
                .filter((a) => !a.done || a.id === d.selected)
                .map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.title}
                  </option>
                ))}
            </select>
            <div className="row center">
              <Pet size={98} species={p.species} accessory={p.wear} action="study" />
              <div>
                <div className="bigtime">{mmss(a * 60)}</div>
                <small>
                  +{a * 2}
                  {t(' coins · +')}
                  {a}
                  {t(' XP')}
                </small>
              </div>
            </div>
            <div className="tabs">
              {[
                [25, 5],
                [50, 10],
                [1, 1],
              ].map(([m, r]) => (
                <button
                  key={m}
                  className={!custom && m === a ? 'selected' : ''}
                  onClick={() => {
                    A(m)
                    B(r)
                    show(false)
                  }}
                >
                  {m === 1 ? t('1 min test') : m + ' / ' + r}
                </button>
              ))}
              <button className={custom ? 'selected' : ''} onClick={() => show(true)}>
                {t('Custom')}
              </button>
            </div>
            {custom && (
              <div className="grid">
                <Int label="Focus minutes" value={a} set={A} />
                <Int label="Break minutes" max={60} value={b} set={B} />
              </div>
            )}
            <Note />
            <button className="btn primary big" onClick={start} disabled={!a || !b}>
              <Play size={20} fill="currentColor" />
              {t('Start Focus')}
            </button>
            <button className="flat" onClick={() => go('breaks')}>
              {t('Smart Break')}
            </button>
          </>
        )}
        {!isBreak && <Sound />}
        <small>
          {t('Daily goal')} · {focusMinutes(d, day())} / {d.goal}
          {t(' min')}
        </small>
      </div>
    </Panel>
  )
}
export function Finished() {
  const { d, p } = useTown(),
    note = d.notice,
    focus = note?.kind === 'focus',
    buddy = d.pets[note?.pet] || p
  function next(to: string) {
    change((x) => {
      x.notice = null
    })
    go(to)
  }
  return (
    <Panel title={focus ? t('Focus complete') : t('Break complete')} icon="star">
      <div className="stack">
        <div className="stack center">
          <Pet size={118} species={buddy.species} accessory={buddy.wear} action="happy" />
          <h3>{focus ? t('Nice work, study buddy!') : t('Ready for your next step?')}</h3>
          {focus && (
            <p className="badge">
              +{note.coins}
              {t(' coins · +')}
              {note.xp}
              {t(' XP')}
            </p>
          )}
        </div>
        <div className="card stack">
          <h3>{d.tasks.find((a) => a.id === d.selected)?.title || t('Free focus')}</h3>
          <Note />
        </div>
        <button className="btn big primary" onClick={() => next(focus ? 'breaks' : 'focus')}>
          {t(focus ? 'Take a break' : 'Return to study')}
        </button>
        {focus ? (
          <button className="btn" onClick={() => next('focus')}>
            {t('Study again')}
          </button>
        ) : (
          <button className="btn" onClick={() => next('breaks')}>
            {t('Another break')}
          </button>
        )}
        <button className="flat" onClick={() => next('world')}>
          {t('Finish for now')}
        </button>
      </div>
    </Panel>
  )
}
export function SmartBreak() {
  const { d } = useTown(),
    [m, M] = useState(-1),
    [dur, D] = useState(Math.min(60, d.rest))
  const reasons = [
    'A gentle rhythm and few decisions.',
    'Easy actions at your own pace.',
    'A little challenge for a change.',
    'Quick movement and timing.',
    'Something calm to explore.',
    'One clear action at a time.',
  ]
  const start = (to: string) => {
    audio()
    change((x) => {
      if (x.timer) return false
      x.timer = newTimer(x, 'break', dur)
    })
    go(to)
  }
  return (
    <Panel title="Smart Break" icon="plant">
      <div className="stack">
        <div className="row spread">
          <h3>{t('How do you feel?')}</h3>
          <small>{t('Optional')}</small>
        </div>
        <div className="row wrap">
          {moods.map((s, i) => (
            <button
              key={s}
              className={'chip ' + (m === i ? 'selected' : '')}
              onClick={() => M(m === i ? -1 : i)}
            >
              {t(s)}
            </button>
          ))}
        </div>
        <div className="row spread wrap">
          <b>{t('Break minutes')}</b>
          <div className="row">
            {[1, 3, 5, 10].map((n) => (
              <button key={n} className={'chip ' + (dur === n ? 'selected' : '')} onClick={() => D(n)}>
                {n}
              </button>
            ))}
            <input
              aria-label={t('Custom break')}
              min={1}
              max={60}
              type="number"
              value={dur || ''}
              style={{ width: 62, padding: 6 }}
              onChange={(e) => D(clampDur(+e.target.value))}
            />
          </div>
        </div>
        <div>
          <h3>{t('Recommended for you')}</h3>
          <small>
            {t(reasons[m]) || t('Short activities that fit your time.')}
            {t(' Your timer starts when you choose.')}
          </small>
        </div>
        {recommendations(m, dur).map((i) => (
          <button key={i} className="row card" onClick={() => start('game' + i)}>
            <Pixel name={games[i][2]} />
            <b className="grow">{t(games[i][0])}</b>
            <small>
              ~{games[i][3]}
              {t(' min')}
            </small>
          </button>
        ))}
        <button className="btn primary" disabled={!dur} onClick={() => start('focus')}>
          {t('Screen-free break')}
        </button>
      </div>
    </Panel>
  )
}
function clampDur(n: number) {
  return Math.min(60, Math.max(0, Math.floor(n)))
}

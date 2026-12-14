import { Chronicle } from '../Chronicle'
import { speciesDiscovered } from '../collections'
import { useState, useEffect, useRef } from 'react'
import {
  Minus,
  Plus,
  Check,
  Download,
  Upload,
  Volume2,
  BookOpen,
  Shirt,
  ChartNoAxesCombined,
} from 'lucide-react'
import { useTown, go, change, ring, toast, valid, current, write } from '../store'
import {
  day,
  dateAfter,
  clamp,
  add,
  items,
  pets,
  type Save,
  traits,
  buy,
  focusMinutes,
  games,
} from '../domain'
import { t } from '../words'
import { Panel, Bar, Cash, Int, Tabs } from '../ui'
import Pet from '../Pet'
import Pixel from '../Pixel'
export function Room({
  act = 'idle',
  click,
  companion,
}: {
  act?: string
  click?: () => void
  companion?: Save['pets'][number]
}) {
  const { d, p: active } = useTown(),
    p = companion || active
  const inner = (
    <>
      {Object.entries(d.decor).map(
        ([k, v]) =>
          v >= 0 && (
            <span key={k} className="roomItem" style={{ left: [4, 22, 68, 83][v] + '%', width: '13%' }}>
              <Pixel name={k} size="100%" />
            </span>
          ),
      )}
      <Pet size="27%" action={act} species={p.species} accessory={p.wear} />
    </>
  )
  return click ? (
    <button className="room" aria-label={t('Pet your companion')} onClick={click}>
      {inner}
    </button>
  ) : (
    <div className="room">{inner}</div>
  )
}
export const outfits = ['none', 'flower', 'hat', 'bow', 'crown']
export function Home() {
  const { p, d, screen } = useTown(),
    [tab, setTab] = useState(screen === 'pets' ? 'My pets' : screen === 'homeRoom' ? 'Room' : 'Care'),
    [act, setAct] = useState('idle'),
    [choice, setChoice] = useState(d.active),
    [name, setName] = useState(p.name)
  const react = (s: string) => {
    ring()
    setAct(s)
    setTimeout(() => setAct('idle'), 1400)
  }
  const care = (a: string) => {
    if (a === 'Bath') return go('game10', 'home')
    if (a === 'Play') return go('arcade', 'home')
    if (a === 'Feed' && !(d.inventory.apple || d.inventory.cake || d.inventory.fruit))
      return toast(t('Visit the shop or harvest fruit first.'))
    change((x) => {
      const pet = x.pets[x.active]
      if (a === 'Feed') {
        add(x, x.inventory.cake ? 'cake' : x.inventory.fruit ? 'fruit' : 'apple', -1)
        pet.fullness = clamp(pet.fullness + 25)
      }
      if (a === 'Sleep') pet.energy = 100
      pet.joy = clamp(pet.joy + 5)
    })
    react(a === 'Sleep' ? 'sleep' : 'happy')
  }
  const choose = () => {
    if (!name.trim()) return toast(t('Give your pet a name.'))
    change((x) => {
      x.active = choice
      x.pets[choice].adopted = true
      x.pets[choice].name = name.trim().slice(0, 16)
    })
    setTab('Care')
    react('happy')
    toast(name.trim() + t(' joined you!'))
  }
  return (
    <Panel title="Pet Home" icon="home" extra={<Cash />}>
      <div className="stack">
        <Tabs
          options={['Care', 'My pets', 'Dress', 'Room', 'Exterior']}
          active={tab}
          set={(v) => (v === 'Exterior' ? go('exterior') : setTab(v))}
        />
        {tab === 'My pets' ? (
          <>
            <div className="petsGrid">
              {pets.map((s, i) => (
                <button
                  key={s}
                  onClick={() => {
                    setChoice(i)
                    setName(d.pets[i].name)
                  }}
                  className={'card ' + (choice === i ? 'selected' : '')}
                >
                  <Pet species={s} size="75%" accessory={d.pets[i].wear} />
                  <p>{t(s)}</p>
                  <small>{t(traits[i])}</small>
                </button>
              ))}
            </div>
            <label>
              {t('Pet name')}
              <input
                value={name}
                maxLength={16}
                onChange={(e) => setName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') choose()
                }}
              />
            </label>
            <button className="btn big primary" onClick={choose}>
              {choice === d.active
                ? t('Save name')
                : d.pets[choice].adopted
                  ? t('Switch companion')
                  : t('Adopt ') + t(pets[choice])}
            </button>
          </>
        ) : (
          <>
            <Room act={act} click={() => care('Pet')} />
            <div className="row spread">
              <h3>
                {p.name}
                {t(' · Lv. ')}
                {Math.floor(p.xp / 100) + 1}
              </h3>
              <small>
                {t(traits[d.active])} · {p.xp}
                {t(' XP')}
              </small>
            </div>
            {tab === 'Care' ? (
              <>
                <div className="grid">
                  {[
                    ['Fullness', 'fullness', '#ef985a'],
                    ['Happiness', 'joy', '#ef7d92'],
                    ['Cleanliness', 'hygiene', '#69bdeb'],
                    ['Energy', 'energy', '#86c652'],
                  ].map(([k, v, c]) => (
                    <div key={v}>
                      <div className="row spread">
                        <small>{t(k)}</small>
                        <small>{p[v]}%</small>
                      </div>
                      <Bar v={p[v]} color={c} />
                    </div>
                  ))}
                </div>
                <div className="row wrap">
                  {[
                    ['Feed', 'apple'],
                    ['Play', 'game'],
                    ['Bath', 'drop'],
                    ['Sleep', 'moon'],
                  ].map(([a, i]) => (
                    <button
                      key={a}
                      className="btn grow"
                      style={{ padding: '8px 5px', minWidth: '66px', flexDirection: 'column' }}
                      onClick={() => care(a)}
                    >
                      <Pixel name={i} size={26} />
                      {t(a)}
                    </button>
                  ))}
                </div>
                <button className="btn primary" onClick={() => go('focus')}>
                  <Pixel name="book" size={26} />
                  {t('Study together')}
                </button>
              </>
            ) : tab === 'Dress' ? (
              <>
                <div className="row wrap">
                  {outfits.map((k) => (
                    <button
                      className={'chip ' + (p.wear === k ? 'selected' : '')}
                      key={k}
                      onClick={() => {
                        if (k !== 'none' && !d.inventory[k]) return go('shop')
                        change((x) => {
                          x.pets[x.active].wear = k
                        })
                        react('happy')
                      }}
                    >
                      {k !== 'none' && <Pixel name={k} size={27} />}
                      {k === 'none' ? t('Remove') : d.inventory[k] ? t('Wear') : t('Shop')}
                    </button>
                  ))}
                </div>
                <button className="btn primary" onClick={() => go('game11', 'home')}>
                  {t('Save an outfit')}
                </button>
              </>
            ) : (
              <>
                <small>{t('Choose a spot for each decoration you own.')}</small>
                {['plant', 'chest', 'star'].map((k) => (
                  <div className="row" key={k}>
                    <Pixel name={k} />
                    <b className="grow">{t(items.find((a) => a[0] === k)?.[1])}</b>
                    {d.inventory[k] ? (
                      <select
                        aria-label={t(items.find((a) => a[0] === k)?.[1]) + t(' position')}
                        style={{ width: '44%' }}
                        value={d.decor[k] ?? -1}
                        onChange={(e) =>
                          change((v) => {
                            const n = +e.target.value
                            Object.keys(v.decor).forEach((j) => {
                              if (v.decor[j] === n) v.decor[j] = -1
                            })
                            v.decor[k] = n
                          })
                        }
                      >
                        {['Put away', 'Far left', 'Left', 'Right', 'Far right'].map((s, i) => (
                          <option key={s} value={i - 1}>
                            {t(s)}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <button className="btn" onClick={() => go('shop')}>
                        {t('Shop')}
                      </button>
                    )}
                  </div>
                ))}
              </>
            )}
          </>
        )}
      </div>
    </Panel>
  )
}
export function Shop() {
  const { d, screen, p } = useTown(),
    bag = screen === 'bag' || screen === 'collection'
  const [filter, set] = useState(screen === 'collection' ? 'Collection' : 'All')
  const list = [
    ...items,
    ['fruit', 'Fresh fruit', 'Share with your pet', 0] as const,
    ['cake', 'Pet treat', 'A homemade snack', 0] as const,
  ].filter(([k]) => (bag ? d.inventory[k] : k !== 'fruit' && k !== 'cake'))
  function use(k: string) {
    if (outfits.includes(k)) {
      change((x) => {
        x.pets[x.active].wear = p.wear === k ? 'none' : k
      })
      return toast(p.wear === k ? t('Removed') : t('Equipped!'))
    }
    if (['plant', 'chest', 'star'].includes(k)) return go('homeRoom')
    if (['carrot', 'berry'].includes(k)) return go('game1')
    if (k === 'drop') return go('game0')
    change((x) => {
      if (x.inventory[k] > 0) {
        add(x, k, -1)
        const q = x.pets[x.active]
        q.fullness = clamp(q.fullness + 25)
        q.joy = clamp(q.joy + 6)
      }
    })
    toast(t('Fed ') + p.name + '!')
  }
  return (
    <Panel title={bag ? t('My Bag') : t('Pet Shop')} icon={bag ? 'bag' : 'shop'} wide extra={<Cash />}>
      <div className="stack">
        <div className="row spread">
          <p>{bag ? t('Your items') : t('Earn coins by studying.')}</p>
          <button className="flat" onClick={() => go(bag ? 'shop' : 'bag')}>
            {t(bag ? 'Pet Shop' : 'My Bag')}
          </button>
        </div>
        {bag && <Tabs options={['All', 'Collection']} active={filter} set={set} />}
        {filter === 'Collection' ? (
          <Chronicle />
        ) : (
          <div className="goods">
            {list.map(([k, title, desc, price]) => {
              const own = !!d.inventory[k],
                many = ['apple', 'carrot', 'berry', 'fruit', 'cake'].includes(k)
              return (
                <div className="card" key={k}>
                  <Pixel name={k === 'fruit' ? 'berry' : k} size={46} />
                  <h3>{t(title)}</h3>
                  <small className="grow">
                    {t(desc)}
                    {many ? ' · ×' + (d.inventory[k] || 0) : ''}
                  </small>
                  {bag || (own && !many) ? (
                    <button className="btn" onClick={() => use(k)}>
                      {p.wear === k ? t('Remove') : outfits.includes(k) ? t('Wear') : t('Use')}
                    </button>
                  ) : (
                    <button
                      className="btn primary"
                      onClick={() => {
                        change((x) => {
                          if (!buy(x, k)) {
                            toast(t('Not enough coins. Try a focus session!'))
                            return false
                          }
                          ring(true)
                          toast(t(title) + t(' added to bag'))
                        })
                      }}
                    >
                      {t('Buy')} <Pixel name="coin" size={20} />
                      {price}
                    </button>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>
    </Panel>
  )
}
export function Badges() {
  const { d } = useTown()
  const data: [string, string, number, number][] = [
    ['book', 'First focus session', d.sessions.filter((s) => s.kind === 'focus').length, 1],
    [
      'timer',
      'Study for an hour',
      Math.floor(d.sessions.filter((s) => s.kind === 'focus').reduce((a, s) => a + s.seconds, 0) / 60),
      60,
    ],
    ['tasks', 'Complete 3 tasks', d.tasks.filter((x) => x.done).length, 3],
    ['game', 'Play 5 different games', Object.keys(d.records).length, 5],
    ['fish', 'Meet 4 fish species', speciesDiscovered(d.found), 4],
    ['plant', 'Harvest 3 crops', d.harvest, 3],
    ['star', 'Reach pet level 2', Math.max(...d.pets.map((p) => p.xp)), 100],
    ['home', 'Decorate a room', Object.values(d.decor).filter((v) => v >= 0).length, 1],
    ['trophy', 'Complete a quiz', d.records['Quiz Battle']?.plays || 0, 1],
    ['heart', 'Adopt 6 pets', d.pets.filter((p) => p.adopted).length, 6],
  ]
  return (
    <Panel title="Achievements" icon="trophy">
      <div className="stack">
        <h3>
          {data.filter(([, , v, n]) => v >= n).length} / {data.length}
          {t(' badges earned')}
        </h3>
        {data.map(([a, b, v, n]) => (
          <div className="row card" key={a}>
            <Pixel name={a} size={40} />
            <div className="grow">
              <div className="row spread">
                <b>{t(b)}</b>
                <small>
                  {Math.min(v, n)}/{n}
                </small>
              </div>
              <Bar v={v} max={n} />
            </div>
            {v >= n && <Check />}
          </div>
        ))}
      </div>
    </Panel>
  )
}
export function Stats() {
  const { d } = useTown(),
    [tab, set] = useState('Today'),
    [idx, point] = useState(0)
  const n = tab === 'Today' ? 1 : tab === 'Week' ? 7 : 30,
    days = Array.from({ length: n }, (_, i) => dateAfter(i + 1 - n)),
    sessions = d.sessions.filter((s) => days.includes(day(s.at))),
    mins = days.map((k) => focusMinutes(d, k)),
    sum = mins.reduce((a, b) => a + b, 0),
    rest = sessions.filter((s) => s.kind === 'break').reduce((a, b) => a + b.seconds, 0),
    subjects = Object.create(null)
  for (const s of sessions)
    if (s.kind === 'focus') subjects[s.subject] = (subjects[s.subject] || 0) + s.seconds / 60
  const done = d.tasks.filter((v) => v.done).length
  return (
    <Panel title="Study Stats" icon="stats">
      <div className="stack">
        <Tabs
          options={['Today', 'Week', 'Month']}
          active={tab}
          set={(s) => {
            set(s)
            point(0)
          }}
        />
        <div className="grid">
          <div className="card">
            <small>{t('Study time')}</small>
            <h2>
              {sum}
              {t(' min')}
            </h2>
          </div>
          <div className="card">
            <small>{t('Break time')}</small>
            <h2>
              {Math.floor(rest / 60)}
              {t('m ')}
              {rest % 60}
              {t('s')}
            </h2>
          </div>
        </div>
        <div className="card stack">
          {n === 1 ? (
            <>
              <div className="row spread">
                <b>{t('Daily goal')}</b>
                {sum} / {d.goal}
                {t(' min')}
              </div>
              <Bar v={sum} max={d.goal} />
            </>
          ) : (
            <>
              <div className="spread row">
                <b>
                  {t('Last ')}
                  {n}
                  {t(' days')}
                </b>
                <small>
                  {days[idx]} · {mins[idx]}
                  {t(' min')}
                </small>
              </div>
              <div className="bars">
                {days.map((k, i) => (
                  <button
                    key={k}
                    className={idx === i ? 'chosen' : ''}
                    aria-label={k + ' ' + mins[i] + t(' minutes')}
                    onClick={() => point(i)}
                  >
                    {n === 7 ? k.slice(-2) : ''}
                    <i style={{ height: (mins[i] / Math.max(...mins, 1)) * 80 + '%' }} />
                  </button>
                ))}
              </div>
            </>
          )}
          <small>
            {t('Study to break ratio ·')}{' '}
            {rest ? Math.round((sum * 600) / rest) / 10 + t(' to 1') : t('No recorded breaks')}
          </small>
          {Object.entries(subjects).map(([subject, m]: any) => (
            <div key={subject === 'General' ? t(subject) : subject}>
              <div className="row spread">
                {subject === 'General' ? t(subject) : subject}
                <b>
                  {m}
                  {t(' min')}
                </b>
              </div>
              <Bar v={m} max={sum} />
            </div>
          ))}
        </div>
        <div className="row spread">
          <h3>{t('All tasks')}</h3>
          <b>
            {done} / {d.tasks.length}
            {t(' completed')}
          </b>
        </div>
        <h3>{t('Session history')}</h3>
        {!sessions.length && (
          <p className="small">{t('Complete a timer to see your first session here.')}</p>
        )}
        {sessions
          .slice()
          .reverse()
          .map((s) => (
            <div className="row" key={s.id}>
              <Pixel name={s.kind === 'focus' ? 'book' : 'plant'} size={25} />
              <div className="grow">
                <p>
                  {s.kind === 'focus' ? (s.title === 'Free focus' ? t(s.title) : s.title) : t('Break')}
                </p>
                <small>{new Date(s.at).toLocaleString(d.lang === 'zh' ? 'zh-CN' : 'en-GB')}</small>
              </div>
              {Math.floor(s.seconds / 60)}
              {t('m ')}
              {s.seconds % 60}
              {t('s')}
            </div>
          ))}
        <h3>{t('All-time games')}</h3>
        {!Object.keys(d.records).length && (
          <p className="small">{t('Play a round to start your arcade records.')}</p>
        )}
        {Object.entries(d.records).map(([k, v]) => (
          <div className="row spread" key={k}>
            <b>{t(k)}</b>
            <small>
              {v.plays}
              {t(' runs · ')}
              {v.seconds}
              {t('s · Best ')}
              {v.best}
            </small>
          </div>
        ))}
      </div>
    </Panel>
  )
}
import { personal, account, leave } from '../local'
export function SettingsPage() {
  const { d, storageOK } = useTown()
  const [goal, setGoal] = useState(d.goal),
    [restore, setRestore] = useState(null)
  return (
    <Panel title="Settings" icon="bag">
      {personal && <button className="btn" onClick={leave}>{account==='guest'||!account?(d.lang==='zh'?'访客 · 登录或注册':'Guest · Log in or sign up'):account+(d.lang==='zh'?' · 退出登录':' · Log out')}</button>}
      <div className="stack">
        <button className="btn" onClick={() => go('guide')}>
          {t('Town guide')}
        </button>
        <label>
          {t('Language')}
          <select
            value={d.lang}
            onChange={(e) =>
              change((x) => {
                x.lang = e.target.value
              })
            }
          >
            <option value="en">English</option>
            <option value="zh">简体中文</option>
          </select>
        </label>
        <small>
          {t('Automatic light from 07:00 to 19:00, night at other times. Uses your device clock.')}
        </small>
        {[
          ['sound', 'Sound effects'],
          ['motion', 'Reduced motion'],
          ['large', 'Large text'],
          ['contrast', 'High contrast'],
        ].map(([k, label]) => (
          <label key={k} className="row spread">
            {t(label)}
            <input
              type="checkbox"
              checked={k === 'motion' ? !d.motion : d[k]}
              onChange={() => {
                change((x) => {
                  x[k] = !d[k]
                })
                ring()
              }}
            />
          </label>
        ))}
        <div className="row">
          <div className="grow">
            <Int label="Daily goal" max={720} value={goal} set={setGoal} />
          </div>
          <span>{t('min')}</span>
          <button
            className="btn"
            disabled={!goal}
            onClick={() => {
              change((x) => {
                x.goal = goal
              })
              toast(t('Goal saved'))
            }}
          >
            {t('Save')}
          </button>
        </div>
        <div className="card stack">
          <h3>{t('Guest profile')}</h3>
          <small>
            {storageOK
              ? t('Progress is saved in this browser. Export a backup before clearing site data.')
              : t('Storage unavailable. Export your progress before leaving.')}{' '}
            {t(
              'Backups include your tasks, pet and scores. Restoring a backup clears unfinished rounds. Flashcard notes stay in this browser.',
            )}
          </small>
          <div className="row wrap">
            <button
              className="btn grow"
              onClick={() => {
                const url = URL.createObjectURL(
                    new Blob([JSON.stringify(d)], { type: 'application/json' }),
                  ),
                  a = document.createElement('a')
                a.download = 'StudyArcade-' + day() + '.json'
                a.href = url
                a.click()
                setTimeout(() => URL.revokeObjectURL(url), 5000)
              }}
            >
              <Download size={18} />
              {t(' Export')}
            </button>
            <label className="btn grow">
              <Upload size={18} />
              {t(' Import')}
              <input
                type="file"
                hidden
                accept=".json"
                onChange={async (e) => {
                  const file = e.target.files[0]
                  if (!file) return
                  try {
                    if (file.size > 4000000) throw 0
                    const v = JSON.parse(await file.text())
                    if (!valid(v)) throw 0
                    if (v.lang === 'ms') v.lang = 'en'
                    setRestore(v)
                  } catch {
                    toast(t('Invalid backup. Your save is unchanged.'))
                  }
                }}
              />
            </label>
          </div>
          {restore && (
            <>
              <p>
                {t('Replace this profile with ')}
                {restore.pets[restore.active].name}
                {t('’s save and clear unfinished rounds?')}
              </p>
              <div className="row">
                <button className="btn" onClick={() => setRestore(null)}>
                  {t('Cancel')}
                </button>
                <button
                  className="btn primary"
                  onClick={() => {
                    change((x) => Object.assign(x, restore, { rev: d.rev + 1 }))
                    games.forEach((_, i) => {
                      write('round-' + i, '')
                      write('round2-' + i, '')
                    })
                    location.reload()
                  }}
                >
                  {t('Restore')}
                </button>
              </div>
            </>
          )}
        </div>
        <small>{t('StudyArcade · Playtest 03 · Study. Play. Recharge. Grow.')}</small>
      </div>
    </Panel>
  )
}

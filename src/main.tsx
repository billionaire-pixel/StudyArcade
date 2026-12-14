import { createRoot } from 'react-dom/client'
import { useEffect, useState } from 'react'
import '@fontsource/nunito/latin-700.css'
import '@fontsource/nunito/latin-800.css'
import '@fontsource/nunito/latin-900.css'
import '@fontsource/jersey-10/latin-400.css'
import { Settings, Volume2, VolumeX } from 'lucide-react'
import { startClock, change, go, ring, useTown, toast } from './store'
import { mmss, remaining } from './domain'
import { t } from './words'
import Pet from './Pet'
import Pixel from './Pixel'
import { Bar, Panel } from './ui'
import { Home, Shop, SettingsPage, Stats, Badges } from './screens/World'
import { Study, Finished, SmartBreak, Tasks } from './screens/Study'
import { Arcade, Game } from './games/Arcade'
import { Book } from './Chronicle'
import { Square } from './screens/Square'
import { MusicEngine } from './Sound'
import { themeAt } from './domain'
import { MapPinned, BookOpen } from 'lucide-react'
import './main.css'
import './panels.css'
import './games/games.css'
import './second.css'

const places = [
  ['home', 'Pet Home', 'home'],
  ['arcade', 'Arcade', 'game'],
  ['game1', 'Garden', 'plant'],
  ['game0', 'Fishing Pond', 'fish'],
]
const tools = [
  ['tasks', 'Tasks', 'tasks'],
  ['shop', 'Shop', 'shop'],
  ['focus', 'Start Focus', 'book'],
  ['bag', 'Bag', 'bag'],
  ['stats', 'Stats', 'stats'],
]
function Map() {
  const { d, p } = useTown(),
    [joy, happy] = useState(false)
  const timer = d.timer
  return (
    <main className="world" aria-label={t('StudyArcade town')}>
      <div className="scenery" />
      <div className="dust" aria-hidden="true">
        {Array.from({ length: 26 }, (_, i) => (
          <i
            key={i}
            style={{
              left: ((i * 31) % 99) + '%',
              top: 25 + ((i * 19) % 61) + '%',
              animationDelay: -(i * 1.343) + 's',
            }}
          />
        ))}
      </div>
      <div className="hud">
        <div className="wallet">
          <button
            className="profile frame"
            onClick={() => go('pets')}
            aria-label={p.name + t(' · ') + t('My pets')}
          >
            <span className="portrait">
              <Pet size="94%" species={p.species} accessory={p.wear} />
            </span>
            <span className="profileInfo">
              <span className="row">
                <b>{p.name}</b>
                <em>
                  {t('Lv. ')}
                  {Math.floor(p.xp / 100) + 1}
                </em>
              </span>
              <Bar v={p.xp % 100} />
              <small>
                {p.xp % 100}
                {t(' / 100 XP')}
              </small>
            </span>
          </button>
          <button className="coin frame" onClick={() => go('shop')} title={t('Spend coins')}>
            <Pixel name="coin" size="1.18em" />
            {d.coins}
          </button>
        </div>
        <h1 aria-label="StudyArcade">
          <button aria-label={t('Town guide')} title={t('Town guide')} onClick={() => go('guide')}>
            <span>Study</span>
            <span>Arcade</span>
          </button>
        </h1>
        <div className="options">
          <button
            className="frame"
            aria-label={t('Achievements')}
            title={t('Achievements')}
            onClick={() => go('badges')}
          >
            <Pixel name="trophy" size="70%" />
          </button>
          <button
            className="frame"
            title={d.sound ? t('Mute') : t('Unmute')}
            aria-label={d.sound ? t('Mute') : t('Unmute')}
            onClick={() => {
              change((x) => {
                x.sound = !x.sound
              })
              if (!d.sound) ring()
            }}
          >
            {d.sound ? <Volume2 /> : <VolumeX />}
          </button>
          <button
            className="frame"
            title={t('Settings')}
            aria-label={t('Settings')}
            onClick={() => go('settings')}
          >
            <Settings />
          </button>
        </div>
      </div>
      <button className="townLink squareLink frame" onClick={() => go('square')}>
        <MapPinned size={23} />
        {t('Study Square')}
      </button>
      <button className="townLink bookLink frame" onClick={() => go('book')}>
        <BookOpen size={23} fill="#82caba" />
        {t('Town Chronicles')}
      </button>
      {places.map(([id, name, icon], i) => (
        <button className={'location loc' + i} key={id} onClick={() => go(id)}>
          <span className="sign frame">
            <Pixel name={icon} size="1.24em" />
            {t(name)}
          </span>
        </button>
      ))}
      <button
        aria-label={t('Pet ') + p.name}
        className="mascot"
        onClick={() => {
          happy(true)
          ring()
          change((x) => {
            const pet = x.pets[x.active]
            pet.joy = Math.min(100, pet.joy + 3)
          })
          setTimeout(() => happy(false), 1300)
        }}
      >
        <span className="chat">
          {joy ? (
            <>
              <Pixel name="heart" size={21} /> +3
            </>
          ) : timer ? (
            timer.kind === 'focus' ? (
              t('Study together')
            ) : (
              t('Break')
            )
          ) : (
            <>
              {t('Ready to study?')} <Pixel name="heart" size="1.08em" />
            </>
          )}
        </span>
        <Pet
          size="100%"
          species={p.species}
          action={joy ? 'happy' : timer?.kind === 'focus' ? 'study' : 'idle'}
          accessory={p.wear}
        />
      </button>
      <nav aria-label={t('Town menu')} className="toolbar frame">
        {tools.map(([id, name, icon]) => (
          <button key={id} className={id === 'focus' ? 'start' : ''} onClick={() => go(id)}>
            <Pixel name={timer && id === 'focus' ? 'timer' : icon} size="var(--icon)" />
            <span>
              {id === 'focus' && timer ? (
                <>
                  {t(timer.kind === 'focus' ? 'Focus' : 'Break')}{' '}
                  {mmss(Math.ceil(remaining(timer) / 1000))}
                </>
              ) : (
                t(name)
              )}
            </span>
          </button>
        ))}
      </nav>
    </main>
  )
}
function TownGuide() {
  const destinations = [
    ['square', 'Study Square', 'home'],
    ['book', 'Town Chronicles', 'book'],
    places[0],
    ['focus', 'Study Room', 'book'],
    ...places.slice(1),
    ['shop', 'Pet Shop', 'shop'],
    ['badges', 'Achievements', 'trophy'],
    ['stats', 'Study Stats', 'stats'],
  ]
  return (
    <Panel title="Town guide" icon="home">
      <div className="stack">
        <h3>{t('Study. Play. Recharge. Grow.')}</h3>
        <p>
          {t(
            'Choose a companion, add a task, then start a focus session. Try the 1 minute timer to see your rewards and plan a short break.',
          )}
        </p>
        <div className="row wrap">
          <button className="btn grow" onClick={() => go('pets')}>
            {t('My pets')}
          </button>
          <button className="btn primary grow" onClick={() => go('tasks')}>
            {t('Tasks')}
          </button>
        </div>
        <div className="grid">
          {destinations.map(([id, name, icon]) => (
            <button key={id} className="stack center card" onClick={() => go(id)}>
              <Pixel name={icon} size={38} />
              {t(name)}
            </button>
          ))}
        </div>
        <small>
          {t(
            'Focus earns 2 coins and 1 XP each minute when you finish the timer. Games earn up to 15 coins between study sessions. Your pet is always here when you return.',
          )}
        </small>
      </div>
    </Panel>
  )
}
const pages = {
  square: Square,
  exterior: Square,
  book: Book,
  recipes: Book,
  gardenBook: Book,
  guide: TownGuide,
  newTask: Tasks,
  collection: Shop,
  homeRoom: Home,
  home: Home,
  pets: Home,
  shop: Shop,
  bag: Shop,
  stats: Stats,
  badges: Badges,
  settings: SettingsPage,
  tasks: Tasks,
  focus: Study,
  finished: Finished,
  breaks: SmartBreak,
  arcade: Arcade,
}
function App() {
  const { d, screen, message, stamp, storageOK } = useTown()
  const [theme, updateTheme] = useState(() => themeAt(new Date().getHours()))
  useEffect(() => {
    let id: number
    function check() {
      clearTimeout(id)
      const now = new Date()
      updateTheme(themeAt(now.getHours()))
      id = window.setTimeout(check, 60000 - now.getSeconds() * 1000 - now.getMilliseconds() + 30)
    }
    check()
    document.addEventListener('visibilitychange', check)
    window.addEventListener('focus', check)
    return () => {
      clearTimeout(id)
      document.removeEventListener('visibilitychange', check)
      window.removeEventListener('focus', check)
    }
  }, [])
  const Page = pages[screen] || (screen.startsWith('game') ? Game : null)
  useEffect(() => {
    document.documentElement.lang = d.lang
    document.documentElement.className = [
      d.motion ? '' : 'still',
      theme,
      d.contrast ? 'contrast' : '',
      d.large ? 'large' : '',
    ].join(' ')
  }, [d.lang, theme, d.motion, d.contrast, d.large])
  return (
    <>
      <MusicEngine />
      {Page !== Square && <Map />}
      {Page && <Page key={stamp} />}
      {screen === 'world' && message && (
        <div className="toast" role="status">
          {message}
        </div>
      )}
      {!storageOK && (
        <div className="unsaved">{t('Storage unavailable · progress lasts only until refresh')}</div>
      )}
    </>
  )
}
import { personal, account } from './local'
import { Login } from './Login'
const root = createRoot(document.getElementById('root')!)
function launch(){ startClock(); root.render(<App />) }
if(personal && !account) root.render(<Login guest={launch}/>)
else launch()

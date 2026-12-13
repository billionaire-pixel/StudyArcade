import { useState } from 'react'
import { useTown, go } from './store'
import { Panel, Tabs, Bar } from './ui'
import Pixel from './Pixel'
import { t } from './words'
import { games } from './domain'
import { LockKeyhole } from 'lucide-react'
import { fishList, dishes } from './collections'
export function Fish({ index }: { index: number }) {
  const [, , a, b] = fishList[index]
  return (
    <svg viewBox="0 0 44 28" shapeRendering="crispEdges" className="fishArt" aria-hidden="true">
      <g stroke="#482d32" strokeWidth="1.4" strokeLinejoin="round">
        <path
          fill={b}
          d={
            index === 4
              ? 'M31 13L38 3H43V8L39 14L43 20V25H37L30 16Z'
              : 'M28 13L36 6H41L39 14L41 21H36L28 16Z'
          }
        />
        <path fill={b} d="M12 9V5H17V3H25V6H28V11M17 20V25H24V20" />
        <path
          fill={a}
          d={
            index === 0
              ? 'M3 12H7V10H13V8H24V10H30V12H34V17H29V19H21V21H11V19H6V17H3Z'
              : 'M3 12H6V9H11V7H17V6H24V8H29V10H32V12H35V17H31V19H27V21H22V23H12V21H7V19H4V17H3Z'
          }
        />
      </g>
      <path fill="#fff1ca" d="M7 17H17V16H25V18H21V20H11V19H7Z" />
      <path fill={b} d="M14 14H21V19H17V17H14Z" />
      {index === 4 ? (
        <path fill="#fff9df" d="M6 11H8V9H14V7H18V11H16V13H13V10H10V12H6ZM23 8H26V10H29V14H26V16H23Z" />
      ) : index === 3 ? (
        <path fill="#fff2a4" d="M22 8H24V11H27V13H24V16H22V13H19V11H22ZM29 14H31V16H29Z" />
      ) : (
        <path
          fill={b}
          d={
            index === 2
              ? 'M17 7h3v6h-3zM23 8h3v5h-3zM28 10h2v5h-2Z'
              : 'M13 10H16V12H13ZM23 11H27V13H23Z'
          }
        />
      )}
      <path fill="#432c32" d="M8 12H12V16H8Z" />
      <path fill="white" d="M8 12H10V14H8ZM16 8H20V9H16Z" />
    </svg>
  )
}
export function Chronicle({ start = 'Fish' }: { start?: string }) {
  const { d, screen } = useTown()
  const [section, set] = useState(
    screen === 'recipes' ? 'Recipes' : screen === 'gardenBook' ? 'Harvest' : start,
  )
  const tabs = ['Fish', 'Harvest', 'Recipes', 'Arcade']
  const entries = [
    fishList.map(([name, rarity, , , description], i) => ({
      key: name,
      rarity,
      n: d.found[name] || 0,
      icon: 'fish',
      i,
      id: 0,
      description,
    })),
    ['Carrots', 'Berries'].map((key, i) => ({
      key,
      rarity: 'Garden',
      n: d.found[key] || 0,
      icon: i ? 'berry' : 'carrot',
      i,
      id: 1,
      description: 'Plant, water and harvest.',
    })),
    dishes.map(([key, pair, method], i) => ({
      key,
      rarity: t(method),
      n: d.found[key] || 0,
      icon: ['cake', 'apple', 'carrot', 'berry', 'cake', 'star'][i],
      i,
      id: 9,
      description: pair.map(t).join(' + '),
    })),
    games
      .map(([key, cat, icon], i) => ({
        key,
        rarity: cat,
        n: d.records[key]?.plays || 0,
        icon,
        i,
        id: i,
        description: t('Best') + ' ' + (d.records[key]?.best || 0),
      }))
      .filter((e) => ![10, 11].includes(e.i)),
  ][tabs.indexOf(section)]
  const count = entries.filter((a) => a.n > 0).length
  return (
    <div className="stack">
      <Tabs options={tabs} active={section} set={set} />
      <div className="row spread">
        <b>
          {t('Discovered')} · {count} / {entries.length}
        </b>
        <div style={{ width: '42%' }}>
          <Bar v={count} max={entries.length} />
        </div>
      </div>
      <div className="folio">
        {entries.map(({ key, n, icon, id, i, rarity, description }) => (
          <button
            className={'specimen ' + (!n ? 'unseen' : '') + (rarity === 'Legendary' ? ' gilded' : '')}
            key={key}
            onClick={() => go('game' + id, 'book')}
          >
            <small className="row spread">
              <span>№ {String(i + 1).padStart(2, '0')}</span>
              {n ? <b>× {n}</b> : <LockKeyhole size={14} />}
            </small>
            <div className="fig">
              {section === 'Fish' ? <Fish index={i} /> : <Pixel name={icon} size={49} />}
            </div>
            <b>{n ? t(key) : '???'}</b>
            <small className="rarity">{t(rarity)}</small>
            <small>
              {n
                ? t(description)
                : t(
                    ['Catch to reveal', 'Grow to reveal', 'Serve to reveal', 'Finish a round'][
                      tabs.indexOf(section)
                    ],
                  )}
            </small>
          </button>
        ))}
      </div>
      <small>{t('Select an entry to visit its activity.')}</small>
    </div>
  )
}
export function Book() {
  return (
    <Panel title="Town Chronicles" icon="book" wide>
      <Chronicle />
    </Panel>
  )
}

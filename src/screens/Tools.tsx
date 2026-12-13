import { useEffect, useState } from 'react'
import { useTown, go, change, read, write, toast } from '../store'
import { day, dateAfter } from '../domain'
import { Volume2 } from 'lucide-react'
import Pixel from '../Pixel'
import { t } from '../words'
export function Calendar() {
  const { d } = useTown(),
    [start, week] = useState(0)
  return (
    <div className="stack">
      <div className="row spread">
        <button className="chip" onClick={() => week(start - 7)}>
          {t('Previous')}
        </button>
        <button className="flat" onClick={() => week(0)}>
          {t('Today')}
        </button>
        <button className="chip" onClick={() => week(start + 7)}>
          {t('Next week')}
        </button>
      </div>
      {Array.from({ length: 7 }, (_, i) => dateAfter(i + start)).map((k) => {
        const rows = d.tasks.filter((a) => a.due === k)
        return (
          <div className={'card ' + (k === day() ? 'selected' : '')} key={k}>
            <div className="row spread">
              <b>
                {new Date(k + 'T12:00:00').toLocaleDateString(d.lang, {
                  month: 'short',
                  weekday: 'short',
                  day: 'numeric',
                })}
              </b>
              <small>{rows.length ? rows.length + t(' due') : t('No deadlines')}</small>
            </div>
            {rows.map((a) => (
              <div className="row spread" key={a.id}>
                <p style={{ textDecoration: a.done ? 'line-through' : 'none' }}>{a.title}</p>
                {!a.done && !d.timer && (
                  <button
                    className="flat"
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
            ))}
          </div>
        )
      })}
    </div>
  )
}
function makeCards(text: string) {
  return text
    .split(/[\n。！？]|[.!?]\s+/)
    .map((v) => v.trim())
    .filter((v) => v.length > 3)
    .flatMap((v) => {
      const index = v.search(/[:：=]/)
      if (index > 0 && index < v.length - 1)
        return [{ q: v.slice(0, index).trim(), a: v.slice(index + 1).trim() }]
      const token = v.match(/[\p{L}\p{N}]+/gu)?.sort((a, b) => b.length - a.length)[0]
      if (!token || token === v) return []
      return [{ q: v.replace(token, '______'), a: token }]
    })
    .slice(0, 40)
}
export function Cards() {
  const [text, edit] = useState(() => read('sa-notes') || ''),
    [index, point] = useState(-1),
    [face, flip] = useState(false),
    [hint, show] = useState(false)
  const cards = makeCards(text),
    card = cards[index]
  useEffect(() => () => window.speechSynthesis?.cancel(), [])
  const speak = (s: string) => {
    window.speechSynthesis.cancel()
    const x = new SpeechSynthesisUtterance(s)
    x.lang = /[\u3400-\u9fff]/.test(s) ? 'zh-CN' : 'en-GB'
    window.speechSynthesis.speak(x)
  }
  return (
    <div className="stack">
      {index < 0 ? (
        <>
          <p>
            {t(
              'Paste your notes. Use one term and definition per line, or turn a sentence into a fill-in-the-blank card.',
            )}
          </p>
          <textarea
            aria-label={t('Notes')}
            maxLength={8000}
            rows={6}
            placeholder={t(
              'Slack: Unused capacity\nThe feasible region contains every point that meets all constraints.',
            )}
            value={text}
            onChange={(e) => {
              edit(e.target.value)
              write('sa-notes', e.target.value)
            }}
          />
          <small>
            {t(
              'Rule-based flashcards · Notes stay in this browser and are excluded from profile exports. Clear the box to erase them.',
            )}
          </small>
          <button
            className="btn primary"
            disabled={!cards.length}
            onClick={() => {
              point(0)
              flip(false)
              show(false)
            }}
          >
            {t('Review ')}
            {cards.length}
            {t(' cards')}
          </button>
        </>
      ) : (
        <>
          <div className="row spread">
            <b>
              {t('Card ')}
              {index + 1}
              {t(' of ')}
              {cards.length}
            </b>
            <button className="flat" onClick={() => point(-1)}>
              {t('Edit notes')}
            </button>
          </div>
          <div className="card center stack">
            <Pixel name="book" size={56} />
            <h3>{card.q}</h3>
            {face ? (
              <p>{card.a}</p>
            ) : hint ? (
              <p>
                {t('Starts with “')}
                {card.a.slice(0, 1)}” · {card.a.length}
                {t(' characters')}
              </p>
            ) : null}
            {'speechSynthesis' in window && (
              <button className="chip" onClick={() => speak(face ? card.a : card.q)}>
                <Volume2 size={18} />
                {t('Read aloud')}
              </button>
            )}
          </div>
          <div className="row">
            <button className="btn" onClick={() => show(true)} disabled={face}>
              {t('Hint')}
            </button>
            <button
              className="btn primary grow"
              onClick={() => {
                if (!face) return flip(true)
                flip(false)
                show(false)
                point(index === cards.length - 1 ? -1 : index + 1)
              }}
            >
              {face ? (index === cards.length - 1 ? t('Finish') : t('Next card')) : t('Show answer')}
            </button>
          </div>
        </>
      )}
    </div>
  )
}

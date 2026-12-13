import { useState } from 'react'
import { useTown, read, write, ring, toast } from '../store'
import { parsePairs, mathPack, battle, makeGrid, packs, type Pair } from './studyPack'
import { t } from '../words'
import { Bar } from '../ui'
import Pet from '../Pet'
import type { GameProps } from './Arcade'
function Setup({ i, set }: GameProps) {
  const { d } = useTown(),
    zh = d.lang === 'zh',
    math = i === 12,
    hunt = i === 13
  const [subject, choose] = useState('Operations Research'),
    [level, select] = useState(2)
  const [draft, edit] = useState(() => read('sa-pack') ?? read('sa-notes') ?? '')
  const custom = subject === 'Custom'
  const terms: Pair[] = custom
    ? parsePairs(draft)
    : packs[subject].map(([term, hint]) => [t(term), t(hint)])
  const start = () => {
    if (hunt) {
      const grid = makeGrid(terms, level === 2)
      if (grid.targets.length < 2) return toast(t('Need two distinct terms that fit the grid.'))
      set(grid)
    } else
      set({
        qs: math ? mathPack(level, zh) : battle(terms, level === 2),
        n: 0,
        score: 0,
        advanced: level === 2,
      })
  }
  return (
    <div className="stack">
      <div className="tabs">
        {(math ? ['Starter', 'Algebra', 'University'] : ['Starter', 'University']).map((v, j) => (
          <button
            className={level === (v === 'University' ? 2 : j) ? 'selected' : ''}
            key={v}
            onClick={() => select(v === 'University' ? 2 : j)}
          >
            {t(v)}
          </button>
        ))}
      </div>
      {math ? (
        <div className="card">
          <h3>{t(['Mental arithmetic', 'Linear equations', 'University mix'][level])}</h3>
          <p>
            {t(
              [
                'Multiplication and addition',
                'Solve for the missing variable.',
                'Derivatives, integrals, determinants, probability and linear optimization. Enter a numerical answer.',
              ][level],
            )}
          </p>
        </div>
      ) : (
        <>
          <label>
            {t('Study pack')}
            <select value={subject} onChange={(e) => choose(e.target.value)}>
              {[...Object.keys(packs), 'Custom'].map((k) => (
                <option key={k} value={k}>
                  {t(k)}
                </option>
              ))}
            </select>
          </label>
          {!custom ? (
            <button className="btn" onClick={() => choose('Custom')}>
              {t('Use my own subject')}
            </button>
          ) : (
            <>
              <small>
                {t(
                  'One term and definition per line. Any subject, up to 60 unique pairs. Saved on this device.',
                )}
              </small>
              <textarea
                aria-label={t('My study pack')}
                placeholder={
                  zh
                    ? '边际成本：多生产一单位的额外成本\n机会成本：放弃的最佳替代方案的价值'
                    : 'Marginal cost: Cost of one additional unit\nOpportunity cost: Value of the best alternative forgone'
                }
                rows={5}
                maxLength={12000}
                value={draft}
                onChange={(e) => {
                  edit(e.target.value)
                  write('sa-pack', e.target.value)
                }}
              />
              <div className="row spread">
                <small>
                  {terms.length} {t('valid pairs')}
                </small>
                <button
                  className="flat"
                  onClick={() => {
                    const s = read('sa-notes') || ''
                    if (!s) return toast(t('No card notes yet'))
                    edit(s)
                    write('sa-pack', s)
                  }}
                >
                  {t('Copy card notes')}
                </button>
              </div>
            </>
          )}
          <small>
            {hunt
              ? t(
                  level === 2
                    ? '12 × 12 · clues only, including backwards and diagonals. Use terms up to 12 letters.'
                    : '8 × 8 · visible words, across and down. Use terms up to 8 letters.',
                )
              : t(
                  level === 2
                    ? 'Mixed question directions · at least four pairs.'
                    : 'Match each definition with a term · at least three pairs.',
                )}
          </small>
        </>
      )}
      <button
        className="btn primary big"
        disabled={!math && terms.length < (hunt ? 2 : level === 2 ? 4 : 3)}
        onClick={start}
      >
        {t('Start round')}
      </button>
    </div>
  )
}
export function Learning(props: GameProps) {
  const { s, i, set, finish } = props,
    { p } = useTown(),
    [input, edit] = useState('')
  const { qs, n, score, pick, advanced } = s
  if (!qs) return <Setup {...props} />
  const q = qs[n],
    right = pick === q.answer
  const answer = (v: string) => {
    if (!v.trim() || pick) return
    const submitted = i === 12 ? String(Number(v)) : v
    if (submitted === q.answer) ring()
    set({ ...s, pick: submitted, score: score + Number(submitted === q.answer) })
  }
  return (
    <div className="stack">
      <div className="row spread">
        <Pet species={p.species} size={66} action={right ? 'happy' : 'study'} />
        <b>
          {t('Question')} {n + 1} / {qs.length}
        </b>
        <b>
          ★ {score}/{qs.length}
        </b>
      </div>
      <Bar v={n + Number(!!pick)} max={qs.length} />
      <h3>{q.ask}</h3>
      {advanced && i === 12 ? (
        <form
          className="row"
          onSubmit={(e) => {
            e.preventDefault()
            answer(input)
          }}
        >
          <input
            type="number"
            required
            step="any"
            className="grow"
            aria-label={t('Your answer')}
            placeholder={t('Your answer')}
            value={pick ?? input}
            disabled={!!pick}
            onChange={(e) => edit(e.target.value)}
          />
          {!pick && <button className="btn primary">{t('Check')}</button>}
        </form>
      ) : (
        q.options.map((v: string) => (
          <button
            key={v}
            disabled={!!pick}
            className={'btn ' + (pick && q.answer === v ? 'primary' : pick === v ? 'danger' : '')}
            onClick={() => answer(v)}
          >
            {v}
          </button>
        ))
      )}
      {pick && (
        <>
          <div className="card stack">
            <b>{right ? t('Correct!') : t('Correct answer') + ' · ' + q.answer}</b>
            <p>{q.explanation}</p>
          </div>
          <button
            className="btn primary"
            onClick={() => {
              edit('')
              if (n === qs.length - 1)
                finish(
                  Math.round((100 * score) / qs.length),
                  t('Correct answers') + ' · ' + score + '/' + qs.length,
                  undefined,
                  score * 2,
                )
              else set({ ...s, n: n + 1, pick: null })
            }}
          >
            {t(n === qs.length - 1 ? 'See result' : 'Next question')}
          </button>
        </>
      )}
    </div>
  )
}
export function Hunt(props: GameProps) {
  const { s, set, finish } = props,
    { targets, cells, size, hard, found, first, hints = [] } = s
  if (!size) return <Setup {...props} />
  function select(j: number) {
    if (first == null) return set({ ...s, first: j })
    const idx = targets.findIndex(
      ({ path }, k) =>
        !found.includes(k) &&
        ((first === path[0] && j === path.at(-1)) || (j === path[0] && first === path.at(-1))),
    )
    if (idx === -1) {
      if (first !== j) toast(t('Try another line.'))
      return set({ ...s, first: null })
    }
    ring()
    if (found.length + 1 === targets.length)
      return finish(targets.length * (hard ? 20 : 10) - hints.length * 3, 'All words found!')
    set({ ...s, found: [...found, idx], first: null })
  }
  return (
    <div className="stack">
      <div className="row spread">
        <b>
          {found.length}/{targets.length} {t('found')}
        </b>
        <small>{t('Tap first and last letter')}</small>
      </div>
      <div
        className={'hunt ' + (hard ? 'advanced' : '')}
        style={{ gridTemplateColumns: 'repeat(' + size + ',1fr)' }}
      >
        {cells.map((c, j) => (
          <button
            key={j}
            className={
              'chip ' +
              (j === first ? 'selected ' : '') +
              (found.some((idx) => targets[idx].path.includes(j)) ? 'found' : '')
            }
            onClick={() => select(j)}
          >
            {c}
          </button>
        ))}
      </div>
      {targets.map(({ name, word, hint }, i) => (
        <div key={i} className="row spread">
          <small
            className="grow"
            style={{ textDecoration: found.includes(i) ? 'line-through' : 'none' }}
          >
            <b>{!hard || found.includes(i) || hints.includes(i) ? name : '(' + word.length + ')'}</b> ·{' '}
            {hint}
          </small>
          {hard && !found.includes(i) && !hints.includes(i) && (
            <button className="chip" onClick={() => set({ ...s, hints: [...hints, i] })}>
              {t('Hint')} −3
            </button>
          )}
        </div>
      ))}
    </div>
  )
}

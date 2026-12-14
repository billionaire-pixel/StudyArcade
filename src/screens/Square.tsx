import { useEffect, useRef, useState } from 'react'
import { Camera, MessageCircle, Mail, RefreshCw, Send, Trash2, Trophy, PenLine } from 'lucide-react'
import { Panel, Tabs } from '../ui'
import { read, write, useTown, toast } from '../store'
import { t } from '../words'
import Pet from '../Pet'
import { Village } from '../village/Village'
import { examples, worlds, readable, type Home } from '../village/data'

export type Note = {
  home?: string
  id: string
  body: string
  nick: string
  parent: string | null
  photo: number
  created: number
  mine: number
  lane: string
}
type Board = {
  homes: Home[]
  notes: Note[]
  ranking: { nick: string; minutes: number; mine: number }[]
}
import { personal } from '../local'
const endpoint = '/api/square'
async function request(data?: any, village = false) {
  const res = await fetch(
    endpoint + (village ? '?village=1' : ''),
    data
      ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }
      : { cache: 'no-store' },
  )
  if (!res.ok) throw Error(String(res.status))
  return res.json()
}
async function compress(file: File) {
  if (!file.type.startsWith('image/') || file.type.includes('svg') || file.size > 15000000)
    throw Error()
  const image = await createImageBitmap(file)
  try {
    const scale = Math.min(1, 1440 / Math.max(image.width, image.height))
    const canvas = document.createElement('canvas')
    canvas.width = Math.max(1, Math.round(image.width * scale))
    canvas.height = Math.max(1, Math.round(image.height * scale))
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = 'white'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height)
    for (const quality of [0.86, 0.72, 0.56]) {
      const result = canvas.toDataURL('image/jpeg', quality)
      if (result.length < 1440000) return result
    }
    throw Error()
  } finally {
    image.close()
  }
}
function draftKey(lane: string) {
  return 'square-draft-' + lane
}
function LocalBoard({ tab }: { tab: string }) {
  const { d } = useTown()
  if (read('v-samples') === 'no') return null
  const world = Number(read('v-world')) || 0,
    cn = d.lang === 'zh'
  const people = examples(world, cn)
  const rank = tab === 'Focus board',
    question = tab === 'Ask a question'
  if (rank) people.sort((a, b) => b.minutes - a.minutes)
  return (
    <section className="demoFeed stack">
      <h3>
        {t('Demo neighbors')} · {t(worlds[world])}
      </h3>
      <small>
        {t(
          'Demo neighbors are fictional. Their times and questions are examples, separate from the focus board.',
        )}
      </small>
      {people.map((h, i) => (
        <div className="row card" key={h.id}>
          {rank && <b>#{i + 1}</b>}
          <Pet size={42} species={h.species} accessory={h.wear} />
          <div className="grow">
            <b>{h.nick}</b> <small>· {t('Demo')}</small>
            {!rank && <p>{question ? h.question : h.letter}</p>}
            {question && (
              <details>
                <summary>{t('Show hint')}</summary>
                <p>{h.hint}</p>
              </details>
            )}
          </div>
          {rank && <strong>{readable(h.minutes, cn)}</strong>}
        </div>
      ))}
    </section>
  )
}
export function Square() {
  const { d, p } = useTown()
  const [reading, openBoard] = useState(false)
  const [focusThread, highlight] = useState('')
  useEffect(() => {
    if (reading && focusThread)
      document.getElementById('message-' + focusThread)?.scrollIntoView({ block: 'center' })
  }, [focusThread, reading])
  const [tab, choose] = useState('Letters'),
    [board, show] = useState<Board>({ homes: [], notes: [], ranking: [] }),
    [status, connect] = useState('loading'),
    [busy, wait] = useState(false)
  const [nick, name] = useState(read('square-nick') || p.name),
    [body, edit] = useState(read(draftKey('letters')) || ''),
    [parent, reply] = useState(''),
    [photo, attach] = useState(''),
    [zoom, view] = useState(''),
    [remove, confirm] = useState('')
  const [replyText, answer] = useState(''),
    [loadingPhoto, encoding] = useState(false)
  const lane = tab === 'Letters' ? 'letters' : 'questions',
    rank = tab === 'Focus board',
    online = status === 'online'
  const total = Math.floor(
    d.sessions.reduce((n, s) => n + (s.kind === 'focus' ? s.seconds : 0), 0) / 60,
  )
  const active = useRef(0)
  async function refresh() {
    if (personal || location.protocol === 'file:' || document.querySelector('meta[name="portable"]')) {
      connect('offline')
      return
    }
    const gen = ++active.current
    try {
      const result = await request()
      if (gen !== active.current) return
      if (!Array.isArray(result.notes) || !Array.isArray(result.ranking)) throw Error()
      show(result)
      connect('online')
    } catch {
      if (gen === active.current) connect('offline')
    }
  }
  useEffect(() => {
    refresh()
    const id = setInterval(() => {
      if (!document.hidden && location.protocol !== 'file:') refresh()
    }, 30000)
    return () => {
      clearInterval(id)
      active.current++
    }
  }, [])
  useEffect(() => {
    if (!online) return
    const handle = setInterval(async () => {
      if (document.hidden || reading) return
      const gen = active.current
      try {
        const res = await request(undefined, true)
        if (gen === active.current && Array.isArray(res.homes))
          show((v) => ({ ...v, homes: res.homes }))
      } catch {}
    }, 4000)
    return () => clearInterval(handle)
  }, [online, reading])
  async function send(payload: any) {
    if (busy || !online) return
    wait(true)
    try {
      await request({ ...payload, nick: nick.trim() })
      write('square-nick', nick.trim())
      if (payload.action === 'post') {
        if (payload.parent) {
          reply('')
          answer('')
        } else {
          edit('')
          attach('')
          write(draftKey(lane), '')
        }
      }
      confirm('')
      toast(t('Updated'))
      await refresh()
      return true
    } catch (e) {
      toast(
        t(
          e.message === '429'
            ? 'Please wait a minute before posting again.'
            : 'Could not save. Please try again.',
        ),
      )
    } finally {
      wait(false)
    }
  }
  function menu(v: string) {
    highlight('')
    choose(v)
    edit(read(draftKey(v === 'Letters' ? 'letters' : 'questions')) || '')
    reply('')
    answer('')
    confirm('')
    view('')
  }
  const notes = board.notes.filter((n) => n.lane === lane && !n.parent)
  const who = !!nick.trim()
  function postRow(n: Note) {
    return (
      <div className="stack" key={n.id}>
        <div className="row spread">
          <b>
            {n.nick} {n.mine ? t('· You') : ''}
          </b>
          <small>
            {new Date(n.created).toLocaleString(d.lang === 'zh' ? 'zh-CN' : 'en-GB', {
              month: 'short',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            })}
          </small>
          {!!n.mine && (
            <button
              className="flat danger"
              disabled={busy}
              onClick={() => (remove === n.id ? send({ action: 'remove', id: n.id }) : confirm(n.id))}
              aria-label={t('Delete')}
            >
              {remove === n.id ? t('Confirm deletion') : <Trash2 size={17} />}
            </button>
          )}
        </div>
        <p style={{ whiteSpace: 'pre-wrap' }}>{n.body}</p>
        {!!n.photo && (
          <button
            className={zoom === n.id ? 'photo zoom' : 'photo'}
            onClick={() => view(zoom === n.id ? '' : n.id)}
          >
            <img src={endpoint + '?photo=' + n.id} alt={t('Question photo')} loading="lazy" />
          </button>
        )}
      </div>
    )
  }
  return (
    <>
      {personal && <div role="note" style={{textAlign:'center',padding:6}}>{d.lang==='zh'?'本机版 · 邻居为虚构角色，未开放联机、发帖和实时排名。':'Local demo · Fictional neighbors. Multiplayer, posting and live rankings are offline.'}</div>}
      <Village
        homes={board.homes || []}
        notes={board.notes}
        status={status}
        nick={nick}
        setNick={name}
        request={request}
        send={send}
        busy={busy}
        total={total}
        reading={reading}
        open={(v, id) => {
          menu(v)
          highlight(id || '')
          openBoard(true)
          if (online) refresh()
        }}
      />
      {reading && (
        <Panel
          title="Study Square"
          icon="home"
          wide
          onExit={() => {
            if (!busy && !loadingPhoto) {
              openBoard(false)
              highlight('')
              reply('')
              answer('')
              attach('')
              confirm('')
              view('')
            }
          }}
        >
          <div className="stack square">
            <div className="squareScene">
              <Pet size={75} species="Rabbit" />
              <div className="card">
                <h3>{t('A moment together')}</h3>
                <small>{t('Only people with site access can read shared posts and reply.')}</small>
              </div>
              <Pet size={72} species="Dog" />
            </div>
            <div className="row spread">
              <small className={online ? 'connected' : ''}>
                {t(
                  online
                    ? '● Connected'
                    : status === 'loading'
                      ? 'Connecting…'
                      : 'Offline · drafts stay here',
                )}
              </small>
              <button className="flat row" disabled={busy} onClick={refresh}>
                <RefreshCw size={14} />
                {t('Refresh')}
              </button>
            </div>
            <Tabs
              options={['Letters', 'Ask a question', 'Focus board']}
              active={tab}
              set={busy || loadingPhoto ? () => {} : menu}
            />
            <label>
              {t('Display nickname')}
              <input
                disabled={busy}
                maxLength={24}
                value={nick}
                onChange={(e) => name(e.target.value)}
                placeholder={t('Use a nickname')}
              />
            </label>
            {rank ? (
              <>
                <div className="card stack">
                  <div className="row">
                    <Trophy size={24} />
                    <b>
                      {t('My total')} · {total} {t('min')}
                    </b>
                  </div>
                  <small>
                    {t(
                      'Only your nickname and completed focus minutes from this browser are shared. Update manually. Self-reported, for fun.',
                    )}
                  </small>
                  <div className="row wrap">
                    <button
                      className="btn primary grow"
                      disabled={!online || busy || !who || !total}
                      onClick={() => send({ action: 'share', minutes: total })}
                    >
                      {t('Share my total')}
                    </button>
                    <button
                      className="btn"
                      disabled={!online || busy}
                      onClick={() => send({ action: 'withdraw' })}
                    >
                      {t('Leave board')}
                    </button>
                  </div>
                </div>
                {board.ranking.map((r, i) => (
                  <div key={i} className={'row card ' + (r.mine ? 'selected' : '')}>
                    <b>#{i + 1}</b>
                    <span className="grow">
                      {r.nick} {r.mine ? t('· You') : ''}
                    </span>
                    <b>
                      {r.minutes} {t('min')}
                    </b>
                  </div>
                ))}
                {online && !board.ranking.length && (
                  <small>{t('No one has shared a total yet.')}</small>
                )}
              </>
            ) : (
              <>
                <div className="card stack">
                  <div className="row">
                    {lane === 'letters' ? <Mail size={21} /> : <PenLine size={20} />}
                    <b>{t(lane === 'letters' ? 'Write a letter' : 'Ask a classmate')}</b>
                  </div>
                  <textarea
                    disabled={busy}
                    maxLength={1200}
                    rows={4}
                    value={body}
                    onChange={(e) => {
                      edit(e.target.value)
                      write(draftKey(lane), e.target.value)
                    }}
                    placeholder={t(
                      lane === 'letters'
                        ? 'How did studying feel today?'
                        : 'What have you tried? Which step is confusing?',
                    )}
                  />
                  <small>
                    {t(
                      'Your draft is saved locally. Remove names, contact details and student IDs before sharing.',
                    )}
                  </small>
                  {lane === 'questions' && (
                    <>
                      <label className="btn row">
                        <Camera size={18} />
                        {t(loadingPhoto ? 'Preparing…' : 'Take or choose a photo')}
                        <input
                          type="file"
                          accept="image/*"
                          hidden
                          disabled={loadingPhoto || busy}
                          onChange={async (e) => {
                            const file = e.currentTarget.files?.[0]
                            e.currentTarget.value = ''
                            if (!file) return
                            encoding(true)
                            try {
                              attach(await compress(file))
                            } catch {
                              toast(t('Select a smaller JPG or PNG under 15 MB.'))
                            } finally {
                              encoding(false)
                            }
                          }}
                        />
                      </label>
                      {!!photo && (
                        <>
                          <div className="photo">
                            <img src={photo} alt={t('Photo preview')} />
                          </div>
                          <button className="flat" onClick={() => attach('')}>
                            {t('Remove photo')}
                          </button>
                        </>
                      )}
                      <small>
                        {t('Check the preview before posting. The photo is not saved with the draft.')}
                      </small>
                    </>
                  )}
                  <div className="row spread">
                    <small>{body.length}/1200</small>
                    <button
                      className="btn primary row"
                      disabled={!online || busy || loadingPhoto || !body.trim() || !who}
                      onClick={() =>
                        send({ action: 'post', body, lane, photo: lane === 'questions' ? photo : '' })
                      }
                    >
                      <Send size={16} />
                      {t('Post to square')}
                    </button>
                  </div>
                </div>
                {online && !notes.length && (
                  <p className="small center">{t('No posts yet. You can be the first.')}</p>
                )}
                {notes.map((n) => (
                  <article
                    id={'message-' + n.id}
                    key={n.id}
                    className={'stack card ' + (focusThread === n.id ? 'selected' : '')}
                  >
                    {postRow(n)}
                    {board.notes
                      .filter((r) => r.parent === n.id)
                      .reverse()
                      .map((r) => (
                        <div className="reply" key={r.id}>
                          {postRow(r)}
                        </div>
                      ))}
                    {parent !== n.id ? (
                      <button
                        className="flat row"
                        onClick={() => {
                          answer('')
                          reply(n.id)
                        }}
                      >
                        <MessageCircle size={16} />
                        {t('Reply')}
                      </button>
                    ) : (
                      <>
                        <textarea
                          disabled={busy}
                          maxLength={1200}
                          rows={3}
                          placeholder={t('Share an explanation or an encouraging word.')}
                          value={replyText}
                          onChange={(e) => answer(e.target.value)}
                        />
                        <div className="row">
                          <button className="btn" onClick={() => reply('')}>
                            {t('Cancel')}
                          </button>
                          <button
                            className="btn grow primary"
                            disabled={!online || busy || !who || !replyText.trim()}
                            onClick={() => send({ action: 'post', body: replyText, parent: n.id })}
                          >
                            {t('Post reply')}
                          </button>
                        </div>
                      </>
                    )}
                  </article>
                ))}
              </>
            )}
            <LocalBoard tab={tab} />
            {!online && status === 'offline' && (
              <small>
                {t(
                  'Open the hosted version with an authorized account to post, reply or join the board.',
                )}
              </small>
            )}
          </div>
        </Panel>
      )}
    </>
  )
}

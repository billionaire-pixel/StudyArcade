// The platform supplies identity. Never return an account ID or email to another visitor.
const headers = { 'cache-control': 'private, no-store', 'x-content-type-options': 'nosniff' }
const json = (body, status = 200) => Response.json(body, { status, headers })
const fail = (status = 400) => json({ error: status }, status)
const key = (id) => 'questions/' + id + '.jpg'
const uuid = /^[0-9a-f-]{36}$/
const clean = (s, n) => (typeof s === 'string' && s.trim().length <= n ? s.trim() : '')
async function square(request, env, url) {
  const owner = request.headers.get('oai-authenticated-user-id')
  if (!owner) return fail(401)
  const db = env.DB
  if (!db) return fail(503)
  const sql = (s, ...args) => db.prepare(s).bind(...args)
  if (request.method === 'GET') {
    const photo = url.searchParams.get('photo')
    if (photo) {
      if (
        !uuid.test(photo) ||
        !(await sql('SELECT 1 FROM square_notes WHERE id=? AND photo=1', photo).first())
      )
        return fail(404)
      const img = await env.BUCKET.get(key(photo))
      return img
        ? new Response(img.body, {
            headers: {
              ...headers,
              'content-type': 'image/jpeg',
              'cross-origin-resource-policy': 'same-origin',
            },
          })
        : fail(404)
    }
    const homesQuery = sql(
      `SELECT h.id,h.nick,h.species,h.wear,h.house,h.tint,h.yard,h.world,h.zone,h.x,h.y,
 h.owner=? AS mine,h.seen>? AS live, r.minutes
 FROM square_homes h LEFT JOIN square_ranking r ON r.owner=h.owner ORDER BY h.created,h.id`,
      owner,
      Date.now() - 22000,
    )
    if (url.searchParams.has('village')) return json({ homes: (await homesQuery.all()).results })
    const [notes, ranking, homes] = await db.batch([
      sql(
        'WITH latest AS (SELECT id FROM square_notes WHERE parent IS NULL ORDER BY created DESC LIMIT 60) SELECT id, nick, body, lane, parent, photo, created, owner=? AS mine, (SELECT id FROM square_homes WHERE owner=square_notes.owner) AS home FROM square_notes WHERE id IN latest OR parent IN latest ORDER BY created DESC LIMIT 400',
        owner,
      ),
      sql(
        'SELECT nick, minutes, owner=? AS mine FROM square_ranking ORDER BY minutes DESC, updated LIMIT 100',
        owner,
      ),
      homesQuery,
    ])
    return json({ notes: notes.results, ranking: ranking.results, homes: homes.results })
  }
  if (request.method !== 'POST' || !request.headers.get('content-type')?.startsWith('application/json'))
    return fail(405)
  const origin = request.headers.get('origin')
  if ((origin && origin !== url.origin) || request.headers.get('sec-fetch-site') === 'cross-site')
    return fail(403)
  if (Number(request.headers.get('content-length')) > 1600000) return fail(413)
  const raw = await request.text()
  if (raw.length > 1600000) return fail(413)
  let data
  try {
    data = JSON.parse(raw)
  } catch {
    return fail()
  }
  if (!data || typeof data !== 'object') return fail()
  const { action, id, minutes } = data,
    nick = clean(data.nick, 24),
    now = Date.now()
  if (action === 'hideHome') {
    await sql('DELETE FROM square_homes WHERE owner=?', owner).run()
    return json({ ok: true })
  }
  const { world, zone, x, y, house, yard, tint, species, wear } = data
  const within = (n, max) => Number.isSafeInteger(n) && n >= 0 && n <= max
  if (action === 'move' || action === 'home') {
    if (!within(x, 1080) || !within(y, 640) || !within(zone, 3)) return fail()
    if (action === 'move') {
      const r = await sql(
        'UPDATE square_homes SET zone=?,x=?,y=?,seen=? WHERE owner=? AND id=?',
        zone,
        x,
        y,
        now,
        owner,
        id,
      ).run()
      return r.meta.changes ? json({ ok: true }) : fail(404)
    }
    if (
      !nick ||
      /[\r\n]/.test(nick) ||
      !within(world, 3) ||
      !within(house, 4) ||
      !within(yard, 3) ||
      !within(tint, 4) ||
      !['Cat', 'Rabbit', 'Dog', 'Dragon', 'Penguin', 'Hamster'].includes(species) ||
      !['none', 'hat', 'bow', 'crown', 'flower'].includes(wear)
    )
      return fail()
    await sql(
      `INSERT INTO square_homes (id,owner,nick,species,wear,house,tint,yard,world,zone,x,y,seen,created)
    VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(owner) DO UPDATE SET nick=excluded.nick,species=excluded.species,
    wear=excluded.wear,house=excluded.house,tint=excluded.tint,yard=excluded.yard,world=excluded.world,
    zone=excluded.zone,x=excluded.x,y=excluded.y,seen=excluded.seen`,
      crypto.randomUUID(),
      owner,
      nick,
      species,
      wear,
      house,
      tint,
      yard,
      world,
      zone,
      x,
      y,
      now,
      now,
    ).run()
    return json({ ok: true })
  }
  if (action === 'withdraw') {
    await sql('DELETE FROM square_ranking WHERE owner=?', owner).run()
    return json({ ok: true })
  }
  if (action === 'remove') {
    if (!uuid.test(id)) return fail()
    const entry = await sql('SELECT photo FROM square_notes WHERE id=? AND owner=?', id, owner).first()
    if (!entry) return fail(403)
    await sql('DELETE FROM square_notes WHERE id=? OR parent=?', id, id).run()
    if (entry.photo) await env.BUCKET.delete(key(id))
    return json({ ok: true })
  }
  if (!nick || /[\r\n]/.test(nick)) return fail()
  if (action === 'share' && Number.isSafeInteger(minutes) && minutes > 0 && minutes < 1e7) {
    await sql(
      'INSERT INTO square_ranking(owner,nick,minutes,updated) VALUES(?,?,?,?) ON CONFLICT(owner) DO UPDATE SET nick=excluded.nick,minutes=excluded.minutes,updated=excluded.updated',
      owner,
      nick,
      minutes,
      now,
    ).run()
    return json({ ok: true })
  }
  if (action !== 'post') return fail()
  let { lane, parent, photo } = data
  if (parent) {
    if (!uuid.test(parent) || photo) return fail()
    const row = await sql('SELECT lane FROM square_notes WHERE id=? AND parent IS NULL', parent).first()
    if (!row) return fail(404)
    lane = row.lane
  }
  const body = clean(data.body, 1200)
  if (!body || !['letters', 'questions'].includes(lane)) return fail()
  const rate = await sql(
    'SELECT COUNT(*) AS n FROM square_notes WHERE owner=? AND created>?',
    owner,
    now - 60000,
  ).first()
  if (rate.n >= 12) return fail(429)
  const postID = crypto.randomUUID()
  if (photo) {
    if (
      parent ||
      lane !== 'questions' ||
      typeof photo !== 'string' ||
      !photo.startsWith('data:image/jpeg;base64,')
    )
      return fail()
    let bytes
    try {
      bytes = Uint8Array.from(atob(photo.split(',')[1]), (c) => c.charCodeAt(0))
    } catch {
      return fail()
    }
    if (
      bytes.length > 1100000 ||
      bytes.length < 64 ||
      bytes[0] !== 255 ||
      bytes[1] !== 216 ||
      bytes[2] !== 255 ||
      bytes.at(-2) !== 255 ||
      bytes.at(-1) !== 217
    )
      return fail()
    await env.BUCKET.put(key(postID), bytes, { httpMetadata: { contentType: 'image/jpeg' } })
  }
  try {
    const added = await sql(
      'INSERT INTO square_notes(id,owner,nick,lane,parent,body,photo,created) SELECT ?,?,?,?,?,?,?,? WHERE ? IS NULL OR EXISTS (SELECT 1 FROM square_notes WHERE id=? AND parent IS NULL)',
      postID,
      owner,
      nick,
      lane,
      parent || null,
      body,
      photo ? 1 : 0,
      now,
      parent || null,
      parent || null,
    ).run()
    if (!added.meta.changes) return fail(404)
  } catch (err) {
    if (photo) await env.BUCKET.delete(key(postID))
    throw err
  }
  return json({ ok: true }, 201)
}
export default {
  async fetch(request, env) {
    const url = new URL(request.url)
    if (url.pathname === '/api/square') {
      try {
        return await square(request, env, url)
      } catch {
        return fail(503)
      }
    }
    if (url.pathname === '/' || url.pathname === '/index.html')
      return new Response(shell, {
        headers: { 'content-type': 'text/html;charset=utf-8', 'cache-control': 'no-cache' },
      })
    return env.ASSETS ? env.ASSETS.fetch(request) : fail(404)
  },
}

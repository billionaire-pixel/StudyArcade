import { sqliteTable, text, integer, index } from 'drizzle-orm/sqlite-core'
export const notes = sqliteTable(
  'square_notes',
  {
    id: text('id').primaryKey(),
    owner: text('owner').notNull(),
    nick: text('nick').notNull(),
    lane: text('lane').notNull(),
    parent: text('parent'),
    body: text('body').notNull(),
    photo: integer('photo').notNull(),
    created: integer('created').notNull(),
  },
  (t) => [index('thread_lookup').on(t.parent, t.created), index('note_time').on(t.created)],
)
export const ranking = sqliteTable('square_ranking', {
  owner: text('owner').primaryKey(),
  nick: text('nick').notNull(),
  minutes: integer('minutes').notNull(),
  updated: integer('updated').notNull(),
})

export const homes = sqliteTable('square_homes', {
  id: text('id').primaryKey(),
  owner: text('owner').notNull().unique(),
  nick: text('nick').notNull(),
  species: text('species').notNull(),
  wear: text('wear').notNull(),
  house: integer('house').notNull(),
  tint: integer('tint').notNull(),
  yard: integer('yard').notNull(),
  world: integer('world').notNull(),
  zone: integer('zone').notNull(),
  x: integer('x').notNull(),
  y: integer('y').notNull(),
  seen: integer('seen').notNull(),
  created: integer('created').notNull(),
})

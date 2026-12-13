import { createServer } from 'vite'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import test from 'node:test'
import assert from 'node:assert/strict'
test('simplified Chinese screen text includes revealed items, pet controls and all activity entry screens', async () => {
  const server = await createServer({
    server: { middlewareMode: true, hmr: false },
    optimizeDeps: { noDiscovery: true },
    appType: 'custom',
  })
  try {
    const read = async (n) => server.ssrLoadModule('/src/' + n)
    const { current, go } = await read('store.ts')
    const d = current()
    d.lang = 'zh'
    const { fishList, dishes } = await read('collections.ts')
    for (const [n] of [...fishList, ...dishes, ['Carrots'], ['Berries']]) d.found[n] = 1
    const { Game, Arcade } = await read('games/Arcade.tsx')
    const { Square } = await read('screens/Square.tsx')
    const { Tasks, Study, SmartBreak } = await read('screens/Study.tsx')
    const { Home, Shop, Badges, Stats, SettingsPage } = await read('screens/World.tsx')
    const { Calendar, Cards } = await read('screens/Tools.tsx')
    const { Book } = await read('Chronicle.tsx')
    const pages = {
      home: Home,
      shop: Shop,
      pets: Home,
      stats: Stats,
      badges: Badges,
      tasks: Tasks,
      focus: Study,
      breaks: SmartBreak,
      calendar: Calendar,
      cards: Cards,
      settings: SettingsPage,
      arcade: Arcade,
      book: Book,
      gardenBook: Book,
      recipes: Book,
      square: Square,
      exterior: Square,
    }
    for (let i = 0; i < 15; i++) pages['game' + i] = Game
    for (const [id, Page] of Object.entries(pages)) {
      go(id)
      const html = renderToStaticMarkup(createElement(Page))
      const txt = html
        .replace(/<[^>]*>/g, ' ')
        .replace(/\s+/g, ' ')
        .trim()
      if (id === 'book') assert.match(txt, /桥下闪过一道银光/)
      assert.doesNotMatch(
        txt.replaceAll('Mochi', '').replaceAll('StudyArcade', '').replaceAll('English', ''),
        /[A-Za-z]{2,}/,
        id + ' has untranslated text',
      )
    }
  } finally {
    await server.close()
  }
})

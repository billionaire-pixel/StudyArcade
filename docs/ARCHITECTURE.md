# How this build works

## Where to edit

| Files | Responsibility |
| --- | --- |
| src/main.tsx, src/ui.tsx | Illustrated town, guide, shared dialog, timers and navigation |
| src/domain.ts | Pet, task and inventory data, time accounting, coin limits and break recommendations |
| src/store.ts, src/profile.ts | Subscription, save validation, browser storage, cross-tab notifications and audio |
| src/plan.ts | Two-day linear program |
| src/screens/Study.tsx, src/screens/Tools.tsx | Tasks, timer, planner UI, Smart Break, calendar and local cards |
| src/screens/World.tsx | Pet care, room slots, wardrobe, shop, collection, badges, stats and backup |
| src/games/Arcade.tsx | Game catalogue, checkpoint, pause and results |
| src/games/Meadow.tsx | Fishing, gardening, bubbles and memory |
| src/games/Action.tsx, src/games/puzzle.ts | Number merging, sliding puzzle, Orchard Trail, Pet Jump and Fruit Catch |
| src/games/Learn.tsx, src/games/Cafe.tsx | Pet Home activities and the service counter |
| src/games/Practice.tsx, src/games/studyPack.ts | Custom review, word grid and graded math |
| src/Chronicle.tsx, src/collections.ts | Discovery pages, fish art and recipes |
| src/Sound.tsx, src/music.ts | Audio preferences, scheduling and synthesis |
| src/screens/Square.tsx, worker/index.mjs, db/schema.ts | Shared posts, images, owner checks and opt-in ranking |
| src/Pet.tsx, src/Pixel.tsx, src/words.ts | Pet artwork, pixel icons and translation dictionary |
| public/art, src/*.css, src/games/games.css | Environment artwork and responsive styles |
| tests/app.test.mjs | Automated domain, solver, save and puzzle checks |

## Focus and return

A focus session keeps the task ID, pet index, duration and end timestamp. The timer derives the remaining interval from the clock. Pausing clears the deadline and stores the remaining time. Visibility changes trigger a time check. Completion records the session and its paid ID in the same profile. The browser Web Locks API coordinates timer settlement when available. A completed minute earns two coins and one pet XP. Reaching the daily goal grants ten bonus XP once for that date. Each 100 XP advances a level. Opening a game pauses running focus. A planned break keeps counting during gameplay and raises a return dialog when time runs out.

Completed games have an independent round ID and can earn a combined 15 coins between completed focus sessions. Further play remains available. Tasks grant a one-time completion reward. A task bookmark remains editable in the study and completion views.

## Local persistence

The versioned **studyarcade-v1** JSON object includes tasks, pets, wallet, inventory, milestones, timer, active notice, plots, sessions, game records and preferences. The store writes a new revision for each accepted change. An unavailable storage API triggers an in-memory fallback with a visible warning. Each game can retain a **round-N** checkpoint. Revised restaurant and learning rounds use **round2-N** to avoid incompatible unfinished states. Card source text uses **sa-notes** separately. Active game checkpoints and notes have no cross-device backup. A user can edit local saves, so these records are unsuitable for competitive rankings.

## Two-day planner

For each unfinished task i and day d, let x(i,d) be nonnegative study minutes. Maximize the sum of priority(i) times x(i,d). Each day's allocations must fit the free minutes entered for that day. Total time per task cannot exceed its remaining workload. Variables after a due date are omitted. Daily capacities exclude breaks. An overdue task stays visible with uncovered minutes. The score represents scheduled time weighted by importance. Tied solutions may distribute work differently.

Try a high-priority task of 60 minutes due today and a medium-priority task of 80 minutes due tomorrow. Leave progress at zero.

| Free minutes today | Tomorrow | Optimal weighted minutes |
| --- | --- | --- |
| 50 | 60 | 270 |
| 70 | 60 | 320 |
| 50 | 80 | 310 |

The solver runs locally. This continuous model has integral capacities and a network structure. The UI displays rounded minute values. It does not optimize predicted grades, rest needs or cognitive load.

## Village

The village modules under src/village implement a deterministic 1080 × 640 pixel landscape, four palettes with seasonal landmarks, layered roof and garden sprites, a draggable camera and a grid navigator. Up to 16 plots fit a district. The neighbor list opens additional districts. Fictional residents are built in the client and never written to the server. Both the sample questions and hints use the current language.

Each player starts with free exterior defaults. Existing inventory keys are retained. Tier increments cost 65, 130, 230 and 380 coins. The current tier offsets future upgrade costs. Purchases and selected styles are stored in the existing local profile inventory so older backups remain valid. Furniture and exterior items have separate ownership keys.

Sharing is opt-in. D1 stores one square_homes record per authenticated account with a random public plot ID, house appearance, nickname, pet, home world, active zone, in-game coordinates and a presence timestamp. Polling checks house and pet changes around every four seconds. The owner sends position changes at most about once per 1.6 seconds while visible, and a periodic heartbeat while still. Presence expires after 22 seconds. The home remains available for a visit until explicitly hidden. Posts and focus minutes join on the server using owner identity. Hiding a home removes its link and position without deleting posts or ranking. The wallet is browser-managed and cosmetics are for casual play.

## Shared storage

The hosted build serves dist/client and a Worker entry at dist/server/index.js. A trusted access gateway supplies the authenticated identity. Never expose the Worker directly to an untrusted client that can set the identity header. The deploy host binds DB to D1 and BUCKET to R2. Drizzle migrations are generated with npm run db:generate. The portable source omits site identifiers and deployment credentials.

The square reads the latest 60 threads within a 400-row window and the top 100 focus totals. The visible panel refreshes every 30 seconds. A recent list limit is not a deletion schedule. The database associates published records with their account for deletion and updates, but public responses use display names and an ownership flag. Photos are re-encoded on the device to JPEG with a maximum side of 1440 pixels. A text draft stays local. Only a deliberate post uploads the attachment. Profile backups exclude board posts, photos, rankings and drafts.

## Smart Break

Each of six moods provides a preferred game order. The app filters for estimated duration, fills up to three choices and offers a screen-free break. The mood is optional and held in the current dialog. A one-minute budget excludes activities estimated at two or three minutes. Individual rounds can take longer. The timer offers the route back to the saved next step.

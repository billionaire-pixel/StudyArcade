# Master feature checklist

Playtest 03 · 13 December 2026. The acceptance column retains the full design. Implemented denotes a working path awaiting fuller testing. In Development denotes a partial path. See PLAYTEST.md for the exact tests run.

## Phase 1 • Foundation

| ID | Priority | Feature | Acceptance | Status | Evidence |
| --- | --- | --- | --- | --- | --- |
| F01 | Core | Guest entry | In the offline edition a new judge starts in one action without signing in. | Implemented | src/main.tsx |
| F02 | Core | Local progress | A refresh or reopen restores the pet, current task, timer, inventory and reward history. | Implemented | src/main.tsx |
| F03 | Core | Routing and settings | Working locations have keyboard-accessible routes, back navigation and saved preferences. | In Development | src/main.tsx |
| F04 | Core | Responsive UI | Test the main route at narrow and desktop widths without clipped controls. | Implemented | src/main.tsx |
| F05 | Core | Errors and validation | Bad names, dates, quantities and durations give useful inline feedback. | In Development | src/main.tsx |
| F06 | Core | Accessible foundation | Support labels, visible focus, reduced motion and touch controls in the first flow. | In Development | src/main.tsx |
| F07 | Full | Town map | All eight labeled locations and matching list links open a usable destination. | In Development | src/main.tsx |
| F08 | Full | Backup and migration | Import a validated backup without overwriting the previous profile on failure. | Implemented | src/profile.ts |

## Phase 2 • Pets

| ID | Priority | Feature | Acceptance | Status | Evidence |
| --- | --- | --- | --- | --- | --- |
| F09 | Core | Adoption | Choose and name a starter pet. Restore the same name and companion. | Implemented | src/screens/World.tsx |
| F10 | Core | Study together | The active pet accompanies focus, break and return with visible feedback. | Implemented | src/screens/World.tsx |
| F11 | Core | Care | Feeding or petting affects a bounded attribute and survives refresh. | Implemented | src/screens/World.tsx |
| F12 | Core | Experience | A valid session grants XP once and recalculates level. | Implemented | src/screens/World.tsx |
| F13 | Full | All six species | Adopt Cat, Dog, Rabbit, Hamster, Penguin and Dragon. Unlock and switch later pets. | Implemented | src/screens/World.tsx |
| F14 | Full | All care actions | Feed, play, bathe, rest, pet, dress and gift. Track fullness, happiness, cleanliness and energy. | In Development | src/screens/World.tsx |
| F15 | Full | Personality and growth | Distinct traits, growth stages, poses, animated reactions and accessories unlock without loss on absence. | In Development | src/screens/World.tsx |

## Phase 3 • Economy and world

| ID | Priority | Feature | Acceptance | Status | Evidence |
| --- | --- | --- | --- | --- | --- |
| F16 | Core | Wallet and ledger | Reject duplicate events, insufficient coins and negative stock. | In Development | src/screens/World.tsx |
| F17 | Core | Shop purchase | Show a price and use or equip a purchased item. A reload preserves ownership. | Implemented | src/screens/World.tsx |
| F18 | Core | Fish discovery | A catch updates the collection, stock and personal record once. | Implemented | src/screens/World.tsx |
| F19 | Full | Full catalogue | Food, toys, wearables, furniture, decorations, seeds and fishing equipment have prices and unlock conditions. | In Development | src/screens/World.tsx |
| F20 | Full | Room editor | Place and restore wallpaper, floor, bed, chair, table, plant, lighting and décor using pointer or keyboard. | In Development | src/screens/World.tsx |
| F21 | Full | Collection book | Track pets, fish, plants, flowers, recipes, furniture, clothing, accessories and badges. | In Development | src/screens/World.tsx |
| F22 | Full | Garden and pond | Shared plot state, crop growth, unlocks, decoration, rarity and gear persist across entry points. | In Development | src/screens/World.tsx |
| F23 | Full | Achievement Centre | Reward first study, cumulative hours, assignments, goals, games, fish, plants, pet growth, décor, quizzes and learning milestones. | In Development | src/screens/World.tsx |
| F24 | Full | Reward balance | Prevent farming through task toggles, break extensions or repeated rounds. No compulsory streaks or paid random rewards. | In Development | src/domain.ts |

## Phase 4 • Arcade

| ID | Priority | Feature | Acceptance | Status | Evidence |
| --- | --- | --- | --- | --- | --- |
| F25 | Core | Game host | Instructions, start, pause, resume, checkpoint, result, reward and cleanup work across mounted games. | In Development | src/games/Arcade.tsx |
| F26 | Full | Arcade Centre | Provide five categories, recommendations, individual statistics and high scores for 13 games. Pet Home hosts two care activities. | Implemented | src/games/Arcade.tsx |

## Phase 4 • Games

| ID | Priority | Feature | Acceptance | Status | Evidence |
| --- | --- | --- | --- | --- | --- |
| F27 | Core | Cozy Fishing | Cast, wait for a visual or sound cue and reel within a forgiving window. Save the fish, rarity and gear effect. See G01. | Implemented | src/games/Meadow.tsx |
| F28 | Extra | Garden Harvest | Plant a seed, water and harvest a crop or flower. Restore the same plot after reload and grant produce once. See G02. | Implemented | src/games/Meadow.tsx |
| F29 | Core | Bubble Pop | Tap bubbles or cycle targets by keyboard. Count each pop once, support quiet mode and stop on round end. See G03. | Implemented | src/games/Meadow.tsx |
| F30 | Core | Memory Match | Choose difficulty, flip pet pairs and track moves and time. Block a third flip during mismatch resolution. See G04. | Implemented | src/games/Meadow.tsx |
| F31 | Full | Number Grove | Merge equal numbers once per move toward 2048. Support arrows, swipe, restart, score and no-move detection. See G05. | Implemented | src/games/Action.tsx |
| F32 | Full | Sliding Puzzle | Choose a pet picture and size. Shuffle by legal moves, count moves and detect the completed picture. See G06. | In Development | src/games/Action.tsx |
| F33 | Full | Orchard Trail | Steer a growing trail toward fruit with keys or touch. Wrap at every edge and end on tail collision. See G07. | Implemented | src/games/Action.tsx |
| F34 | Full | Pet Jump | Jump with a tap or key, land on platforms, avoid obstacles and reach a short level finish with a score. See G08. | In Development | src/games/Action.tsx |
| F35 | Extra | Fruit Catch | Move a basket by touch or keys. Catch different fruits, verify misses and save the score and item reward. See G09. | Implemented | src/games/Action.tsx |
| F36 | Full | Pet Cooking | Take orders, choose two ingredients and a method, cook and serve guests. Finish the shift to receive treats. See G10. | Implemented | src/games/Cafe.tsx |
| F37 | Full | Pet Bath | From Pet Home, apply soap, clear bubbles and rinse using pointer or step controls. Award cleanliness only on completion. See G11. | Implemented | src/games/Learn.tsx |
| F38 | Full | Pet Dress Up | From Pet Home, choose owned clothes and accessories, preview, save and reload the outfit. Reject unowned items. See G12. | In Development | src/games/Learn.tsx |
| F39 | Full | Math Rush | Check starter, algebra and university levels including numeric answers and explanations. See G13. | Implemented | src/games/Practice.tsx |
| F40 | Full | Word Hunt | Choose a pack or enter custom terms. Test hints, reverse paths and diagonals on a 12 by 12 board. See G14. | Implemented | src/games/Practice.tsx |
| F41 | Full | Quiz Battle | Choose a built-in pack or create a custom subject. Check both quiz directions, explanations and scores. See G15. | Implemented | src/games/Practice.tsx |

## Phase 5 • Productivity

| ID | Priority | Feature | Acceptance | Status | Evidence |
| --- | --- | --- | --- | --- | --- |
| F42 | Core | Tasks | Create, select and finish a task with a subject and a next-step bookmark. | Implemented | src/screens/Study.tsx |
| F43 | Core | Pomodoro | Run a 25/5 or short custom focus and break. Start, pause, resume, reset and reconcile after tab changes. | Implemented | src/screens/Study.tsx |
| F44 | Core | History | Save one focus and one break, report actual minutes and preserve session history. | Implemented | src/screens/Study.tsx |
| F45 | Full | Task management | Edit, delete, prioritize and measure assignments, exams and quizzes by date, effort, difficulty and progress. | In Development | src/screens/Study.tsx |
| F46 | Full | All timer options | Support 50/10, arbitrary validated durations, in-app completion and optional permitted notifications. | In Development | src/screens/Study.tsx |
| F47 | Full | Daily and weekly plan | Calendar, deadline list, priority order, rest periods and editable schedule agree. | In Development | src/screens/Study.tsx |
| F48 | Full | Focus and audio | Show companion and task without distractions. Preview and shuffle four scores or select a soundscape. Adjust volume and mute. | Implemented | src/screens/Study.tsx |
| F49 | Full | Goals | Track daily, weekly and subject targets and grant milestone bonuses once per period. | In Development | src/screens/Study.tsx |
| F50 | Full | Insights | Show daily, weekly and monthly trends, task rate, subject distribution, break ratio, game usage, summaries and interactive accessible charts. | In Development | src/screens/World.tsx |

## Phase 6 • Intelligence

| ID | Priority | Feature | Acceptance | Status | Evidence |
| --- | --- | --- | --- | --- | --- |
| F51 | Core | Smart Break | Choose or skip mood, enter a time budget and receive a fit-based reason plus a non-game option. | Implemented | src/screens/Study.tsx |
| F52 | Core | Restore attention | Save a game at expiry. Offer return, extension or exit and restore the saved next step. | In Development | src/screens/Study.tsx |
| F53 | Full | Preferences | Support all six moods, preset and custom durations, optional post-break feedback and saved preferences. | In Development | src/screens/Study.tsx |
| F54 | Full | Quick plan | Prioritize by deadline, importance, remaining workload and availability with an explicit heuristic label. | In Development | src/screens/Study.tsx |
| F55 | Full | Mathematical optimization | Use a solver, report feasibility, compare scenarios and show uncovered workload. Never present estimates as optimal. | Implemented | src/plan.ts |
| F56 | Full | Adaptive schedule | Keep completed blocks locked. Replan future work and let the student preview or reject the changes. | Planned | |
| F57 | Full | Study Companion | Explain concepts and questions, give progressive hints, revision prompts and planning assistance. | Planned | |
| F58 | Full | Notes to learning aids | Generate summaries, quizzes with explanations and flashcards using selected notes. Require review. | In Development | src/screens/Tools.tsx |
| F59 | Full | Personalized advice | Offer progress insights, task prioritization and optional break suggestions with transparent inputs. | In Development | src/screens/Tools.tsx |
| F60 | Full | AI safeguards | Validate a suitable model and audience terms. Test timeouts, low memory, data consent and fallback labels. | Planned | |

## Phase 7 • Access and accounts

| ID | Priority | Feature | Acceptance | Status | Evidence |
| --- | --- | --- | --- | --- | --- |
| F61 | Full | Account lifecycle | Register, log in, view profile and log out without exposing previous user data. | Planned | |
| F62 | Full | Cloud save | Synchronize pets, tasks, study history, scores, inventory, room and preferences. Test conflict, offline and guest import paths. | Planned | |
| F63 | Full | Language support | Review all screens, errors, controls and instructions in English and Simplified Chinese. | In Development | src/words.ts |
| F64 | Full | Visual preferences | Follow the device clock for day at 07:00 and night at 19:00. Save contrast, text size and motion preferences. | Implemented | src/screens/World.tsx |
| F65 | Full | Assistive technology | Test screen reader labels, optional text-to-speech, alternate game input and accessible chart tables. | In Development | src/screens/World.tsx |
| F66 | Full | Additional customization | Persist saved outfits and accessory layers across pose and companion changes. | In Development | src/screens/World.tsx |

## Phase 8 • Verification

| ID | Priority | Feature | Acceptance | Status | Evidence |
| --- | --- | --- | --- | --- | --- |
| F67 | Core | Preview and production | Run an early preview and final deployment. Open production from a private window on phone and desktop. | In Development | PLAYTEST.md |
| F68 | Core | Prove the full demo route | Verify timing, persistence, rewards, return, failure recovery and selected games on the release build. | In Development | PLAYTEST.md |
| F69 | Core | Privacy review | Check permissions, public files, bundle, submitted media, credits, data and configuration. | In Development | PLAYTEST.md |
| F70 | Full | Full release regression | Execute all planned tests on supported browsers and devices. Resolve blockers before claiming completion. | Planned | |

## Phase 9 • Submission

| ID | Priority | Feature | Acceptance | Status | Evidence |
| --- | --- | --- | --- | --- | --- |
| F71 | Core | Public repository | Prepare a GitHub repository and accurate English README with build, usage, architecture, environment, tests, limits, license and attribution. | Planned | |
| F72 | Core | Devpost story | Write the actual inspiration, problem, audience, functionality, build, obstacles, achievements, learning, next steps and tools. | Planned | |
| F73 | Core | Demo video and images | Show verified features and add captions to a video under three minutes. Record real screenshots. | Planned | |
| F74 | Core | AI disclosure | Distinguish development tools, generated assets and any live model. Explain the actual implementation. | Implemented | ASSET_CREDITS.md |
| F75 | Core | Submit | Check the real ID field and prize choices. Confirm final submission and preserve private evidence. | Planned | |
| F76 | Full | Certificate follow-up | Check certificate availability, download when released and collect evidence for the university. | Planned | |

## Playtest 02 additions

| Feature | Acceptance | Evidence |
| --- | --- | --- |
| Town Chronicles | Grey undiscovered entries reveal species, crops, dishes or played games after completion. | src/Chronicle.tsx |
| Study Square | Members can reply to letters or photo questions and withdraw rankings. Offline drafts stay local. | src/screens/Square.tsx, worker/index.mjs |

## Playtest 03 additions

| Feature | Acceptance | Evidence |
| --- | --- | --- |
| Walkable square | Visitors can walk, drag, zoom and use four portals. | src/village/Explore.tsx |
| House progression | A hut is free. Buy and reuse houses, roof colors and garden decorations. | src/village/data.ts |
| Shared homes | Share, visit, move, update and hide homes. Optionally link focus totals and public posts. | worker/index.mjs |
| Offline neighbors | Hide labeled examples independently of real posts. | src/village/Village.tsx |

# Playtest 03 · 13 December 2026

Node 24 passed 34 automated checks, including legacy profile upgrades, balance protection, free re-equipping, route planning, bilingual residents and two simulated site identities sharing a nickname. The isolated database verified that their homes, positions, posts and published times stay linked to the correct identity. It also checked moving and hiding a property, preservation of shared posts, input ranges and unauthorized changes.

The Chrome preview used the portable build. We entered all four gates, opened a neighbor’s question and hint, panned the map, moved the pet and changed zoom. A 114-coin test profile previewed an unaffordable castle, then bought a 65-coin cottage and 25-coin fence. The cottage and 24 remaining coins persisted on reload. The example feed and its hide switch were checked separately. Inspected 320 and 390 pixel simulated viewports. Physical touch devices, multiple simultaneous hosted accounts and crowded districts still need testing. The hosted data was left untouched.

# Playtest 02 · 13 December 2026

Node 24 passed 28 tests and the optimized build. The suite now renders 31 Chinese screen and activity entry states, including unlocked pages. It also checks the two local theme boundaries, wrapping at every edge, audio note bounds, question pair parsing, quiz choices, math solutions, word placement, legacy save validation and distinct fish counts.

Chrome checks used the portable build on a local preview. Switching to Chinese preserved an existing profile. Random music showed a new title on skip and changed back to Preview after stopping. The first practice café order earned 25 points and advanced to order two. The book showed one unlocked carp and four locked fish. The discovered description initially stayed in English. This was corrected and a rendered text test verifies the translation. The offline square allowed drafting and disabled posting.

Two simulated identities used an in-memory SQLite database and a mock object store. Tests covered ranking updates and withdrawal, letters and replies, ownership checks, deletion and attachment retrieval. No live posts were created. Test with invited accounts before a wider rollout. Music quality, physical phone cameras, standalone Windows file handling and real multi-device behavior still need human review.

# Playtest 01 · 13 December 2026

## Automated checks

The local test run passed 14 of 14 cases on Node 24. The production build passed TypeScript checking and Vite bundling. Run npm test in the source folder to repeat the checks. Tests cover the timer, task payouts, wallet, rewards, mood filters, puzzle math, linear programming and profile validation.

- background focus expiry and reload settle once
- pause, long delay, resume, active pet and 50-minute payout
- task stays associated with the session and cannot be farmed
- retries, unique gear, insufficient funds
- break time, early exit, zero payout
- cap game currency and refill through studying
- daily goal bonus only once
- all moods fit all break lengths and return unique games
- merge tiles once and reject a duplicate move
- sliding boards are valid permutations and do not wrap rows
- LP optimizer returns all three planned what-if scores
- no optimized time for expired or completed tasks
- profile roundtrips after timer pause, game and focus payout
- reject incomplete, corrupt and unsafe profile data before restore

## Browser observations

- Created a revision task and next step. Opened the two-day planner. Paused a one-minute test at 00:51. Reloaded at 00:51, resumed and received 2 coins and 1 XP.
- Picked Mentally tired and a one-minute break. Popped twelve bubbles for 4 coins. After a fishing attempt, saw the break reminder and returned to the same task and next step.
- Turned over a mismatched pair and paused Memory Match. Inspected the home, town, arcade and layouts at desktop size and simulated widths of 320, 390 and 600 CSS pixels.
- With Easy cast enabled, caught a silver carp worth 30 points and 5 coins. Planted, watered and harvested carrots for 3 coins.
- Checked the standalone HTML through a local preview in Chrome. Verified its rendered town, guide, task creation and LP results. A pair of remaining workloads of 24 and 25 minutes at weight 2 yielded a score of 98. This test used a local web address. Windows file opening, installed speech voices, real phones and other browser engines still need checks.

## Feedback prompts

1. Which control was hardest to find on the first visit?
2. Was the break long enough to finish a satisfying action? Did the reminder help?
3. After returning, could you continue without rereading the task?
4. Which pet or game would you use again, and what would you change?

When reporting a bug, include the device, browser, action and visible result. Avoid sending private task content or an entire profile export.

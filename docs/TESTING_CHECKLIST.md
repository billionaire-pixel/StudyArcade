# Test register

This register tracks complete acceptance scenarios. See PLAYTEST.md for automated checks and smaller manual checks. A partial check leaves the full scenario open.

## End-to-end and platform checks

| ID | Area | Action | Expected result | Status | Actual and evidence |
| --- | --- | --- | --- | --- | --- |
| T01 | Guest mode | Open signed out in a fresh browser and name a pet. | Start without registration and display the correct name. | Not run | |
| T02 | Persistence | Buy an item, play a round and reopen the browser. | Pet, coins, stock, game snapshot and preferences agree. | Not run | |
| T03 | Input validation | Submit blank names, invalid dates and negative or excessive numbers. | Explain errors without changing saved data. | Not run | |
| T04 | Timer | Start a custom 1-minute session. Switch tabs, wait and return. | End once at the stored deadline. Record one session and 2 coins plus 1 XP. | Not run | |
| T05 | Pause | Pause with 30 seconds left. Refresh after a minute. | Approximately 30 seconds remain and the reward has not been granted. | Partial | Paused at 00:51 and reloaded successfully |
| T06 | Reset | Reset an unfinished timer and wait beyond the old deadline. | No reward or stale reminder appears. | Not run | |
| T07 | Duplicate finish | Open one session in two tabs and finish at expiry. Retry the event. | One reward and one completion record appear. | Not run | |
| T08 | Presets | Run 25/5, 50/10 and custom intervals using a controlled test clock. Repeat one real short path. | Completed preset totals are 50/25 and 100/50 coins/XP. Break minutes stay separate. | Not run | |
| T09 | Task edits | Create an exam and assignment, reschedule, complete, reopen and complete again. | The calendar agrees and the assignment reward can be claimed only once. | Not run | |
| T10 | Smart Break | Try all six moods and skip. Choose 1, 3, 5, 10 and a custom duration. | Every suggestion fits or has a safe pause point. Include a screen-free choice. | Not run | |
| T11 | Resume task | Bookmark “Find the pivot row”, play, extend once and return. | The same task and exact next step are visible. No second reward appears. | Not run | |
| T12 | Shop | Try insufficient funds, a legitimate purchase and a duplicate receipt. | No negative coins. Restore exactly the purchased quantity after reload. | Not run | |
| T13 | Pet care | Use each action at both attribute limits. Simulate time away. | No out-of-range values, losses, illness or guilt prompts. | Not run | |
| T14 | World | Open all eight destinations from map and list. Test direct URL refresh. | Each route is navigable and garden or pond state is shared. | Not run | |
| T15 | Inventory | Use a crop in a recipe, feed the pet and place furniture. | Stock is consumed once. Collections and room positions survive reload. | Not run | |
| T16 | Goals and stats | Cross midnight, finish a goal twice and check an empty period. | Correct local date grouping, one bonus and no invalid percentages. | Not run | |
| T17 | Network loss | Disconnect after load, play and save. Test a cold start separately. | Local actions succeed or explain limitations. Offline launch claims match actual behavior. | Not run | |
| T18 | Storage failure | Block storage, test a full quota and try a damaged backup. | No false success message or automatic deletion of the good save. | Not run | |
| T19 | Cloud sync | Use two signed-in devices, edit offline and reconnect twice. | Preserve conflicts for review. Wallet events apply once. | Not run | |
| T20 | Access control | Use two test profiles and then sign out. | Only the current owner's records are visible and writable. A guest sees no private profile. | Not run | |
| T21 | AI fallback | Simulate no worker, missing model, timeout and invalid quiz output. | Offer labeled local material. No unreviewed content enters Quiz Battle. | Not run | |
| T22 | Data privacy | Review requests and logs with mock notes, names and mood. | Only consented fields leave the device. No secrets in public assets or Git history. | Not run | |
| T23 | LP and heuristic | Run the three documented scenarios and an infeasible hard deadline. Disable the solver. | Show 270, 320 and 310 for the three examples. Label infeasibility and heuristic fallback clearly. | Not run | |
| T24 | Languages | Switch English and Simplified Chinese in a game and return. | Instructions, error messages and settings update without progress loss. | Partial | Language switch and 31 screen renderings |
| T25 | Keyboard and screen reader | Use Tab, Enter and Escape throughout. Try a screen reader and speech unavailable. | No traps, understandable names, visible focus, discrete time announcements and silent fallback. | Not run | |
| T26 | Responsive layout | Use 320, 390, 768 and 1440 px, landscape, zoom and a touch device. | No obscured controls. Game buttons, text and alternate gestures work. | Not run | |
| T27 | Themes and motion | Enable contrast, large type and reduced motion. Check 07:00 and 19:00. Reload. | Readable states, persistent preferences and no motion required to understand actions. | Not run | |
| T28 | Browser compatibility | Check Chromium, Firefox and Safari or WebKit where available. Record actual versions. | Identify any untested device explicitly. Repeat the primary journey across tested engines. | Not run | |
| T29 | Performance | Measure page start on a throttled phone. Open and close a game ten times. | Record timings, confirm no accumulating timers or audio, and keep optional models off first load. | Not run | |
| T30 | Production | Open release deep links, video and project link in a signed-out browser. | No login wall, broken route, placeholder or unrelated preview. | Not run | |
| T31 | Recovery | Roll back a test deployment to a compatible previous release. | Primary flow remains usable with a known-good save. | Not run | |
| T32 | Economy cap | Play repeatedly in one break and extend the same break. | Game coins stay at or below the cycle limit. Collection rewards and free play still work. | Partial | Unit test for cap and refill |

## Game acceptance

For each game run at least one normal round, one early exit and a restore. Test mouse or keyboard, touch or accessible alternative, the break deadline, saving, a repeated result, a personal record and cleanup. Verify the shared wallet, item or care outcome. Record each device. If a feature has no implementation, leave its test unrun.

| ID | Game | Specific check | Status | Actual and evidence |
| --- | --- | --- | --- | --- |
| G01 | Cozy Fishing | Cast, wait for a visual or sound cue and reel within a forgiving window. Save the fish, rarity and gear effect. | Partial | Easy cast, silver carp, 30 points, 5 coins |
| G02 | Garden Harvest | Plant a seed, water and harvest a crop or flower. Restore the same plot after reload and grant produce once. | Partial | Watered, harvested carrots and received 3 coins |
| G03 | Bubble Pop | Tap bubbles or cycle targets by keyboard. Count each pop once, support quiet mode and stop on round end. | Partial | Popped 12 and earned 4 coins |
| G04 | Memory Match | Choose difficulty, flip pet pairs and track moves and time. Block a third flip during mismatch resolution. | Partial | Three-pair deck, mismatch and pause |
| G05 | Number Grove | Merge equal numbers once per move toward 2048. Support arrows, swipe, restart, score and no-move detection. | Partial | Automated single-merge cases |
| G06 | Sliding Puzzle | Choose a pet picture and size. Shuffle by legal moves, count moves and detect the completed picture. | Partial | Automated board generation and adjacency |
| G07 | Orchard Trail | Steer a growing trail toward fruit with keys or touch. Wrap at every edge and end on tail collision. | Partial | Automated wrapping test |
| G08 | Pet Jump | Jump with a tap or key, land on platforms, avoid obstacles and reach a short level finish with a score. | Not run | |
| G09 | Fruit Catch | Move a basket by touch or keys. Catch different fruits, verify misses and save the score and item reward. | Not run | |
| G10 | Pet Cooking | Take orders, choose two ingredients and a method, cook and serve guests. Finish the shift to receive treats. | Partial | First order served in Chrome |
| G11 | Pet Bath | From Pet Home, apply soap, clear bubbles and rinse using pointer or step controls. Award cleanliness only on completion. | Not run | |
| G12 | Pet Dress Up | From Pet Home, choose owned clothes and accessories, preview, save and reload the outfit. Reject unowned items. | Not run | |
| G13 | Math Rush | Check starter, algebra and university levels including numeric answers and explanations. | Not run | |
| G14 | Word Hunt | Choose a pack or enter custom terms. Test hints, reverse paths and diagonals on a 12 by 12 board. | Not run | |
| G15 | Quiz Battle | Choose a built-in pack or create a custom subject. Check both quiz directions, explanations and scores. | Not run | |

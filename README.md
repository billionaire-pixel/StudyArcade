# StudyArcade · Playtest 03

**Study. Play. Recharge. Grow.**

Finish a study block with a pet, choose a short activity and return to the exact step you left unfinished. StudyArcade is a browser-based project for the Student Wellbeing & Productivity track. The hosted playtest has a shared Study Square for authorized participants. The portable edition is for individual use.

## Explore Study Square

1. Choose **Study Square / 同学广场** on the town map. Tap the ground to walk, drag to pan or use the arrow keys or WASD. The crosshair recenters on your pet.
2. Pick one of four gates at the fountain. If a gate leaves the screen, click the world name to travel. Blossom Park, Coral Bay, Maple Grove and Snowfall each have twelve fictional neighbors.
3. Tap a pet, speech bubble or house. Try Nori in Blossom Park for a question about shadow prices. Check a study hint or save a local favorite. Favorites move to the top of the list. In **Neighbors** you can hide all examples. The sample posts and times appear separately from real classmates.
4. Open **My house → Decorate exterior**, or **Pet Home → Exterior**. Choose a house, roof and yard. Previewing costs nothing. A pine cottage and daisy fence cost 90 coins together. A new player has 100 coins. Select **Buy and apply** to confirm. Reapplying an unlocked item is free.
5. Your first house follows you until shared. To show it to other authorized participants, use **My house → Share in this world** in the hosted version. Sharing also shows your in-game pet position while visiting the square, your shared posts and any focus total you already published. Update after changing a design, move the property from another world, or hide it. The focus board has a separate opt-in.
6. Visit a classmate’s house and choose **Read and reply** on their latest visible question. Use **Questions**, **Letters** and **Focus board** in the bottom toolbar to browse the full feed.

### 保存小提示

同一个在线地址和浏览器会继续使用旧存档。旧版离线文件请先到「设置」导出备份，然后在新版中恢复。新房屋和庭院的购买记录保存在个人进度里。世界选择、收藏邻居和是否显示示例邻居只保留在当前浏览器。外观分享、发帖、回复和真人排名需要已获授权的在线账号。

## A first visit

1. Open the private preview, or extract the portable download and open **StudyArcade.html** in a recent Chrome or Edge browser. The illustrated town is the home screen. Select the StudyArcade title to open the town guide.
2. Select Mochi in the upper left. You can name, adopt and switch among six companions without spending anything.
3. Choose **Start Focus**, then **Add task**. Enter a title such as “Revise simplex pivots” and a next step such as “Find the pivot row”. Save, select **1 min test** and start. A completed minute gives 2 coins and 1 XP.
4. Select **Take a break**, **Mentally tired**, **1** and **Bubble Pop**. Pop all 12 bubbles. Wait for the break reminder and select **Return to study**. Check that your task and next step are still there.
5. For fishing, visit **Fishing Pond**. Enable **Easy cast**, cast, wait for the green zone and reel in. Find the species in **Bag**, then **Collection**. Visit **Garden** to plant, water and harvest a crop in about 12 seconds.
6. Choose **Tasks** for the two-day LP planner, calendar and flashcards. Try **Arcade → Learn → Quiz Battle → University → Start round** for a five-question Operations Research review. The trophy opens badges, and **Stats** shows time by subject and game records.

## Try the changes

- Change language in **Settings → Language → 简体中文**. The device clock determines the theme. Day starts at 07:00 and night at 19:00.
- Choose **Start Focus → Study audio → Random music**. Listen before starting, skip ahead or adjust volume. The four compositions and soundscapes play locally. Preview stops when you leave the study screen. During focus, use Off or the speaker to silence music.
- Open **Town Chronicles**. Grey entries show discoveries you can still make. Select one to visit the activity. Check the fish, harvest, recipe and arcade tabs after you finish a round.
- **Orchard Trail** wraps horizontally and vertically. Avoid the moving tail.
- In **Pet Cooking**, start Practice. Match two ingredients and the cooking method on the order. Select Serve after cooking and finish all three orders to keep the treats and recipe discoveries. The restaurant supplies ingredients. Lunch and Rush add deadlines.
- **Pet Home → Care → Bath** and **Pet Home → Dress** keep the two care activities available outside the 13-game arcade.
- **Math Rush → University** accepts numbers and gives worked solutions. For **Quiz Battle** or **Word Hunt**, select **Use my own subject** and type a term and definition on each line. You can also copy card notes. Try this small custom pack.

```text
Duality: Linked bounds for paired optimization problems
Slack: Unused resource capacity
Simplex: A linear programming method that pivots between bases
Shadow price: The marginal value of one more resource unit within a valid range
```

University quizzes require at least four different pairs. University word grids use two to six terms with 2–12 letters, digits or Chinese characters. Try a hint if a definition is unfamiliar.

## Sharing and privacy

Only people granted access to the hosted site can read the shared space. Select a nickname and open Letters or Ask a question. Review your post before publishing. For a question you can attach a photo and inspect the preview. Remove names, school IDs, faces and contact details. Everyone with access can read and reply. Deleting your original post also removes its replies and photo.

The Focus board is optional. Share my total sends your nickname and total completed minutes on this browser. Press it again to update, or choose Leave board. Results are self-reported. Task titles and private notes stay on this device. Shared home, position, posts and ranking are linked by account while a home is visible. A visible pet may lag behind its owner by several seconds. In the portable version you can draft text, but sharing and replies require the hosted service.

## Develop on Windows

Use Node.js 24 with npm. Open the extracted **StudyArcade** folder in VS Code. Open a PowerShell terminal at the folder containing package.json. The first command downloads the locked packages.

```powershell
npm.cmd ci
npm.cmd run dev
```

Open the Local address that Vite prints. Stop the server with Ctrl+C. Run checks and preview an optimized build in the same folder.

```powershell
npm.cmd test
npm.cmd run build
npm.cmd run preview
```

For macOS or Linux, replace npm.cmd with npm. The default dev and preview commands run the individual experience, with no credentials required. A static host can serve **dist/client**. A connected release also requires the trusted identity, database and object storage described in the architecture notes. The regular Vite index.html expects a server. For double-click use, choose the separate StudyArcade.html in the portable release.

If npm reports a missing package.json, open the source folder inside the extracted folder. If audio is silent, interact with the page, check the speaker button and choose an ambient sound. A warning about externalized Node modules belongs to the solver's optional CLI adapter. The planner calls the built-in JavaScript solver. The portable version includes all art, fonts and required scripts.

## Saving and accessibility

Settings offers JSON export and restore, a daily goal, English and Simplified Chinese, reduced motion, high contrast and large text. Names, task entries, personal notes and shared messages keep their original language. Flashcard read-aloud depends on browser speech support and the installed voice. Some voices may use a network service.

A profile belongs to one browser and origin. Moving or renaming an offline file, switching browsers, clearing site data or closing a private window can lose access to local progress. **Export before switching**. Import asks before replacing the profile and clears unfinished rounds. Card notes, personal study packs, letter and question drafts, and the square nickname stay in that browser outside the backup. Shared data belongs to the hosted space. Photos and replies in progress are discarded when the screen closes. Store exports privately. Use one tab while playing.

## Build and limits

React, TypeScript, Vite, CSS, SVG pixel sprites, Web Audio and javascript-lp-solver power this prototype. The timer uses real elapsed time. Smart Break uses explicit mood and duration rules. Notes produce local practice cards from sentence patterns. The profile remains local. Cross-device profile sync, live generative tutoring and comprehensive device coverage remain open. Check the playtest log for observations and test boundaries.

## Project notes

- [Requirements](docs/PROJECT_REQUIREMENTS.md) and [feature register](docs/FEATURE_CHECKLIST.md)
- [Architecture and scheduling](docs/ARCHITECTURE.md)
- [Playtest log](docs/PLAYTEST.md), [test register](docs/TESTING_CHECKLIST.md) and [known issues](docs/BUG_TRACKER.md)
- [Development roadmap](docs/DEVELOPMENT_ROADMAP.md), [changes](docs/CHANGELOG.md) and [submission checklist](docs/SUBMISSION_CHECKLIST.md)
- [Asset credits and AI use](docs/ASSET_CREDITS.md) and [third-party notices](public/NOTICES.txt)

This is a solo student project with AI-assisted development. The participant retains the choice of publication and project license. No general redistribution license has been selected for the original project. Included third-party components retain their respective licenses.

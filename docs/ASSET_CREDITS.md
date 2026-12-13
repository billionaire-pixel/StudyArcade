# Art, dependencies and AI assistance

StudyArcade was developed with ChatGPT and Codex assistance for planning, implementation, debugging, test design, documentation and visual design. The solo participant supplied the concept, requirements and playtest priorities. Update this account with actual participant contributions and other tools before submitting.

- The town, portrait town, pet room and fishing pond are original AI-generated environment images made for this project with OpenAI image generation. They are bundled in public/art.
- The pet sprites, pixel icons, paw favicon, CSS animations, game logic and procedural Web Audio effects were created in code with AI assistance. The games use original visuals and familiar casual mechanics.
- Jersey 10 and Nunito are bundled from Fontsource under the SIL Open Font License. Lucide supplies interface icons. React, React DOM, Scheduler and javascript-lp-solver are bundled at runtime. Their notices are included in public/NOTICES.txt.
- Porch lanterns, Paper boats, Plum blossom and Last train home are code-authored sequences in src/music.ts. This release synthesizes notes, harmonics, envelopes and echoes with Web Audio. It embeds no external songs, loops or audio samples. No third-party music service is used.
- The included Sites build plugin carries its notice in scripts/sites-vite-plugin.LICENSE.
- The project uses TypeScript and Vite for development. See package-lock.json for dependency versions.
- The production app calls no generative AI service. Recommendations are rule-based. Flashcards use local text patterns. Study scheduling uses a linear programming solver. Browser speech synthesis is optional.

Review all credits before choosing a public license. Keep the included font and software notices with the release.

The village artwork in src/village/art.ts uses original pixel drawing routines for houses, gates, terrain, foliage, landmarks and lighting. Weather and movement use browser animation. Example neighbors, study prompts and letters are fictional and contain no live student data.

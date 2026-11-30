# AI-use log: Paper Clock Time Studio

Product: Paper Clock Time Studio (web app) by Bright EngMath
Tool used: Claude (AI coding assistant, Claude Code)

---

## 2026-11-29: First full build of the web app

### What Maya asked for and decided (her design decisions)
- **Project and audience:** a web app to teach and practise telling the time for Kindergarten to Grade 5 (age 5-11) and ESL learners, used for online teaching (screen sharing) and by children for practice.
- **Look and feel:** cute, bright, cheerful paper craft. Clocks made from thick coloured cardstock with paper texture, layered paper shapes with soft shadows, a brad fastener in the middle, hands cut from coloured paper, paper stickers and washi tape, a colourful craft-table background, and friendly paper characters (a cat, a bear, a bunny) who react to answers.
- **Colour idea:** the hour hand and the minute hand always keep their own colours (short red hour hand, long blue minute hand), and the same colours are used in the digital clock and in the words.
- **Animation ideas:** hands sweep smoothly, gears turn, numbers pop, a cuckoo bird pops out on the hour, the sky changes from morning to night.
- **UI rules:** chunky craft buttons and panels with square corners, a friendly readable font, big numbers; no emoji, no clip art, no purple gradients, no glows, no AI images; everything drawn in code.
- **Her logo:** the real Bright EngMath logo (attached by Maya) on the start screen and small in a corner, never on a white box.
- **The teacher chooses the clock:** 6 clock faces (classic, minute numbers, Roman, 12/3/6/9 only, no numbers, learning face with past/to halves), toggles (minute marks, minute numbers, hour hand only, both hands, geared or free hands), 12-hour or 24-hour digital, analog/digital/both, a day and night strip.
- **Every way to say the time, chosen by the teacher:** o'clock; past and to; digital reading; 12-hour with a.m./p.m.; 24-hour (with the "oh nine oh five" option); military hours (off by default); special words (noon, midday, midnight, morning/afternoon/evening/night, about/nearly/just after).
- **British or American options:** quarter past / quarter after, twenty-five to / twenty-five of, half past two / two thirty.
- **Teach mode, lessons, 8 practice types, 5 levels, "Fix my mistakes", 3 games** (Cuckoo Clock Race, What Time Is Tom?, Time Bingo for a whole online class), rewards (stars unlock clock designs, stickers and characters).
- **Teacher mode with a small PIN** and a "Teacher tip" panel in Thai for each lesson.
- **No voice and no text-to-speech** (Maya speaks the English herself). Sound effects made in code with a mute button: tick-tock, paper click, cuckoo, chime, correct chime, gentle "hmm", sticker pop, fanfare.
- **Devices:** laptop fullscreen and Zoom, iPad portrait and landscape with smooth dragging, phone, school Chromebooks, works offline from one HTML file.
- **Quality rules:** test everything with Playwright, check every minute of the day in code, check every elapsed-time answer, check screenshots at 5 screen sizes, check every English sentence.

### What AI did
- Wrote all the code (HTML, CSS, JavaScript) in one offline file: `Paper-Clock-Time-Studio.html` (source in `paper-clock-time-studio/src`, built with `build.py`).
- Drew all pictures in code following Maya's brief: paper clocks, gears, cuckoo clock house, sky, day strip, paper characters, activity pictures, stickers.
- Wrote the time-language engine for all 7 ways of saying the time and the British/American options, the lesson texts, question generators, explanations, game logic and the Thai/English teacher tips (Maya to review).
- Made the sound effects with the Web Audio API (no audio files).
- Built the automatic checks: every minute 00:00-23:59 for every word style, digital time, a.m./p.m., 24-hour and hand angles; every elapsed-time answer; a Playwright run through every screen, face, toggle, lesson, practice type, level and game; screenshots at laptop, iPad and phone sizes.
- Embedded Maya's logo and open-licence fonts (SIL Open Font License) so the app works offline.

---

## 2026-11-30: Redesign (Maya's request)

### What Maya asked for and decided
- Redesign so the app looks modern and more fun to play, with a bright, cute theme and more animation.
- She did not like the old font (Fredoka) and asked for a new one.
- She chose the **Candy Pop Sticker** theme (cream ground, bubblegum pink, sunny yellow, sky blue, mint, thick black outlines and hard offset shadows) from 4 options.
- She chose **Baloo 2** (headings) + **Andika** (body text, school-style letters for young readers) from 4 font options.
- She approved all 11 extra fixes AI suggested (empty space on big screens, buttons off-screen at 1366x768, plain menu cards, still characters, faint hand highlight in lessons, crowded learning face, Level 5 elapsed time too easy, a.m./p.m. picture hint, grey "Fix my mistakes" button, phone layout, Thai tips to be reviewed by Maya).
- The hour hand stays red and the minute hand stays blue (her earlier decision).

### What AI did
- Rewrote the whole stylesheet in the chosen theme and fonts; outlined sticker-style clocks, gears and characters.
- Added animations: screen and card entrances, wiggling buttons, blinking and breathing characters, a friend who pops up to cheer correct answers, sparkles, springy clock hands, numbers that pop as the minute hand passes, flipping digital digits, cuckoo pop on the home screen.
- Made the 11 fixes and re-ran every check (every minute of the day, every elapsed time, 388 Playwright checks, screenshots at 5 screen sizes).

## Change log (add a line for each change Maya asks for)

| Date | What changed | Why (if Maya said) | Who decided |
|---|---|---|---|
| 2026-11-29 | First full build of the web app (see above) | New product: telling the time, K-5 and ESL | Maya (brief and all design choices); AI (code and drawings) |
| 2026-11-30 | Redesign: Candy Pop Sticker theme, Baloo 2 + Andika fonts, new animations, 11 fixes | Look modern, more fun, brighter and cuter; old font not wanted | Maya (theme, font, approved fixes); AI (code) |
| 2026-11-30 | Finished remaining items: Thai teacher tips rewritten more clearly, new "Hide answers" button in Teach (children say the time first, then the teacher shows the answer), touch-drag, sound, mute and full-screen checks added | Maya asked to finish the remaining work | Maya (approval); AI (code, tips draft, tests) |
| 2026-11-30 | Ways to say the time: one way at a time by default (chips to switch, "Several ways" option); right column of Teach fills the space evenly; black outlines removed from boxes and buttons; practice + a 10-question Mini test for every lesson (answers and review at the end, best score saved) | Showing every way at once was too much and confusing; black boxes looked heavy; children need exercises and a test after each lesson | Maya (all decisions); AI (code, test questions, tests) |
| 2026-11-30 | TPT pack (tptl): 4 thumbnails from real app screens, 7-page Preview PDF, 2-page How to Use PDF, listing copy file; review now also shows the child's wrong choice in Read the clock, 12/24-hour and elapsed time | Getting ready to sell on TPT | Maya (asked for the pack, will check wording and price); AI (designs, screenshots, listing draft, packaging) |

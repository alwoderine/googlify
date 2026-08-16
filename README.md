<h1 align="center">Googlify 📄</h1>

<p align="center">
  <b>Google won't hand you LeetCode. It hands you a blank Google Doc, a stranger, and 45 minutes.</b><br>
  Googlify turns every LeetCode problem into <i>that</i> — so the real thing isn't the first time you've felt it.
</p>

<p align="center">
  <a href="#install"><img alt="Chrome Extension" src="https://img.shields.io/badge/Chrome-Extension-4285F4?logo=googlechrome&logoColor=white"></a>
  <img alt="Manifest V3" src="https://img.shields.io/badge/Manifest-V3-34A853">
  <a href="LICENSE"><img alt="MIT License" src="https://img.shields.io/badge/License-MIT-yellow"></a>
  <img alt="No tracking" src="https://img.shields.io/badge/Data-100%25%20local-EA4335">
</p>

---

## Why this exists

You've done 300 LeetCode problems. You still freeze in the real interview — because
you never practiced the *real* interview. On LeetCode you get examples handed to you,
a syntax highlighter, autocomplete, and a **Run** button that tells you the answer.

In a Google interview you get **none of that**:

| LeetCode gives you | A Google interview gives you |
| --- | --- |
| Examples + constraints, right there | Nothing — you have to **ask** for them |
| Syntax highlighting & autocomplete | A blank Google Doc in Arial 11 |
| A Run button to check yourself | A human watching you reason |
| Unlimited time | ~45 minutes, ticking |

Googlify removes the training wheels so the muscle you build is the one you'll
actually need: reading a bare problem statement, **asking clarifying questions**,
and writing correct code you can't compile.

## What it does

- **📄 Real Google Docs layout** — top bar, menus, pill toolbar, ruler, and a white
  page on the classic Docs background. Even the browser tab renames itself to
  *"Technical Interview - Google Docs"* with the Docs favicon, so a glance at your
  tab strip doesn't break the illusion.
- **🙊 Examples & constraints are hidden** until you ask. An **Interviewer panel**
  sits bottom-right; click *"Could you give me an example?"* or *"What are the
  constraints?"* and the interviewer "pastes" them into the doc with a live-edit
  highlight and their name flag. Follow-ups are gated the same way. **Forgetting to
  ask is the point** — that's the habit this trains.
- **🚫 No compiler** — no Run, no Submit, no syntax highlighting, no autocomplete,
  no bracket matching. Just Arial 11pt on white. Tab inserts a real tab, whitespace
  is preserved, and paste is forced to plain text.
- **⏱️ 45-minute countdown** in the top bar (click to pause). The interviewer warns
  you at 5 minutes left and calls time at 0:00.
- **✍️ Docs-style formatting that actually works** — Bold/Italic/Underline
  (Ctrl+B/I/U), bulleted and numbered lists, indent/outdent, undo/redo, clear
  formatting, and a spellcheck-squiggle toggle. The rest of the toolbar is
  decorative — exactly like the parts of Docs you never touch.
- **✅ Finish → submit for real** — when you're done, one click copies your solution
  to the clipboard and drops you back on the real LeetCode page to paste and Submit.
  Like real life: the interview ends first, *then* you find out if it compiles.
- **💾 Autosave** — your writing and which sections you revealed are saved per
  problem, so a refresh (or coming back tomorrow) picks up exactly where you left off.

## Install

Googlify isn't on the Chrome Web Store yet, so load it unpacked — it takes 30 seconds:

1. **Download it** — [download the ZIP](../../archive/refs/heads/main.zip) and unzip it,
   or clone:
   ```bash
   git clone https://github.com/alwoderine/googlify.git
   ```
2. Open **`chrome://extensions`** in Chrome.
3. Turn on **Developer mode** (toggle, top-right).
4. Click **Load unpacked** and select the folder you just cloned or unzipped.
5. Open any LeetCode problem — for example
   [Two Sum](https://leetcode.com/problems/two-sum/). **Interview mode starts
   automatically.** 🎉

Works in any Chromium browser: Chrome, Edge, Brave, Arc, Opera.

## How to use it

Open a problem and treat it like the real thing:

1. **Read the statement.** That's all you get. No examples, no constraints.
2. **Ask for what you need.** Use the Interviewer panel chips —
   *"Could you give me an example?"*, *"What are the constraints?"*. In a real
   interview nobody volunteers these; asking is scored.
3. **Talk through your approach before you type.** Write your plan in the doc
   above your code — interviewers want to hear the plan first.
4. **Write the code by hand.** No autocomplete, no compiler. Re-read it like a
   human would; that's what you'd do on a whiteboard.
5. **Hit Finish** when you're done (or when time is called), then paste into
   LeetCode's editor and Submit to find out if you actually got it.

### Controls

| Action | How |
| --- | --- |
| Toggle interview mode on/off | **`Alt+G`**, or click the extension icon |
| Ask for examples / constraints / follow-up | Chips in the Interviewer panel |
| Pause/resume the timer | Click the timer in the top bar |
| Done — go submit for real | **✓ Finish — submit on LeetCode** |
| Leave interview mode | **End interview** |
| Start the problem over | **Reset doc** |

The two exits differ on purpose:

- **Finish** ends the interview *for this problem only* — your solution goes to the
  clipboard, and the next problem you open starts a fresh interview. Best for
  grinding a list. `Alt+G` reopens the doc if you want to review what you wrote.
- **End interview** turns Googlify off *for the whole tab* until you press `Alt+G`
  again — use it when you just want to browse LeetCode normally.

## Practice tips

- **Say your reasoning out loud** while you type, even alone. The doc is silent;
  a real interviewer isn't, and narrating is half the evaluation.
- **Don't reveal the examples immediately.** Try to restate the problem in your own
  words first, then ask — that's the order that impresses.
- **Leave your mistakes in the doc.** Crossing something out and explaining why is
  a real signal; a suspiciously clean doc isn't.
- **Trace your code by hand on the revealed example** before hitting Finish. That
  hand-trace *is* the "Run" button you don't get.

## Privacy

Googlify makes **no network requests of its own** beyond asking LeetCode for the
problem statement — the same request the page already makes, using your existing
session. Your writing never leaves your browser; it lives in `localStorage` on your
own machine. There is no analytics, no telemetry, no account, no server.

## How it works

| File | Role |
| --- | --- |
| [`manifest.json`](manifest.json) | Manifest V3 definition, `Alt+G` command, content-script registration |
| [`content.js`](content.js) | Fetches the problem, splits statement / examples / constraints / follow-up, renders the Docs UI, interviewer panel, timer, autosave, and clipboard hand-off |
| [`googlify.css`](googlify.css) | The Google Docs look, fully scoped under `#googlify-root` |
| [`background.js`](background.js) | Relays toolbar-icon clicks and the `Alt+G` command to the page |
| [`icons/`](icons/) | Extension icons |

The problem statement comes from LeetCode's own GraphQL API — the same endpoint the
site uses — with a DOM-scraping fallback, so it keeps working when LeetCode
redesigns its UI. Sections are split by the marker elements LeetCode uses for
examples and constraints, then hidden until asked for. The real page is never
destroyed, just visually hidden, so exiting restores it instantly.

## Known limitations

- **Premium-locked problems** only load if your logged-in account has access.
- **Finish copies the whole doc**, approach notes included. Delete the prose after
  pasting, or select just your code and copy it yourself before finishing.
- The "interviewer" is **scripted, not AI** — it reveals sections and watches the
  clock. It doesn't read or judge your solution. That's deliberate: the value is in
  the constraints, not in a chatbot.

## Contributing

Issues and PRs welcome — especially reports of problems that parse oddly (paste the
problem URL) and support for other interview-style layouts.

## License

[MIT](LICENSE) — do whatever you want with it. Good luck in the interview. 🍀

> Not affiliated with, endorsed by, or sponsored by Google or LeetCode. "Google",
> "Google Docs", and "LeetCode" are trademarks of their respective owners; this is
> an independent practice tool that imitates a document layout for interview
> rehearsal.

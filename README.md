# claude-mods

Claude Code mods by [ReesMehorst](https://github.com/ReesMehorst).

## Install

```
/plugin marketplace add ReesMehorst/claude-mods
/plugin install usage-band@reesmehorst
/plugin install github-pane@reesmehorst
/plugin install test-pane@reesmehorst
/plugin install theme-builder@reesmehorst
```

Answer `y` to add the marketplace, then pick a scope.

## Mods

### usage-band

[Full README](./usage-band/README.md)

A band above the prompt that shows where your session stands, with a small orange mascot
that tells you the one thing worth doing next.

<img width="768" alt="The usage band: the mascot sprinting above the card, saying the 5h limit is hit ~19:00 at this pace; segments for context, cache, 5h limit, weekly, API value and tokens" src="usage-band/assets/band.png" />

**The mascot** (desktop, VS Code, mobile) stands on the band's edge. Its mood follows the most
urgent thing, and its bubble offers the one action that fits, with *Later* to hide it:

| <img src="usage-band/assets/moods/warm.svg" width="72" alt="Mascot in sunglasses with a hot drink" /> | <img src="usage-band/assets/moods/live.svg" width="72" alt="Mascot bouncing, arms up" /> | <img src="usage-band/assets/moods/soon.svg" width="72" alt="Mascot shivering in a scarf" /> | <img src="usage-band/assets/moods/keep.svg" width="72" alt="Mascot at a campfire" /> | <img src="usage-band/assets/moods/cold.svg" width="72" alt="Mascot frozen in ice" /> | <img src="usage-band/assets/moods/full.svg" width="72" alt="Mascot under a stack of papers" /> | <img src="usage-band/assets/moods/pace.svg" width="72" alt="Mascot sprinting" /> | <img src="usage-band/assets/moods/budget.svg" width="72" alt="Mascot flipping its last coin" /> |
|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|
| Cache warm | Turn running | Cache running out<br>*Keep it warm* | Keep-warm on | Cache cold<br>*Turn on keep-warm* | Context filling<br>*Compact now* | Limit on pace past 100% | Budget nearly spent |

**Segments**, one row, each with a picture and at most one short line:

- **Context**: a ring; *~N turns left* (to 80%) or *Time to compact*.
- **Cache**: a thermometer that drains as the prompt cache's lifetime runs out; *Keeping warm*,
  *Running out* or *Expired*.
- **5h limit** (plan): a bar with what is used, a hatched forecast of where the window lands at
  this pace and a tick for now; *Runs out ~HH:mm* or *Resets HH:mm*.
- **Weekly** (plan): seven day tiles in GitHub greens, brighter for a heavier day, today ringed.
  The tiles come from samples taken at the end of each turn while the mod runs (kept across
  sessions), so days without Claude Code open stay blank.
- **API value** (plan): what the session would cost on API credits; *Runs out ~HH:mm* for the
  first limit you are on pace to hit.
- **Spend** (API credits with a budget): a fuel gauge, green to 75%, amber to 90%, red after;
  *Runs out ~HH:mm* or *Over budget*. Without a budget, spend with `$/hr`.
- **Tokens**: a split bar of cache reads, new input and output; *xx% cache read*.

The **⋯** button opens the band's actions:

<img width="768" alt="The ⋯ dropdown: Compact conversation (42%), Clear conversation, Keep cache warm (on), Refresh numbers, Collapse band" src="usage-band/assets/dropdown.png" />

**Collapse band** (or `/usage-band`) folds it to one line of chips, the mascot still in its
mood; *Show* brings the band back, and the choice is remembered:

<img width="768" alt="The compact band: the mascot, then chips for context 37%, cache 60m, 5h 50%, week 50% and API value $16.83" src="usage-band/assets/compact.png" />

**Plan vs API**: the band says "Plan usage" once your subscription reports rate limits, "API
usage" once something is billed without them, and "Usage" before either. A plan never talks
budget and API never talks pace; on API credits the keep-warm suggestion says the pings are billed.

**Monthly spend**: `/spent` shows what the month has cost so far: *API spend* for turns billed on
API credits, and *Plan usage* (the same turns at API prices, included in your plan) for turns on a
subscription, plus where the month lands at the pace so far once three days are tracked. Each
finished turn adds its own cost to a total kept across sessions, so it counts only what the mod
saw: days before you installed it, or with Claude Code open without it, are not in the sum (the
header says *tracked since* the first day). A new month starts from zero.

With the keep-warm proxy on, `/spent` also lists the proxy's pings: how many, the tokens they read
from cache or wrote, and an estimate (`~$`) at API prices. Claude Code's own cost figure leaves
pings out, so they are kept apart and not added to the totals above. The estimate uses a price
table in `summarize.ts`, copied from Anthropic's model pricing (cache reads, 5-minute and 1-hour
writes, and Haiku 5.5's higher price over 100k tokens). A model missing from the table is counted
in tokens and left out of the estimate, and the line says how many. Prices change, so treat it as
an estimate.

The total lives on this machine and only counts local sessions where the mod is loaded. It won't
count:

- **Cloud sessions** (claude.ai/code): they run on a remote machine without your installed mods.
- **Other computers**: each install keeps its own total.
- **Turns before you installed it**, or from sessions running without the mod.

For your full plan usage, see the usage page in your claude.ai account settings.

**Prompt cache and keep-warm**: the cache your chat rides on lapses after 5 minutes, or 1 hour
when it was written that way; the next message then re-caches the whole context. A toast warns
before it lapses and when it has (not while the context is under 20k tokens,
*Cache alert minimum*). `/keep-warm on`, the dropdown or *Keep prompt cache warm* under `/config`
sends a tiny tool-less ping shortly before the lapse, which renews it. A ping is a cache read of
your context plus one word out, billed to the session and counted in `/cost`: cheaper than
re-caching, not free. At most 3 per idle stretch (*Keep-warm pings per idle stretch*), reset by
your next message. Pings never fire mid-turn or once the cache is already cold. Keep-warm is set
per chat: `/keep-warm` and the dropdown switch only the chat you're in, and a new chat starts
from the `/config` setting. Pings only go out while the chat's process is running, so a chat you
closed is not kept warm. When you reopen a chat, the band waits one tick to read the time fresh
before it pings. If a ping finds the cache already cold (it wrote more than it read), the band
sends no more pings until your next message.

**Keeping closed chats warm (proxy)**: turn on *Keep closed chats warm (local proxy)* under
`/config` to keep chats warm even while they're closed. It needs Node.js.

- **How it works.** usage-band starts a small proxy on `127.0.0.1` (port 8787, *Keep-warm proxy
  port*) and sends each chat's API requests through it. The proxy remembers each chat's last
  request. Shortly before that chat's cache lapses, it sends the same request again and hangs up
  after the first event, which is enough to renew the cache. Only chats with keep-warm on are
  pinged, with the same limits as above (3 per idle stretch), plus at most 50 pings a day.
- **What it costs.** A ping counts like a tiny message against your plan, or bills as a cache
  read on API credits: roughly a twentieth of re-caching on the 1-hour cache. Pings for a chat you
  never reopen are spent for nothing. `/spent` shows how many pings went out this month and
  the tokens they used, with a dollar estimate where the model has a listed price.
- **Your data.** The proxy only talks to the Anthropic API, where your requests already go. It
  keeps each chat's last request, including your login, in memory only: nothing is written to
  disk or logged, and a chat idle for a day is dropped. The proxy stops itself after a day with
  nothing to do.
- **When it's down.** A chat only goes through the proxy while it answers. If it stops
  answering, the chat talks to the API directly again within about 10 seconds, a toast says so,
  and usage-band tries to start the proxy again every minute. If you set your own
  `ANTHROPIC_BASE_URL` (a gateway), the proxy isn't used.
- **To turn it off**, switch the option off. Chats opened after that talk to the API directly.

**Per chat or shared**: context, cache, keep-warm, API value and tokens belong to the chat you're
in, and start fresh after `/clear`. The 5h and weekly limits, their pace and the day tiles belong
to your account, so every chat shows the same values: each chat saves the latest limits it hears
and shows the newest, even before its own first reply. A limit warning toasts once per window,
not once per chat.

**Warnings** as toasts on every surface: context at 80%, a limit on pace past 100%, spend at 90%
of budget. On API credits, *API budget (USD)* and *Expensive turn warning (USD)* under `/config`
set the budget and a per-turn cost toast.

**Terminal**: the same data as a text band, with `━━━───` bars: limits with `pace → 120%` and
`hits 100% ~16:40`, spend with `$/hr`, context, tokens and the cache countdown. `/usage-band`
toggles a one-line view there too.

### github-pane

[Full README](./github-pane/README.md)

`/github` opens a live pane for the repo you're in (needs the [`gh`](https://cli.github.com) CLI, signed in).

- **This branch**: the PR for your checked-out branch, pinned above the tabs.
- Tabs: **Pull requests**, **Checks** (workflow runs), **Issues**, **For me**
  (review requests, your PRs, issues assigned to you), **Notifications** (unread, this repo).
  Hotkeys `1`–`5`, `r` refresh.
  In the desktop app the tabs are one segmented row with a count pill each (red when the tab
  has failing items); in a narrow pane they become a full-width **View** dropdown and rows drop the branch.
- Each row: CI status, title, branch → base, author, review state, age.
  In the desktop app a row is two lines, with review and CI as coloured pills; a selected
  row opens a card under it with its actions and details: the PR description as formatted
  markdown, reviewers with a state pill each, failed logs and checks in a code block.
- Select a row for actions: open on GitHub, `c` checkout a PR, `x` rerun failed jobs,
  `l` show the failed-step log inline, `e` mark a notification read.
- On a failed run or PR: `f` **Fix with Claude** puts the failed log and a fix request in
  the prompt box as a draft. Nothing is sent until you press Enter.
- On a PR: `d` details (diff stat, mergeable state, reviewers, description), `a` approve
  (not on your own PRs), `y` mark a draft ready, `m` squash-merge and delete the branch.
  Merge asks for a second `m` press; changing the selection or Close cancels it. In the
  desktop app the first press shows a confirm card with Merge and Cancel instead.
- Desktop app: a full-width **Filter** field above the list (click it, then type; ctrl+U clears) narrows the tab by title, `#n`, branch or
  author; switching tabs clears it. An empty tab says why it is empty.
- Refreshes every 60 s while the pane is open, with toasts when a PR's checks turn red,
  your review is requested, your PR is approved, or a run on your PR's branch finishes.
  Errors back off (up to 10 min); no repo or `gh` signed out pauses polling until `r`.

<img width="724" height="978" alt="image" src="https://github.com/user-attachments/assets/1c2217b3-0fcb-4dc6-a153-a09ec6912e1d" />
<img width="722" height="928" alt="image" src="https://github.com/user-attachments/assets/7282696a-db99-4a64-95e6-11548bd338f0" />

### test-pane

[Full README](./test-pane/README.md)

A live pane of the tests Claude runs through Bash. It opens by itself on the first test run
of a session (closing it keeps it closed; `/tests` brings it back).

- **Picks up** pytest, jest, vitest, `go test`, `cargo test`, `node --test`, mocha, `bun test`,
  `deno test`, and `npm`/`pnpm`/`yarn test` scripts (plus make, rspec, gradle and the like,
  counted from their summary line). Background runs are skipped.
- **Per test**: failures first, then a skipped count and a folded *N passed* list (`p`);
  *Output* (`o`) shows the last 40 lines of the run.
- **Flaky**: a test that both passed and failed with no file edited in between gets a
  *flaky* pill and a toast; the pane lists every flaky test of the session. Edits are counted
  from Edit/Write calls and from Bash commands that may write.
- **Rerun failed** (`x`) builds a command for just the failing tests from the run's own
  command (`pytest -v ids`, `-t` for jest/vitest/bun, `-run` for go, `--exact` for cargo,
  `--test-name-pattern`, `--grep`, `--filter`) and runs it in the session's folder.
  **Rerun all** (`a`) repeats the command. Pane reruns are listed with the rest.
- **Fix with Claude** (`f`) puts the failing names (flaky ones set apart) and the output tail
  in the prompt box as a draft. Nothing is sent until you press Enter.
- The last 8 of up to 30 runs sit at the bottom; pick one to view it, *Clear* empties the list.

### theme-builder

[Full README](./theme-builder/README.md)

A skill that makes your own theme mod for the Claude desktop and mobile apps. Ask for one in
your own words: "make me a theme like a rainy Tokyo night", "a theme in my brand's teal".

- **From an idea to a palette**: Claude picks tinted surfaces and text for light and dark, plus
  the accent, danger, success, warning and pro colors that also color code.
- **Checked before it loads**: `scripts/check-theme.mjs` runs the design system's own color
  builder on the palette, prints a contrast table per mode and flags anything that would stop
  Desktop painting the theme. `--html` writes a swatch page to look at first.
- **Extras on request**: a still or moving backdrop, message style (bubbles, fonts, tilt) and
  ambient sound.
- **Reacts to your session, if you want**: pick any of these and the theme gets a live scene
  that follows along, each a switch in its settings:
  - *Move while Claude works*: moves during a turn, rests while Claude waits for you.
  - *Faster as the context fills*: speeds up at 35%, 60% and 80% context, with a warning color
    from 80% (time to compact).
  - *Cool down when the cache goes cold*: a cue in the prompt cache's last minute, then a still
    scene and cooler app colors once it lapses, until your next message.
  - *Sound follows the session*: rests, rises with the context, falls quiet when cold.

  These themes come with tests, and the checker checks their cold colors too.
- **Yours to keep**: the result is a normal mod folder that hot-reloads while you tweak it
  ("warmer", "less contrast in dark") and can be shared from its own GitHub repo.

The terminal and editors keep their own colors; themes draw in the desktop and mobile apps.

## Develop

```
claude plugin validate ./usage-band
claude plugin test ./usage-band
```

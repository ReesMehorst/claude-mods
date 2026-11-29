# usage-band

Band above the prompt with an animated mascot that suggests the next step: context ring, prompt-cache thermometer with cold alerts and optional keep-warm, plan limits with pace bars and weekly day tiles, or API spend gauge vs budget, plus token split and warnings.

Version 0.10.0. Part of [claude-mods](../README.md).

## Install

```
/plugin marketplace add ReesMehorst/claude-mods
/plugin install usage-band@reesmehorst
```

A band above the prompt that shows where your session stands, with a small orange mascot
that tells you the one thing worth doing next.

<img width="768" alt="The usage band: the mascot sprinting above the card, saying the 5h limit is hit ~19:00 at this pace; segments for context, cache, 5h limit, weekly, API value and tokens" src="assets/band.png" />

**The mascot** (desktop, VS Code, mobile) stands on the band's edge. Its mood follows the most
urgent thing, and its bubble offers the one action that fits, with *Later* to hide it:

| <img src="assets/moods/warm.svg" width="72" alt="Mascot in sunglasses with a hot drink" /> | <img src="assets/moods/live.svg" width="72" alt="Mascot bouncing, arms up" /> | <img src="assets/moods/soon.svg" width="72" alt="Mascot shivering in a scarf" /> | <img src="assets/moods/keep.svg" width="72" alt="Mascot at a campfire" /> | <img src="assets/moods/cold.svg" width="72" alt="Mascot frozen in ice" /> | <img src="assets/moods/full.svg" width="72" alt="Mascot under a stack of papers" /> | <img src="assets/moods/pace.svg" width="72" alt="Mascot sprinting" /> | <img src="assets/moods/budget.svg" width="72" alt="Mascot flipping its last coin" /> |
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

<img width="768" alt="The ⋯ dropdown: Compact conversation (42%), Clear conversation, Keep cache warm (on), Refresh numbers, Collapse band" src="assets/dropdown.png" />

**Collapse band** (or `/usage-band`) folds it to one line of chips, the mascot still in its
mood; *Show* brings the band back, and the choice is remembered:

<img width="768" alt="The compact band: the mascot, then chips for context 37%, cache 60m, 5h 50%, week 50% and API value $16.83" src="assets/compact.png" />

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

## Commands

- `/usage-band`: collapse the band to one line, or bring it back.
- `/keep-warm [on|off]`: keep this chat's prompt cache warm; no argument toggles it.
- `/spent`: what the month has cost so far.

## Settings

Under `/config`:

| Setting | Default | What it does |
|---|---|---|
| API budget (USD) | `0` | API-credit sessions only: session spend budget for the bar, ETA and warning. 0 turns it off. |
| Expensive turn warning (USD) | `0` | API-credit sessions only: toast when a single turn costs at least this much. 0 turns it off. |
| Keep prompt cache warm | `false` | Ping the cache shortly before it lapses while you are idle, so the next message reads it instead of re-caching the whole context. Each ping is a cheap cache read, billed to the session. Also toggled with /keep-warm. |
| Keep-warm pings per idle stretch | `3` | Most pings sent between two of your messages; resets when you send one. 0 means never ping (alerts only). |
| Keep closed chats warm (local proxy) | `false` | Routes this machine's chats through a small local proxy that resends a chat's last request before its cache lapses, so chats with keep-warm on stay warm even while closed. Needs Node.js. Your login stays in the proxy's memory only; requests still go only to the Anthropic API. Pings count like tiny messages against your plan, or bill as cache reads on API credits. |
| Keep-warm proxy port | `8787` | Port on 127.0.0.1 the keep-warm proxy listens on. |
| Cache alert minimum (tokens) | `20000` | No cold alerts or keep-warm pings while the context is smaller than this; a small context is cheap to re-cache. |

## Develop

```
claude plugin validate ./usage-band
claude plugin test ./usage-band
node --test usage-band/proxy/keepwarm-proxy.node-test.mjs
```

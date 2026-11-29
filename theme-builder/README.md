# theme-builder

A skill that builds your own theme mod for the Claude desktop and mobile apps: a palette for light and dark, contrast checked, plus an optional backdrop, message style and sound.

Version 0.2.0. Part of [claude-mods](../README.md).

## Install

```
/plugin marketplace add ReesMehorst/claude-mods
/plugin install theme-builder@reesmehorst
```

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

## How it goes

Type `/theme-builder`, or just ask for a theme:

<img width="640" alt="The prompt box with /theme-builder typed in" src="assets/invoke.png" />

Claude loads the theme guide, then asks one round of questions. First the idea: pick a mood or
describe your own (a place, an era, a material, an artwork style or a few hex colors):

<img width="480" alt="Question 1 of 4: the inspiration for the theme, with Rainy night city, Paper and ink, Tide pool, Forest floor and Other" src="assets/idea.png" />

Then which modes it covers, light and dark or just one:

<img width="480" alt="Question 2 of 4: which modes, with Both light and dark (recommended), Dark only, Light only and Other" src="assets/modes.png" />

Which extras you want, all optional:

<img width="480" alt="Question 3 of 4: extras, with Still backdrop, Moving scene, Message style and Ambient sound" src="assets/extras.png" />

And how it should react to the session, each pick a setting you can switch later:

<img width="480" alt="Question 4 of 4: reactions, with Move while Claude works, Faster as context fills, Cool when cache goes cold and Sound follows session" src="assets/reactions.png" />

After that Claude picks the palette, builds the mod, runs the checker until Desktop will paint
it, adds the extras, then tests and loads it.

The checker's `--html` swatch page shows every surface with its text contrast ratios and the
accent colors, for light, dark and (with *Cool when cache goes cold*) the cooled colors of each:

<img width="480" alt="Swatch page for Rainy night city: surfaces with text-primary, text-secondary and text-muted contrast ratios, plus accent, danger, success, warning and pro chips, for light, dark, cache cold light and cache cold dark" src="assets/swatches.png" />

The result, Rainy night city in dark mode: rain falling over a skyline of lit windows, a warm
moon, and blue-violet surfaces. The rain moves while Claude works and rests while it waits:

<img width="768" alt="The Rainy night city theme in the desktop app: a dark blue-violet chat with diagonal rain, an amber moon and a skyline of buildings with warm lit windows along the bottom" src="assets/result.png" />

## Files

- `skills/theme-builder/SKILL.md`: the workflow Claude follows.
- `skills/theme-builder/template/`: the still-theme mod it copies.
- `skills/theme-builder/template-live/`: the live-theme mod (scene, sound, tests).
- `skills/theme-builder/scripts/check-theme.mjs`: the palette and contrast checker.

## Develop

```
claude plugin validate ./theme-builder
```

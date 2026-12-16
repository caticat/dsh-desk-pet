# dsh-slime-pet

An original slime desktop pet for the **DeepSeek Harness** Web GUI. It mirrors the
context usage of the Session you are currently viewing, rests on your panels, and
never gets in the way of the interface.

> The slime artwork is drawn procedurally in SVG inside this package. No sprites,
> videos, sounds or designs from any game or other pet plugin are used.

## What it does

- Shows the selected Session's context occupancy **through the pet alone** — no
  percentage text, no caption, no popover.
- Changes the pet's shape, colour, eyes, blush, mouth and motion across four levels:

  | Occupancy | Level | Look |
  |---|---|---|
  | below 30%, or no reading yet | calm | slow breathing, translucent mint |
  | 30–59% | busy | fuller body, green |
  | 60–84% | crowded | faster wobble, amber, small bubbles |
  | 85% and above | nearly full | swollen, coral, worried mouth, sweat drop |

- Follows the Session you switch to. It does **not** keep showing the last Session
  that happened to be busy: the reading is bound to the Conversation that is on
  screen, and switching Sessions resets the reading before the new one arrives.
- Rests on a panel. The pet sits on the top edge of a panel whose background stands
  out from the page, and falls back to the window floor when nothing qualifies.

## Mouse-through, on by default

The pet must never steal a click from the app, so it has two explicit modes:

| Mouse-through | Ctrl | Behaviour |
|---|---|---|
| on (default) | released | The pet ignores the pointer. Moving the pointer onto it fades it out completely. |
| on | held | The pet appears and behaves normally: hover, drag, click. |
| off | either | Same as the Ctrl state, with no modifier required. |

Fading out rather than shrinking keeps the interaction calm: a shrunken blob reads as
a rendering glitch. Releasing Ctrl, switching window focus or hiding the page always
returns the pet to mouse-through, so a lost key-up cannot leave it clickable.

## Resting on a surface

When **Rest on panels** is on (the default) the pet looks for a panel whose computed
background differs from the page background, is wide enough to stand on, and is on
screen. It settles on that panel's top edge, and rescans as the page scrolls or
re-lays out. If nothing qualifies it rests at the window floor.

This is a heuristic, not a layout contract: DSH publishes no anchor or colour API for
page content, so gradients, background images and backdrop filters report a solid
colour or none. Dragging the pet stores an explicit position, which always wins over
detection; **Reset position** returns it to detection.

## Install

From the DeepSeek Harness **Plugins** page: **Add plugin** → select this directory
(or install the bundle with the plugin manager). Then enable **Slime pet**.

Requires DSH `^0.3.0-rc.2`.

## Settings

**Settings → Slime pet**:

- **Mouse-through** — the switch described above.
- **Size** — 32–128 px, keyboard operable slider.
- **Rest on panels** — the surface detection above.
- **Reset position** — clears the dragged position and resumes detection.

## Where it lives

Registers three Client entries and nothing else:

| Slot | Purpose |
|---|---|
| `shell.overlay` | the pet itself, inside the frame-wide click-through layer |
| `conversation.composer.dock` | a renderless probe supplying the Session the Conversation is showing |
| `settings.section` | the **Slime pet** settings page |

## Develop

```sh
node smoke.mjs      # 59 headless checks: pointer modes, levels, surfaces, settings
node --check client.js
```

`smoke.mjs` loads `client.js` against a small React and DOM stand-in, so it runs
without a browser. It is not a substitute for looking at the page.

## Data and privacy

- Reads the existing `contextPressure` projection (`pressureTokens` / `contextWindow`)
  of one Session: the selected one.
- Surface detection reads only `getBoundingClientRect()` and the computed
  `background-color` of elements already in the page. Nothing is uploaded.
- Adds no model request, tool, prompt section or Session event.
- Preferences (pointer mode, panel detection, size, position) live in this origin's
  `localStorage`.
- Nothing is sent anywhere.

## Limits

- The reading is the most recent recorded request's prompt size against the route's
  context window, not a live counter of the draft. A Session with no recorded request
  yet reads as 0% (calm), per design.
- Surface detection is a heuristic, as described above: gradients, images and
  backdrop-filtered panels are invisible to it, and it re-scores on scroll and DOM
  changes rather than tracking a specific element.
- The pet is decorative: it has no focusable controls, exposes no text, and is
  `aria-hidden`. Its settings page carries the only textual readout.

## Licence

MIT. See [LICENSE](LICENSE).

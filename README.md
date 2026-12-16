# dsh-slime-pet

An original slime desktop pet for the **DeepSeek Harness** Web GUI. It mirrors the
context usage of the Session you are currently viewing, rests on your panels, and
never gets in the way of the interface.

> The slime artwork is drawn procedurally in SVG inside this package. No sprites,
> videos, sounds or designs from any game or other pet plugin are used.

## What it does

- Shows the selected Session's context occupancy **through the pet alone** — no
  percentage text, no caption, no popover.
- Keeps **one silhouette** at every level. Only the colour, the face and the tempo
  change, so the pet stays the same creature as the reading moves:

  | Occupancy | Level | Look |
  |---|---|---|
  | below 30%, or no reading yet | calm | slow breathing, translucent mint, soft smile |
  | 30–59% | busy | fuller green, same smile |
  | 60–84% | crowded | amber, faster wobble, uneasy mouth, small bubbles |
  | 85% and above | nearly full | coral, worried mouth, sweat drop, dense bubbles |

- Body opacity ramps **from translucent at the crown to solid at the base**, so the
  pet reads as a gel body resting on the page rather than a flat sticker.
- Follows the Session you switch to. It does **not** keep showing the last Session
  that happened to be busy: the reading is bound to the Conversation that is on
  screen, and switching Sessions resets the reading before the new one arrives.
- Stands on a panel: the pet rests with its base on the top edge of a raised panel,
  and falls back to the window floor when nothing qualifies.

## Idle animation

Three layers run on separate rhythms so they never fight, and the positioning
transform is never animated:

- **Float** — the whole pet bobs a few pixels.
- **Breathe** — the body squashes and stretches.
- **Blink** — the eyes and highlights squash together every few seconds.

The contact shadow widens and softens as the pet rises, which is what makes the bob
read as hovering rather than sliding. All of it is disabled under
`prefers-reduced-motion`.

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

The pet stands on **the composer card**, and only on that. It rises and falls with
the card as the draft grows and shrinks.

The card is found without any page-wide scan: the session probe renders inside the
composer's own slot, so the card is on its ancestor chain, and it is identified by
geometry alone — taller than an editor card, wide enough to stand on, and never the
full window. There is no scoring, no background-colour comparison and no guessing at
some other panel; when no card is found the pet sits at the window floor.

An earlier version scanned the whole page for "a panel whose background stands out".
It kept selecting wrappers whose top edge sat over unrelated text, which is exactly
the floating look this design exists to avoid.

## Diagnosing placement

If the pet is not where you expect, the page console exposes a read-only handle:

```js
__DSH_SLIME_PET__.anchor()        // the rect the pet is standing on, or null
__DSH_SLIME_PET__.anchorTrace()   // every ancestor the walk measured, with pass/fail
__DSH_SLIME_PET__.position()      // where the pet actually rendered
__DSH_SLIME_PET__.settings()      // current pointer/size/panel preferences
```

`anchorTrace()` is the useful one: it lists each ancestor with its width, height and
top, and marks which one was accepted. It reports measurements only, never page
content, and disappears when the plugin unloads.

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
node smoke.mjs      # 66 headless checks: pointer modes, levels, artwork, surfaces, settings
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

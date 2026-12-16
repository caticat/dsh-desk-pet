# dsh-desk-pet

An original desktop pet for the **DeepSeek Harness** Web GUI. It mirrors the
context usage of the Session you are currently viewing, stands on the composer, can
be thrown around, and never gets in the way of the interface.

> The artwork is drawn procedurally in SVG inside this package. No sprites, videos,
> sounds or designs from any game or other pet plugin are used.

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
- Stands on the composer card: it rests with its base on the card's top edge and
  rises and falls as the draft grows and shrinks.

## Throwing and falling

Releasing the pet hands it to a small physics simulation, not a CSS tween:

- It keeps the **momentum of the release**, so a flick throws it across the card and
  a slow release simply drops it.
- It falls under gravity and **bounces**, losing energy on each contact, until it
  settles.
- It only travels **along the composer card** horizontally, so a throw can never
  leave it hanging beside its surface.
- The column where it came to rest is remembered, so later re-placements keep it.
- Velocity comes from the last ~90 ms of movement: holding the pet still before
  letting go drops it instead of flinging it.
- `prefers-reduced-motion` skips the flight and places the pet directly.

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

## Standing on the composer

The pet stands on **the composer card**, and only on that. It rises and falls with
the card as the draft grows and shrinks.

The card is found without any page-wide scan: the composing editor is inside the
card, and walking up from it reaches the card in a couple of hops. It is identified
by geometry alone — wide enough to stand on and never the full window. When there is
no editor there is no anchor, and the pet sits at the window floor rather than
guessing at some other panel.

Dragging the pet while resting is on is a temporary nudge: it is not stored, so the
pet keeps following the card. Turn the setting off to place it freely and have that
position remembered.

## Diagnosing placement

If the pet is not where you expect, the page console exposes a read-only handle:

```js
__DSH_DESK_PET__.anchor()        // the rect the pet is standing on, or null
__DSH_DESK_PET__.anchorTrace()   // every ancestor the walk measured, with pass/fail
__DSH_DESK_PET__.position()      // where the pet actually rendered
__DSH_DESK_PET__.settings()      // current pointer/size/panel preferences
```

`anchorTrace()` is the useful one: it lists each ancestor with its width, height and
top, and marks which one was accepted. It reports measurements only, never page
content, and disappears when the plugin unloads.

## Install

From the DeepSeek Harness **Plugins** page: **Add plugin** → select this directory
(or install the bundle with the plugin manager). Then enable **Desktop pet**.

Requires DSH `^0.3.0-rc.2`.

## Settings

**Settings → Desktop pet**:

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
| `settings.section` | the **Desktop pet** settings page |

## Develop

```sh
node smoke.mjs      # 78 headless checks: pointer modes, levels, artwork, surfaces, settings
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

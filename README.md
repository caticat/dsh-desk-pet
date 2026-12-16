# dsh-slime-pet

An original slime desktop pet for the **DeepSeek Harness** Web GUI. It mirrors the
context usage of the Session you are currently viewing and never gets in the way of
the interface.

> The slime artwork is drawn procedurally in SVG inside this package. No sprites,
> videos, sounds or designs from any game or other pet plugin are used.

## What it does

- Shows the selected Session's context occupancy as a percentage under the pet.
- Changes the pet's shape, colour, motion and face across four levels:

  | Occupancy | Level | Look |
  |---|---|---|
  | below 30%, or no reading yet | calm | slow breathing, translucent green |
  | 30–59% | busy | slightly fuller, green |
  | 60–84% | crowded | faster wobble, amber, small bubbles |
  | 85% and above | nearly full | swollen, red, open mouth, denser bubbles |

- Follows the Session you switch to. It does **not** keep showing the last Session
  that happened to be busy: the reading is bound to the Conversation that is on
  screen, and switching Sessions resets the reading before the new one arrives.

## Mouse-through, on by default

The pet must never steal a click from the app, so it has two explicit modes:

| Mouse-through | Ctrl | Behaviour |
|---|---|---|
| on (default) | released | The pet ignores the pointer. Moving the pointer onto it collapses it to a small faded blob. |
| on | held | The pet appears and behaves normally: hover, drag, click. |
| off | either | Same as the Ctrl state, with no modifier required. |

Releasing Ctrl, switching window focus or hiding the page always returns the pet to
mouse-through, so a lost key-up cannot leave it clickable.

## Install

From the DeepSeek Harness **Plugins** page: **Add plugin** → select this directory
(or install the bundle with the plugin manager). Then enable **Slime pet**.

Requires DSH `^0.3.0-rc.2`.

## Settings

**Settings → Slime pet**:

- **Mouse-through** — the switch described above.
- **Size** — 32–128 px, keyboard operable slider.
- **Reset position** — returns the pet to the bottom-right corner.
- **Selected Session** — current percentage and level, with no animation-only states.

The pet also shows this in a compact caption under the blob.

## Where it lives

Registers three Client entries and nothing else:

| Slot | Purpose |
|---|---|
| `shell.overlay` | the pet itself, inside the frame-wide click-through layer |
| `conversation.composer.dock` | a renderless probe supplying the Session the Conversation is showing |
| `settings.section` | the **Slime pet** settings page |

## Data and privacy

- Reads the existing `contextPressure` projection (`pressureTokens` / `contextWindow`)
  of one Session: the selected one.
- Adds no model request, tool, prompt section or Session event.
- Preferences (pointer mode, size, position) live in this origin's `localStorage`.
- Nothing is sent anywhere.

## Limits

- The reading is the most recent recorded request's prompt size against the route's
  context window, not a live counter of the draft. A Session with no recorded request
  yet reads as 0% (calm), per design.
- The pet stays where you drag it. It does not scan the page for visually distinct
  panels to sit on: DSH exposes no stable anchor or colour contract for page content,
  and pixel-sniffing the DOM would break on scrolling, themes and virtualised lists.
  A future version can use a real anchor API if one is published.
- The percentage appears only while a Session is selected.

## Licence

MIT. See [LICENSE](LICENSE).

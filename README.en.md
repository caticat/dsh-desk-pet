# Desk Pet for DSH 2.1.0

[中文说明](./README.md) · [Acceptance checks](#acceptance-checks)

Desk Pet sits above the composer and follows the selected conversation. Pixel Whale Maid is the default. Hoodie Whale and Gel Slime are bundled. Open **Plugins** in DSH, add the plugin directory or install the package through the plugin manager, then enable **Desk Pet**. Requires Node.js 20 or later and DSH matching `^0.3.0-rc.2`.

## Customize a pet

Open **Skins** for **Installed**, **Skin store**, **Import** and **My submissions**. Returning from **Settings** restores the last section.

Under **Installed**, select the pet to activate it. **Idle personality** sets idle timing and supplies missing phrases. **Actions and personality** lets you pick an event and the pose it plays. This replaces only the visual sequence for that event. Choose **Skin default** to restore it. **Use default actions and idle routine** temporarily bypasses personal mappings, skin sequences, mappings and custom idle activities. These preferences are stored per skin on this device and included in settings backups. Set published defaults in the maker.

Example: set **Event** to **Pat** and **Plays** to **Read**. Clicking the pet will show the reading pose with a pat phrase. Select **Skin default** to restore the original behavior. When an update removes a saved pose, the pet temporarily uses its skin default. Choose another pose or use **Clear saved choice**.

[Create and submit community skins](COMMUNITY.md) with bilingual lines, track draft PRs and submit updates. Search the store by author or tag, filter by category and save favorites.

## Settings

Open **Settings → Desk Pet** and choose the **Settings** tab for display, behavior, placement and notifications. The plugin follows the DSH language. Skin names fall back to the translations supplied by their authors.

- **Basic mode** pauses idle activities, naps, pointer reactions, pet animations and speech bubbles. Switching it off restores your choices. Task poses, dragging and notification settings remain available.
- **Speech bubbles** are off by default. Under Installed, select your pet and open **Bubbles and phrases** to preview or customize each line for the active pet. Each language has separate local overrides. Add up to five lines per event, one per row, with 32 characters each. Alternatives avoid consecutive repeats. The test bubble uses the selected language. Clear a field to restore its preset. **Reset this language** resets only this pet and language. Bubbles use skin lines with personality defaults and require no chat history or model calls. Only idle chatter has a 45-second cooldown. Pats, approvals, completed turns and errors can each prompt a response.
- **Mouse-through** is off by default. When enabled, it hides the pet when the pointer is over it. Hold Ctrl while clicking or dragging. Move away before releasing Ctrl. Turn mouse-through off for direct interaction.
- **Rest on the composer** follows the input card. Disable it to keep a custom position. The default size is 128 px, adjustable from 32 to 256 px.
- **Context thresholds** default to 15%, 60% and 85%. Above each threshold the pet changes its resting expression. The working pose changes at 60%.
- **Completion notifications** are independent of speech. A system notification may include the conversation title and reply summary. Use the test button to check system permissions.

**Open pet chat** from the right-click menu or the selected skin under **Installed**. The first click creates or reuses the **宠物** project at `~/DSH Desk Pet/宠物` on the host. Each skin ID gets a separate native DSH session named after the pet. Manual title edits are preserved. Older chats outside the project remain in DSH history. Reopening it resumes that conversation. Changing skins alone leaves the current chat open. Open the selected pet’s chat before sending a message through DSH. The plugin does not send messages automatically or copy the previous conversation.

**Local preferences** are kept per skin ID. Idle personality, actions and phrases save automatically. Save persona edits explicitly. Normal edits never modify the skin pack or GitHub repository. Personal phrases are only submitted when you explicitly include them.

Under **Installed**, select a pet and confirm **Reset this pet**. Idle behavior, actions and both languages’ phrases follow the installed skin again. Drafts and author prompt approval are cleared. All linked chats for this pet on this DSH host return to the plugin persona. Messages, favorites, global preferences and other pets are retained.

Press Ctrl + Enter (⌘ + Enter on Mac) to save. **Discard edits** restores the last save. Unsaved drafts stay in the current window when switching pets. Reloading clears them. Only saved prompts reach the model.

**Chat and persona** lets you set a name, how the pet addresses you, and a personality prompt. Save to apply it on the next message in the bound session. Idle behavior and bubble presets remain independent. Sessions share tool permissions and a project directory. Each pet can select its own model and supported reasoning effort without changing DSH defaults. By default, existing chats retain their selection and new chats use the DSH default. Resetting an override applies the current DSH default. Reopening a deleted chat creates a replacement.

Check the installed skin summary for pose coverage, animations and local edits. Compare poses to see fallback images. Effects and movement lets you adjust idle sway and pivot, override a single effect or restore its default. Look for edited events in the trigger list. You can undo a bulk action reset. Persona and model changes need separate saves. Drafts survive tab changes, pet switches and model list refreshes within the current window. Save before reloading. After import, choose Use this pet to switch immediately. A temporarily unavailable conversation can be retried or replaced explicitly.

When bubbles are enabled, the active pet chat shows a short excerpt from the latest assistant reply on completion. Work chats keep preset lines. By default, notifications are muted only while viewing the completed session in the focused window. Refresh checks the catalog without installing anything. Download again repairs installed assets.

Persona preferences are stored in the browser and under `~/.dsh/desk-pet-chats/` on the host. They are sent to the selected model in pet chats and excluded from settings backups and skin submissions. Keep secrets out of these fields. Removing a skin retains its old conversation and persona.

Custom prompts support multiline Markdown and replace the preset in full. There is no fixed character count. Browser storage, request size and model context still apply. Review an author’s prompt under **Review skin prompt** before choosing **Use this prompt**. This saves the displayed text in place of the personal prompt. Changed presets require fresh approval. **Restore defaults** resets the name and address, then restores the reviewed version if it still matches, or the plugin default otherwise.

DSH manages chat history. Only local links are stored in `dsh-desk-pet.chats.v2`, outside settings backups and skin packs. Open **Chat and persona** to start a new chat, unlink a session or recover one for this skin. If browser links are lost, the plugin tries the most recently synced matching session. After a sync failure, wait for DSH to load and choose **Retry sync**.

Removing a skin keeps personal settings and DSH history by default. Optional cleanup removes this skin’s browser preferences and host-side persona bindings. Its conversations remain in DSH history.

**Pet animations** defaults to Gentle. Choose Still for pose changes only or Lively for bouncier movement. Turning off **Decorative effects** hides generated sparkles, steam and separate confetti while keeping page turns and typing. Embedded artwork and animated image files remain unchanged. Use **Replay** in the action preview to simulate an event. **Repeat pat** tests a separate reaction when supported.

**Idle personality** lets each pet follow its skin or use Playful, Focused or Quiet behavior. Your saved phrases take priority.

Flick up to throw the pet, hold still and release to drop it, or catch it in mid-air. Impact speed controls the rebound. Disable **Throw and landing effects** under **Position and controls** to settle immediately. Turn off **Rest on the composer** to leave the pet where you release it. Basic mode and reduced motion also skip the throw.

Right-click the pet to switch, resize, pause interactions, hide for 10 or 30 minutes, hide until the session changes or open the plugin panel. Hold Ctrl if mouse-through is enabled. Restore the pet early from DSH settings.

Under **More interactions**, Focus mode suppresses idle activities, speech and pointer reactions. Time of day adjusts greetings and idle choices. Under **Skins → Skin store**, optional skin checks refresh GitHub on startup and every six hours while visible. Downloads remain manual. The store supports author filtering, cancellation, retry and same-version repair.

**Skin maker** needs just one Calm image for all 19 events. Use **Action mapping** to share one uploaded image across several events. Uploading a dedicated image to a slot clears its mapping. You can also supply 19 individual images.

**Manage versions and copies** creates a local copy of a layered skin or replaces a local skin from a matching ZIP. Upgrades retain one previous version. Removing the skin deletes that backup. **Settings backup and diagnostics** exports personal preferences and private lines. Save artwork and drafts separately. If a draft fails to load or times out, the maker pauses autosave to protect the original. Export a ZIP before leaving. The maker timeline supports ordered poses, variants, repeat reactions and alignment warnings. See [the author guide](SKINS.md).

## Troubleshooting

- If the action selector is missing, select the active pet under **Installed** and turn off **Use default actions and idle routine**.
- For missing bubbles, turn off Basic mode and Focus mode, then enable Speech bubbles. Test in the phrase editor. This needs no conversation history.
- After resetting a language, choose **Undo reset** before editing again or leaving the pet. Each phrase allows 32 UTF-16 units. Some emoji use two.
- If browser storage is unavailable, keep the page open. Allow site storage and choose **Retry saving**, or export your preferences from Settings.
- Restarting DSH does not update downloaded skins. Refresh **Skin store** and select **Update**.

## Skins and animation

Drag the frame slider to inspect an animated layer. Use **Import → Create a skin** to assign artwork, export a ZIP or install it locally. Export before leaving the tab. See the [skin authoring guide](./SKINS.md). Run `npm run verify` from the installed package to check it offline.

**Installed → Actions and personality** shows the trigger for each pose. Choose **Compare all poses** to check proportions, outfit colors, eye alignment and the baseline. Click a tile, then pause the main preview to inspect a frame. Neither control changes the active pet.

Only the selected downloaded or imported skin shows a trash icon. Check the name before confirming removal. The pet switches back to Pixel Whale Maid.

**Skin store** supports searches by name or ID and filters for missing skins and updates. Sakiko Togawa is an optional fan-made skin. Browsing the store can fetch catalog data. Use **View update** on the active pet to find its listing. Only the download, update or repair buttons fetch full artwork. **Clear filters** also resets the author, sorting and search.

**Import** accepts a single PNG, GIF or WebP for all poses, a folder containing manifest.json, or a ZIP with one skin. Artwork is copied to the DSH host. Existing IDs are protected. Allow up to 4 MiB per image and 32 MiB in total. Use the sample ZIP to start a pack. Set a unique lowercase ID and provide both name.en and name.zh. The import panel lists the nine required poses and ten optional ones.

Run `node scripts/inspect-skin.mjs assets/my-pet.zip` from the plugin directory to check a folder or ZIP offline. This reports shared body files, missing poses, PNG canvas differences and animation strips. Warnings do not by themselves block import. Check artwork visually before publishing.

Each pose can animate one layer (body, fxL, fxR or tail) with 2–32 square PNG frames in a horizontal strip at 1–24 fps. Set the layer path in poses and set layer, frames and fps under motion.strips for that pose. Provide a separate static preview for an animated idle-calm body. Keep face and clothing layers stable while animating props. The system's reduced motion preference disables automatic activities and strip playback. GIF and WebP files with embedded animation may still play.

## Acceptance checks

1. Switch DSH to English. Check the settings, skin names, pose descriptions and import guide. Enable **Speech bubbles** with Pixel Whale Maid selected. Under Installed, open the phrase editor. **Test bubble** should show a greeting for about 3.4 seconds. Repeat immediately, then turn bubbles off to dismiss the text.
2. Re-enable bubbles. Click the pet directly. If mouse-through is enabled, hold Ctrl until you move away. Expect one of the pat lines without waiting for the idle cooldown.
3. Ask the assistant to read README.md and run git status in a test conversation. Watch the actual tool calls, reply and completion. Look for the reading pose, execution pose and a completion phrase. Loading an old conversation should not replay it.
4. Enable **Basic mode** and reload DSH. Check that the mode persists, task poses still change, and the notification setting is unchanged. Disable it to restore previous preferences.
5. Preview both bundled whale skins. Each should define 19 poses. Check the blinking eyes and pause the reading animation. The live pet should be unaffected.
6. Search for Sakiko and 小祥, try the update filter and clear it. Check that no skin was installed. The sample ZIP should report 19/19 poses and five animation strips.
7. In a visible empty conversation with no context reading or usage below 15%, enable idle activities and animations. Leave the pointer away and avoid typing. Expect an activity within 39 seconds for Pixel Whale Maid, 55 seconds for Hoodie Whale or 77 seconds for Sakiko. With idle naps enabled, wait five minutes and press a key to wake the pet.
8. Switch back to Chinese. Verify that the labels, built-in names and the next test bubble change together. Restore your preferred settings.

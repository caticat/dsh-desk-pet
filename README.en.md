# Companion for DSH 2.20.0-beta.8

![DSH Companion features and states](assets/market-cover.png)

## Development preview · Immersive chat

Open the current companion’s dedicated chat and choose **Clock out** beside the input. Use split or expanded view. **Clock in** or Escape returns to DSH without interrupting tasks. Customize the labels under **Mode buttons** in the companion’s details. Each UI language has separate labels. Blank fields use the skin’s labels or the built-in defaults. Switching sessions or companions closes the view. It shows the latest 40 text messages. Use the host conversation for tools and approvals. Unsent drafts stay in this window per conversation.

Choose **Set up voice → Microphone & input**. These settings apply to every companion on this device. Browser recognition uses the default mic and may send audio to a provider. Its language can be configured separately. For local Mandarin on Windows x64, download Zipformer and the CPU engine from GitHub (39 MB), select the microphone and sensitivity, test a phrase and save. The test can read back the transcript without sending a chat message. Local recognition uses a temporary WAV on the host, removes it after processing and never falls back to online recognition. Switch all local profiles back to browser input and save before removing the 42 MB package.

Dictation previews text. Finish to keep the draft or cancel to discard it. Optional push-to-send submits text on release. Voice chat requires confirmation and automatically sends each phrase. Model charges may apply. Local playback can begin at sentence boundaries before generation finishes. Online playback waits for the final reply. Skip playback during generation or interrupt once the reply is complete. Experimental spoken interruption on local Mandarin listens during playback of completed turns. Wear headphones to reduce the chance of accidentally submitting echoes or background voices. Leaving the window or ending voice chat stops capture without retracting messages.

Open **Set up voice** from the selected companion’s details, Preferences or Immersive chat. The header identifies the companion and saved voice. A recommendation appears only if that companion declares one. Shared model management is separate. Pick a playback language (no translation), preview an on-device voice, adjust speed and volume, then save for this companion. If none match, use the installation guide or copy the generated request to a DSH work chat. Refresh after installation or restart DSH.

Online voices depend on browser availability. Confirm before sending text to a provider for preview, playback or a voice chat session. Fees may apply. The plugin never switches to an online voice automatically.

**Optional recommended voice.** On local Windows x64, DeepSeek recommends Xiao Ya (Mandarin, non-commercial use only). Select Download, confirm the 32 MB GitHub download, preview and save. The plugin verifies the sherpa-onnx engine and Piper INT8 model before use. Playback runs on demand. Text appears briefly in local process arguments. Select speech recognition separately. All companions share one 37 MB copy in `~/.dsh/desk-pet-voices/xiao-ya-int8/`. Removing a skin keeps the voice. Switch each linked companion to another voice and save before removal. Retained settings for uninstalled companions can be unlinked individually. Other local profiles must release their own references. Recommendations alone do not count.

The rebuilt real-time DeepSeek adapter adds subtle head movement and estimates mouth movement from speech boundaries or a rhythmic fallback. Recorded frames remain 192 px and may look soft when enlarged.

## Companion location

Under **Position and controls**, choose **Above composer**, **Anywhere in DSH** (saved coordinates) or **Windows desktop**. Desktop mode starts one transparent always-on-top window per local host for this session. Drag to move, right-click or press Escape to return. Requires loopback access, WPF and local script execution in PowerShell (7 preferred). No policy changes. The window uses original pose artwork or a poster with gentle motion, without real-time rigs, speech bubbles, click-through or chat. Missing artwork returns to DSH. Host exit closes it. Lost connections expire after about 125 seconds.

## Create a companion

Use **+ Create a companion** under Installed, or search settings for **Quick create** or **Advanced editor** and press Enter. In the store, use **Use this companion** to switch to an up-to-date download. In the companion’s context menu, Escape returns from photos or settings to the quick menu. Press Escape again to close it.

Open **Companion Center → Import → Create a companion**. In **Quick create**, enter a name, choose or drop a square transparent PNG, WebP or GIF, preview it and install. An ID is generated automatically and other poses reuse the image. Select **Use this companion** in the installation notice to switch to the new companion.

Drop multiple images to review pose assignments before importing. Manage drafts shows thumbnails and save times for five slots. See the [authoring guide](SKINS.md).

Use **Advanced editor** for separate names, personality, poses, animation and phrases. Both modes share the current draft. Drafts are stored in the current browser. Export a ZIP before closing if storage is unavailable. Installation never overwrites an existing ID.

New installations start with DeepSeek in Live2D. Change Appearance in Settings or the companion’s context menu to switch between Live2D, Original and 3D without changing chats, personality or stats. All three appearances use the main DeepSeek profile. Old model-specific chats are left untouched and are no longer listed separately.

Each of the 19 Live2D states has its own motion and recorded sheet. 3D uses six base clips. Balanced and High retain one spare sheet for up to four seconds. High predicts switches between reading and typing. Eco keeps only the current sheet. Eco, Balanced and High target 10/24/5, 15/30/10 and 30/60/15 fps respectively for idle, active and sleep. Recorded playback is capped at 30 fps. After 12 seconds of uninterrupted calm idle, Balanced targets 10 fps on the main canvas. Sustained real-time work, reading and thinking use 20 fps. A pose change restores the initial rate. Real-time playback supports subtle eye movement and recorded playback uses a gentle tilt.

When real-time rendering is installed, you can still choose recorded playback. The preview and overlay share decoded sheets at matching sizes. Balanced and Eco cache 128, 160 or 192 px frames according to display size. Long clips start with a half-second segment. Recorded frames default to 192 px. High uses optional 256 px sheets on larger main canvases. A missing clip temporarily falls back to idle. Use Retry playback in settings to try again.

Losing focus or hovering in click-through mode pauses playback and retains the current sheet for up to 1.5 seconds. Hiding the page releases the recorded sheet immediately. Hidden or unfocused canvases stop drawing. The built-in real-time Live2D main canvas stays warm for 60 seconds in Balanced and High. Other canvases retire after 15 seconds.

DeepSeek Original shares a clock for the calm idle and typing layers. Balanced targets 12 and 20 fps respectively, Eco targets 8 and 12. Some covered windows still report focus and visibility. After 30 seconds in the same pose without input, Eco and Balanced limit these Original loops to 8 fps and the main model to 6 fps at calm idle or 10 fps during ordinary work, reading and thinking. Input or a pose change lifts the limit. High keeps the original cadence.
 Windows on the same origin and mount share notification polling when Web Locks and BroadcastChannel are available. Failed polls back off to a maximum interval of 30 seconds. Disabling notifications stops polling.

The local build includes the model and 19 recorded animations at 30 fps. Installations with a licensed local renderer and Cubism Core use real-time playback. Neither SDK nor Core ships in the package. Previously imported characters retain their settings.

DSH 0.4.0-rc.1 moved a workspace's directory into its default environment. The companion reads it through the registry, so both the 0.3 and 0.4 lines install; the requirement is now `^0.3.0-rc.2 || ^0.4.0-rc.1`. Existing chats, personas and titles are unchanged.

Select **3D** in Appearance for six Blender animations. Other states reuse clips. Local GLB skin packages are supported. Reduced motion shows a still poster. Built-in models fall back to recorded Live2D where available, then to layered animation.

High-pressure output adds a lightning bolt and sweat cue. Layered seated companions can animate individual accessories while keeping their position on the composer. See [artwork credits](NOTICE.md).

[中文说明](./README.md) · [Acceptance checks](#acceptance-checks)

Companion sits above the composer and follows the selected conversation. `Deepseek(*)` is the default. Deepseek (without the flower), Claude(Deepseek) and Gel Slime are also bundled. Open **Plugins** in DSH, add the plugin directory or install the package through the plugin manager, then enable **Companion**. Requires Node.js 20 or later and DSH matching `^0.3.0-rc.2 || ^0.4.0-rc.1`.

The list starts with Deepseek, `Deepseek(*)`, then Claude(Deepseek). Each has its own chat and preferences. Opening an existing companion chat upgrades only exact legacy default titles.

## What's new in 2.9

- Try Quiet, Natural (focused with normal sway), or Playful in the motion panel. Companion default resets idle personality and sway only. Preview layers and strips with event timing. Pause the tour to step between scenes and edit the current scene. All three whale companions display only one accent per pat. Long openings speed up to fit one loop.
- Name a draft, check its save time or copy it to an empty slot. Retry failed writes. Unsaved edits survive tab changes in this window. Export before closing.
- Export one companion's private settings under Backup and diagnostics. Install the same ID on the destination first. Restore lists changed categories. Pick which to apply. Resets are unchecked by default. Inspect and opt in separately to apply included role and model data. Keep this plain-text file private. Artwork, drafts, statistics and chats are excluded.
- Right-click for ten minutes of focus in this window. Resume early from the menu. Check the session list before retrying a timed-out chat creation.

The sidebar project is named 伙伴. Upgrades rename the old default title 宠物 in place, keeping the project path, chats and preferences. Custom titles and name conflicts are left alone. The plugin ID remains `dsh-desk-pet`.

## Try two reactions to one event

Pat `Deepseek(*)` while idle. Wait two seconds and pat again. The first pat picks hearts or stars at random, then alternates. Pat again before the reaction finishes for a special loop. Each set combines a sequence, an effect and its own localized phrase. Personal phrases and actual companion chat replies take priority. To preview, select Pat with the companion default and press Replay twice. Enable animations and sequences and turn off basic mode and reduced motion.

In the maker, open **Reaction sets and idle activities** to configure up to six weighted sets per event. Each set has its own opening, loop, ending, speed, effect and optional short phrases. Equal weights avoid immediate repeats. Unequal weights reduce the chance of replaying recent sets. Idle routines stop when work starts.

In backup and diagnostics, enable **Track time and interactions** to count visible foreground time, pats and drags per companion. Disabled by default. These local totals are excluded from exports and can be cleared separately.

## New in 2.5.0

- With five or more companions, search and sort the installed list or use compact cards. In the action editor, choose effects directly or play a routine without sending messages.
- In the maker, choose one of five IndexedDB drafts. Copying a layered companion replaces the current draft after confirmation. Use a fresh ID. Replacing a pose replaces its layers. Publish only artwork you have permission to share.
- Choose one horizontal strip or 2–32 equal square frames sorted by numeric filename. Set 1–24 fps per clip. Check alignment warnings and remove missing timeline frames before export. Each assembled image must fit 4 MiB and the ZIP must fit 32 MiB.
- Diagnostics checks the linked chat and model. The optional **private backup** contains installed companions’ locally saved personas, names, forms of address and host model preferences in plain text. Keep it private. Review the entries and opt in before applying them to linked chats. Unlisted choices are preserved. Artwork, drafts, credentials and conversations stay out of backups.
- Store details show version, pose and strip counts when available, plus release notes supplied by the catalog. If installation succeeds but the catalog fails to reload, refresh the list.

## Customize a companion

Open **Companions** for **Installed**, **Companion store**, **Import** and **My submissions**. Returning from **Settings** restores the last section.

Under **Installed**, select the companion to activate it. **Idle personality** sets idle timing and supplies missing phrases. **Actions and personality** lets you pick an event and the pose it plays. This replaces only the visual sequence for that event. Choose **Companion default** to restore it. **Use default actions and idle routine** temporarily bypasses personal mappings, companion sequences, mappings and custom idle activities. These preferences are stored per companion on this device and included in settings backups. Set published defaults in the maker.

Example: set **Event** to **Pat** and **Plays** to **Read**. Clicking the companion will show the reading pose with a pat phrase. Select **Companion default** to restore the original behavior. When an update removes a saved pose, the companion temporarily uses its companion default. Choose another pose or use **Clear saved choice**.

[Create and submit community companions](COMMUNITY.md) with bilingual lines, track draft PRs and submit updates. Search the store by author or tag, filter by category and save favorites.

## Settings

Open **Settings → Companion** and choose the **Settings** tab for display, behavior, placement and notifications. The plugin follows the DSH language. Companion names fall back to the translations supplied by their authors.

- **Basic mode** pauses idle activities, naps, pointer reactions, companion animations and speech bubbles. Switching it off restores your choices. Task poses, dragging and notification settings remain available.
- **Speech bubbles** are off by default. Under Installed, select your companion and open **Bubbles and phrases** to preview or customize each line for the active companion. Each language has separate local overrides. Add up to five lines per event, one per row, with 32 characters each. Alternatives avoid consecutive repeats. The test bubble uses the selected language. Clear a field to restore its preset. **Reset this language** resets only this companion and language. Bubbles use companion lines with personality defaults and require no chat history or model calls. Only idle chatter has a 45-second cooldown. Pats, approvals, completed turns and errors can each prompt a response.
- **Search settings and companion tools** to jump to a section by label, such as model, notifications or backup.
- **Right-click → What are you up to?** Select the mode per companion under Model and reasoning. Local (default) only previews a snapshot in the menu. Auto sends a visible message in the companion’s DSH chat asking its model and tools to create and embed the picture. It uses normal chat history and permissions. The model may be unable to return an image.
- **Choose image model** lists editing models from DSH Image Gen. Successful images appear above the composer as a local card, separate from chat history. Only the latest card per session is retained. Failed requests stay local. This mode sends reference artwork and a preset description. Snapshots vary with local time, personality, interests in the saved persona and companion pastimes. Each companion skips its two most recent activities in the current window. Optional recent chat matching in Local and Choose image model uses up to six loaded messages locally.
- Upgrading from a standalone image service restores local snapshots. Old service records remain untouched. AI modes use DSH chat or DSH Image Gen and may incur charges even when canceled. No automatic retries.
- **Completion notifications** include the companion name and conversation title. Dedicated chats use their own companion. Other chats use the active one. Avatar display depends on the OS.
- **Mouse-through** is off by default. Hold Ctrl over the companion to temporarily click through it. When enabled, it hides the companion when the pointer is over it. Hold Ctrl while clicking or dragging. Move away before releasing Ctrl. Turn mouse-through off for direct interaction.
- **Above composer** follows the input card. Choose **Anywhere in DSH** to keep a custom position. The default size is 128 px, adjustable from 32 to 512 px.
- **Context thresholds** default to 15%, 60% and 85%. Press Enter or leave a field to apply a valid value. An invalid entry reverts without changing adjacent thresholds. The working pose changes at 60%.
- **Completion notifications** are independent of speech. A system notification may include the conversation title and reply summary. Use the test button to check system permissions.

**Open companion chat** from the right-click menu or the selected companion under **Installed**. The first click creates or reuses the **伙伴** project at `~/DSH Desk Pet/伙伴` on the host. Each companion ID gets a separate native DSH session named after the companion. Manual title edits are preserved. Older chats outside the project remain in DSH history. Reopening it resumes that conversation. Changing companions alone leaves the current chat open. Open the selected companion’s chat before sending a message through DSH. The plugin does not send messages automatically or copy the previous conversation.

**Local preferences** are kept per companion ID. Idle personality, actions and phrases save automatically. Save persona edits explicitly. Normal edits never modify the companion pack or GitHub repository. Personal phrases are only submitted when you explicitly include them.

Under **Installed**, select a companion and confirm **Reset this companion**. Idle behavior, actions and both languages’ phrases follow the installed companion again. Drafts and author prompt approval are cleared. All linked chats for this companion on this DSH host return to the plugin persona. Messages, favorites, global preferences and other companions are retained.

Press Ctrl + Enter (⌘ + Enter on Mac) to save. **Discard edits** restores the last save. Unsaved drafts stay in the current window when switching companions. Reloading clears them. Only saved prompts reach the model.

**Chat and persona** lets you set a name, how the companion addresses you, and a personality prompt. Save to apply it on the next message in the bound session. Idle behavior and bubble presets remain independent. Sessions share tool permissions and a project directory. Each companion can select its own model and supported reasoning effort without changing DSH defaults. By default, existing chats retain their selection and new chats use the DSH default. Resetting an override applies the current DSH default. Reopening a deleted chat creates a replacement.

Check the installed companion summary for pose coverage, animations and local edits. Compare poses to see fallback images. Effects and movement lets you adjust idle sway and pivot, override a single effect or restore its default. Look for edited events in the trigger list. You can undo a bulk action reset. Persona and model changes need separate saves. Drafts survive tab changes, companion switches and model list refreshes within the current window. Save before reloading. After import, choose Use this companion to switch immediately. A temporarily unavailable conversation can be retried or replaced explicitly.

When bubbles are enabled, the active companion chat shows a short excerpt from the latest assistant reply on completion. Work chats keep preset lines. By default, notifications are muted only while viewing the completed session in the focused window. Refresh checks the catalog without installing anything. Download again repairs installed assets.

Persona preferences are stored in the browser and under `~/.dsh/desk-pet-chats/` on the host. They are sent to the selected model in companion chats and excluded from standard backups and companion submissions. The optional private export includes saved local personas and model preferences. Keep secrets out of these fields. Removing a companion retains its old conversation and persona.

Custom prompts support multiline Markdown and replace the preset in full. There is no fixed character count. Browser storage, request size and model context still apply. Review an author’s prompt under **Review companion prompt** before choosing **Use this prompt**. This saves the displayed text in place of the personal prompt. Changed presets require fresh approval. **Restore defaults** resets the name and address, then restores the reviewed version if it still matches, or the plugin default otherwise.

DSH manages chat history. Only local links are stored in `dsh-desk-pet.chats.v2`, outside settings backups and companion packs. Open **Chat and persona** to start a new chat, unlink a session or recover one for this companion. If browser links are lost, the plugin tries the most recently synced matching session. After a sync failure, wait for DSH to load and choose **Retry sync**.

Removing a companion keeps personal settings and DSH history by default. Optional cleanup removes this companion’s browser preferences and host-side persona bindings. Its conversations remain in DSH history.

**Companion animations** defaults to Gentle. Choose Still for pose changes only or Lively for bouncier movement. Turning off **Decorative effects** hides generated sparkles, steam and separate confetti while keeping page turns and typing. Embedded artwork and animated image files remain unchanged. Use **Replay** in the action preview to simulate an event. **Repeat pat** tests a separate reaction when supported.

**Idle personality** lets each companion follow its companion or use Playful, Focused or Quiet behavior. Your saved phrases take priority.

Flick up to throw the companion, hold still and release to drop it, or catch it in mid-air. Impact speed controls the rebound. Disable **Throw and landing effects** under **Position and controls** to settle immediately. Choose **Anywhere in DSH** to leave the companion where you release it. Basic mode and reduced motion also skip the throw.

Right-click the companion to switch, resize, start temporary focus, hide for 10 or 30 minutes, hide until the session changes or open the plugin panel. Hold Ctrl if mouse-through is enabled. Restore the companion early from DSH settings.

Open a settings group to edit it. Collapsed groups show the current state. **Behavior** includes Focus mode, which pauses idle activities, bubbles and pointer reactions while preserving your choices. You can also enable bubbles for all companions from **Bubbles and phrases**. **Animation** controls effects and routines. **Position and controls** includes the context menu. **Notifications** shows permission problems. Backup restore previews the target companion and size before confirmation. Time of day adjusts greetings and idle choices. Under **Companions → Companion store**, optional companion checks refresh GitHub on startup and every six hours while visible. Downloads remain manual. The store supports author filtering, cancellation, retry and same-version repair.

**Companion maker** needs just one Calm image for all 19 events. Use **Action mapping** to share one uploaded image across several events. Uploading a dedicated image to a slot clears its mapping. You can also supply 19 individual images.

**Manage versions and copies** creates a local copy of a layered companion or replaces a local companion from a matching ZIP. Upgrades retain one previous version. Removing the companion deletes that backup. **Settings backup and diagnostics** exports personal preferences and private lines. Save artwork and drafts separately. If a draft fails to load or times out, the maker pauses autosave to protect the original. Export a ZIP before leaving. The maker timeline supports ordered poses, variants, repeat reactions and alignment warnings. See [the author guide](SKINS.md).

## Troubleshooting

- If the action selector is missing, select the active companion under **Installed** and turn off **Use default actions and idle routine**.
- For missing bubbles, turn off Basic mode and Focus mode, then enable Speech bubbles. Test in the phrase editor. This needs no conversation history.
- After resetting a language, choose **Undo reset** before editing again or leaving the companion. Each phrase allows 32 UTF-16 units. Some emoji use two.
- If browser storage is unavailable, keep the page open. Allow site storage and choose **Retry saving**, or export your preferences from Settings.
- Restarting DSH does not update downloaded companions. Refresh **Companion store** and select **Update**.

## Companions and animation

Drag the frame slider to inspect an animated layer. Use **Import → Create a companion** to assign artwork, export a ZIP or install it locally. Export before leaving the tab. See the [companion authoring guide](./SKINS.md). Run `npm run verify` from the installed package to check it offline.

**Installed → Actions and personality** shows the trigger for each pose. Choose **Compare all poses** to check proportions, outfit colors, eye alignment and the baseline. Click a tile, then pause the main preview to inspect a frame. Neither control changes the active companion.

Only the selected downloaded or imported companion shows a trash icon. Check the name before confirming removal. The companion switches back to `Deepseek(*)`.

**Companion store** supports searches by name or ID and filters for missing companions and updates. Sakiko Togawa is an optional fan-made companion. Browsing the store can fetch catalog data. Use **View update** on the active companion to find its listing. Only the download, update or repair buttons fetch full artwork. **Clear filters** also resets the author, sorting and search.

**Import** accepts a single PNG, GIF or WebP for all poses, a folder containing manifest.json, or a ZIP with one companion. Artwork is copied to the DSH host. Existing IDs are protected. Allow up to 4 MiB per image and 32 MiB in total. Use the sample ZIP to start a pack. Set a unique lowercase ID and provide both name.en and name.zh. The import panel lists the nine required poses and ten optional ones.

Run `node scripts/inspect-skin.mjs assets/my-pet.zip` from the plugin directory to check a folder or ZIP offline. This reports shared body files, missing poses, PNG canvas differences and animation strips. Warnings do not by themselves block import. Check artwork visually before publishing.

Each pose can animate one layer (body, fxL, fxR or tail) with 2–32 square PNG frames in a horizontal strip at 1–24 fps. Set the layer path in poses and set layer, frames and fps under motion.strips for that pose. Provide a separate static preview for an animated idle-calm body. Keep face and clothing layers stable while animating props. The system's reduced motion preference disables automatic activities and strip playback. GIF and WebP files with embedded animation may still play.

## Acceptance checks

1. Switch DSH to English. Check the settings, companion names, pose descriptions and import guide. Enable **Speech bubbles** with `Deepseek(*)` selected. Under Installed, open the phrase editor. **Test bubble** should show a greeting for about 3.4 seconds. Repeat immediately, then turn bubbles off to dismiss the text.
2. Re-enable bubbles. Click the companion directly. If mouse-through is enabled, hold Ctrl until you move away. Expect one of the pat lines without waiting for the idle cooldown.
3. Ask the assistant to read README.md and run git status in a test conversation. Watch the actual tool calls, reply and completion. Look for the reading pose, execution pose and a completion phrase. Loading an old conversation should not replay it.
4. Enable **Basic mode** and reload DSH. Check that the mode persists, task poses still change, and the notification setting is unchanged. Disable it to restore previous preferences.
5. Preview all three bundled whale companions. Each should define 19 poses. Check the blinking eyes and pause the reading animation. The live companion should be unaffected.
6. Search for Sakiko and 小祥, try the update filter and clear it. Check that no companion was installed. The sample ZIP should report 19/19 poses and five animation strips.
7. In a visible empty conversation with no context reading or usage below 15%, enable idle activities and animations. Leave the pointer away and avoid typing. Expect an activity within 39 seconds for `Deepseek(*)`, 55 seconds for Claude(Deepseek) or 77 seconds for Sakiko. With idle naps enabled, wait five minutes and press a key to wake the companion.
8. Switch back to Chinese. Verify that the labels, built-in names and the next test bubble change together. Restore your preferred settings.

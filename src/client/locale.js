import { actions } from '../../actions.js'

var NS = 'dsh-desk-pet'

var EN = {
  'draft.saving': "Saving draft…",
  'sub.activity': "Submission history",
  'sub.prepare': "Submit a skin or update",
  'sub.stale': "The selected release changed. Select the current release to continue.",
  'v.openPanel': "Open pet panel",
  'skin.reviewUpdate': "View update",
  'skin.reviewRepair': "View repair",
  'skin.center': "Skins",
  'skin.sections': "Skin sections",
  'skin.reloadFail': "Could not load the preview. Try again or open it on GitHub.",
  'prefs.retry': "Retry saving",
  'lines.undo': "Undo reset",
  'lines.limited': "Some text was omitted. Use up to 5 lines of 32 characters each. Emoji may count as two.",
  'bind.missing': "The saved pose “{pose}” is unavailable. Using the skin default.",
  'bind.forget': "Clear saved choice",
  'bind.event': "Event",
  'bind.auto': "Skin default",
  'bind.paused': "Skin routines and custom actions are paused. Your choices are saved.",
  'bind.local': "Saved for this pet only. Picking a pose replaces the sequence for this event.",
  'bind.readOnly': "Preview only. Select this pet under Installed to customize it.",
  'physicsMotion.label': "Throw and landing effects",
  'physicsMotion.hint': "Flick up to throw, or release to drop. Turn off to settle immediately.",
  'trigger.rising': "Flick upward and release.",
  'trigger.falling': "Release above the input box or pass the top of a throw.",
  'trigger.landing': "Touch down after a drop. Higher speeds give a stronger bounce.",
  'v.eraseBackup': 'This also removes the previous version.',
  'maker.missingFrame': 'Restore removed artwork or remove its frames from the timeline.',
  'v.temporary': 'Applied for this session only. Storage unavailable.',
  'v.manage': "Manage versions and copies",
  'v.manageHint': "One previous version is kept on replacement. Deletion removes it. Local ZIP updates must use this ID.",
  'v.copyId': "New local ID",
  'v.copy': "Create local copy",
  'v.rollback': "Roll back",
  'v.replace': "Replace from ZIP",
  'v.confirm': "Confirm",
  'v.done': "Saved",
  'v.show': "Show pet now",
  'v.tools': "Settings backup and diagnostics",
  'v.private': "Includes personal lines and preferences. Store privately. Images and drafts are excluded. Restore replaces settings.",
  'v.backup': "Export settings",
  'v.restore': "Restore settings",
  'v.badBackup': "Invalid or unsupported backup",
  'v.diagnostics': "Local diagnostics",
  'v.retry': "Retry",
  'v.reinstall': "Reinstall",
  'v.incompatible': "Requires a newer plugin",
  'v.cancelled': "Download cancelled",
  'v.advanced': "More interactions",
  'v.hide10': "Hide for 10 minutes",
  'v.hide30': "Hide for 30 minutes",
  'v.session': "Hide until session changes",
  'v.pause': "Pause interactions",
  'v.resume': "Resume interactions",
  'focusMode.label': "Focus mode",
  'focusMode.hint': "Pause speech, idle activities and pointer reactions.",
  'routines.label': "Action sequences",
  'routines.hint': "Play skin timelines, variants and repeat reactions.",
  'dayCycle.label': "Time of day",
  'dayCycle.hint': "Local time influences greetings and idle activities.",
  'quickMenu.label': "Pet context menu",
  'quickMenu.hint': "Right-click the pet to resize, hide or switch.",
  'updateAlerts.label': "Check skin updates",
  'updateAlerts.hint': "Refresh the GitHub catalog at startup and every six hours while visible. Downloads remain manual.",
  'seq.title': "Animation timeline",
  'seq.start': "Start",
  'seq.loop': "Loop",
  'seq.end': "End",
  'seq.repeat': "Repeated pats",
  'seq.variants': "Random alternatives",
  'seq.clear': "Clear stage",
  'seq.add': "Add an uploaded pose",
  'seq.hint': "Select an event and stage. Add up to 24 poses per stage. A loop takes priority over random alternatives. The preview plays the current list in order.",
  'v.warn': "Check scale, alignment or transparency",
  'v.close': "Close",
  'v.new': "Skin updates available",
  'draft.loading': "Loading draft…",
  'draft.saved': "Draft saved in this browser",
  'draft.error': "Draft storage unavailable. Export a ZIP before leaving.",
  'draft.clear': "Clear draft",
  'draft.sure': "Confirm clear",
  'bind.title': "Action mapping",
  'bind.hint': "Choose an uploaded pose for each event. Default uses the original pose or its fallback.",
  'bind.default': "Default",
  'bind.useDefault': "Use default actions and idle routine",
  'bind.show': "Plays",
  'import.existing': "Import existing skin",
  'skin.advanced': "Filters and sorting",
  'skin.more': "Skin details",
  'skin.sheet': "Open full size on GitHub",
  'skin.count': "{poseCount} poses · {stripCount} clips",
  'sub.conflict': "ID already in use or missing. Use My submissions for updates.",
  'sub.branch': "Branch changed. Review your existing GitHub branch before retrying.",
  'sub.existing': "Found your existing PR. No duplicate created.",
  'sub.next': "Next · Review and submit",
  'sub.edit': "Edit details",
  'sub.start': "Import or create a skin",
  'sub.personal': "Export local ZIP with my lines",
  'sub.include': "Include my private line edits in this public submission",
  'sub.lines': "Review public lines",
  'sub.noLines': "No custom lines. Uses personality defaults.",
  'lines.packHint': "Lines entered here are included in ZIPs and public submissions. One line per variant, up to 5 lines of 32 characters.",
  'skin.mine': "My submissions",
  'skin.favorites': "Favorites",
  'skin.byName': "Name",
  'skin.newest': "Recently updated",
  'skin.featured': "Catalog order",
  'skin.order': "Sort by",
  'skin.favorite': "Favorite",
  'skin.category': "All categories",
  'skin.filterTag': "All tags",
  'skin.author': "By {author}",
  'skin.animal': "Animals",
  'skin.fantasy': "Fantasy",
  'skin.character': "Characters",
  'skin.other': "Other",
  'sub.open': "Submit to store",
  'sub.close': "Close submission",
  'sub.author': "Display name",
  'sub.github': "GitHub login",
  'sub.license': "License or permission",
  'sub.tags': "Tags · up to 6, comma-separated",
  'sub.version': "Version",
  'sub.category': "Category",
  'sub.zh': "Chinese name",
  'sub.en': "English name",
  'sub.descZh': "Chinese description",
  'sub.descEn': "English description",
  'sub.rights': "I have permission to distribute this artwork under the terms above.",
  'sub.export': "Export submission ZIP",
  'sub.cliButton': "Create PR with gh",
  'sub.public': "This will publish the artwork and form data to a public GitHub branch and open a draft PR as {user}. A public fork may be created.",
  'sub.confirm': "Confirm public submission",
  'sub.cancel': "Cancel",
  'sub.wait': "Processing…",
  'sub.done': "Open draft and mark ready for review",
  'sub.manual': "Submit on GitHub",
  'sub.steps': "Export the ZIP, extract it and upload the entire ID folder to a branch in your fork. Replace the previous folder when updating. Open a PR against main with this title.",
  'sub.forkLink': "Fork repository",
  'sub.upload': "Upload to fork",
  'sub.compare': "Open pull request",
  'sub.note': "Only declared artwork and public metadata are included. Do not submit private content. A maintainer must approve your PR.",
  'sub.invalid': "Check both names, descriptions, license, login, tags and the rights checkbox.",
  'sub.size': "The submission exceeds the size limit.",
  'sub.id': "Use a valid, non-reserved lowercase ID.",
  'sub.cli': "Sign in with gh auth login on this computer or use the web option.",
  'sub.localOnly': "Direct submission requires a local DSH page and local artwork. Use the ZIP option.",
  'sub.owner': "Only the original contributor may update this ID.",
  'sub.login': "The GitHub CLI account does not match the form.",
  'sub.badVersion': "Use x.y.z and increase the version for an update.",
  'sub.fork': "Fork not ready. Check your GitHub fork and retry.",
  'sub.failed': "GitHub request failed. Check your connection, permissions and existing PRs before retrying.",
  'sub.busy': "Another submission is running.",
  'sub.saved': "Submission ZIP prepared. Follow the web steps below.",
  'sub.lookup': "Check public PRs",
  'sub.history': "Search public PRs by GitHub login. The latest 50 results are shown. Refresh the store after a merge.",
  'sub.openPR': "In review",
  'sub.closed': "Closed",
  'sub.merged': "Merged · awaiting catalog",
  'sub.listed': "Published",
  'sub.draft': "Draft",
  'sub.none': "No submissions found.",
  'sub.link': "All pull requests",
  'sub.update': "Submit update",
  'sub.choose': "Choose a local skin or create one under Import. Keep the public ID and increase the version.",
  'sub.source': "Local artwork",
  'sub.new': "New submission",
  'sub.revision': "Update {id} · current {version}",
  'sub.review': "Review changes",
  'sub.refresh': "Refresh catalog",
  'sub.categoryLabel': "Category",
  'maker.format': "The image format does not match its extension. Save it as PNG, WebP or GIF.",
  'maker.title': "Create a skin",
  'maker.hint': "Start with Calm. Other required poses reuse it until you add artwork. Use square images of the same size. Drafts are stored locally when supported.",
  'maker.need': "Add a Calm image first.",
  'maker.canvas': "Choose a valid square image matching the other poses.",
  'maker.export': "Export ZIP",
  'maker.install': "Install locally",
  'maker.clear': "Clear image",
  'maker.zh': "Chinese name",
  'maker.en': "English name",
  'maker.error': "Could not create this pack. Check the artwork.",
  'maker.add': "Choose artwork",
  'preview.frame': "Frame",
  'skin.damaged': "Missing or invalid artwork",
  'skin.current': "Up to date",
  'skin.idConflict': "Local skin with the same ID",
  'profile.title': "Personality",
  'profile.auto': "Skin default",
  'profile.playful': "Playful",
  'profile.focused': "Focused",
  'profile.quiet': "Quiet",
  'profile.hint': "Idle activities start after about {range} seconds of inactivity. Personality also supplies missing phrases.",
  'skin.preferences': 'Settings',
  'lines.title': 'View and edit phrases',
  'lines.hint': 'Auto-saved per pet and language. Add up to 5 lines per event, 32 characters each. Clear to restore the preset.',
  'lines.reset': 'Reset this language',
  'lines.hello': 'Greeting', 'lines.peek': 'Peek', 'lines.stretch': 'Stretch',
  'lines.language': 'Phrase language', 'lines.preview': 'Preview',
  'lines.idle': 'Idle activities', 'lines.interaction': 'Interactions',
  'group.display': 'Size and context',
  'group.behavior': 'Pet behavior',
  'group.placement': 'Position and controls',
  'group.notifications': 'Notifications',
  'preview.all': 'Compare all poses',
  'preview.pause': 'Pause animations',
  'preview.play': 'Play animations',
  'preview.coverage': '{n} of {total} poses defined',
  'preview.strip': '{frames} frames at {fps} fps',
  'preview.reused': 'Shared artwork',
  'skin.search': 'Name, ID, author or tag',
  'skin.filter': 'Store filter',
  'skin.all': 'All skins',
  'skin.updates': 'Updates and repairs',
  'skin.available': 'Not installed',
  'skin.empty': 'No matching skins',
  'skin.reset': 'Clear filters',
  'skin.retry': 'Check your connection and try again.',
  'skin.badLayer': 'Unknown layer',
  'skin.conflict': 'A skin with this ID already exists. Choose a different ID.',
  'skin.busy': 'Another skin operation is in progress. Try again shortly.',
  'trigger.idle-calm': 'Idle with low or unknown context usage.',
  'trigger.idle-full': 'Idle above the first context threshold, or taking a break.',
  'trigger.idle-anxious': 'Idle above the anxious threshold.',
  'trigger.idle-critical': 'Idle above the critical threshold.',
  'trigger.thinking': 'A turn starts or the assistant is reasoning.',
  'trigger.working-calm': 'Streaming a reply below the anxious threshold, or practicing.',
  'trigger.working-stressed': 'Streaming a reply at or above the anxious threshold.',
  'trigger.waiting': 'Waiting for an answer or approval.',
  'trigger.grabbed': 'Drag the pet. Hold Ctrl if mouse-through is on.',
  'trigger.sleeping': 'No input for five minutes by default. Idle naps must be on.',
  'trigger.reading': 'A read or search tool runs, or the pet reads while idle.',
  'trigger.executing': 'A command or another non-reading tool runs.',
  'trigger.compacting': 'The session is compacting its context.',
  'trigger.celebrating': 'A live turn finishes successfully.',
  'trigger.error': 'A live turn ends in an error.',
  'trigger.petted': 'Click without dragging. Hold Ctrl if mouse-through is on.',
  'skin.badStrip': 'Use a horizontal PNG strip with square frames and a separate preview.',
  'basicMode.label': 'Basic mode',
  'basicMode.hint': 'Keep task poses and dragging. Your preferences and notifications stay intact.',
  'nap.label': 'Idle naps',
  'nap.hint': 'Fall asleep after prolonged inactivity. Click or type to wake.',
  'pointerReaction.label': 'Pointer reactions',
  'pointerReaction.hint': 'Lean toward nearby pointers while idle.',
  'animations.label': 'Pet animations',
  'animations.hint': 'Animate poses, blinking and effects. Turn off for still poses.',
  'autonomous.label': 'Idle activities',
  'autonomous.hint': 'Occasional activities while idle. Work takes priority.',
  'chatter.label': 'Speech bubbles',
  'chatter.test': 'Test bubble',
  'chatter.hint': 'Edit lines under Installed. Idle chat is limited to once every 45 seconds. No history or model required.',
  'preview.open': 'Preview and customize actions', 'preview.close': 'Close preview',
  'preview.prev': 'Previous pose', 'preview.next': 'Next pose', 'preview.fallback': 'Using',
  'meta.title': 'Desk Pet',
  'meta.description':
    'A lightweight pixel desktop pet perched on the composer card, reacting to context pressure and session activity.',
  'passThrough.label': 'Mouse-through',
  'passThrough.hint':
    'Hover to hide the pet. Hold Ctrl to click or drag it.',
  'skin.label': 'Appearance',
  'skin.whale': 'Pixel Whale Maid',
  'skin.slime': 'Gel Slime (Classic)',
  'skin.refresh': 'Refresh',
  'skin.active': 'In use',
  'skin.builtin': 'Built-in', 'skin.installed': 'Installed', 'skin.noPreview': 'No preview',
  'skin.download': 'Download and use',
  'skin.update': 'Update', 'skin.repair': 'Repair',
  'skin.store': 'Skin store', 'skin.import': 'Import', 'skin.local': 'Local',
  'skin.downloadedLabel': 'Downloaded', 'skin.loading': 'Refreshing…',
  'skin.folder': 'Choose folder', 'skin.zip': 'Choose ZIP',
  'skin.image': 'Import an image',
  'skin.single': 'One image for every pose. No manifest needed.',
  'skin.pack': 'Import a pose pack',
  'skin.importHint': 'Choose a folder with manifest.json and artwork at its root, or a ZIP with one skin. Select it under Installed to use it.',
  'skin.template': 'Download sample ZIP',
  'skin.guide': 'How to create a skin · files and pose keys',
  'skin.steps': 'Unzip the sample. Replace its square layers and horizontal strips. Edit name and id in manifest.json. Use a unique ID of 1–48 lowercase letters or digits, with - or _ allowed after the first character. Use matching square transparent images.',
  'skin.required': '9 required keys · images can be shared',
  'skin.optional': '10 optional keys · add entries to poses as shown below',
  'skin.limits': 'PNG, WebP or GIF. Up to 4 MiB each and 32 MiB total. Copied to the DSH host without overwriting existing IDs.',
  'skin.missing': 'Missing pose or body path',
  'skin.missingImage': 'Missing image, check the filename and path',
  'skin.badId': 'Choose a valid unused id in manifest.json',
  'skin.badManifest': 'Check manifest.json syntax and location. Include exactly one manifest (≤ 64 KiB).',
  'skin.badImage': 'Check image format, path and size (≤ 4 MiB per file)',
  'skin.importing': 'Importing…', 'skin.imported': 'Imported. Select the new skin to use it.',
  'skin.cached': 'Refresh failed. Showing the last available catalog.',
  'skin.downloading': 'Downloading…',
  'skin.downloaded': 'Skin downloaded and ready.',
  'skin.removePrompt': 'Remove {name}?', 'skin.confirmRemove': 'Remove', 'skin.cancel': 'Cancel',
  'skin.removed': 'Skin removed.',
  'skin.error': 'Action failed',
  'skin.offline': 'The skin store is unavailable. Built-in skins still work.',
  'size.label': 'Size',
  'thresholds.label': 'Context thresholds',
  'thresholds.full': 'Full',
  'thresholds.anxious': 'Anxious',
  'thresholds.critical': 'Critical',
  'thresholds.reset': 'Default',
  'thresholds.summary':
    'Calm 0–{calmMax}% · Full {full}–{fullMax}% · Anxious {anxious}–{anxiousMax}% · Critical {critical}–100%',
  'snapToSurface.label': 'Rest on the composer',
  'snapToSurface.hint':
    'Follow the top edge. Turn off to keep the pet where you release it.',
  'notify.label': 'Completion notifications',
  'notify.hint':
    'Show the conversation title and reply summary. Click the notification to return to the conversation.',
  'notify.whenFocused': 'Also notify while window is focused',
  'notify.test': 'Test notification',
  'notify.defaultTitle': 'Desk Pet',
  'notify.doneBody': 'Conversation finished.',
  'notify.errorBody': 'Turn ended with an error.',
  'notify.truncatedBody': 'Output reached the length limit.',
  'notify.testTitle': 'Desk Pet Notification',
  'notify.testBody': 'System notifications are working. Click to focus DSH.',
  'notify.pending': 'Waiting for the system…',
  'notify.permission': 'Click Test notification to grant permission.',
  'notify.offline': 'Host notification feed unavailable. Using session activity. Reload the DSH Host to restore the feed.',
  'notify.timeout': 'No display confirmation. Check notification settings and Do Not Disturb.',
  'notify.testSent': 'Notification display confirmed. Banner visibility depends on system settings.',
  'notify.testDenied': 'Blocked: notification permission is denied.',
  'notify.testUnsupported': 'System notifications are unavailable in this environment.',
  'notify.testError': 'Failed to show notification',
  'position.reset': 'Reset position',
  'section.title': 'Desk Pet',
}

var ZH = {
  'draft.saving': "正在保存草稿…",
  'sub.activity': "投稿记录",
  'sub.prepare': "新投稿与版本更新",
  'sub.stale': "目标版本有变化，请重新选择最新版本。",
  'v.openPanel': "打开桌宠面板",
  'skin.reviewUpdate': "查看更新",
  'skin.reviewRepair': "查看修复",
  'skin.center': "皮肤中心",
  'skin.sections': "皮肤功能",
  'skin.reloadFail': "预览加载失败，可重试或在 GitHub 查看。",
  'prefs.retry': "重试保存",
  'lines.undo': "撤销重置",
  'lines.limited': "已截去超出限制的内容。最多 5 行，每行 32 字，部分表情占两字。",
  'bind.missing': "已设置的「{pose}」当前不可用，已临时跟随皮肤。",
  'bind.forget': "清除此设置",
  'bind.event': "触发场景",
  'bind.auto': "跟随皮肤",
  'bind.paused': "已暂停皮肤编排和个人动作，关闭此开关即可恢复。",
  'bind.local': "仅对当前角色生效。指定动作会替代这个场景的动作序列。",
  'bind.readOnly': "仅预览。要修改这个角色，请先在「已安装」选中它。",
  'physicsMotion.label': "抛落动效",
  'physicsMotion.hint': "向上甩动可抛起，松手后自然落下。关闭后直接归位。",
  'trigger.rising': "向上甩动并松手。",
  'trigger.falling': "在输入框上方松手，或上抛后越过最高点。",
  'trigger.landing': "下落触地时短暂缓冲，速度越快回弹越明显。",
  'v.eraseBackup': '上一版备份也将删除。',
  'maker.missingFrame': '动画时间轴引用了已移除的图片，请补回图片或删除对应帧。',
  'v.temporary': '存储不可用，设置仅本次生效。',
  'v.manage': "版本与副本管理",
  'v.manageHint': "替换时保留上一版，删除皮肤时一并移除。更新本地 ZIP 须使用当前 ID。",
  'v.copyId': "副本 ID",
  'v.copy': "创建本地副本",
  'v.rollback': "恢复上一版",
  'v.replace': "从 ZIP 替换",
  'v.confirm': "确认操作",
  'v.done': "已保存",
  'v.show': "立即显示桌宠",
  'v.tools': "设置备份与诊断",
  'v.private': "包含个人台词和偏好，请妥善保存。图片和草稿不包含在内。恢复将替换当前设置。",
  'v.backup': "导出设置",
  'v.restore': "恢复设置",
  'v.badBackup': "备份无效或版本不支持",
  'v.diagnostics': "本机诊断",
  'v.retry': "重试",
  'v.reinstall': "重新下载",
  'v.incompatible': "需要更新插件",
  'v.cancelled': "下载已取消",
  'v.advanced': "更多互动",
  'v.hide10': "隐藏 10 分钟",
  'v.hide30': "隐藏 30 分钟",
  'v.session': "隐藏至切换会话",
  'v.pause': "暂停互动",
  'v.resume': "恢复互动",
  'focusMode.label': "专注模式",
  'focusMode.hint': "暂停气泡、空闲活动和鼠标回应。",
  'routines.label': "动作序列",
  'routines.hint': "播放皮肤的分段动作、随机姿态和连续摸头反应。",
  'dayCycle.label': "时间感知",
  'dayCycle.hint': "根据本地时间调整问候和空闲活动。",
  'quickMenu.label': "右键菜单",
  'quickMenu.hint': "右键桌宠可调整大小、隐藏或切换角色。",
  'updateAlerts.label': "皮肤更新提醒",
  'updateAlerts.hint': "启动时及前台每 6 小时刷新 GitHub 目录。仅提示更新，下载仍需手动操作。",
  'seq.title': "动画时间轴",
  'seq.start': "开始",
  'seq.loop': "循环",
  'seq.end': "结束",
  'seq.repeat': "连续摸头",
  'seq.variants': "随机候选",
  'seq.clear': "清空当前阶段",
  'seq.add': "添加已上传的姿态",
  'seq.hint': "选择事件和阶段，每段最多 24 帧。设置循环后优先于随机候选。预览按顺序演示当前列表。",
  'v.warn': "请检查大小、位置或透明边距",
  'v.close': "关闭",
  'v.new': "有可用皮肤更新",
  'draft.loading': "正在恢复草稿…",
  'draft.saved': "草稿已保存在当前浏览器",
  'draft.error': "当前无法保存草稿，请在离开前导出 ZIP。",
  'draft.clear': "清空草稿",
  'draft.sure': "确认清空",
  'bind.title': "动作映射",
  'bind.hint': "为触发场景选择已上传的姿态。默认使用同名姿态，缺少时自动回退。",
  'bind.default': "默认动作",
  'bind.useDefault': "使用默认动作和空闲活动",
  'bind.show': "实际播放",
  'import.existing': "导入已有皮肤",
  'skin.advanced': "更多筛选与排序",
  'skin.more': "皮肤详情",
  'skin.sheet': "在 GitHub 打开原图",
  'skin.count': "{poseCount} 个姿态 · {stripCount} 组逐帧动画",
  'sub.conflict': "ID 已被占用或原皮肤不存在。更新请在「我的投稿」选择原皮肤。",
  'sub.branch': "已有分支内容或基线已变化，请先在 GitHub 核对。",
  'sub.existing': "已找到相同投稿，未重复创建。",
  'sub.next': "下一步 · 核对并投稿",
  'sub.edit': "返回编辑",
  'sub.start': "去导入或制作皮肤",
  'sub.personal': "导出个人 ZIP（含我的台词）",
  'sub.include': "将我的本机台词修改一起公开投稿",
  'sub.lines': "预览将公开的台词",
  'sub.noLines': "没有附加台词，使用性格预设。",
  'lines.packHint': "这里填写的台词将随 ZIP 和公开投稿一起分发。每行一句，每个场景最多 5 句，每句最多 32 个字符。",
  'skin.mine': "我的投稿",
  'skin.favorites': "已收藏",
  'skin.byName': "按名称",
  'skin.newest': "最近更新",
  'skin.featured': "默认排序",
  'skin.order': "排序",
  'skin.favorite': "收藏",
  'skin.category': "全部分类",
  'skin.filterTag': "全部标签",
  'skin.author': "作者 · {author}",
  'skin.animal': "动物",
  'skin.fantasy': "幻想",
  'skin.character': "角色",
  'skin.other': "其他",
  'sub.open': "投稿到皮肤商店",
  'sub.close': "收起投稿",
  'sub.author': "作者显示名",
  'sub.github': "GitHub 用户名",
  'sub.license': "授权协议或授权说明",
  'sub.tags': "标签 · 最多 6 个，逗号分隔",
  'sub.version': "版本号",
  'sub.category': "分类",
  'sub.zh': "中文名称",
  'sub.en': "英文名称",
  'sub.descZh': "中文简介",
  'sub.descEn': "英文简介",
  'sub.rights': "我确认有权按上述授权条款公开分发这些素材。",
  'sub.export': "导出投稿包",
  'sub.cliButton': "用 gh 创建投稿 PR",
  'sub.public': "将以 {user} 的身份公开上传图片和表单信息，创建草稿 PR，必要时创建公开 Fork。",
  'sub.confirm': "确认公开投稿",
  'sub.cancel': "取消",
  'sub.wait': "处理中…",
  'sub.done': "打开草稿并标记为可审核",
  'sub.manual': "通过网页投稿",
  'sub.steps': "导出并解压投稿包，把完整 ID 文件夹上传到 Fork 的分支中。更新时替换旧目录。向 main 提交 PR，标题使用下方格式。",
  'sub.forkLink': "创建 Fork",
  'sub.upload': "上传到 Fork",
  'sub.compare': "发起 PR",
  'sub.note': "仅包含清单引用的图片和公开信息。请勿投稿私密素材，合并审核通过后才会上架。",
  'sub.invalid': "请检查双语名称、简介、授权、账号、标签和授权勾选。",
  'sub.size': "投稿包超过体积上限。",
  'sub.id': "请使用未被保留的有效小写 ID。",
  'sub.cli': "请在本机用 gh auth login 登录，或使用网页投稿。",
  'sub.localOnly': "直接投稿需使用本机 DSH 和本地素材，也可导出投稿包。",
  'sub.owner': "仅原投稿者可以更新这个 ID。",
  'sub.login': "GitHub CLI 账号与表单用户名不一致。",
  'sub.badVersion': "请填写 x.y.z 格式的版本号，更新需递增。",
  'sub.fork': "Fork 尚未就绪，请检查 GitHub 后重试。",
  'sub.failed': "GitHub 请求失败。请检查网络、权限和已有 PR 后再试。",
  'sub.busy': "已有投稿正在处理。",
  'sub.saved': "投稿包已生成，请按下方网页投稿步骤操作。",
  'sub.lookup': "查询公开投稿",
  'sub.history': "按 GitHub 用户名查询最近 50 个公开 PR。合并后请刷新皮肤商店。",
  'sub.openPR': "审核中",
  'sub.closed': "已关闭",
  'sub.merged': "已合并 · 等待目录更新",
  'sub.listed': "已上架",
  'sub.draft': "草稿",
  'sub.none': "暂无投稿。",
  'sub.link': "全部 PR",
  'sub.update': "提交更新",
  'sub.choose': "选择本地皮肤或前往本地导入制作新版本。沿用公开 ID 并递增版本号。",
  'sub.source': "本地素材",
  'sub.new': "新投稿",
  'sub.revision': "更新 {id} · 当前 {version}",
  'sub.review': "查看改动",
  'sub.refresh': "刷新目录",
  'sub.categoryLabel': "分类",
  'maker.format': "图片实际格式与扩展名不符，请重新保存为 PNG、WebP 或 GIF。",
  'maker.title': "制作皮肤",
  'maker.hint': "先添加悠闲图，其他必需姿态可复用。图片需为同尺寸正方形。支持在本机自动保存草稿。",
  'maker.need': "请先添加悠闲图片。",
  'maker.canvas': "请选择有效的正方形图片，尺寸需与其他姿态相同。",
  'maker.export': "导出 ZIP",
  'maker.install': "安装到本机",
  'maker.clear': "清除图片",
  'maker.zh': "中文名",
  'maker.en': "英文名",
  'maker.error': "制作失败，请检查图片。",
  'maker.add': "选择图片",
  'preview.frame': "帧",
  'skin.damaged': "素材缺失或异常",
  'skin.current': "已是最新版本",
  'skin.idConflict': "本地皮肤占用此 ID",
  'profile.title': "角色性格",
  'profile.auto': "跟随皮肤",
  'profile.playful': "活泼",
  'profile.focused': "专注",
  'profile.quiet': "安静",
  'profile.hint': "开启自主活动后，空闲约 {range} 秒会做小动作。没有个人或皮肤台词时使用性格预设。",
  'skin.preferences': '桌宠设置',
  'lines.title': '查看和编辑台词',
  'lines.hint': '按角色和语言自动保存在本机。每行一句，每个场景最多 5 句，每句限 32 字。清空恢复预设。',
  'lines.reset': '重置当前语言',
  'lines.hello': '问候', 'lines.peek': '探头', 'lines.stretch': '伸懒腰',
  'lines.language': '台词语言', 'lines.preview': '预览',
  'lines.idle': '空闲活动', 'lines.interaction': '互动反馈',
  'group.display': '显示与状态',
  'group.behavior': '行为与互动',
  'group.placement': '位置与操作',
  'group.notifications': '通知',
  'preview.all': '全部姿态对比',
  'preview.pause': '暂停动效',
  'preview.play': '播放动效',
  'preview.coverage': '已定义 {n} / {total} 个姿态',
  'preview.strip': '{frames} 帧 · 每秒 {fps} 帧',
  'preview.reused': '复用主体',
  'skin.search': '搜索名称、ID、作者或标签',
  'skin.filter': '商店筛选',
  'skin.all': '全部皮肤',
  'skin.updates': '可更新或修复',
  'skin.available': '未安装',
  'skin.empty': '没有匹配的皮肤',
  'skin.reset': '清除筛选',
  'skin.retry': '请检查网络后重试。',
  'skin.badLayer': '未知图层',
  'skin.conflict': '该皮肤 ID 已存在，请更换 ID。',
  'skin.busy': '皮肤操作尚未完成，请稍后重试。',
  'trigger.idle-calm': '空闲且上下文占用较低或暂无读数。',
  'trigger.idle-full': '空闲时达到饱饱阈值，或自主休息。',
  'trigger.idle-anxious': '空闲时达到焦虑阈值。',
  'trigger.idle-critical': '空闲时达到过载阈值。',
  'trigger.thinking': '新回合开始或正在推理。',
  'trigger.working-calm': '正常输出回复，或空闲时练习。',
  'trigger.working-stressed': '输出回复时已达到焦虑阈值。',
  'trigger.waiting': '等待回答或审批。',
  'trigger.grabbed': '拖动桌宠。开启鼠标穿透时请按住 Ctrl。',
  'trigger.sleeping': '开启打盹后，默认空闲五分钟触发。',
  'trigger.reading': '调用读取或搜索工具，或空闲时阅读。',
  'trigger.executing': '执行命令或调用非查阅类工具。',
  'trigger.compacting': '会话正在压缩上下文。',
  'trigger.celebrating': '当前回合成功完成，历史回放不触发。',
  'trigger.error': '当前回合因错误结束。',
  'trigger.petted': '单击桌宠。开启鼠标穿透时请按住 Ctrl。',
  'skin.badStrip': '请检查横排 PNG 的帧数、方形尺寸和独立缩略图。',
  'basicMode.label': '基础模式',
  'basicMode.hint': '只保留姿态切换和拖动，关闭后恢复原有偏好。通知不受影响。',
  'nap.label': '空闲打盹',
  'nap.hint': '长时间无操作时睡觉，点击或打字唤醒。',
  'pointerReaction.label': '鼠标回应',
  'pointerReaction.hint': '待机时向附近的鼠标轻轻倾身。',
  'animations.label': '角色动效',
  'animations.hint': '控制呼吸、眨眼、动作过渡和逐帧特效。关闭后按状态显示静态姿势。',
  'autonomous.label': '自主活动',
  'autonomous.hint': '空闲时偶尔做喜欢的事。工作时自动停止。',
  'chatter.label': '角色气泡',
  'chatter.test': '测试气泡',
  'chatter.hint': '台词随角色切换，在「已安装」里编辑。空闲时每 45 秒最多一次。',
  'preview.open': '预览和设置动作', 'preview.close': '收起预览',
  'preview.prev': '上一个动作', 'preview.next': '下一个动作', 'preview.fallback': '此动作使用',
  'meta.title': '大肥鱼桌宠',
  'meta.description':
    '贴在输入框顶边的轻量像素桌宠，实时联动当前会话的工作状态与上下文占用率。',
  'passThrough.label': '鼠标穿透',
  'passThrough.hint': '鼠标经过时隐藏桌宠，按住 Ctrl 即可点击或拖动。',
  'skin.label': '宠物形象',
  'skin.whale': '像素大肥鱼',
  'skin.slime': '凝胶史莱姆（经典）',
  'skin.refresh': '刷新',
  'skin.active': '使用中',
  'skin.builtin': '内置', 'skin.installed': '已安装', 'skin.noPreview': '暂无预览',
  'skin.download': '下载并启用',
  'skin.update': '更新', 'skin.repair': '修复',
  'skin.store': '皮肤商店', 'skin.import': '本地导入', 'skin.local': '本地',
  'skin.downloadedLabel': '已下载', 'skin.loading': '刷新中…',
  'skin.folder': '选择文件夹', 'skin.zip': '选择 ZIP',
  'skin.image': '导入单张图片',
  'skin.single': '自动生成皮肤，所有动作共用这张图。',
  'skin.pack': '导入多动作皮肤',
  'skin.importHint': '选择直接包含 manifest.json 和图片的文件夹，或包含一套皮肤的 ZIP。导入后在「已安装」里点击启用。',
  'skin.template': '下载示例 ZIP',
  'skin.guide': '如何制作皮肤？查看文件要求和动作名称',
  'skin.steps': '解压示例，按原文件名替换图片。在 manifest.json 中修改显示名 name 和唯一标识 id（1–48 位小写字母或数字，可在首位后使用 - 和 _）。图层使用同尺寸透明方图，逐帧动画使用横向帧条。',
  'skin.required': '必填 9 项 · 多个动作可共用一张图',
  'skin.optional': '选填 10 项 · 示例包已包含所有姿态',
  'skin.limits': 'PNG、WebP 或 GIF，每张 ≤ 4 MiB，整套 ≤ 32 MiB。文件复制到 DSH 主机，已有 ID 不会被覆盖。',
  'skin.missing': '清单缺少动作或 body 图片路径',
  'skin.missingImage': '找不到图片，请核对文件名和路径',
  'skin.badId': '请修改清单中的 id，使用有效且未占用的标识',
  'skin.badManifest': '请检查 manifest.json 的格式和位置，每套只能有一个清单（≤ 64 KiB）',
  'skin.badImage': '请检查图片格式、路径和大小（每张 ≤ 4 MiB）',
  'skin.importing': '导入中…', 'skin.imported': '导入成功，点击新皮肤即可使用。',
  'skin.cached': '刷新失败，正在显示上次可用的目录。',
  'skin.downloading': '下载中…',
  'skin.downloaded': '皮肤已下载并可用。',
  'skin.removePrompt': '删除「{name}」？', 'skin.confirmRemove': '确认删除', 'skin.cancel': '取消',
  'skin.removed': '皮肤已删除。',
  'skin.error': '操作失败',
  'skin.offline': '皮肤商店暂不可用。内置皮肤仍可正常使用。',
  'size.label': '尺寸',
  'thresholds.label': '状态切换阈值',
  'thresholds.full': '饱饱',
  'thresholds.anxious': '焦虑',
  'thresholds.critical': '过载',
  'thresholds.reset': '恢复默认',
  'thresholds.summary':
    '悠闲 0–{calmMax}% · 饱饱 {full}–{fullMax}% · 焦虑 {anxious}–{anxiousMax}% · 过载 {critical}–100%',
  'snapToSurface.label': '贴合输入框',
  'snapToSurface.hint': '跟随输入框顶边。关闭后，拖到哪里就停在哪里。',
  'notify.label': '对话完成通知',
  'notify.hint': '通知包含对话标题和回复摘要，点击可返回对应对话。',
  'notify.whenFocused': '窗口在前台聚焦时也提醒',
  'notify.test': '测试通知',
  'notify.defaultTitle': '大肥鱼桌宠',
  'notify.doneBody': '对话已完成。',
  'notify.errorBody': '回合因错误结束。',
  'notify.truncatedBody': '输出已达到长度上限。',
  'notify.testTitle': '大肥鱼桌宠 · 通知测试',
  'notify.testBody': '系统通知工作正常，点击即可唤起 DSH 窗口。',
  'notify.pending': '等待系统确认…',
  'notify.permission': '请点击「测试通知」授予通知权限。',
  'notify.offline': '通知接口不可用，已改用会话状态提醒。重载 DSH 主机可恢复通知接口。',
  'notify.timeout': '未收到显示回执，请检查系统通知设置和免打扰。',
  'notify.testSent': '已收到通知显示回执，横幅是否弹出取决于系统设置。',
  'notify.testDenied': '通知权限已被拒绝，请在浏览器/系统设置中允许通知。',
  'notify.testUnsupported': '当前环境不支持系统通知。',
  'notify.testError': '发送失败',
  'position.reset': '重置位置',
  'section.title': '大肥鱼桌宠',
}

for (const [key, action] of Object.entries(actions)) {
  ZH['pose.' + key] = action.zh
  EN['pose.' + key] = action.en
}

function interpolate(text, values) {
  if (!values) return text
  return text.replace(/\{(\w+)\}/g, function (match, name) {
    return values[name] === undefined ? match : String(values[name])
  })
}

export function detectFallbackLang(localeService) {
  try {
    if (localeService && typeof localeService.getLocale === 'function') {
      var snap = localeService.getLocale()
      var tag = typeof snap === 'string' ? snap : snap && (snap.locale || snap.tag || snap.language)
      if (typeof tag === 'string' && tag.length) return tag.toLowerCase().indexOf('zh') === 0 ? 'zh' : 'en'
    }
  } catch (error) {
    /* Fall through to DOM/navigator language detection. */
  }
  try {
    var docLang = window.document && window.document.documentElement && window.document.documentElement.lang
    if (typeof docLang === 'string' && docLang.length) {
      return docLang.toLowerCase().indexOf('zh') === 0 ? 'zh' : 'en'
    }
  } catch (error) {
    /* Ignore. */
  }
  try {
    var navLang = window.navigator && window.navigator.language
    if (typeof navLang === 'string' && navLang.length) {
      return navLang.toLowerCase().indexOf('zh') === 0 ? 'zh' : 'en'
    }
  } catch (error) {
    /* Ignore. */
  }
  return 'en'
}

export function makeTranslator(ctx) {
  var localeService = null
  var boundTranslate = null
  var localeListeners = []

  function notifyLocale() {
    var list = localeListeners.slice()
    for (var i = 0; i < list.length; i++) list[i]()
  }

  function attachLocale(locale) {
    if (!locale || locale === localeService) return null
    localeService = locale
    var cleanups = []
    try {
      if (typeof locale.register === 'function') {
        var d1 = locale.register(NS, 'en', EN)
        var d2 = locale.register(NS, 'zh', ZH)
        if (typeof d1 === 'function') cleanups.push(d1)
        if (typeof d2 === 'function') cleanups.push(d2)
      }
      if (typeof locale.bind === 'function') {
        boundTranslate = locale.bind(NS)
      }
      if (typeof locale.subscribe === 'function') {
        var unsub = locale.subscribe(notifyLocale)
        if (typeof unsub === 'function') cleanups.push(unsub)
      }
    } catch (error) {
      boundTranslate = null
    }
    notifyLocale()
    return function () {
      for (var i = 0; i < cleanups.length; i++) {
        try {
          cleanups[i]()
        } catch (error) {
          /* Already disposed. */
        }
      }
      if (localeService === locale) {
        localeService = null
        boundTranslate = null
      }
    }
  }

  // Do NOT read `ctx.locale` directly when `locale` is not in the plugin's
  // required `inject` list: Cordis's ReflectService proxy throws
  // `cannot get property "locale" without inject` and aborts `apply(ctx)`.
  if (typeof ctx.inject === 'function') {
    try {
      ctx.inject(['locale'], function (scope) {
        if (!scope || !scope.locale) return
        if (typeof scope.effect === 'function') {
          scope.effect(function () {
            return attachLocale(scope.locale)
          }, 'pet: locale')
          return
        }
        return attachLocale(scope.locale)
      })
    } catch (error) {
      /* Optional locale injection. */
    }
  } else {
    try {
      var immediate = ctx.locale || (typeof ctx.get === 'function' ? ctx.get('locale') : null)
      if (immediate) attachLocale(immediate)
    } catch (error) {
      /* Ignore unavailable locale service. */
    }
  }

  function fallback(key, values) {
    var dict = detectFallbackLang(localeService) === 'zh' ? ZH : EN
    return interpolate(dict[key] || EN[key] || key, values)
  }

  function t(key, values) {
    if (boundTranslate) {
      try {
        var out = boundTranslate(key, values)
        if (typeof out === 'string' && out !== key) return out
      } catch (error) {
        /* Fall back to local dictionary. */
      }
    }
    return fallback(key, values)
  }

  function subscribe(listener) {
    localeListeners.push(listener)
    return function () {
      var idx = localeListeners.indexOf(listener)
      if (idx >= 0) localeListeners.splice(idx, 1)
    }
  }

  return { t: t, subscribe: subscribe, language: () => detectFallbackLang(localeService) }
}

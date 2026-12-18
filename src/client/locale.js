import { actions } from '../../actions.js'

var NS = 'dsh-desk-pet'

var EN = {
  'maker.format': "The image format does not match its extension. Save it as PNG, WebP or GIF.",
  'maker.title': "Create a skin",
  'maker.hint': "Start with Calm. Other required poses reuse it until you add artwork. Use square images of the same size. Export before leaving this tab.",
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
  'profile.hint': "Changes idle timing and preset lines for {name}. Custom phrases take priority.",
  'skin.preferences': 'Settings',
  'lines.title': 'View and edit phrases',
  'lines.hint': 'Saved locally for this pet and language. Clear a field to use the preset. Up to 32 characters.',
  'lines.reset': 'Restore presets',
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
  'preview.coverage': '{n} of 16 poses defined',
  'preview.strip': '{frames} frames at {fps} fps',
  'preview.reused': 'Shared artwork',
  'skin.search': 'Search by name or ID',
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
  'chatter.hint': 'Pat the pet, finish a task or wait for approval. Idle chat is limited to once every 45 seconds. No history or model required.',
  'preview.open': 'Preview poses', 'preview.close': 'Close preview',
  'preview.prev': 'Previous pose', 'preview.next': 'Next pose', 'preview.fallback': 'Using',
  'meta.title': 'Desk Pet',
  'meta.description':
    'A lightweight pixel desktop pet perched on the composer card, reacting to context pressure and session activity.',
  'passThrough.label': 'Mouse-through',
  'passThrough.hint':
    'Hovering hides the pet. Hold Ctrl to show, click and drag it. Turn this off to interact without Ctrl.',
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
  'skin.steps': 'Unzip the sample and replace its images. Edit name and id in manifest.json. Use a unique ID of 1–48 lowercase letters or digits, with - or _ allowed after the first character. Use matching square transparent images.',
  'skin.required': '9 required keys · images can be shared',
  'skin.optional': '7 optional keys · add entries to poses as shown below',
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
    'Follow the top of the input box. Turn off to place the pet freely.',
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
  'maker.format': "图片实际格式与扩展名不符，请重新保存为 PNG、WebP 或 GIF。",
  'maker.title': "制作皮肤",
  'maker.hint': "先添加悠闲图，其他必需姿态可复用。图片需为同尺寸正方形。离开本页前请导出草稿。",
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
  'profile.hint': "调整{name}的空闲节奏和预设台词，自定义台词优先。",
  'skin.preferences': '桌宠设置',
  'lines.title': '查看和编辑台词',
  'lines.hint': '按角色和语言自动保存在本机。每句最多 32 个字符，清空可恢复预设。',
  'lines.reset': '恢复预设',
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
  'preview.coverage': '已定义 {n} / 16 个姿态',
  'preview.strip': '{frames} 帧 · 每秒 {fps} 帧',
  'preview.reused': '复用主体',
  'skin.search': '按名称或 ID 搜索',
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
  'chatter.hint': '摸头、等待确认或任务结束时显示台词，空闲时每 45 秒最多一次。',
  'preview.open': '动作预览', 'preview.close': '收起预览',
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
  'skin.steps': '解压示例，按原文件名替换图片。在 manifest.json 中修改显示名 name 和唯一标识 id（1–48 位小写字母或数字，可在首位后使用 - 和 _）。建议用同尺寸的透明方图。',
  'skin.required': '必填 9 项 · 多个动作可共用一张图',
  'skin.optional': '选填 7 项 · 在 poses 中按下方示例添加',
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
  'snapToSurface.hint': '跟随输入框顶边移动，关闭后可自由摆放。',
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

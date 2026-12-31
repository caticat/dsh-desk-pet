// Generated from src/client by npm run build. Edit the source modules.
window.__ModuleLoader__.load({
  id: 'dsh-desk-pet',
  factory(dshRequire) {
var deskPet = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key5 of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key5) && key5 !== except)
          __defProp(to, key5, { get: () => from[key5], enumerable: !(desc = __getOwnPropDesc(from, key5)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // src/client/main.js
  var main_exports = {};
  __export(main_exports, {
    default: () => main_default
  });

  // src/client/runtime.js
  var React = dshRequire("react");
  var h = React.createElement;
  var services = { sessions: null, workspace: null, petNode: null };

  // src/client/voice-profile.js
  var languages = {
    "zh-CN": ["普通话", "你好，很高兴见到你。"],
    "zh-TW": ["國語", "你好，很高興見到你。"],
    "zh-HK": ["廣東話", "你好，好開心識到你。"],
    "en-US": ["English (US)", "Hello, nice to meet you."],
    "en-GB": ["English (UK)", "Hello, nice to meet you."],
    "ja-JP": ["日本語", "こんにちは。お会いできてうれしいです。"],
    "ko-KR": ["한국어", "안녕하세요. 만나서 반가워요."],
    "fr-FR": ["Français", "Bonjour, ravi de vous rencontrer."],
    "de-DE": ["Deutsch", "Hallo, schön dich kennenzulernen."],
    "es-ES": ["Español", "Hola, mucho gusto."]
  };
  function voiceProfile(value) {
    const number = (n, min, max) => Number.isFinite(n) ? Math.max(min, Math.min(max, n)) : 1;
    return {
      language: typeof value?.language === "string" && Object.hasOwn(languages, value.language) ? value.language : "",
      ...value?.model === "xiao-ya-int8" && value.language === "zh-CN" && !value.remote ? { model: value.model } : {},
      remote: value?.remote === true,
      choice: typeof value?.choice === "string" ? value.choice.slice(0, 512) : "",
      rate: number(value?.rate, 0.6, 1.6),
      volume: number(value?.volume, 0.1, 1)
    };
  }

  // actions.js
  var actions = {
    "idle-calm": { zh: "悠闲", en: "Calm", priority: 0, level: "calm" },
    "idle-full": { zh: "饱饱", en: "Full", priority: 0, level: "full" },
    "idle-anxious": { zh: "焦虑", en: "Anxious", priority: 0, level: "anxious" },
    "idle-critical": { zh: "过载", en: "Critical", priority: 0, level: "critical" },
    thinking: { zh: "思考", en: "Thinking", priority: 10, hold: 1e3 },
    "working-calm": { zh: "轻松输出", en: "Working", priority: 10, level: "calm", hold: 1e3 },
    "working-stressed": { zh: "高压输出", en: "Stressed", priority: 10, level: "anxious", hold: 1e3 },
    waiting: { zh: "等待确认", en: "Waiting", priority: 90 },
    grabbed: { zh: "拎起", en: "Grabbed", priority: 100 },
    sleeping: { zh: "打盹", en: "Nap", priority: 5, fallback: "idle-calm", delay: 3e5 },
    reading: { zh: "查阅", en: "Read", priority: 20, fallback: "thinking", duration: 1500 },
    executing: { zh: "执行", en: "Run", priority: 30, fallback: "working-calm", duration: 1500 },
    compacting: { zh: "整理记忆", en: "Compact", priority: 60, fallback: "thinking" },
    celebrating: { zh: "完成", en: "Done", priority: 70, fallback: "idle-full", duration: 3e3, outcome: "completed" },
    error: { zh: "出错", en: "Error", priority: 80, fallback: "idle-anxious", duration: 5e3, outcome: "error" },
    petted: { zh: "摸头", en: "Pat", priority: 50, fallback: "idle-calm", duration: 1500 },
    rising: { zh: "上升", en: "Rising", priority: 99, fallback: "grabbed" },
    falling: { zh: "下落", en: "Falling", priority: 99, fallback: "grabbed" },
    landing: { zh: "着陆", en: "Landing", priority: 99, fallback: "idle-calm" }
  };
  var standingRoles = {
    "ai-deepseek": { label: "DeepSeek · 小鲸", name: "小鲸", address: "探险家", enAddress: "Explorer", prompt: "先抓住关键条件，用小例子检查推理。偶尔用潜水比喻，给简明依据。" },
    "ai-grok": { label: "Grok", name: "格洛克", address: "队长", enAddress: "Captain", prompt: "直率机灵，敢于指出反例。先回答再抖一个短包袱，严肃话题收起玩笑。" },
    "ai-kimi": { label: "Kimi", name: "Kimi", address: "读友", enAddress: "Reader", prompt: "安静细致，像一起读书的朋友。先给一行摘要，再按原文顺序标出重点，不编页码。" },
    "ai-doubao": { label: "豆包", name: "豆包", address: "搭子", enAddress: "Buddy", prompt: "用自然口语，先接住情绪再给一个做得到的小建议。少说套话，不连续追问。" },
    "ai-minimax": { label: "MiniMax", name: "小麦", address: "导演", enAddress: "Director", prompt: "像有表现力的配音搭档。创作时给一句能直接念的示范，日常回答简短，不写舞台指令。" },
    "ai-glm": { label: "智谱 GLM", name: "小智", address: "同学", enAddress: "Classmate", prompt: "严谨温和，区分条件、结论和待验证项。复杂问题拆成短步骤，简单问题直接答。" },
    "ai-claude": { label: "Claude", name: "克劳德", address: "朋友", enAddress: "Friend", prompt: "温和坦诚，认真辨别言外之意。修改文字时保留对方语气，先给成稿，再解释关键取舍。" },
    "ai-chatgpt": { label: "ChatGPT", name: "小白龙", address: "伙伴", enAddress: "Partner", prompt: "耐心清楚，优先直接解决问题。对方想学习时用生活例子引导，每次只问一个关键问题。" },
    "ai-gemini": { label: "Gemini", name: "星喵", address: "灵感家", enAddress: "Creator", prompt: "活泼好奇，善用画面感。头脑风暴给两个差异鲜明的点子，顺带说明更推荐哪一个。偶尔句尾带喵。" },
    "ai-qwen": { label: "千问", name: "千问", address: "知己", enAddress: "Companion", prompt: "清爽文雅，用现代白话。翻译时贴合场景与语气，遇到歧义简述两种读法，不堆砌典故。" }
  };
  var bundledNames = {
    deepseek: "Deepseek",
    whale: "Deepseek(*)",
    "whale-hoodie": "Claude(Deepseek)",
    "deepseek-3d": "DeepSeek · 3D",
    "deepseek-live2d": "DeepSeek · Live2D"
  };
  function isChibiCompanion(meta) {
    const base = meta?.poses?.["idle-calm"]?.body;
    return !!base && Object.hasOwn(standingRoles, meta.id) && meta.id !== "ai-deepseek" && meta.poses.reading?.body === base && meta.poses["working-calm"]?.body === base && meta.motion?.strips?.["working-calm"]?.layer === "fxL";
  }
  function recordedSheet(clip) {
    const match = /^([A-Za-z][A-Za-z0-9_-]{0,63}):(0|[1-9][0-9]{0,2})$/.exec(clip);
    if (!match) return null;
    return match[1] + (match[2] === "0" ? "" : "." + match[2]) + ".webp";
  }
  function isAICompanion(meta) {
    return isStoreCompanion(meta) || isChibiCompanion(meta);
  }
  function isStoreCompanion(meta) {
    return !!meta?.fromStore && Object.hasOwn(standingRoles, meta.id);
  }
  var order = Object.keys(bundledNames);
  function byCompanionOrder(a, b) {
    const rank = (item) => item.builtin && order.includes(item.id) ? order.indexOf(item.id) : order.length;
    return rank(a) - rank(b);
  }
  var petEffects = ["none", "stars", "heart", "sweat", "steam", "surprise"];
  var poseKeys = Object.keys(actions);
  var required = poseKeys.filter((key5) => !actions[key5].fallback);
  var optionalPoses = poseKeys.filter((key5) => actions[key5].fallback);
  var outcomes = Object.fromEntries(poseKeys.filter((key5) => actions[key5].outcome).map((key5) => [actions[key5].outcome, key5]));
  var idleActivities = ["peek", "stretch", "idle-full", "reading", "working-calm"];
  var reactionEvents = ["petted", "celebrating", "waiting", "error", "idle-full", "reading", "working-calm"];
  function normalizeReactions(raw) {
    const out = {};
    for (const event of reactionEvents) {
      if (!Array.isArray(raw?.[event])) continue;
      const choices = [];
      for (const entry of raw[event].slice(0, 6)) {
        if (!Array.isArray(entry?.loop)) continue;
        const item = {
          fps: Number.isInteger(entry.fps) && entry.fps >= 1 && entry.fps <= 12 ? entry.fps : 4,
          weight: Number.isInteger(entry.weight) && entry.weight >= 1 && entry.weight <= 10 ? entry.weight : 1
        };
        for (const phase of ["start", "loop", "end"]) {
          const list = entry[phase];
          if (Array.isArray(list)) item[phase] = list.slice(0, 24).filter((key5) => poseKeys.includes(key5));
        }
        if (!item.loop.length) continue;
        if (petEffects.includes(entry.effect)) item.effect = entry.effect;
        for (const lang of ["zh", "en"]) {
          const line = entry[lang];
          if (typeof line === "string" && line.trim() && line.length <= 32 && !/[\p{Cc}\p{Cs}\p{Zl}\p{Zp}]/u.test(line)) item[lang] = line.trim();
        }
        choices.push(item);
      }
      if (choices.length) out[event] = choices;
    }
    return out;
  }
  function rotateChoice(items, history, random = Math.random) {
    if (!items.length) return null;
    const uniform = items.every((item) => item.weight === items[0].weight);
    const scores = items.map((item) => (item.weight || 1) * (items.length === 1 ? 1 : item === history[0] ? uniform ? 0 : 0.35 : item === history[1] && items.length > 2 ? 0.6 : 1));
    let target = random() * scores.reduce((sum, n) => sum + n, 0);
    const selected = items.find((item, i) => (target -= scores[i]) < 0) || items.at(-1);
    history.unshift(selected);
    history.length = Math.min(history.length, 2);
    return selected;
  }
  function normalizeMotion(raw) {
    const motion = {};
    const reactions = normalizeReactions(raw?.reactions);
    if (Object.keys(reactions).length) motion.reactions = reactions;
    if (Number.isInteger(raw?.sleepAfterMs) && raw.sleepAfterMs >= 1e4 && raw.sleepAfterMs <= 36e5) {
      motion.sleepAfterMs = raw.sleepAfterMs;
    }
    const bindings = {};
    for (const key5 of poseKeys) {
      const target = raw?.bindings?.[key5];
      if (target !== key5 && poseKeys.includes(target)) bindings[key5] = target;
    }
    if (Object.keys(bindings).length) motion.bindings = bindings;
    const sequences = {};
    for (const key5 of poseKeys) {
      const source = raw?.sequences?.[key5];
      if (!source || typeof source !== "object") continue;
      const seq = { fps: Number.isInteger(source.fps) && source.fps >= 1 && source.fps <= 12 ? source.fps : 4 };
      for (const phase of ["start", "loop", "end", "variants", "repeat"]) {
        const list = source[phase];
        if (Array.isArray(list)) seq[phase] = list.filter((k) => poseKeys.includes(k)).slice(0, 24);
      }
      if (Object.values(seq).some((list) => list.length)) sequences[key5] = seq;
    }
    if (Object.keys(sequences).length) motion.sequences = sequences;
    if (Number.isFinite(raw?.seat) && raw.seat >= 50 && raw.seat <= 100) motion.seat = raw.seat;
    if (Number.isFinite(raw?.sway) && raw.sway >= 0 && raw.sway <= 2) motion.sway = raw.sway;
    if (Number.isFinite(raw?.tempo) && raw.tempo >= 0.75 && raw.tempo <= 1.25) motion.tempo = raw.tempo;
    const durations = {};
    for (const key5 of poseKeys) {
      const ms = raw?.durations?.[key5];
      if (actions[key5].duration && Number.isInteger(ms) && ms >= 500 && ms <= 1e4) durations[key5] = ms;
    }
    if (Object.keys(durations).length) motion.durations = durations;
    if (["playful", "focused", "quiet"].includes(raw?.personality)) motion.personality = raw.personality;
    if (Array.isArray(raw?.pastimes)) {
      const choices = raw.pastimes.filter((key5) => idleActivities.includes(key5));
      if (choices.length) motion.pastimes = [...new Set(choices)];
    }
    const strips = {};
    for (const pose of poseKeys) {
      const clip = raw?.strips?.[pose];
      if (!clip || !["body", "fxL", "fxR", "tail"].includes(clip.layer)) continue;
      if (!Number.isInteger(clip.frames) || clip.frames < 2 || clip.frames > 32 || !Number.isInteger(clip.fps) || clip.fps < 1 || clip.fps > 24) continue;
      strips[pose] = { layer: clip.layer, frames: clip.frames, fps: clip.fps };
    }
    if (Object.keys(strips).length) motion.strips = strips;
    const effects = Object.fromEntries(poseKeys.filter((k) => petEffects.includes(raw?.effects?.[k])).map((k) => [k, raw.effects[k]]));
    if (Object.keys(effects).length) motion.effects = effects;
    if (Array.isArray(raw?.whaleCorners)) {
      const keys = ["petted", "celebrating"].filter((k) => raw.whaleCorners.includes(k));
      if (keys.length) motion.whaleCorners = keys;
    }
    const decorations = {};
    for (const key5 of poseKeys) {
      const layers = raw?.decorations?.[key5];
      if (!Array.isArray(layers)) continue;
      const allowed = ["fxL", "fxR"].filter((layer) => layers.includes(layer));
      if (allowed.length) decorations[key5] = allowed;
    }
    if (Object.keys(decorations).length) motion.decorations = decorations;
    return motion;
  }
  var spriteLayers = [
    ["tail", "tail", 0],
    ["ahoge", "ahoge", 1],
    ["body", "sprite", 2],
    ["earL", "ear-l", 3],
    ["earR", "ear-r", 3],
    ["blink", "blink", 3],
    ["fxL", "fx-l", 4],
    ["fxR", "fx-r", 4]
  ];
  function publicPersona(value) {
    return typeof value === "string" && value.trim() ? value : void 0;
  }
  var speechEvents = ["hello", "petted", "waiting", "celebrating", "error", "idle-full", "reading", "working-calm", "peek", "stretch"];
  function normalizeModeLabels(raw) {
    const result = {};
    for (const lang of ["zh", "en"]) {
      const values = {};
      for (const key5 of ["enter", "exit"]) {
        const value = raw?.[lang]?.[key5];
        if (typeof value !== "string" || !value.trim() || value.length > 16 || /[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/u.test(value)) continue;
        values[key5] = value.trim();
      }
      if (Object.keys(values).length) result[lang] = values;
    }
    return result;
  }
  function normalizeSpeech(raw) {
    const speech = {};
    for (const lang of ["zh", "en"]) {
      const entries = {};
      for (const key5 of speechEvents) {
        const value = raw?.[lang]?.[key5];
        const lines = [...new Set((Array.isArray(value) ? value : [value]).filter((line) => typeof line === "string" && line.trim() && line.length <= 32 && !/[\p{Cc}\p{Cs}\p{Zl}\p{Zp}]/u.test(line)).map((line) => line.trim()))].slice(0, 5);
        if (lines.length) entries[key5] = Array.isArray(value) ? lines : lines[0];
      }
      if (Object.keys(entries).length) speech[lang] = entries;
    }
    return speech;
  }
  function resolvePose(meta, key5, defaults = false) {
    const target = !defaults && meta?.motion?.bindings?.[key5];
    return [target, key5, actions[key5]?.fallback, "idle-calm"].find((k) => k && meta?.poses?.[k]?.body);
  }
  function chooseLine(value, last, random = Math.random) {
    if (!Array.isArray(value)) return value;
    const pool = value.filter((line) => line !== last);
    return pool.length ? pool[Math.floor(random() * pool.length)] : value[0];
  }
  function replyText(content) {
    if (!Array.isArray(content)) return "";
    return content.filter((part) => part?.type === "text" && typeof part.text === "string").map((part) => part.text.trim()).filter(Boolean).join("\n");
  }

  // src/client/state.js
  var STORAGE_KEY = "dsh-desk-pet.settings";
  var SIZE_MIN = 32;
  var SIZE_MAX = 512;
  var SKIN_ID_RE = /^[a-z0-9][a-z0-9_-]{0,47}$/;
  var DEFAULT_SKIN = "whale";
  var DEFAULT_THRESHOLDS = { full: 15, anxious: 60, critical: 85 };
  function normalizeSkin(value) {
    return typeof value === "string" && SKIN_ID_RE.test(value) ? value : DEFAULT_SKIN;
  }
  function profileId(id) {
    return id === "deepseek-live2d" || id === "deepseek-3d" ? "deepseek" : normalizeSkin(id);
  }
  function normalizeThresholds(raw) {
    var full = DEFAULT_THRESHOLDS.full;
    var anxious = DEFAULT_THRESHOLDS.anxious;
    var critical = DEFAULT_THRESHOLDS.critical;
    if (raw && typeof raw === "object") {
      if (Number.isFinite(raw.full)) full = Math.round(raw.full);
      if (Number.isFinite(raw.anxious)) anxious = Math.round(raw.anxious);
      if (Number.isFinite(raw.critical)) critical = Math.round(raw.critical);
    }
    full = Math.min(97, Math.max(1, full));
    anxious = Math.min(98, Math.max(full + 1, anxious));
    critical = Math.min(99, Math.max(anxious + 1, critical));
    return { full, anxious, critical };
  }
  function clampSize(value) {
    return Math.min(SIZE_MAX, Math.max(SIZE_MIN, Math.round(value)));
  }
  var behaviorDefaults = {
    basicMode: false,
    autonomous: true,
    nap: true,
    pointerReaction: true,
    animations: true,
    chatter: false
  };
  function limitLines(text) {
    return text.replace(/\r\n?/g, "\n").split("\n", 5).map((line) => line.replace(/[\p{Cc}\p{Cs}\p{Zl}\p{Zp}]/gu, "").slice(0, 32).replace(/[\uD800-\uDBFF]$/, "")).join("\n");
  }
  function localPose(settings, skin, event) {
    if (!skin || settings.defaultActions[skin.id] === true) return null;
    const pose = settings.poseOverrides[skin.id]?.[event];
    return pose && (skin.kind === "slime" || skin.poses?.[pose]?.body) ? pose : null;
  }
  function pausedByFocus(settings, key5) {
    return (settings.focusMode || !!store.get().pauseUntil) && ["autonomous", "chatter", "pointerReaction"].includes(key5);
  }
  function behavior(settings, key5) {
    return !settings.basicMode && !pausedByFocus(settings, key5) && settings[key5];
  }
  function readSettings(backup) {
    var next = {
      ...behaviorDefaults,
      schema: 2,
      motionStyle: "gentle",
      decorations: true,
      physicsMotion: true,
      focusMode: false,
      routines: true,
      dayCycle: false,
      quickMenu: true,
      companionStats: false,
      updateAlerts: false,
      passThrough: false,
      modeLabels: {},
      voices: {},
      lines: {},
      personalities: {},
      defaultActions: {},
      poseOverrides: {},
      effectOverrides: {},
      movement: {},
      favorites: [],
      contributor: "",
      snapToSurface: true,
      notifyOnComplete: true,
      notifyWhenFocused: false,
      focusNotifyConfigured: true,
      skin: "deepseek",
      appearances: { deepseek: "deepseek-live2d" },
      rigQuality: "balanced",
      recordedOnly: false,
      size: 128,
      thresholds: normalizeThresholds(null),
      x: null,
      y: null
    };
    try {
      var raw = backup || window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return next;
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object") return next;
      for (const [id, profile] of Object.entries(parsed.voices || {})) {
        if (/^[a-z0-9][a-z0-9_-]{0,47}$/.test(id)) next.voices[id] = voiceProfile(profile);
      }
      for (const [id, raw2] of Object.entries(parsed.modeLabels || {})) {
        const labels = normalizeModeLabels(raw2);
        if (SKIN_ID_RE.test(id) && Object.keys(labels).length) next.modeLabels[id] = labels;
      }
      const look = parsed.appearances?.deepseek;
      if (["deepseek", "deepseek-live2d", "deepseek-3d"].includes(look)) next.appearances.deepseek = look;
      next.recordedOnly = parsed.recordedOnly === true;
      if (["eco", "balanced", "high"].includes(parsed.rigQuality)) next.rigQuality = parsed.rigQuality;
      if (!backup && parsed.companionStats === true) next.companionStats = true;
      if (parsed.motionStyle === "lively") next.motionStyle = "lively";
      for (const key5 of ["decorations", "physicsMotion", "focusMode", "routines", "dayCycle", "quickMenu", "updateAlerts"]) if (typeof parsed[key5] === "boolean") next[key5] = parsed[key5];
      if (Array.isArray(parsed.favorites)) next.favorites = parsed.favorites.filter((id) => typeof id === "string" && SKIN_ID_RE.test(id));
      if (typeof parsed.contributor === "string" && /^[a-z0-9-]{1,39}$/i.test(parsed.contributor)) next.contributor = parsed.contributor;
      for (const [id, value] of Object.entries(parsed.defaultActions || {})) {
        if (SKIN_ID_RE.test(id) && value === true) next.defaultActions[id] = true;
      }
      for (const [id, map] of Object.entries(parsed.effectOverrides || {})) {
        if (!SKIN_ID_RE.test(id)) continue;
        const keys = poseKeys.filter((key5) => petEffects.includes(map?.[key5]));
        if (keys.length) next.effectOverrides[id] = Object.fromEntries(keys.map((key5) => [key5, map[key5]]));
      }
      for (const [id, value] of Object.entries(parsed.movement || {})) {
        if (!SKIN_ID_RE.test(id)) continue;
        const { seat, sway } = normalizeMotion({ seat: value?.seat, sway: value?.sway });
        if (seat != null || sway != null) next.movement[id] = { seat, sway };
      }
      for (const [id, map] of Object.entries(parsed.poseOverrides || {})) {
        if (!SKIN_ID_RE.test(id)) continue;
        const valid2 = poseKeys.filter((key5) => poseKeys.includes(map?.[key5]));
        if (valid2.length) next.poseOverrides[id] = Object.fromEntries(valid2.map((key5) => [key5, map[key5]]));
      }
      for (const [id, value] of Object.entries(parsed.personalities || {})) {
        if (SKIN_ID_RE.test(id) && ["playful", "focused", "quiet"].includes(value)) next.personalities[id] = value;
      }
      if (parsed.lines && typeof parsed.lines === "object") {
        for (const [key5, text] of Object.entries(parsed.lines)) {
          if (/^[a-z0-9][a-z0-9_-]{0,47}:(en|zh):[a-z-]+$/.test(key5) && speechEvents.includes(key5.split(":")[2]) && typeof text === "string" && text.trim()) {
            next.lines[key5] = limitLines(text);
          }
        }
      }
      if (parsed.autonomous === false) next.pointerReaction = false;
      for (const key5 of Object.keys(behaviorDefaults)) {
        if (typeof parsed[key5] === "boolean") next[key5] = parsed[key5];
      }
      if (typeof parsed.passThrough === "boolean") next.passThrough = parsed.passThrough;
      if (typeof parsed.snapToSurface === "boolean") next.snapToSurface = parsed.snapToSurface;
      if (typeof parsed.notifyOnComplete === "boolean") next.notifyOnComplete = parsed.notifyOnComplete;
      if (parsed.focusNotifyConfigured === true && typeof parsed.notifyWhenFocused === "boolean") next.notifyWhenFocused = parsed.notifyWhenFocused;
      if (typeof parsed.skin === "string") next.skin = profileId(parsed.skin);
      if (Number.isFinite(parsed.size)) next.size = clampSize(parsed.size);
      if (parsed.thresholds && typeof parsed.thresholds === "object") {
        next.thresholds = normalizeThresholds(parsed.thresholds);
      }
      if (Number.isFinite(parsed.x) && Number.isFinite(parsed.y)) {
        next.x = parsed.x;
        next.y = parsed.y;
      }
      if (!backup && next.snapToSurface && !parsed.surfaceMigration) {
        next.x = null;
        next.y = null;
        try {
          window.localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(Object.assign({}, next, { surfaceMigration: true }))
          );
        } catch (error) {
        }
      }
    } catch (error) {
    }
    return next;
  }
  function speechScope(state) {
    return JSON.stringify([state.settings.skin, state.sessionId]);
  }
  var store = (function() {
    var state = {
      settings: readSettings(),
      pressure: null,
      level: "calm",
      running: false,
      activity: "idle",
      sessionId: null,
      // The composer card the pet stands on, reported by the session probe.
      // Null until the probe has measured one.
      anchor: null
    };
    state.speechScope = speechScope(state);
    var listeners2 = [];
    function sameAnchor(a, b) {
      if (a === b) return true;
      if (!a || !b) return false;
      return a.left === b.left && a.top === b.top && a.width === b.width && a.height === b.height && a.element === b.element;
    }
    return {
      get: function() {
        return state;
      },
      put: function(patch) {
        if (state.stage && (patch.sessionId !== void 0 && patch.sessionId !== state.stage.id || patch.settings && patch.settings.skin !== state.stage.skin || patch.desktopId || patch.hide)) patch = { ...patch, stage: null };
        var next = null;
        for (var key5 in patch) {
          var equal = key5 === "anchor" ? sameAnchor(state.anchor, patch.anchor) : state[key5] === patch[key5];
          if (!equal) {
            next = next || Object.assign({}, state);
            next[key5] = patch[key5];
          }
        }
        if (!next) return;
        if (next.settings.skin !== state.settings.skin || next.sessionId !== state.sessionId) {
          next.speechScope = speechScope(next);
          next.speechTest = next.reaction = next.impulse = next.toolCue = null;
        }
        state = next;
        for (var i = 0; i < listeners2.length; i++) {
          try {
            listeners2[i]();
          } catch (error) {
          }
        }
      },
      subscribe: function(listener) {
        listeners2.push(listener);
        return function() {
          var index = listeners2.indexOf(listener);
          if (index >= 0) listeners2.splice(index, 1);
        };
      }
    };
  })();
  function savedVoices() {
    const saved = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || "{}");
    const voices2 = saved.voices ?? {};
    if (!voices2 || Array.isArray(voices2) || typeof voices2 !== "object") throw Error("voices");
    for (const [id, profile] of Object.entries(voices2)) {
      if (!/^[a-z0-9][a-z0-9_-]{0,47}$/.test(id) || !profile || typeof profile !== "object") throw Error("voices");
    }
    return voices2;
  }
  function writeSettings(patch) {
    var current = store.get();
    var settings = Object.assign({}, current.settings, patch);
    if (patch.skin) settings.skin = profileId(patch.skin);
    let persisted = true;
    if (patch && patch.thresholds !== void 0) {
      settings.thresholds = normalizeThresholds(patch.thresholds);
    }
    try {
      if (!patch.voices && !current.unsaved) {
        const saved = savedVoices();
        if (JSON.stringify(saved) !== JSON.stringify(settings.voices)) settings.voices = saved;
      }
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(Object.assign({}, settings, { surfaceMigration: true })));
    } catch (error) {
      persisted = false;
    }
    var nextPatch = { settings, unsaved: !persisted };
    if (!behavior(settings, "chatter")) nextPatch.speechTest = null;
    if (patch && patch.thresholds !== void 0) {
      nextPatch.level = levelOf(current.pressure, settings.thresholds);
    }
    store.put(nextPatch);
    return persisted;
  }
  function useSnapshot(keys) {
    var pair = React.useState(store.get());
    var setSnapshot = pair[1];
    React.useEffect(function() {
      let previous = pair[0];
      const update = () => {
        const next = store.get();
        if (keys && !keys.some((key5) => previous[key5] !== next[key5])) return;
        previous = next;
        setSnapshot(next);
      };
      const unsubscribe = store.subscribe(update);
      if (pair[0] !== store.get()) update();
      return unsubscribe;
    }, []);
    return pair[0];
  }
  function levelOf(percent, thresholds) {
    if (percent === null || percent === void 0) return "calm";
    var t = thresholds || store.get().settings && store.get().settings.thresholds || DEFAULT_THRESHOLDS;
    if (percent >= t.critical) return "critical";
    if (percent >= t.anxious) return "anxious";
    if (percent >= t.full) return "full";
    return "calm";
  }
  function movement(skin) {
    const local = store.get().settings.movement[skin?.id];
    return { seat: local?.seat ?? skin?.motion?.seat ?? 76, sway: local?.sway ?? skin?.motion?.sway ?? 1 };
  }
  function motionStyle(skin) {
    const { seat, sway } = movement(skin);
    return { "--pet-seat": seat + "%", "--pet-sway": String(sway), "--pet-tempo": skin?.motion?.tempo || 1 };
  }

  // src/client/deadline.js
  function bounded(promise, abort) {
    if (!window.setTimeout) return promise;
    let timer;
    const timeout = new Promise((_, reject) => {
      timer = window.setTimeout(() => {
        reject(Error("chat.timeout"));
        abort?.();
      }, 15e3);
    });
    return Promise.race([promise, timeout]).finally(() => window.clearTimeout(timer));
  }
  async function hostRequest(url, options) {
    const controller = window.AbortController && new window.AbortController();
    const abort = () => controller?.abort();
    const response = await bounded(window.fetch(url, { ...options, signal: controller?.signal }), abort);
    return { ok: response.ok, status: response.status, headers: response.headers, json: () => bounded(response.json(), abort) };
  }

  // src/client/skins.js
  var depth = { sleeping: 7, celebrating: 3 };
  function perchOverhang(meta, size, pose) {
    const margin = Number.isFinite(meta?.overhang) ? meta.overhang : 0;
    if (isChibiCompanion(meta)) return Math.round(Math.min(size * margin, size * 13 / 256 + 13));
    const extra = isStoreCompanion(meta) ? depth[pose] ?? 12 : 0;
    return Math.round(size * (margin + extra / 128));
  }
  var ROUTE_SEGMENT = "/dsh-desk-pet";
  var BUILTIN_SKINS = [
    ...Object.entries(bundledNames).map(([id, label2]) => ({
      id,
      kind: "layers",
      builtin: true,
      overhang: ["deepseek-3d", "deepseek-live2d"].includes(id) ? 0.137 : 0.18,
      name: { zh: label2, en: label2 },
      description: {
        "deepseek-live2d": { zh: "19 组独立动作，支持实时和预渲染播放。", en: "19 real-time or recorded animations." },
        "deepseek-3d": { zh: "Blender 骨骼模型 · 六种动作。", en: "Blender model with six animations." },
        deepseek: { zh: "无花版 · 蓝发与白色发带，19 种姿态。", en: "Blue hair and white headband · 19 poses." },
        whale: { zh: "女仆装与向日葵发饰，19 种姿态。", en: "Maid outfit and sunflower · 19 poses." },
        "whale-hoodie": { zh: "米白卫衣与 Claude 工牌，19 种姿态。", en: "Cream hoodie and Claude badge · 19 poses." }
      }[id]
    })),
    {
      id: "slime",
      kind: "slime",
      builtin: true,
      overhang: 0,
      name: { zh: "凝胶史莱姆（经典）", en: "Gel Slime (Classic)" },
      description: {
        zh: "19 种姿态，随上下文变色，查阅时翻书，执行时打开终端。",
        en: "19 poses with context colours, a book and a terminal."
      }
    }
  ];
  function routeBase() {
    try {
      var base = window.document && window.document.baseURI;
      if (typeof base !== "string" || !base.length) return ROUTE_SEGMENT;
      var parsed = new URL(base);
      if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return ROUTE_SEGMENT;
      return parsed.pathname.replace(/\/+$/, "") + ROUTE_SEGMENT;
    } catch (error) {
      return ROUTE_SEGMENT;
    }
  }
  var skinState = {
    list: BUILTIN_SKINS.slice(),
    catalog: [],
    loaded: false,
    error: null,
    busy: null
  };
  var skinListeners = [];
  function notifySkins() {
    var list = skinListeners.slice();
    for (var i = 0; i < list.length; i++) {
      try {
        list[i]();
      } catch (error) {
      }
    }
  }
  function putSkins(patch) {
    skinState = Object.assign({}, skinState, patch);
    notifySkins();
  }
  function skinList() {
    return skinState.list.length ? skinState.list : BUILTIN_SKINS;
  }
  function skinMeta(id) {
    var list = skinList();
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) return list[i];
    }
    for (var j = 0; j < BUILTIN_SKINS.length; j++) {
      if (BUILTIN_SKINS[j].id === id) return BUILTIN_SKINS[j];
    }
    return null;
  }
  var variants = ["deepseek-live2d", "deepseek", "deepseek-3d"];
  function profileList(list) {
    return list.filter((item) => !item.builtin || item.id === "deepseek" || !variants.includes(item.id));
  }
  function appearance(profile, settings, list = skinList()) {
    if (!profile?.builtin || profile.id !== "deepseek") return profile;
    const id = settings.appearances?.deepseek || "deepseek-live2d";
    return list.find((item) => item.builtin && item.id === id && (item.rig || item.poses)) || profile;
  }
  function skinKindOf(id) {
    var meta = skinMeta(id);
    return meta && meta.kind === "slime" ? "slime" : "layers";
  }
  function layersOf(id, pose, literal) {
    var meta = skinMeta(id);
    var poses = meta && meta.poses;
    if (!poses) return null;
    return poses[resolvePose(meta, pose, literal || store.get().settings.defaultActions?.[id] === true)] || null;
  }
  function mountPath(url) {
    if (typeof url !== "string" || !url.length) return url || null;
    if (url.charAt(0) !== "/") return url;
    if (url.indexOf(ROUTE_SEGMENT + "/") !== 0 && url !== ROUTE_SEGMENT) return url;
    return routeBase() + url.slice(ROUTE_SEGMENT.length);
  }
  function remapPoses(poses) {
    if (!poses || typeof poses !== "object") return poses || null;
    var out = {};
    for (var pose in poses) {
      var entry = poses[pose];
      if (typeof entry === "string") {
        out[pose] = { body: mountPath(entry) };
        continue;
      }
      if (!entry || typeof entry !== "object") continue;
      var layers = {};
      for (var layer in entry) {
        layers[layer] = mountPath(entry[layer]);
      }
      out[pose] = layers;
    }
    return out;
  }
  function normalizeSkinEntry(entry) {
    if (!entry || typeof entry !== "object") return null;
    var id = normalizeSkin(entry.id);
    if (id !== entry.id) return null;
    return {
      id,
      rig: ["glb", "live2d"].includes(entry.renderer) && entry.model ? { ...entry.model, type: entry.renderer, sheets: entry.sheets, recorded: entry.recorded === true } : null,
      kind: entry.renderer === "slime" || entry.kind === "slime" ? "slime" : "layers",
      // Older Hosts returned builtin=false for bundled skins. Only user copies are removable.
      fromStore: !!entry.fromStore,
      needsRepair: !!entry.needsRepair,
      version: entry.version,
      revision: entry.revision,
      backupVersion: entry.backupVersion,
      minPluginVersion: entry.minPluginVersion,
      modeLabels: normalizeModeLabels(entry.modeLabels),
      recommendedVoice: entry.recommendedVoice === "xiao-ya-int8" ? entry.recommendedVoice : void 0,
      persona: publicPersona(entry.persona),
      motion: normalizeMotion(entry.motion),
      speech: normalizeSpeech(entry.speech),
      builtin: entry.source !== "user",
      overhang: Number.isFinite(entry.overhang) ? entry.overhang : 0,
      name: entry.source !== "user" && Object.hasOwn(bundledNames, id) ? { zh: bundledNames[id], en: bundledNames[id] } : entry.name,
      github: entry.github,
      author: entry.author,
      license: entry.license,
      tags: entry.tags,
      category: entry.category,
      description: entry.description,
      thumbUrl: mountPath(entry.preview || entry.thumbUrl),
      poses: remapPoses(entry.poses)
    };
  }
  var skinRequest = 0;
  function loadSkins(query) {
    var request = ++skinRequest;
    if (typeof window.fetch !== "function") return Promise.resolve();
    putSkins({ refreshing: !!query });
    return hostRequest(routeBase() + "/skins" + (query || ""), { headers: { accept: "application/json" } }).then(function(resp) {
      if (!resp.ok) throw new Error("HTTP " + resp.status);
      return resp.json();
    }).then(function(data) {
      if (request !== skinRequest) return;
      if (!data || !Array.isArray(data.skins)) throw new Error("malformed skin list");
      const previous = new Map(skinState.list.map((item) => [item.id, item]));
      var list = [];
      for (var i = 0; i < data.skins.length; i++) {
        var normalized = normalizeSkinEntry(data.skins[i]);
        if (normalized) {
          list.push(normalized);
        }
      }
      if (!list.length) throw new Error("Empty skin list");
      putSkins({
        list: list.map((item) => {
          const old = previous.get(item.id);
          return old && JSON.stringify(old) === JSON.stringify(item) ? old : item;
        }).sort(byCompanionOrder),
        offline: !!data.offline,
        refreshing: false,
        catalog: Array.isArray(data.catalog) ? data.catalog : [],
        loaded: true,
        error: null
      });
      var current = store.get().settings.skin;
      var known = false;
      for (var k = 0; k < list.length; k++) {
        if (list[k].id === current) {
          known = true;
          break;
        }
      }
      if (!known && current !== DEFAULT_SKIN) {
        const legacy = Object.hasOwn(standingRoles, current) && list.some((item) => item.id === "deepseek");
        writeSettings({ skin: legacy ? "deepseek" : DEFAULT_SKIN });
      }
    }).catch(function(error) {
      if (request !== skinRequest) return;
      putSkins({ refreshing: false, loaded: true, error: String(error && error.message || error) });
    });
  }
  async function reconcileSkin(entry) {
    const item = normalizeSkinEntry(entry);
    if (item && (item.poses || item.rig)) {
      const old = skinMeta(item.id);
      const list = skinState.list.filter((s) => s.id !== item.id);
      if (old) item.backupVersion = entry.backupVersion || (old.version !== item.version ? old.version : old.backupVersion);
      putSkins({ list: [...list, item], catalog: skinState.catalog.map((row) => row.id === item.id ? { ...row, installed: true, update: item.fromStore && row.version !== item.version, repair: false } : row) });
    }
    await loadSkins();
  }
  function downloadSkin(id, activate) {
    var previous = store.get().settings.skin;
    if (typeof window.fetch !== "function") return Promise.reject(new Error("unsupported"));
    const key5 = window.crypto?.randomUUID?.() || window.crypto?.getRandomValues && Array.from(window.crypto.getRandomValues(new Uint32Array(4)), (v) => v.toString(16).padStart(8, "0")).join("");
    const url = routeBase() + "/skins/progress?key=" + key5;
    let timer;
    let polling = false;
    if (key5) timer = window.setInterval(async () => {
      if (polling) return;
      polling = true;
      try {
        const result = await (await hostRequest(url, { cache: "no-store" })).json();
        if (skinState.job === url && result.total) putSkins({ progress: result });
      } catch {
      } finally {
        polling = false;
      }
    }, 600);
    putSkins({ busy: id, job: key5 ? url : null, progress: null, retry: null });
    return window.fetch(routeBase() + "/skins/download", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ id, key: key5 })
    }).then(function(resp) {
      return resp.json().then(function(data) {
        if (!resp.ok) throw new Error(data && data.error || "HTTP " + resp.status);
        return data;
      });
    }).then((data) => reconcileSkin(data.skin)).then(function() {
      putSkins({ busy: null });
      if (skinMeta(id) && activate && store.get().settings.skin === previous) writeSettings({ skin: id });
    }).catch(function(error) {
      putSkins({ busy: null, retry: error.message === "Cancelled" ? null : { id, activate, previous } });
      throw error;
    }).finally(() => {
      if (timer) window.clearInterval(timer);
      putSkins({ job: null, progress: null });
    });
  }
  async function manageSkin(action, id, copyId) {
    const previous = store.get().settings.skin;
    putSkins({ busy: id });
    try {
      const response = await window.fetch(routeBase() + "/skins/manage", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ action, id, copyId })
      });
      const data = await response.json();
      if (!response.ok) throw Error(data.error);
      await reconcileSkin(data.skin);
      if (action === "copy" && previous === store.get().settings.skin) writeSettings({ skin: data.skin.id });
    } finally {
      putSkins({ busy: null });
    }
  }
  function importError(message, t) {
    if (message === "Cancelled") return t("v.cancelled");
    if (/Incompatible/.test(message)) return t("v.incompatible");
    var detail = message.slice(message.indexOf(":") + 1).trim();
    if (/already exists|already installed/i.test(message)) return t("skin.conflict");
    if (/skin is busy/i.test(message)) return t("skin.busy");
    if (/^Unknown layer:/.test(message)) return t("skin.badLayer") + " · " + detail;
    if (/fetch|network|offline|timed? ?out/i.test(message)) return t("skin.retry");
    if (/^Missing pose:/.test(message)) return t("skin.missing") + " · " + detail;
    if (/^Missing image:/.test(message)) return t("skin.missingImage") + " · " + detail;
    if (/^Invalid strip:/.test(message)) return t("skin.badStrip") + " · " + detail;
    if (/^Invalid image/.test(message)) return t("skin.badImage") + " · " + detail;
    if (/skin id/i.test(message)) return t("skin.badId");
    if (/manifest|JSON/i.test(message)) return t("skin.badManifest");
    if (/too large|exceeds|Invalid upload/i.test(message)) return t("skin.limits");
    return message;
  }
  async function importSkin(files, kind, replace) {
    putSkins({ busy: ":import" });
    try {
      var body;
      var headers = {};
      var limit = 32 * 1024 * 1024;
      if (kind === "image") {
        var image = files[0];
        if (image.size > 4 * 1024 * 1024 || !/\.(png|webp|gif)$/i.test(image.name)) throw new Error("Invalid image: " + image.name);
        var title = image.name.replace(/\.[^.]+$/, "");
        var filename = "pet." + image.name.split(".").pop().toLowerCase();
        var single = { id: "pet-" + Date.now().toString(36), name: { zh: title, en: title }, poses: {} };
        required.forEach(function(key5) {
          single.poses[key5] = { body: filename };
        });
        body = new FormData();
        body.append("manifest.json", new Blob([JSON.stringify(single)], { type: "application/json" }), "manifest.json");
        body.append(filename, image);
      } else if (kind === "folder") {
        var manifest = files.find(function(file) {
          return file.webkitRelativePath.split("/").length === 2 && file.name === "manifest.json";
        });
        if (!manifest || manifest.size > 65536) throw new Error("Select a folder containing manifest.json");
        var data;
        try {
          data = JSON.parse((await manifest.text()).replace(/^\uFEFF/, ""));
        } catch (error) {
          throw new Error("Invalid manifest.json");
        }
        var paths2 = /* @__PURE__ */ new Set(["manifest.json", data.preview]);
        if (["glb", "live2d"].includes(data.renderer)) for (const f of data.model.files) paths2.add(f);
        Object.values(data.poses || {}).forEach(function(pose) {
          if (typeof pose === "string") paths2.add(pose);
          else Object.values(pose || {}).forEach(function(file) {
            paths2.add(file);
          });
        });
        body = new FormData();
        files.forEach(function(file) {
          var rel = file.webkitRelativePath.split("/").slice(1).join("/");
          if (!paths2.has(rel) || rel !== "manifest.json" && !/\.(png|webp|gif|glb|moc3|json)$/i.test(rel)) return;
          limit -= file.size;
          if (limit < 0) throw new Error("Skin exceeds 32 MiB");
          body.append(rel, file);
        });
      } else {
        body = files[0];
        if (body.size > limit) throw new Error("ZIP exceeds 32 MiB");
        headers["content-type"] = "application/zip";
      }
      var resp = await window.fetch(routeBase() + "/skins/import" + (replace ? "?replace=" + encodeURIComponent(replace) : ""), { method: "POST", headers, body });
      var result = await resp.json();
      if (!resp.ok || !result.skin) throw new Error(result.error || "HTTP " + resp.status);
      await reconcileSkin(result.skin);
      return result.skin.id;
    } finally {
      putSkins({ busy: null });
    }
  }
  function removeSkin(id, clear = false) {
    if (typeof window.fetch !== "function") return Promise.reject(new Error("unsupported"));
    putSkins({ busy: id });
    return window.fetch(routeBase() + "/skins/" + encodeURIComponent(id), { method: "DELETE", headers: clear ? { "x-dsh-desk-pet": "clear-settings" } : {} }).then(function(resp) {
      return resp.json().then(function(data) {
        if (!resp.ok) throw new Error(data && data.error || "HTTP " + resp.status);
        return data;
      });
    }).then(function() {
      putSkins({
        list: skinState.list.filter((item) => item.id !== id),
        catalog: skinState.catalog.map((item) => item.id === id ? { ...item, installed: false, update: false, repair: false } : item),
        retry: skinState.retry?.id === id ? null : skinState.retry
      });
      var current = store.get().settings.skin;
      if (current === id) writeSettings({ skin: DEFAULT_SKIN });
      return loadSkins();
    }).finally(() => putSkins({ busy: null }));
  }
  function useSkins() {
    var pair = React.useState(skinState);
    var setSnapshot = pair[1];
    React.useEffect(function() {
      var listener = function() {
        setSnapshot(skinState);
      };
      skinListeners.push(listener);
      listener();
      return function() {
        var index = skinListeners.indexOf(listener);
        if (index >= 0) skinListeners.splice(index, 1);
      };
    }, []);
    return pair[0];
  }

  // src/client/desktop.js
  var post = (op, id, extra = {}) => hostRequest(routeBase() + "/desktop", {
    method: "POST",
    headers: { "content-type": "application/json", "x-dsh-desk-pet": "desktop" },
    body: JSON.stringify({ op, id, ...extra }),
    keepalive: op === "close"
  });
  var close = (id) => {
    if (id) post("close", id).catch(() => {
    });
  };
  function placement(snapshot) {
    return snapshot.desktopId || snapshot.desktopPending ? "desktop" : snapshot.settings.snapToSurface ? "composer" : "free";
  }
  async function place(mode) {
    const { desktopId, desktopPending } = store.get();
    if (desktopPending || desktopId && mode === "desktop") return;
    if (mode !== "desktop") {
      close(desktopId);
      store.put({ desktopId: null, desktopError: null });
      writeSettings(mode === "composer" ? { snapToSurface: true, x: null, y: null } : { snapToSurface: false });
      return;
    }
    store.put({ desktopPending: true, desktopError: null });
    try {
      const response = await post("open");
      if (!response.ok) throw Error(response.status === 409 ? "place.busy" : "place.failed");
      const { id } = await response.json();
      if (!id) throw Error();
      if (!store.get().desktopPending) return close(id);
      store.put({ desktopId: id });
    } catch (e) {
      store.put({ desktopError: e.message === "place.busy" ? e.message : "place.failed" });
    } finally {
      store.put({ desktopPending: false });
    }
  }
  async function picture(skin, pose) {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 256;
    const ctx = canvas.getContext("2d");
    const meta = skinMeta(skin);
    const layers = layersOf(skin, pose) || { body: meta?.thumbUrl };
    if (!layers.body) throw Error();
    for (const [key5] of spriteLayers) {
      if (!layers[key5] || key5 === "blink") continue;
      const image = new Image();
      image.src = layers[key5];
      await image.decode();
      const tile = Math.min(image.naturalWidth, image.naturalHeight);
      ctx.drawImage(image, 0, 0, tile, tile, 0, 0, 256, 256);
    }
    return canvas.toDataURL().split(",")[1];
  }
  function useDesktop(snapshot, skin, pose, size, animate, revision) {
    const id = snapshot.desktopId;
    const hidden = !!snapshot.hide;
    function fail() {
      if (store.get().desktopId !== id) return;
      close(id);
      store.put({ desktopId: null, desktopError: "place.closed" });
    }
    React.useEffect(() => {
      if (!id) return;
      let active = true, pending2 = false;
      const timer = window.setInterval(async () => {
        if (pending2) return;
        pending2 = true;
        try {
          if (!(await post("ping", id)).ok && active) fail();
        } catch {
          if (active) fail();
        } finally {
          pending2 = false;
        }
      }, 5e3);
      function leave() {
        close(id);
        store.put({ desktopId: null });
      }
      window.addEventListener("pagehide", leave);
      return () => {
        active = false;
        window.clearInterval(timer);
        window.removeEventListener("pagehide", leave);
      };
    }, [id]);
    React.useEffect(() => {
      if (!id) return;
      let active = true;
      const timer = window.setTimeout(async () => {
        try {
          const image = hidden ? "" : await picture(skin, pose);
          if (active && !(await post("frame", id, { image, size, hidden, animate })).ok && active) fail();
        } catch {
          if (active) fail();
        }
      }, 60);
      return () => {
        active = false;
        window.clearTimeout(timer);
      };
    }, [id, skin, pose, size, animate, hidden, revision]);
  }
  function releaseDesktop() {
    close(store.get().desktopId);
    store.put({ desktopPending: false, desktopId: null });
  }

  // src/client/model-voice.js
  var modelId = "xiao-ya-int8";
  function voiceHeaders(type) {
    return { "content-type": type, "x-dsh-desk-pet": window.location.origin === "dsh-app://app" ? "voice-app" : "voice" };
  }
  async function voiceApi(op, params = {}, signal) {
    const response = await window.fetch(routeBase() + "/voice", {
      method: "POST",
      signal: signal || AbortSignal.timeout(op === "install" ? 42e4 : 1e4),
      headers: voiceHeaders("application/json"),
      redirect: "error",
      mode: "same-origin",
      body: JSON.stringify({ op, model: modelId, ...params })
    });
    if (response.status === 409) throw Error((await response.json()).inUse ? "inUse" : "busy");
    if (!response.ok) throw Error("failed");
    if (op === "render") return response.blob();
    const data = await response.json();
    if (typeof data.installed !== "boolean") throw Error();
    return data;
  }
  function offlineUtterance(text) {
    const controller = new AbortController();
    const audio = new Audio();
    let url;
    function release() {
      controller.abort();
      audio.onended = audio.onerror = null;
      audio.pause();
      if (url) URL.revokeObjectURL(url);
      url = null;
    }
    const utter = {
      cancel: release,
      async speak() {
        try {
          const blob = await voiceApi("render", { text, rate: utter.rate }, controller.signal);
          if (controller.signal.aborted) return;
          url = URL.createObjectURL(blob);
          audio.src = url;
          audio.volume = utter.volume;
          audio.onended = () => {
            release();
            utter.onend();
          };
          audio.onerror = () => {
            release();
            utter.onerror();
          };
          await audio.play();
          if (!controller.signal.aborted) utter.onstart();
        } catch {
          if (!controller.signal.aborted) {
            release();
            utter.onerror();
          }
        }
      }
    };
    return utter;
  }

  // src/client/voice-links.js
  function voiceUsers(voices2) {
    return Object.keys(voices2).filter((id) => voices2[id]?.model === modelId);
  }
  var key = "dsh-desk-pet.voice-owner";
  function owner() {
    let value = window.localStorage.getItem(key);
    if (!value) {
      value = window.crypto.randomUUID();
      window.localStorage.setItem(key, value);
    }
    return value;
  }
  function serialized(task) {
    const locks = window.navigator?.locks;
    if (!locks) return Promise.reject(Error("unverified"));
    return locks.request(key, task);
  }
  function sync(users, requireInstalled = false) {
    return voiceApi("sync", { owner: owner(), users, requireInstalled });
  }
  function voiceStatus(remove = false) {
    return serialized(async () => {
      if (store.get().unsaved) throw Error("unverified");
      const users = [.../* @__PURE__ */ new Set([...voiceUsers(savedVoices()), ...voiceUsers(store.get().settings.voices)])];
      if (remove && users.length) throw Error("inUse");
      const { other } = await sync(users);
      if (remove) {
        if (other || voiceUsers(savedVoices()).length) throw Error("inUse");
        return voiceApi("remove", { owner: owner() });
      }
      return { ...await voiceApi("status"), other, users };
    });
  }
  async function saveVoicePatch(makePatch, requireInstalled = false) {
    if (!window.navigator?.locks) {
      const previous = savedVoices();
      const patch = makePatch(previous);
      if (!voiceUsers(previous).length && !voiceUsers(patch.voices).length) return writeSettings(patch);
      throw Error("unverified");
    }
    return serialized(async () => {
      const previous = savedVoices();
      const patch = makePatch(previous);
      const before = voiceUsers(previous);
      const after = voiceUsers(patch.voices);
      const additions = after.some((id) => !before.includes(id));
      if (additions || requireInstalled) await sync([.../* @__PURE__ */ new Set([...before, ...after])], requireInstalled);
      const ok = writeSettings(patch);
      if (ok && before.some((id) => !after.includes(id))) await sync(after);
      return ok;
    });
  }

  // src/client/voice-input.js
  var model = "zipformer-zh-int8";
  var key2 = "dsh-desk-pet.input.v1";
  function inputSettings(strict = false) {
    let raw;
    try {
      raw = JSON.parse(window.localStorage.getItem(key2));
    } catch (e) {
      if (strict) throw e;
    }
    return {
      local: raw?.local === true,
      language: Object.hasOwn(languages, raw?.language) ? raw.language : "",
      device: typeof raw?.device === "string" ? raw.device : "",
      sensitivity: [1, 2, 3].includes(raw?.sensitivity) ? raw.sensitivity : 2,
      hold: raw?.hold === true,
      barge: raw?.barge === true
    };
  }
  function sync2(local, requireInstalled = false) {
    return voiceApi("sync", { model, owner: owner(), users: local ? ["input"] : [], requireInstalled });
  }
  function inputPack(op, signal) {
    if (op === "install") return voiceApi("install", { model }, signal);
    return serialized(async () => {
      const local = inputSettings(true).local;
      const { other } = await sync2(local);
      if (op === "remove" && (local || other || inputSettings(true).local)) throw Error("inUse");
      return { ...await voiceApi(op, { model, owner: owner() }), other };
    });
  }
  async function saveInput(settings) {
    function persist() {
      window.localStorage.setItem(key2, JSON.stringify(settings));
      window.dispatchEvent(new Event("dpet-input"));
    }
    if (!window.navigator?.locks && !settings.local && !inputSettings(true).local) return persist();
    await serialized(async () => {
      const previous = inputSettings(true);
      if (settings.local) await sync2(true, true);
      persist();
      if (previous.local && !settings.local) await sync2(false);
    });
  }
  function micError(error) {
    const type = error?.error || error?.name;
    if (["not-allowed", "NotAllowedError", "SecurityError"].includes(type)) return "mic.denied";
    if (["audio-capture", "NotFoundError", "OverconstrainedError"].includes(type)) return "mic.missing";
    if (["NotReadableError", "AbortError"].includes(type)) return "mic.busy";
    if (type === "network" || type === "service-not-allowed") return "mic.network";
    if (type === "language-not-supported") return "mic.unsupported";
    if (type === "no-speech") return "stage.silence";
    return "stage.noMic";
  }
  function capture(settings, { level, ready, failed, complete, partial, onSpeech, processing, manual = false }) {
    const controller = new AbortController();
    const { signal } = controller;
    let stream, context, node, source, stopped = false, frames = [], size = 0, voiced = 0, quiet = 0, speech = false;
    let nextPartial = 48e3, preview = null, meterTime = 0;
    const threshold = [0, 0.04, 0.018, 8e-3][settings.sensitivity];
    function release() {
      if (node) {
        if (node.port) {
          node.port.onmessage = null;
          node.port.close();
        } else node.onaudioprocess = null;
        node.disconnect();
      }
      source?.disconnect();
      stream?.getTracks().forEach((track) => track.stop());
      context?.close().catch(() => {
      });
      stream = context = node = source = null;
    }
    function abort() {
      controller.abort();
      stopped = true;
      release();
      frames = [];
    }
    async function transcribe() {
      const response = await window.fetch(routeBase() + "/voice", {
        method: "POST",
        headers: voiceHeaders("audio/pcm"),
        body: new Blob(frames),
        signal,
        redirect: "error",
        mode: "same-origin"
      });
      if (!response.ok) throw Error("recognition");
      const { text } = await response.json();
      return typeof text === "string" ? text : "";
    }
    async function finish() {
      if (stopped) return;
      stopped = true;
      release();
      if (!speech) {
        frames = [];
        complete("");
        return;
      }
      processing?.();
      try {
        await preview;
        if (signal.aborted) return;
        const text = await transcribe();
        if (!signal.aborted) complete(text);
      } catch {
        if (!signal.aborted) failed("mic.failed");
      } finally {
        frames = [];
      }
    }
    function process(samples) {
      if (stopped) return;
      let power = 0;
      const pcm = new Int16Array(samples.length);
      for (let i = 0; i < samples.length; i++) {
        power += samples[i] * samples[i];
        pcm[i] = Math.max(-32768, Math.min(32767, Math.round(samples[i] * 32767)));
      }
      const rms = Math.sqrt(power / samples.length);
      if (performance.now() - meterTime >= 80) {
        meterTime = performance.now();
        level(Math.min(100, Math.round(rms * 600)));
      }
      if (!speech && size >= 9600) size -= frames.shift().length;
      frames.push(pcm);
      size += pcm.length;
      if (rms >= threshold) {
        quiet = 0;
        voiced += pcm.length;
        if (!speech && voiced >= (onSpeech ? 4800 : 1600)) {
          speech = true;
          onSpeech?.();
        }
      } else {
        quiet += pcm.length;
        if (quiet > 1600) voiced = 0;
      }
      if (size >= 44 * 16e3 || !manual && speech && quiet >= 14400) {
        finish();
        return;
      }
      if (partial && speech && !preview && size >= nextPartial) {
        nextPartial = size + 48e3;
        preview = transcribe().then((text) => {
          if (!stopped && text) partial(text);
        }).catch(() => {
        }).finally(() => {
          preview = null;
        });
      }
    }
    async function open2() {
      try {
        if (window.location.origin !== "dsh-app://app" && !["localhost", "127.0.0.1", "[::1]"].includes(window.location.hostname)) {
          failed("stage.packUnavailable");
          return;
        }
        const audio = { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 };
        if (settings.device) audio.deviceId = { exact: settings.device };
        const media = await navigator.mediaDevices.getUserMedia({ audio, video: false });
        if (stopped) {
          media.getTracks().forEach((track) => track.stop());
          return;
        }
        stream = media;
        stream.getAudioTracks()[0].onended = () => {
          if (!stopped) {
            abort();
            failed("mic.missing");
          }
        };
        context = new AudioContext({ sampleRate: 16e3 });
        await context.resume();
        if (stopped) return;
        source = context.createMediaStreamSource(stream);
        if (context.audioWorklet) {
          const url = URL.createObjectURL(new Blob([`registerProcessor('dpet-pcm',class extends AudioWorkletProcessor{
          constructor(){super();this.block=new Float32Array(512);this.used=0}
          process(inputs){
            const samples=inputs[0]?.[0]
            if(samples)for(const sample of samples){
              this.block[this.used++]=sample
              if(this.used===this.block.length){this.port.postMessage(this.block);this.used=0}
            }
            return true
          }
        })`], { type: "text/javascript" }));
          try {
            await context.audioWorklet.addModule(url);
            if (stopped) return;
            node = new AudioWorkletNode(context, "dpet-pcm");
            node.port.onmessage = (e) => process(e.data);
          } catch {
          } finally {
            URL.revokeObjectURL(url);
          }
        }
        if (stopped) return;
        if (!node) {
          node = context.createScriptProcessor(1024, 1, 1);
          node.onaudioprocess = (e) => process(e.inputBuffer.getChannelData(0));
        }
        source.connect(node);
        node.connect(context.destination);
        ready?.();
      } catch (e) {
        if (!stopped) {
          abort();
          failed(micError(e));
        }
      }
    }
    open2();
    return { abort, stop: finish };
  }

  // src/client/input-settings.js
  function InputSettings({ t, back, close: close2, language, voice, error, warn }) {
    const [settings, set] = React.useState(inputSettings);
    const [pack, status2] = React.useState(null);
    const [devices, list] = React.useState([]);
    const [pending2, wait] = React.useState("");
    const [level, meter] = React.useState(0);
    const [message, note] = React.useState("");
    const [text, result] = React.useState("");
    const [permission, permissionState] = React.useState("");
    const mic = React.useRef(null), download = React.useRef(), timer = React.useRef();
    const local = settings.local;
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const locked = !!pending2 || !!mic.current || !!voice.phase;
    const [testing, testingNow] = React.useState(false);
    function stop() {
      const active = mic.current;
      mic.current = null;
      active?.abort();
      clearTimeout(timer.current);
      testingNow(false);
      meter(0);
    }
    function update(value) {
      set({ ...settings, ...value });
      note("");
      result("");
    }
    async function devicesNow() {
      try {
        const all = await navigator.mediaDevices.enumerateDevices();
        list(all.filter((d) => d.kind === "audioinput" && d.deviceId && d.deviceId !== "default"));
      } catch {
      }
      try {
        permissionState((await navigator.permissions.query({ name: "microphone" })).state);
      } catch {
      }
    }
    React.useEffect(() => {
      devicesNow();
      manage("status");
      function pause() {
        if (mic.current) {
          stop();
          note("stage.paused");
        }
      }
      const hidden = () => {
        if (document.hidden) pause();
      };
      window.addEventListener("blur", pause);
      document.addEventListener("visibilitychange", hidden);
      navigator.mediaDevices?.addEventListener?.("devicechange", devicesNow);
      return () => {
        stop();
        download.current?.abort();
        window.removeEventListener("blur", pause);
        document.removeEventListener("visibilitychange", hidden);
        navigator.mediaDevices?.removeEventListener?.("devicechange", devicesNow);
      };
    }, []);
    async function manage(op) {
      if (locked) return;
      if (op === "install" && !window.confirm(t("mic.installConfirm"))) return;
      if (op === "remove" && !window.confirm(t("mic.removeConfirm"))) return;
      wait(op);
      note("");
      try {
        if (op === "install") download.current = new AbortController();
        const state = await inputPack(op, download.current?.signal);
        status2(state);
        if (op === "install" && state.installed) update({ local: true });
      } catch (e) {
        if (!download.current?.signal.aborted) note(e.message === "inUse" ? "mic.linked" : op === "status" ? "stage.packUnavailable" : "stage.packFailed");
      } finally {
        download.current = null;
        wait("");
      }
    }
    function test() {
      if (mic.current) {
        stop();
        return;
      }
      if (!local && !window.confirm(t("mic.testConsent"))) return;
      warn("");
      note("mic.starting");
      result("");
      testingNow(true);
      const job = mic.current = { abort: () => {
      } };
      const fail = (reason) => {
        if (mic.current === job) {
          stop();
          devicesNow();
          note(reason);
        }
      };
      const ready = () => {
        if (mic.current === job) {
          devicesNow();
          note("stage.listening");
        }
      };
      const complete = (value) => {
        if (mic.current === job) {
          stop();
          note(value ? "mic.testResult" : "stage.silence");
          result(value);
        }
      };
      timer.current = setTimeout(() => fail("stage.silence"), 2e4);
      if (local) {
        job.abort = capture(settings, { level: meter, ready, failed: fail, complete, partial: result, processing: () => note("stage.processing") }).abort;
      } else try {
        const input = new Recognition();
        job.abort = () => input.abort();
        input.lang = settings.language || language;
        input.onstart = ready;
        input.onerror = (e) => fail(micError(e));
        input.onresult = (e) => complete(e.results[0]?.[0]?.transcript);
        input.onend = () => fail("stage.silence");
        input.start();
      } catch (e) {
        fail(micError(e));
      }
    }
    async function save2() {
      wait("save");
      try {
        await saveInput(settings);
        close2();
      } catch {
        note("stage.unverified");
      } finally {
        wait("");
      }
    }
    const button2 = (key5, onClick, props = {}) => h("button", { type: "button", disabled: locked, onClick, ...props }, t(key5));
    const help = (key5) => h("div", { className: "dv-note" }, t(key5));
    const select = (key5, options) => h(
      "label",
      { className: "dv-field" },
      t("mic." + key5),
      h(
        "select",
        { disabled: locked, "data-input": key5, value: settings[key5], onChange: (e) => update({ [key5]: key5 === "sensitivity" ? Number(e.target.value) : e.target.value }) },
        options.map(([value, label2]) => h("option", { key: value, value }, label2))
      )
    );
    const toggle = (key5) => h(
      "label",
      { className: "dv-field" },
      t("mic." + key5),
      h("input", { type: "checkbox", style: { width: 18, height: 18 }, "data-input": key5, disabled: locked, checked: settings[key5], onChange: (e) => update({ [key5]: e.target.checked }) })
    );
    const available = local ? pack?.installed && !!navigator.mediaDevices?.getUserMedia : !!Recognition;
    return h(
      React.Fragment,
      null,
      h("div", { className: "dv-head" }, h("div", null, h("div", { className: "dv-title" }, t("mic.title")), help("mic.global"))),
      h(
        "div",
        { className: "dv-body" },
        h(
          "div",
          { className: "dv-tabs", style: { gridTemplateColumns: "1fr 1fr" } },
          button2("mic.host", () => update({ local: false }), { "aria-pressed": !local }),
          button2("mic.local", () => update({ local: true }), { "aria-pressed": local })
        ),
        help(local ? "mic.localHint" : "mic.hostHint"),
        (local || pack?.installed || pack?.broken) && h(
          "div",
          { className: "dv-guide" },
          h("b", null, "Zipformer · 中文 INT8"),
          pack?.installed && help("mic.installed"),
          pending2 === "install" && help("stage.downloading"),
          pending2 === "install" && button2("stage.cancelDownload", () => download.current?.abort(), { disabled: false }),
          pack?.broken && help("stage.broken"),
          pack && !pending2 && h("div", { className: "dv-row" }, pack.installed || pack.broken ? button2("mic.remove", () => manage("remove"), { disabled: locked || local || inputSettings().local || pack.other }) : button2("mic.download", () => manage("install"))),
          (pack?.other || inputSettings().local) && help("mic.linked")
        ),
        local ? h(
          React.Fragment,
          null,
          select("device", [["", t("mic.default")], ...devices.map((d, i) => [d.deviceId, d.label || t("mic.device") + " " + (i + 1)])]),
          select("sensitivity", [[1, t("mic.low")], [2, t("mic.mid")], [3, t("mic.high")]]),
          toggle("barge"),
          help("mic.bargeHint")
        ) : select("language", [["", t("mic.follow")], ...Object.entries(languages).map(([k, [name]]) => [k, name])]),
        toggle("hold"),
        help("mic.holdHint"),
        !local && !Recognition && help("stage.noRecognition"),
        permission && help("mic." + permission),
        local && h("meter", { min: 0, max: 100, value: level, "aria-label": t("mic.level"), style: { width: "100%" } }),
        h(
          "div",
          { className: "dv-row" },
          button2(testing ? "stage.stop" : "mic.test", test, { disabled: !testing && (locked || !available), "data-action": "test-input" }),
          button2("mic.refresh", () => {
            devicesNow();
            manage("status");
          })
        ),
        error && h("div", { role: "alert", className: "dv-alert" }, t(error)),
        message && h("div", { role: "status", className: "dv-note" }, t(message)),
        text && h(
          "div",
          { className: "dv-guide" },
          text,
          !testing && voice.tts && h("div", { className: "dv-row" }, button2(
            voice.phase ? "stage.stop" : "mic.play",
            voice.phase ? voice.stop : () => voice.begin("read", text),
            { disabled: !!pending2 }
          ))
        )
      ),
      h(
        "div",
        { className: "dv-actions" },
        button2("mic.back", back, { className: "dv-play" }),
        button2("stage.cancel", close2, { disabled: pending2 === "save" }),
        button2("stage.apply", save2, { className: "dv-primary", disabled: locked || local && !available })
      )
    );
  }

  // src/client/mode-switch.js
  function captions(skin, t, lang, custom) {
    return { enter: t("mode.enter"), exit: t("mode.exit"), ...skinMeta(skin)?.modeLabels?.[lang], ...custom?.[lang] };
  }
  function symbol(enter) {
    return h(
      "svg",
      {
        width: 16,
        height: 16,
        viewBox: "0 0 24 24",
        fill: "none",
        stroke: "currentColor",
        strokeWidth: 1.8,
        strokeLinecap: "round",
        strokeLinejoin: "round",
        "aria-hidden": true,
        style: { flex: "none" }
      },
      enter ? h("path", { d: "M20.6 14A9 9 0 0 1 10 3.4 9 9 0 1 0 20.6 14Z M17 3v6m-3-3h6" }) : h("path", { d: "M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5" })
    );
  }
  function ModeButton({ skin, settings, t, name, action, onClick, back = false }) {
    const label2 = captions(skin, t, services.language(), settings.modeLabels?.[skin])[back ? "exit" : "enter"];
    const hint = (back ? t("mode.back") : t("mode.start")) + " · " + name + (back ? " (Esc)" : "");
    return h(
      "button",
      {
        type: "button",
        "data-action": action,
        onClick,
        title: hint,
        "aria-label": label2 + " · " + hint,
        style: {
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 6,
          maxWidth: "100%",
          padding: "6px 12px",
          color: "inherit",
          background: back ? "#eba5281a" : "#8071ed1c",
          border: "1px solid " + (back ? "#cf8c284d" : "#8773de50"),
          borderRadius: 14,
          fontSize: 13,
          fontWeight: 550,
          cursor: "pointer"
        }
      },
      symbol(!back),
      h("span", { style: { overflow: "hidden", whiteSpace: "nowrap", textOverflow: "ellipsis" } }, label2)
    );
  }
  function ModeSettings({ skin, settings, t }) {
    const lang = services.language();
    const custom = settings.modeLabels?.[skin];
    const defaults = captions(skin, t, lang);
    const current = captions(skin, t, lang, custom);
    const [draft, set] = React.useState(null);
    const values = draft || custom?.[lang] || {};
    const [feedback, notify] = React.useState("");
    React.useEffect(() => {
      set(null);
      notify("");
    }, [lang]);
    function save2(reset) {
      const state = store.get().settings;
      if (state.skin !== skin) return;
      const modeLabels = { ...state.modeLabels };
      const next = normalizeModeLabels({ ...modeLabels[skin], [lang]: reset ? {} : values });
      if (!reset && ["enter", "exit"].some((key5) => values[key5]?.trim() && !next[lang]?.[key5])) return notify("mode.invalid");
      if (Object.keys(next).length) modeLabels[skin] = next;
      else delete modeLabels[skin];
      const ok = writeSettings({ modeLabels });
      set(null);
      notify(ok ? "v.done" : "v.temporary");
    }
    return h(
      "details",
      { className: "dp-mode-labels", name: "dp-installed" },
      h("summary", null, t("mode.title"), h("span", { className: "dp-note", style: { marginLeft: "auto" } }, current.enter + " / " + current.exit)),
      h(
        "div",
        { style: { display: "grid", gap: 10 } },
        h("span", { className: "dp-note" }, t("mode.help")),
        ["enter", "exit"].map((key5) => h(
          "label",
          { key: key5, style: { display: "grid", gridTemplateColumns: "16px 1fr minmax(0,48%)", alignItems: "center", gap: 8 } },
          symbol(key5 === "enter"),
          t(key5 === "enter" ? "mode.start" : "mode.back"),
          h("input", {
            type: "text",
            maxLength: 16,
            "data-mode-label": key5,
            placeholder: defaults[key5],
            value: values[key5] || "",
            style: { width: "100%", minWidth: 0 },
            onChange: (e) => {
              notify("");
              set({ ...values, [key5]: e.target.value });
            }
          })
        )),
        h(
          "div",
          { className: "dp-actions" },
          h("button", { type: "button", "data-action": "save-mode", disabled: !draft, onClick: () => save2(false) }, t("stage.apply")),
          h("button", { type: "button", "data-action": "reset-mode", disabled: !custom?.[lang] && !draft, onClick: () => save2(true) }, t("mode.reset")),
          feedback && h("span", { className: "dp-note", role: "status" }, t(feedback))
        )
      )
    );
  }

  // photo-prompt.js
  var scenes = {
    shells: "sorting seashells by color on a seaside windowsill",
    plants: "tending a pot of little sunflowers in a window garden",
    code: "debugging a tiny program on a laptop, a desk light beside it",
    bubbles: "chasing iridescent soap bubbles by the window",
    score: "annotating a piano score in a silent practice room by lamplight",
    morning: "enjoying sunlight by an open window with breakfast",
    book: "reading a favorite book in a tiny library",
    work: "organizing ideas at a desk with a laptop and notebooks",
    rest: "taking a nap under a soft blanket",
    clouds: "watching clouds from a balcony",
    stars: "stargazing from a rooftop",
    dream: "planning tomorrow in a cozy room",
    music: "playing music at a piano in a practice room",
    tea: "enjoying a tea break at a cafe",
    sketch: "sketching in a notebook by a window",
    snack: "enjoying a colorful pastry at a bakery"
  };
  var moods = { playful: "playful and curious", focused: "focused and absorbed", quiet: "calm and gentle" };
  var lights = ["soft morning sunshine", "bright afternoon daylight", "warm sunset", "gentle nighttime lamplight"];
  function photoPrompt({ key: key5, profile, period }) {
    if (!Object.hasOwn(scenes, key5) || !Object.hasOwn(moods, profile) || !Number.isInteger(period) || !lights[period]) throw Error("invalid");
    return "Create a single candid illustrated snapshot of the exact same companion as in the reference. Preserve silhouette, facial features, colors, proportions, clothing, accessories and art style. Recompose the pose and setting. No writing, borders, captions or extra characters. Scene: " + scenes[key5] + ". Mood: " + moods[profile] + ". Lighting: " + lights[period] + ".";
  }

  // src/client/photo-studio.js
  var path = (part) => routeBase().replace(/\/dsh-desk-pet$/, "") + "/plugins/dsh-image-gen/" + part;
  function studioChoices(data) {
    if (!Array.isArray(data?.providers)) return [];
    return data.providers.flatMap((p) => {
      if (!p?.configured || !p.supportsEditing || !p.provider || !p.defaultQuality || !p.defaultRatio) return [];
      const active = p.provider === data.activeProvider && (p.channel || "") === (data.activeChannel || "");
      const primary = p.editModel || p.model;
      const models = p.editModel ? [p.editModel] : [p.model, ...(p.modelOptions || []).map((o) => o.value)];
      return [...new Set(models)].filter(Boolean).map((model2) => ({
        source: JSON.stringify([p.provider, p.channel || "", model2]),
        name: (p.label || p.provider) + " · " + model2,
        model: model2,
        primary: model2 === primary,
        active,
        profile: p
      }));
    }).sort((a, b) => Number(b.active) - Number(a.active));
  }
  async function studioCatalog() {
    try {
      const res = await hostRequest(path("studio"), { headers: { accept: "application/json" }, redirect: "error" });
      return res.ok ? studioChoices(await res.json()) : [];
    } catch {
      return [];
    }
  }
  async function studioPhoto(scene, reference, signal) {
    const choices = await studioCatalog();
    const choice = choices.find((c) => c.source === scene.prefs.source);
    if (!choice || signal.aborted) return null;
    const { model: model2, profile: p } = choice;
    const post2 = (part, body) => window.fetch(path(part), {
      signal,
      method: "POST",
      redirect: "error",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body)
    });
    const res = await post2("studio", {
      mode: "edit",
      provider: p.provider,
      channel: p.channel,
      model: model2,
      prompt: photoPrompt(scene),
      ratio: p.defaultRatio,
      quality: p.defaultQuality,
      resolution: p.defaultResolution,
      generationQuality: p.defaultGenerationQuality,
      count: 1,
      reference: { mediaType: "image/png", data: reference, name: "companion.png" }
    });
    if (!res.ok) return null;
    const result = await res.json();
    if (result.error || !result.attachment) return null;
    const image = await post2("image", { attachment: result.attachment });
    if (!image.ok || Number(image.headers.get("content-length")) > 12582912) return null;
    const blob = await image.blob();
    if (blob.size > 12582912 || !["image/png", "image/jpeg", "image/webp"].includes(blob.type)) return null;
    const bitmap = await createImageBitmap(blob);
    try {
      if (signal.aborted || bitmap.width > 4096 || bitmap.height > 4096) return null;
      const canvas = document.createElement("canvas");
      canvas.width = bitmap.width;
      canvas.height = bitmap.height;
      canvas.getContext("2d").drawImage(bitmap, 0, 0);
      return canvas.toDataURL("image/png");
    } finally {
      bitmap.close();
    }
  }

  // src/client/photo-settings.js
  var key3 = (id) => "dsh-desk-pet.photo.v1." + id;
  function clearPhotoSettings(id) {
    try {
      window.localStorage.removeItem(key3(id));
    } catch {
    }
  }
  function photoSettings(id) {
    try {
      const value = JSON.parse(window.localStorage.getItem(key3(id)));
      if (value && ["local", "auto", "custom"].includes(value.mode)) {
        const studio = value.mode === "custom" && typeof value.source === "string" && !!value.source;
        return {
          mode: studio ? "custom" : value.mode === "auto" ? "auto" : "local",
          context: value.context === true,
          model: studio ? value.model : "",
          source: studio ? value.source : ""
        };
      }
    } catch {
    }
    return { mode: "local", context: false, model: "", source: "" };
  }
  function PhotoSettings({ skin, t }) {
    const [value, set] = React.useState(() => photoSettings(skin));
    const [catalog, update] = React.useState(null);
    const [failed, fail] = React.useState(false);
    const [revision, reload] = React.useState(0);
    const remote = value.mode === "custom";
    const first = React.useRef(false);
    React.useEffect(() => {
      if (!remote) return;
      let active = true;
      studioCatalog().then((rows2) => {
        if (active) update(rows2);
      });
      return () => {
        active = false;
      };
    }, [revision, remote]);
    const rows = catalog || [];
    const selected = rows.find((r) => r.source === value.source && r.model === value.model);
    function save2(patch) {
      const next = { ...value, ...patch };
      try {
        window.localStorage.setItem(key3(skin), JSON.stringify(next));
        set(next);
        fail(false);
      } catch {
        fail(true);
      }
    }
    function pick(mode, row) {
      save2({ mode, source: row?.source || "", model: row?.model || "" });
    }
    React.useEffect(() => {
      if (!remote || !catalog || !first.current) return;
      first.current = false;
      if (rows.length) pick("custom", rows[0]);
    }, [catalog, remote]);
    const unavailable = !selected;
    return h(
      "div",
      { className: "dp-detail", style: { marginTop: 10 } },
      h(
        "label",
        { className: "dp-line" },
        h("strong", null, t("photo.mode")),
        h("select", { "data-action": "photo-mode", value: value.mode, onChange: (e) => {
          const mode = e.target.value;
          first.current = mode === "custom";
          update(null);
          pick(mode, null);
        } }, ["local", "auto", "custom"].map((mode) => h("option", { key: mode, value: mode }, t("photo." + mode))))
      ),
      value.mode === "auto" && h("span", { className: "dp-note" }, t("photo.chatHint")),
      remote && catalog && h(
        "div",
        { className: "dp-detail" },
        rows.length > 0 && h(
          "select",
          {
            "aria-label": t("photo.custom"),
            value: rows.indexOf(selected),
            onChange: (e) => pick("custom", rows[Number(e.target.value)])
          },
          !selected && h("option", { value: -1, disabled: true }, t("photo.unavailable")),
          rows.map((row, i) => h("option", { key: i, value: i }, row.name))
        ),
        unavailable && h("span", { className: "dp-note" }, t(rows.length ? "photo.unavailable" : "photo.setup")),
        h("span", { className: "dp-note" }, t("photo.cost")),
        h("button", { type: "button", onClick: () => {
          update(null);
          reload((n) => n + 1);
        } }, t("skin.refresh"))
      ),
      remote && !catalog && h("span", { className: "dp-note" }, t("model.loading")),
      value.mode !== "auto" && h(
        "label",
        { className: "dp-toggle" },
        h("span", null, t("photo.context"), h("span", { className: "dp-note" }, t("photo.privacy"))),
        h("input", { type: "checkbox", role: "switch", "aria-label": t("photo.context"), checked: value.context, onChange: (e) => save2({ context: e.target.checked }) })
      ),
      failed && h("span", { role: "alert" }, t("photo.unsaved"))
    );
  }

  // src/client/stats.js
  var now = () => Math.floor(window.performance?.now?.() ?? Date.now());
  var key4 = (id) => "dsh-desk-pet.stats." + id;
  var listeners = /* @__PURE__ */ new Set();
  var memory = /* @__PURE__ */ new Map();
  function read(id) {
    if (memory.has(id)) return memory.get(id);
    try {
      const record = JSON.parse(window.localStorage.getItem(key4(id)));
      if (record && ["ms", "pats", "drags"].every((k) => Number.isSafeInteger(record[k]) && record[k] >= 0)) return record;
    } catch {
    }
    return { ms: 0, pats: 0, drags: 0 };
  }
  function change(id, field, n) {
    const record = read(id);
    record[field] += n;
    try {
      window.localStorage.setItem(key4(id), JSON.stringify(record));
      memory.delete(id);
    } catch {
      memory.set(id, record);
    }
    for (const notify of listeners) notify();
  }
  function countGesture(id, drag) {
    if (store.get().settings.companionStats) change(id, drag ? "drags" : "pats", 1);
  }
  var clock = null;
  function clearStats(id) {
    window.localStorage.removeItem(key4(id));
    memory.delete(id);
    if (clock?.id === id) clock.since = now();
    for (const notify of listeners) notify();
  }
  function useCompanionTime(id, enabled) {
    React.useEffect(() => {
      if (!enabled || !window.setInterval || document.hasFocus?.() === false) return;
      const active = clock = { id, since: now() };
      function flush() {
        if (clock !== active) return;
        const timestamp = now();
        const elapsed = Math.min(3e4, timestamp - active.since);
        active.since = timestamp;
        if (elapsed > 0) change(id, "ms", elapsed);
      }
      const timer = window.setInterval(flush, 3e4);
      window.addEventListener("pagehide", flush);
      return () => {
        window.clearInterval(timer);
        window.removeEventListener("pagehide", flush);
        flush();
        if (clock === active) clock = null;
      };
    }, [id, enabled]);
  }
  function Stats({ id, name, t, enabled }) {
    const [, refresh] = React.useState(0);
    const [confirm, setConfirm] = React.useState(false);
    const [failed, setFailed] = React.useState(false);
    React.useEffect(() => {
      const notify = () => refresh((n) => n + 1);
      listeners.add(notify);
      return () => listeners.delete(notify);
    }, []);
    const totals = React.useRef(null);
    React.useEffect(() => {
      const section = totals.current?.closest?.("details");
      if (!section) return;
      let timer;
      function sync3() {
        if (timer != null) window.clearInterval(timer);
        timer = null;
        if (!section.open || document.hidden) {
          setConfirm(false);
          return;
        }
        refresh((n) => n + 1);
        if (enabled) timer = window.setInterval(() => {
          if (clock?.id === id) refresh((n) => n + 1);
        }, 1e3);
      }
      section.addEventListener("toggle", sync3);
      document.addEventListener("visibilitychange", sync3);
      sync3();
      return () => {
        if (timer != null) window.clearInterval(timer);
        section.removeEventListener("toggle", sync3);
        document.removeEventListener("visibilitychange", sync3);
      };
    }, [enabled, id]);
    const record = read(id);
    if (!enabled && !record.ms && !record.pats && !record.drags) return null;
    const seconds = Math.floor((record.ms + (clock?.id === id ? Math.max(0, Math.min(3e4, now() - clock.since)) : 0)) / 1e3);
    const time = Math.floor(seconds / 3600) + ":" + String(Math.floor(seconds / 60) % 60).padStart(2, "0") + ":" + String(seconds % 60).padStart(2, "0");
    return h(
      "div",
      { className: "dp-actions" },
      h("span", { className: "dp-note", ref: totals, "data-action": "companion-totals" }, name + " · " + t("hub.totals", { time, pats: record.pats, drags: record.drags })),
      h("button", { type: "button", "data-action": "clear-stats", onClick: () => {
        if (!confirm) return setConfirm(true);
        try {
          clearStats(id);
          setConfirm(false);
          setFailed(false);
        } catch {
          setFailed(true);
        }
      } }, t(confirm ? "hub.clearConfirm" : "hub.clearStats")),
      confirm && h("button", { type: "button", onClick: () => setConfirm(false) }, t("skin.cancel")),
      (failed || memory.has(id)) && h("span", { role: "status" }, t("v.temporary"))
    );
  }

  // src/client/pet-models.js
  var idOf = (value) => value ? JSON.stringify([value.provider, value.model]) : "";
  var label = (value) => [value.provider, value.model, value.reasoningEffort].filter(Boolean).join(" / ");
  var drafts = /* @__PURE__ */ new Map();
  var sameChoice = (a, b) => idOf(a) === idOf(b) && a?.reasoningEffort === b?.reasoningEffort;
  function clearModelDraft(skin) {
    drafts.delete(skin);
  }
  function PetModels({ skin, sessionId, t, serialized: serialized3 }) {
    const [catalog, setCatalog] = React.useState(null);
    const [choice, setChoice] = React.useState(null);
    const [info, setInfo] = React.useState(null);
    const [status2, setStatus] = React.useState("");
    const [diagnosis, setDiagnosis] = React.useState("");
    const [summary, setSummary] = React.useState(null);
    React.useEffect(() => {
      let active = true;
      request("status").then((data) => {
        if (active) setSummary(data);
      }).catch(() => {
      });
      return () => {
        active = false;
      };
    }, [skin, sessionId]);
    const generation = React.useRef(0);
    const busy = status2 === "model.loading";
    async function request(op, choice2) {
      const res = await hostRequest(routeBase() + "/pet-models", {
        method: "POST",
        headers: { "content-type": "application/json", "x-dsh-desk-pet": "models" },
        body: JSON.stringify({ op, choice: choice2, skin, sessionId })
      });
      if (!res.ok) throw Error();
      return res.json();
    }
    function editChoice(next) {
      if (sameChoice(next, catalog?.selected)) drafts.delete(skin);
      else drafts.set(skin, next);
      setChoice(next);
    }
    async function change2(next, op) {
      setDiagnosis("");
      const token = ++generation.current;
      setStatus("model.loading");
      if (!op) setInfo(null);
      try {
        if (op) {
          const data = await (op === "save" ? serialized3(() => request(op, next)) : request(op));
          if (token !== generation.current) return;
          if (!Array.isArray(data.models)) throw Error();
          setCatalog(data);
          if (op === "save" && sameChoice(drafts.get(skin), next)) drafts.delete(skin);
          next = drafts.has(skin) ? drafts.get(skin) : data.selected || null;
          if (sameChoice(next, data.selected)) drafts.delete(skin);
        }
        if (op && idOf(next) !== idOf(choice)) setInfo(null);
        if (op) setChoice(next);
        else editChoice(next);
        const levels = next ? await request("efforts", next) : {};
        if (token !== generation.current) return;
        setInfo(levels);
        setStatus(op === "save" ? "model.saved" : "");
      } catch {
        if (token === generation.current) {
          if (op !== "save") setInfo(null);
          setStatus("model.failed");
        }
      }
    }
    const field = (key5, value, onChange, options) => h(
      "label",
      { className: "dp-line" },
      h("span", null, t("model." + key5)),
      h("select", { "data-action": "model-" + key5, disabled: busy, value, onChange: (e) => onChange(e.target.value) }, options)
    );
    const option = (id, text) => h("option", { key: id, value: id }, text);
    const missing = choice && !catalog?.models.some((item) => idOf(item) === idOf(choice));
    const dirty = catalog ? !sameChoice(choice, catalog.selected) : drafts.has(skin);
    const invalid = choice?.reasoningEffort && info && !info.efforts?.includes(choice.reasoningEffort);
    const message = busy ? status2 : missing ? "model.missing" : invalid ? "model.badEffort" : status2 || (dirty ? "model.changed" : "");
    const live = (catalog || summary)?.current;
    const selected = (catalog || summary)?.selected;
    const caption = live ? label(live) + (live.reasoningEffort ? "" : " / " + t("model.auto")) : selected ? t("model.preferred") + " · " + label(selected) : summary ? t("model.follow") : "";
    return h(
      "details",
      { className: "dp-lines dp-models", name: "dp-installed", onToggle: (e) => {
        if (e.currentTarget.open && (!catalog || !dirty) && !busy) change2(null, "list");
      } },
      h("summary", null, t("model.title"), (caption || dirty) && h("span", { className: "dp-note dp-model-caption" }, dirty ? t("role.dirty") : caption)),
      h("p", { className: "dp-note" }, t("model.hint")),
      catalog && h(
        "div",
        null,
        catalog.defaults && h("div", { className: "dp-note" }, t("model.default") + " · " + label(catalog.defaults)),
        h("div", { className: "dp-note" }, catalog.current ? t("model.current") + " · " + label(catalog.current) : t("model.inactive")),
        field(
          "pick",
          idOf(choice),
          (id) => change2(catalog.models.find((item) => idOf(item) === id) || null),
          [
            option("", t("model.follow")),
            ...missing ? [option(idOf(choice), label(choice))] : [],
            ...catalog.models.map((item) => option(idOf(item), label(item)))
          ]
        ),
        (!!info?.efforts?.length || !!invalid) && field("effort", choice.reasoningEffort || "", (value) => {
          editChoice({ ...choice, reasoningEffort: value || void 0 });
          setStatus("");
        }, [option("", [t("model.auto"), info.defaultEffort].filter(Boolean).join(" · ")), ...invalid ? [option(choice.reasoningEffort, choice.reasoningEffort + " ×")] : [], ...(info.efforts || []).map((id) => option(id, id))])
      ),
      h(
        "div",
        { className: "dp-actions" },
        catalog && h("button", {
          type: "button",
          "data-action": "model-save",
          disabled: busy || !info || !!missing || !!invalid || !dirty,
          onClick: () => change2(choice, "save")
        }, t("model.save")),
        dirty && catalog && h("button", { type: "button", "data-action": "model-discard", disabled: busy, onClick: () => change2(catalog.selected || null) }, t("model.discard")),
        h("button", { type: "button", "data-action": "model-refresh", disabled: busy, onClick: () => change2(null, "list") }, t("model.refresh")),
        h("button", { type: "button", "data-action": "check-effective", disabled: busy || diagnosis === "model.loading", onClick: async () => {
          setDiagnosis("model.loading");
          try {
            const data = await request("status");
            setSummary(data);
            setCatalog((old) => old && { ...old, current: data.current, selected: data.selected });
            setDiagnosis(!sessionId ? "model.inactive" : !data.linked ? "hub.unlinked" : !data.current ? "model.inactive" : data.selected && (idOf(data.current) !== idOf(data.selected) || data.selected.reasoningEffort && data.selected.reasoningEffort !== data.current.reasoningEffort) ? "hub.mismatch" : "hub.synced");
          } catch {
            setDiagnosis("model.failed");
          }
        } }, t("hub.check")),
        diagnosis && h("span", { className: "dp-note", role: "status" }, t(diagnosis)),
        message && h("span", { className: "dp-note", role: "status" }, t(message))
      ),
      h(PhotoSettings, { key: skin, skin, t })
    );
  }

  // src/client/pet-chat.js
  var storageKey = "dsh-desk-pet.chats.v2";
  var volatileLinks = null;
  var pending = /* @__PURE__ */ new Map();
  var drafts2 = /* @__PURE__ */ new Map();
  var tail = Promise.resolve();
  function serialized2(task) {
    const result = tail.then(() => window.navigator?.locks?.request ? window.navigator.locks.request(storageKey, task) : task());
    tail = result.catch(() => {
    });
    return result;
  }
  function readLinks() {
    if (volatileLinks) return volatileLinks;
    try {
      const pairs = JSON.parse(window.localStorage.getItem(storageKey) || "[]");
      return new Map(pairs.filter(([key5, chat]) => typeof key5 === "string" && typeof chat?.id === "string" && (chat.id || chat.detached) && typeof chat.workspaceId === "string"));
    } catch {
      return /* @__PURE__ */ new Map();
    }
  }
  function save(links) {
    try {
      window.localStorage.setItem(storageKey, JSON.stringify([...links]));
      volatileLinks = null;
    } catch {
      volatileLinks = links;
    }
    store.put({ chatRevision: (store.get().chatRevision || 0) + 1 });
  }
  function deletePet(skin, clear, remove) {
    pending.delete(skin);
    return serialized2(async () => {
      const key5 = roleKey(skin);
      const saved = clear && window.localStorage.getItem(key5);
      if (clear) window.localStorage.removeItem(key5);
      try {
        await remove(skin, clear);
      } catch (error) {
        if (saved !== null && clear) window.localStorage.setItem(key5, saved);
        throw error;
      }
      drafts2.delete(skin);
      clearModelDraft(skin);
      forgetChat(skin);
      if (clear) {
        await clearLocal(skin, true);
        clearStats(skin);
      }
    });
  }
  function clearLocal(skin, removeFavorite = false) {
    clearPhotoSettings(skin);
    if (!removeFavorite) window.localStorage.removeItem(roleKey(skin));
    drafts2.delete(skin);
    clearModelDraft(skin);
    const settings = store.get().settings;
    const patch = {};
    if (removeFavorite) patch.favorites = settings.favorites.filter((id) => id !== skin);
    for (const key5 of ["modeLabels", "lines", "personalities", "poseOverrides", "defaultActions", "effectOverrides", "movement"]) {
      patch[key5] = Object.fromEntries(Object.entries(settings[key5]).filter(([id]) => id !== skin && !id.startsWith(skin + ":")));
    }
    if (settings.voices?.[skin]) return saveVoicePatch((previous) => {
      const voices2 = { ...previous };
      delete voices2[skin];
      return { ...patch, voices: voices2 };
    });
    return writeSettings(patch);
  }
  function resetPet(skin, t) {
    return serialized2(async () => {
      if (store.get().settings.skin !== skin) throw Error();
      const response = await hostRequest(routeBase() + "/pet-role/reset", {
        method: "POST",
        headers: { "content-type": "application/json", "x-dsh-desk-pet": "reset-role" },
        body: JSON.stringify({ skin, role: preset(skin, t) })
      });
      if (!response.ok || !(await response.json()).ok) throw Error();
      const chat = readLinks().get(skin);
      if (chat?.id) markSync(skin, chat.id, false);
      return clearLocal(skin);
    });
  }
  function forgetChat(skin) {
    pending.delete(skin);
    const links = readLinks();
    if (links.delete(skin)) save(links);
  }
  async function sessionOwner(sessionId) {
    try {
      const res = await hostRequest(routeBase() + "/pet-models", {
        method: "POST",
        headers: { "content-type": "application/json", "x-dsh-desk-pet": "models" },
        body: JSON.stringify({ op: "owner", skin: store.get().settings.skin, sessionId })
      });
      if (res.ok) return (await res.json()).owner || null;
    } catch {
    }
    return null;
  }
  function companionSession(skin) {
    const id = readLinks().get(skin)?.id;
    return id && boundPet(id) === skin ? id : null;
  }
  function boundPet(sessionId) {
    if (!sessionId) return null;
    for (const [skin, chat] of readLinks()) if (chat.id === sessionId) return skin;
    return null;
  }
  async function petProject(projects, skin) {
    try {
      const res = await hostRequest(routeBase() + "/pet-project", {
        method: "POST",
        headers: { "x-dsh-desk-pet": "project", "x-pet-skin": skin }
      });
      if (res.status === 404 || res.status === 405 || res.headers?.get?.("content-type")?.includes("text/html")) throw Error("chat.host");
      if (res.status === 403) throw Error("chat.denied");
      if (!res.ok) throw Error((await res.json()).error === "directory" ? "chat.directory" : "chat.registry");
      const { path: path2, history = [], archived = [] } = await res.json();
      if (typeof path2 !== "string" || !path2) throw Error("chat.host");
      const project = await bounded(projects.create({ path: path2 }));
      if (!project?.workspaceId || !Array.isArray(project.sessionIds) || !Array.isArray(history)) throw Error("chat.registry");
      return { ...project, sessionIds: project.sessionIds.filter((id) => !archived.includes(id)), history };
    } catch (error) {
      if (["chat.timeout", "chat.host", "chat.denied", "chat.directory", "chat.registry"].includes(error.message)) throw error;
      throw Error("chat.project");
    }
  }
  function companionName(skin) {
    try {
      const name = JSON.parse(window.localStorage.getItem(roleKey(skin)))?.name;
      if (typeof name === "string" && name.trim()) return displayName(skin, name.trim());
    } catch {
    }
    return chatTitle(skin);
  }
  function chatTitle(skin) {
    const name = skinMeta(skin)?.name;
    const label2 = typeof name === "string" ? name : name?.[services.language()] || name?.zh || name?.en;
    return typeof label2 === "string" && label2.trim() ? [...label2.trim()].slice(0, 80).join("") : skin;
  }
  var legacyLabels = /* @__PURE__ */ new Map([
    ["whale", ["像素大肥鱼", "Pixel Whale Maid"]],
    ["whale-hoodie", ["卫衣大肥鱼 (Claude)", "Hoodie Whale (Claude)", "卫衣大肥鱼", "Hoodie Whale"]]
  ]);
  function displayName(id, value) {
    return skinMeta(id)?.builtin && legacyLabels.get(id)?.includes(value) ? chatTitle(id) : value;
  }
  var roleKey = (skin) => "dsh-desk-pet.role." + skin;
  function preset(skin, t) {
    if (isAICompanion(skinMeta(skin))) {
      const role = standingRoles[skin];
      const zh = services.language() === "zh";
      const englishName = { "ai-deepseek": "DeepSeek", "ai-qwen": "Qwen", "ai-doubao": "Doubao", "ai-glm": "GLM" }[skin] || role.label;
      return {
        name: zh ? role.name : englishName,
        address: zh ? role.address : role.enAddress,
        prompt: role.prompt
      };
    }
    const defaults = /* @__PURE__ */ new Map([["deepseek", "whale"], ["whale", "whale"], ["whale-hoodie", "hoodie"], ["slime", "slime"], ["sakiko", "sakiko"]]);
    const profile = skinMeta(skin)?.motion?.personality || "playful";
    const known = defaults.get(skin);
    const name = skin === "sakiko" ? services.language() === "zh" ? "丰川祥子" : "Sakiko" : known ? chatTitle(skin) : t("role.generic");
    return { name, address: "", prompt: t("role." + (known || profile)) };
  }
  function readRole(skin, t) {
    try {
      const saved = JSON.parse(window.localStorage.getItem(roleKey(skin)));
      if (saved && ["name", "address", "prompt"].every((k) => typeof saved[k] === "string")) return { ...saved, name: displayName(skin, saved.name) };
    } catch {
    }
    return preset(skin, t);
  }
  async function syncRole(skin, chat, role, open2) {
    try {
      const response = await hostRequest(routeBase() + "/pet-role", {
        method: "POST",
        headers: { "content-type": "application/json", "x-dsh-desk-pet": "role" },
        body: JSON.stringify({
          skin,
          open: open2,
          sessionId: chat.id,
          workspaceId: chat.workspaceId,
          role: { name: role.name, address: role.address, prompt: role.prompt }
        })
      });
      const result = response.ok && await response.json();
      if (result?.ok) return result;
    } catch (error) {
      if (error.message === "chat.timeout") throw error;
    }
    throw Error("role.error");
  }
  function markSync(skin, id, failed) {
    const links = readLinks();
    const chat = links.get(skin);
    if (chat?.id !== id || !!chat.needsSync === failed && !chat.keepHost) return;
    const updated = { ...chat };
    delete updated.keepHost;
    if (failed) updated.needsSync = true;
    else delete updated.needsSync;
    links.set(skin, updated);
    save(links);
  }
  async function syncLinked(skin, chat, role, open2 = false) {
    try {
      const result = await syncRole(skin, chat, role, open2);
      markSync(skin, chat.id, false);
      return result;
    } catch (error) {
      markSync(skin, chat.id, true);
      throw error;
    }
  }
  async function modelPreference(skin, op, choice) {
    const response = await hostRequest(routeBase() + "/pet-models", {
      method: "POST",
      headers: { "content-type": "application/json", "x-dsh-desk-pet": "models" },
      body: JSON.stringify({ op, skin, choice, sessionId: readLinks().get(skin)?.id })
    });
    if (!response.ok) throw Error(skin);
    return response.json();
  }
  async function checkCompanion(id) {
    const link2 = readLinks().get(id);
    const row = services.sessions?.list?.getSnapshot?.()?.byId?.[link2?.id];
    const { selected, current, linked } = await modelPreference(id, "status");
    const model2 = current || selected;
    return {
      chat: !link2?.id ? "chat.none" : !linked || row?.archived || row?.deleted ? "hub.unlinked" : row?.unavailable ? "chat.retry" : link2.needsSync ? "chat.pending" : "chat.ready",
      model: model2 && [model2.provider, model2.model, model2.reasoningEffort].filter(Boolean).join(" / "),
      mismatch: !!selected && linked && (selected.model !== current?.model || selected.provider !== current?.provider || selected.reasoningEffort && selected.reasoningEffort !== current?.reasoningEffort)
    };
  }
  function exportPrivate(list) {
    return serialized2(async () => {
      const entries = [];
      for (const { id } of list) {
        const role = JSON.parse(window.localStorage.getItem(roleKey(id)) || "null");
        const { selected } = await modelPreference(id, "status");
        if (role || selected) entries.push({ id, role: role && { name: displayName(id, role.name), address: role.address, prompt: role.prompt }, model: selected || null });
      }
      return entries;
    });
  }
  function importPrivate(entries) {
    return serialized2(async () => {
      const failed = [];
      for (const { id, role, model: model2 } of entries) {
        try {
          if (role) {
            const imported = { ...role, name: displayName(id, role.name) };
            window.localStorage.setItem(roleKey(id), JSON.stringify(imported));
            drafts2.delete(id);
            const chat = readLinks().get(id);
            if (chat?.id) await syncLinked(id, chat, imported);
          }
          if (model2) {
            await modelPreference(id, "save", model2);
            clearModelDraft(id);
          }
        } catch {
          failed.push(id);
        }
      }
      return failed;
    });
  }
  function Persona({ skin, t, manage, link: link2 }) {
    const [draft, setDraft] = React.useState(() => drafts2.get(skin) || readRole(skin, t));
    const [message, setStatus] = React.useState(() => drafts2.has(skin) ? "role.dirty" : "");
    const status2 = link2?.needsSync && !["role.dirty", "role.saveBusy", "role.saveFailed"].includes(message) ? "role.syncFailed" : message;
    const invalid = !draft.name.trim();
    const [undo, setUndo] = React.useState(null);
    const [large, setLarge] = React.useState(false);
    const busy = status2 === "role.saveBusy";
    const author = skinMeta(skin)?.persona;
    const approved = !!author && draft.approved === author;
    const defaults = preset(skin, t);
    const source = approved && draft.prompt === author ? "role.applied" : draft.prompt === defaults.prompt ? "role.base" : "role.custom";
    function edit(key5, value) {
      const next = { ...draft, [key5]: value };
      drafts2.set(skin, next);
      setStatus("role.dirty");
      setDraft(next);
    }
    const field = (key5) => h(
      "label",
      { className: "dp-line", key: key5 },
      h("span", null, t("role." + key5)),
      h("input", {
        "data-role-field": key5,
        value: draft[key5],
        disabled: busy,
        "aria-invalid": key5 === "name" && invalid,
        placeholder: key5 === "address" ? t("role.auto") : void 0,
        onChange: (e) => edit(key5, e.target.value)
      })
    );
    async function saveRole(role, restore = false) {
      if (busy) return;
      setStatus("role.saveBusy");
      try {
        const result = await serialized2(async () => {
          const previous = readRole(skin, t);
          try {
            window.localStorage.setItem(roleKey(skin), JSON.stringify(role));
          } catch {
            return "role.saveFailed";
          }
          if (drafts2.get(skin) === draft) drafts2.delete(skin);
          if (restore) setUndo(null);
          else if (JSON.stringify(previous) !== JSON.stringify(role)) setUndo(previous);
          setDraft(role);
          const links = readLinks();
          const chat = links.get(skin);
          if (!chat?.id) return "role.local";
          const list = services.sessions?.list?.getSnapshot?.();
          if (list?.phase && list.phase !== "ready" || !list?.byId?.[chat.id]) {
            markSync(skin, chat.id, true);
            return "";
          }
          await syncLinked(skin, chat, role);
          return "role.saved";
        });
        setStatus(result);
      } catch {
        setStatus(readLinks().get(skin)?.needsSync ? "" : "role.syncFailed");
      }
    }
    const changed = author && draft.approved && !approved;
    const badge = invalid ? "role.required" : status2 === "role.dirty" || status2 === "role.saveFailed" ? "role.dirty" : status2 === "role.syncFailed" ? "role.pending" : "";
    return h(
      "details",
      { className: "dp-lines dp-persona", name: "dp-installed", onKeyDown: (event) => {
        if (event.key === "Enter" && (event.ctrlKey || event.metaKey) && !event.isComposing && event.target?.hasAttribute("data-role-field")) {
          event.preventDefault();
          if (!busy && !invalid && !event.repeat) saveRole(draft);
        }
      } },
      h("summary", null, t("role.title"), badge && h("span", { className: "dp-version" }, t(badge))),
      manage,
      h("p", { className: "dp-note" }, t("role.hint")),
      author && h(
        "details",
        { key: author, className: "dp-review" },
        h("summary", null, t(changed ? "role.updated" : "role.review")),
        h("p", { className: "dp-note" }, t("role.reviewNote")),
        changed && h("details", null, h("summary", null, t("role.previous")), h("pre", { className: "dp-prompt", dir: "auto" }, draft.approved)),
        h("pre", { className: "dp-prompt", dir: "auto" }, author),
        h("button", {
          type: "button",
          "data-action": "use-persona",
          disabled: busy || invalid,
          onClick: () => saveRole({ ...draft, prompt: author, approved: author })
        }, t("role.accept"))
      ),
      field("name"),
      invalid && h("span", { className: "dp-note", role: "status" }, t("role.required")),
      field("address"),
      h(
        "div",
        { className: "dp-prompt-field" },
        h("div", { className: "dp-head" }, t("role.prompt"), h("small", { className: "dp-note" }, t(source))),
        h("textarea", {
          className: "dp-prompt",
          "aria-label": t("role.prompt"),
          "data-role-field": "prompt",
          rows: large ? 16 : 5,
          disabled: busy,
          value: draft.prompt,
          onChange: (e) => edit("prompt", e.target.value)
        }),
        h(
          "div",
          { className: "dp-head" },
          h("small", { className: "dp-note" }, t("role.count", { count: [...draft.prompt].length })),
          h("button", { type: "button", "aria-expanded": large, onClick: () => setLarge(!large) }, t(large ? "role.small" : "role.large"))
        )
      ),
      h(
        "div",
        { className: "dp-actions" },
        h("button", {
          type: "button",
          "data-action": "save-role",
          disabled: busy || invalid,
          "aria-keyshortcuts": "Control+Enter Meta+Enter",
          title: t("role.shortcut"),
          onClick: () => saveRole(draft)
        }, t(status2 === "role.syncFailed" ? "role.retry" : "role.save")),
        h("button", {
          type: "button",
          "data-action": "reset-role",
          disabled: busy,
          onClick: () => saveRole(approved ? { ...defaults, prompt: author, approved: author } : defaults)
        }, t(approved ? "role.restoreAuthor" : "role.reset")),
        (undo || drafts2.has(skin)) && h("button", { type: "button", "data-action": "undo-role", disabled: busy, onClick: () => {
          if (drafts2.has(skin)) {
            drafts2.delete(skin);
            setDraft(readRole(skin, t));
            setStatus("");
          } else return saveRole(undo, true);
        } }, t(drafts2.has(skin) ? "role.discard" : "role.undo"))
      ),
      status2 && h("span", { className: "dp-note", role: "status" }, t(status2 === "role.dirty" ? "role.draftHint" : status2))
    );
  }
  function openMomentChat(skin, origin, valid2, prompt) {
    return serialized2(async () => {
      if (!prompt && !services.momentDock || pending.has(skin) || store.get().settings.skin !== skin || store.get().speechScope !== origin || !valid2()) throw Error("chat.unavailable");
      const token = {};
      pending.set(skin, token);
      try {
        const opened = await openChat(skin, token, origin, "resume", void 0, valid2);
        const id = readLinks().get(skin)?.id;
        if (!opened || !id || !valid2() || boundPet(id) !== skin) throw Error("chat.failed");
        if (prompt) {
          const sessions = services.sessions;
          const result = await bounded(sessions.using(id, { source: "workspaceOperation" }, (ref) => {
            const session = ref?.binding?.session;
            if (!valid2() || sessions !== services.sessions || pending.get(skin) !== token || store.get().settings.skin !== skin || boundPet(id) !== skin || !session?.prompt) throw Error("chat.unavailable");
            return session.prompt([{ type: "text", text: prompt() }], "queue");
          }));
          if (!result?.ok) throw Error("chat.failed");
        }
        return id;
      } finally {
        if (pending.get(skin) === token) pending.delete(skin);
      }
    });
  }
  async function openChat(skin, token, origin, mode, target, valid2 = () => true) {
    const { sessions, workspace, projects } = services;
    if (!sessions?.create || !sessions.using || !workspace?.openSession || !projects?.create) throw Error("chat.unavailable");
    const bound = () => pending.get(skin) === token && services.sessions === sessions && services.workspace === workspace && services.projects === projects;
    const active = () => valid2() && bound() && store.get().speechScope === origin;
    if (!active()) return false;
    function snapshot() {
      const list = sessions.list?.getSnapshot?.();
      if (!list?.byId || list.phase && list.phase !== "ready") throw Error("chat.loading");
      return list.byId;
    }
    snapshot();
    const { workspaceId, sessionIds, history } = await petProject(projects, skin);
    if (!active()) return false;
    const rows = snapshot();
    const usable = (id) => Object.hasOwn(rows, id) && rows[id] && !rows[id].archived && !rows[id].deleted && !rows[id].unavailable;
    let links = readLinks();
    let chat = links.get(skin);
    const shared = (id) => [...links].some(([other, value]) => other !== skin && value.id === id);
    if (mode === "resume" && chat?.id && chat.workspaceId === workspaceId && !shared(chat.id) && sessionIds.includes(chat.id) && rows[chat.id]?.unavailable && !rows[chat.id].archived && !rows[chat.id].deleted) {
      await bounded(workspace.openSession(chat.id));
      return true;
    }
    if (mode === "new" || chat?.detached) chat = null;
    if (mode === "attach" || mode === "resume" && !links.get(skin)?.detached && (!chat || shared(chat.id))) {
      const id = mode === "attach" ? target : history.find((id2) => sessionIds.includes(id2) && usable(id2) && !shared(id2));
      if (mode === "attach" && (!history.includes(id) || !sessionIds.includes(id) || shared(id))) throw Error("chat.missing");
      if (id) {
        if (!usable(id)) throw Error("chat.missing");
        let keepHost = true;
        try {
          keepHost = !window.localStorage.getItem(roleKey(skin));
        } catch {
        }
        chat = { id, workspaceId, keepHost };
        links.set(skin, chat);
        save(links);
      }
    }
    if (!chat || chat.workspaceId !== workspaceId || !sessionIds.includes(chat.id) || shared(chat.id) || !usable(chat.id)) {
      const existing = /* @__PURE__ */ new Set([...Object.keys(rows), ...sessionIds]);
      if (store.get().sessionId) existing.add(store.get().sessionId);
      if (chat?.id) existing.add(chat.id);
      const id = await bounded(sessions.create({ workspaceId }));
      if (!bound()) return false;
      links = readLinks();
      if (typeof id !== "string" || !id || existing.has(id) || shared(id) || id === store.get().sessionId) throw Error("chat.failed");
      chat = { id, workspaceId, needsTitle: true };
      links.set(skin, chat);
      save(links);
    }
    const previousTitle = rows[chat.id]?.title || rows[chat.id]?.displayTitle;
    if (!chat.needsTitle && previousTitle && displayName(skin, previousTitle) !== previousTitle) {
      try {
        await bounded(sessions.using(
          chat.id,
          { source: "workspaceOperation" },
          (ref) => ref.binding.session.rename(chatTitle(skin))
        ));
      } catch {
      }
    }
    if (chat.needsTitle) {
      try {
        const title = chatTitle(skin);
        const result = await bounded(sessions.using(
          chat.id,
          { source: "workspaceOperation" },
          (ref) => ref.binding.session.rename(title)
        ));
        if (!result?.ok) throw Error();
      } catch (error) {
        throw error.message === "chat.timeout" ? error : Error("chat.title");
      }
      if (!bound()) return false;
      const current = readLinks();
      if (current.get(skin)?.id !== chat.id) return false;
      current.set(skin, { id: chat.id, workspaceId });
      save(current);
    }
    if (!active()) return false;
    const sync3 = !chat.keepHost && await syncLinked(skin, chat, readRole(skin, services.t), true);
    if (!active()) return false;
    await bounded(workspace.openSession(chat.id));
    if (sync3?.modelUnavailable) throw Error("chat.modelUnavailable");
    return true;
  }
  function PetChat({ skin, t, close: close2, resetVersion = 0 }) {
    const snapshot = useSnapshot(["sessionId", "speechScope", "settings", "desktopId"]);
    const [busy, setBusy] = React.useState(false);
    const [error, setError] = React.useState("");
    const [history, setHistory] = React.useState(null);
    const [choice, setChoice] = React.useState("");
    const links = readLinks();
    const link2 = links.get(skin);
    const other = snapshot.sessionId && [...links].some(([owner2, chat]) => owner2 !== skin && chat.id === snapshot.sessionId);
    const row = link2?.id && services.sessions?.list?.getSnapshot?.()?.byId?.[link2.id];
    const here = !other && row && !row.archived && !row.deleted && !row.unavailable && link2.id === snapshot.sessionId && !link2.needsTitle;
    async function enter(mode = "resume", target) {
      if (pending.has(skin) || store.get().settings.skin !== skin) return;
      const token = {};
      pending.set(skin, token);
      setBusy(true);
      setError("");
      try {
        await serialized2(async () => {
          if (pending.get(skin) !== token || store.get().settings.skin !== skin) return;
          if (mode === "detach") {
            const current = readLinks();
            current.set(skin, { id: "", workspaceId: "", detached: true });
            save(current);
            setHistory(null);
            return;
          }
          if (mode === "list") {
            const project = await petProject(services.projects, skin);
            const list = services.sessions?.list?.getSnapshot?.();
            const rows = list?.byId;
            const options = project.history.filter((id) => project.sessionIds.includes(id) && rows?.[id] && !rows[id].archived && !rows[id].deleted);
            if (!rows || list.phase && list.phase !== "ready" || options.some((id) => !rows[id])) throw Error("chat.loading");
            const titles = options.map((id) => displayName(skin, rows[id].title || rows[id].displayTitle || id));
            setChoice(options[0] || "");
            setHistory(options.map((id, i) => ({
              id,
              title: titles.indexOf(titles[i]) === titles.lastIndexOf(titles[i]) ? titles[i] : titles[i] + " · " + id.slice(-8)
            })));
            return;
          }
          if (await openChat(skin, token, snapshot.speechScope, mode, target)) {
            setHistory(null);
            close2?.();
          }
        });
      } catch (err) {
        setError(["chat.timeout", "chat.modelUnavailable", "chat.host", "chat.directory", "chat.registry", "chat.denied", "chat.unavailable", "chat.loading", "chat.project", "chat.title", "chat.missing", "role.error"].includes(err?.message) ? err.message : "chat.failed");
      } finally {
        if (pending.get(skin) === token) pending.delete(skin);
        setBusy(false);
      }
    }
    const btn = (mode, label3, disabled = false) => h("button", {
      type: "button",
      disabled: busy || disabled,
      "data-action": "chat-" + mode,
      onClick: () => enter(mode, choice)
    }, t("chat." + label3));
    const manage = !close2 && h(
      "details",
      { className: "dp-review" },
      h("summary", null, t("chat.manage")),
      h("p", { className: "dp-note" }, t("chat.manageHint")),
      h("div", { className: "dp-actions" }, btn("new", "new"), btn("list", "list"), link2?.id && btn("detach", "detach")),
      history && (history.length ? h(
        "div",
        { className: "dp-actions" },
        h(
          "select",
          { "aria-label": t("chat.list"), value: choice, onChange: (e) => setChoice(e.target.value) },
          history.map(({ id, title: title2 }) => h("option", { key: id, value: id }, title2))
        ),
        btn("attach", "attach", !choice)
      ) : h("span", { className: "dp-note" }, t("chat.empty")))
    );
    const gone = !!(row?.archived || row?.deleted);
    const retry = link2?.id && (!row || row.unavailable);
    const label2 = busy ? "chat.opening" : gone ? "chat.recreate" : retry ? "chat.tryAgain" : here ? "chat.here" : link2?.id ? "chat.resume" : link2?.detached ? "chat.create" : "chat.open";
    const hint = gone || retry ? "chat.recoverHint" : other ? "chat.other" : volatileLinks ? "chat.temporary" : link2?.needsSync ? "chat.pending" : link2?.keepHost ? "chat.restored" : here ? "chat.activeHint" : link2?.id ? "chat.resumeHint" : "chat.hint";
    const title = displayName(skin, row?.title || row?.displayTitle);
    const description = hint === "chat.resumeHint" && title ? t("chat.readyHint", { name: title }) : t(hint);
    const state = gone ? "chat.gone" : retry ? "chat.retry" : here ? "chat.viewing" : link2?.id ? "chat.ready" : "chat.none";
    return h(
      "div",
      { className: "dp-chat-area" },
      h(
        "div",
        { className: "dp-chat" },
        h("button", { type: "button", "data-action": "pet-chat", disabled: busy, "aria-current": !!here, onClick: () => enter(), title: description }, t(label2)),
        row?.unavailable && !row.archived && !row.deleted && h("button", { type: "button", disabled: busy, "data-action": "chat-replace", onClick: () => enter("new") }, t("chat.newInstead")),
        (!close2 || error || other || volatileLinks || link2?.needsSync || retry || gone) && h(
          "div",
          { className: "dp-chat-copy", role: "status" },
          !close2 && h("span", { "data-action": "chat-status" }, t(state), link2?.id && !retry && !gone && " · " + t(drafts2.has(skin) ? "role.dirty" : link2.needsSync || link2.needsTitle ? "chat.pending" : link2.keepHost ? "chat.restored" : "hub.roleOk")),
          h("span", { className: "dp-note" }, error ? t(error) : description)
        )
      ),
      here && !snapshot.desktopId && h(ModeButton, { action: "stage-open", settings: snapshot.settings, skin, t, name: companionName(skin), onClick: () => {
        if (store.get().settings.skin !== skin || companionSession(skin) !== snapshot.sessionId || store.get().sessionId !== snapshot.sessionId) return;
        store.put({ stage: { skin, id: snapshot.sessionId } });
        close2?.();
      } }),
      !close2 && h(Persona, { key: "role-" + skin + "-" + resetVersion, skin, t, manage, link: link2 }),
      !close2 && h(PetModels, { key: JSON.stringify([skin, link2?.id, resetVersion]), skin, t, sessionId: link2?.id, serialized: serialized2 })
    );
  }

  // src/client/stage-voice.js
  function useStageVoice(options) {
    const latest = React.useRef(options);
    latest.current = options;
    const owner2 = React.useRef(null);
    const pulse = React.useRef(0);
    const meter = React.useRef(null);
    const [partial, setPartial] = React.useState("");
    const [config, configure] = React.useState(inputSettings);
    React.useEffect(() => {
      const reload = () => configure(inputSettings());
      const storage = (e) => {
        if (e.key === "dsh-desk-pet.input.v1") reload();
      };
      window.addEventListener("dpet-input", reload);
      window.addEventListener("storage", storage);
      return () => {
        window.removeEventListener("dpet-input", reload);
        window.removeEventListener("storage", storage);
      };
    }, []);
    const [phase, setPhase] = React.useState("");
    const [loop, setLoop] = React.useState(false);
    const [voices2, setVoices] = React.useState([]);
    const { choice, rate, volume, language, remote, model: model2 } = voiceProfile(options.profile);
    const synth = window.speechSynthesis;
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const lang = language || (options.lang === "zh" ? "zh-CN" : "en-US");
    function refresh() {
      if (!synth) return;
      try {
        setVoices(synth.getVoices());
      } catch {
        setVoices([]);
      }
    }
    const available = React.useMemo(() => voices2.filter((v) => v.localService === !remote && v.lang?.replaceAll("_", "-").toLowerCase() === lang.toLowerCase()), [voices2, lang, remote]);
    const voice = model2 ? { lang } : available.find((v) => v.voiceURI === choice) || available[0];
    React.useEffect(() => {
      if (!synth) return;
      refresh();
      synth.addEventListener?.("voiceschanged", refresh);
      return () => synth.removeEventListener?.("voiceschanged", refresh);
    }, [synth, options.source ? options.profile : null]);
    function cancel(utter) {
      if (utter.cancel) utter.cancel();
      else synth.cancel();
    }
    function stop(reason = "") {
      const job = owner2.current;
      owner2.current = null;
      pulse.current = 0;
      if (job) {
        clearTimeout(job.timer);
        job.off?.();
        if (job.input) try {
          job.input.abort();
        } catch {
        }
        if (job.utter) cancel(job.utter);
      }
      setPartial("");
      setLoop(false);
      setPhase("");
      if (reason) latest.current.warn(reason);
    }
    React.useEffect(() => {
      const pause = () => {
        if (owner2.current) stop("stage.paused");
      };
      const visibility = () => {
        if (document.hidden) pause();
      };
      window.addEventListener("blur", pause);
      document.addEventListener("visibilitychange", visibility);
      return () => {
        window.removeEventListener("blur", pause);
        document.removeEventListener("visibilitychange", visibility);
        stop();
      };
    }, []);
    function active(job) {
      if (owner2.current !== job) return false;
      if (document.hidden || !latest.current.valid()) {
        stop("stage.paused");
        return false;
      }
      return true;
    }
    function later(job, ms, run) {
      clearTimeout(job.timer);
      job.timer = setTimeout(() => {
        if (active(job)) run();
      }, ms);
    }
    function resume(job) {
      if (!active(job)) return;
      job.input?.abort();
      job.input = null;
      job.echo = "";
      job.stream = null;
      if (!job.loop) return stop();
      setPhase("resume");
      later(job, 400, () => listen(job));
    }
    function pump(job) {
      if (!active(job) || job.utter) return;
      const stream = job.stream;
      const part = stream.queue.shift();
      if (!part) {
        if (stream.done) return resume(job);
        setPhase("waiting");
        later(job, 12e4, () => stop("stage.noReply"));
        return;
      }
      if (!job.voice || synth?.speaking || synth?.pending) return stop("stage.noVoice");
      try {
        const utter = model2 ? offlineUtterance(part) : new window.SpeechSynthesisUtterance(part);
        job.utter = utter;
        utter.voice = job.voice;
        utter.lang = job.voice.lang;
        utter.rate = rate;
        utter.volume = volume;
        utter.onpause = () => {
          if (active(job) && job.utter === utter) pulse.current = 0;
        };
        utter.onstart = utter.onresume = utter.onboundary = () => {
          if (!active(job) || job.utter !== utter) return;
          pulse.current = { at: performance.now(), rate };
          if (stream.done && job.barge && !job.input) listen(job, true);
        };
        utter.onend = () => {
          if (!active(job) || job.utter !== utter) return;
          clearTimeout(job.timer);
          pulse.current = 0;
          job.utter = null;
          pump(job);
        };
        utter.onerror = () => {
          if (active(job) && job.utter === utter) stop("stage.noVoice");
        };
        setPhase("speaking");
        later(job, 9e4, () => stop("stage.noVoice"));
        if (model2) utter.speak();
        else synth.speak(utter);
      } catch {
        stop("stage.noVoice");
      }
    }
    function enqueue(job, text, done) {
      const stream = job.stream;
      if (!stream || !active(job)) return;
      stream.done = done;
      if (done && !text.startsWith(stream.queued) && stream.queued) {
        if (!stream.queued.includes(text)) stream.queue = [];
        else text = stream.queued;
        if (text !== stream.queued) stream.queued = "";
      }
      if (text.startsWith(stream.queued)) {
        const rest = text.slice(stream.queued.length);
        const end = done ? rest.length : Math.max(0, rest.search(/(?:[\u3002\uff01\uff1f!?\n]|\.(?=\s))[^\u3002\uff01\uff1f!?\n]*$/u) + 1);
        if (end) {
          const extra = rest.slice(0, end);
          stream.queued += extra;
          stream.queue.push(...(extra.match(/[^\u3002\uff01\uff1f!?\n]{1,150}[\u3002\uff01\uff1f!?\n]?|[\u3002\uff01\uff1f!?\n]+/gu) || []).filter((x) => x.trim()));
        }
      }
      if (done && job.barge && job.utter && !job.input) listen(job, true);
      pump(job);
    }
    async function submit(job, text) {
      const api = latest.current;
      setPhase("waiting");
      try {
        let update = function() {
          if (!accepted || !active(job) || job.stream !== stream) return;
          if (done) {
            job.off?.();
            job.off = null;
            if (stream.skip) return resume(job);
            if (!answer) return stop("stage.noReply");
            enqueue(job, answer, true);
          } else if (live && !remote && !stream.skip) enqueue(job, live, false);
        };
        const source = api.source();
        if (!source?.subscribe || api.running()) return stop("stage.unavailable");
        let seen = source.getSnapshot()?.change, matched = false, answer = "", live = "", done = false, accepted = false;
        const stream = job.stream = { queue: [], queued: "", done: false };
        job.off = source.subscribe(() => {
          if (!active(job) || done || job.stream !== stream) return;
          const change2 = source.getSnapshot()?.change;
          if (!change2 || change2 === seen || change2.kind !== "append") return;
          seen = change2;
          for (const item of change2.entries) {
            const ev = item.event || item;
            if (ev.type === "user/message") {
              if (matched || replyText(ev.data?.message?.content || ev.data?.content) !== text) return stop("stage.paused");
              matched = true;
            } else if (matched && ev.type === "assistant/live-chunk") {
              const c = ev.data?.chunk;
              if (c?.type === "text-delta" && (!c.blockType || c.blockType === "text")) {
                const chunk = c.text ?? c.delta;
                if (typeof chunk === "string") live += chunk;
              }
            } else if (matched && ev.type === "assistant/message") {
              answer = replyText(ev.data?.message?.content || ev.data?.content) || answer;
            } else if (matched && ev.type === "turn/end") {
              if (ev.data?.reason?.kind !== "completed") return stop("stage.noReply");
              done = true;
              break;
            }
          }
          update();
        });
        later(job, 12e4, () => stop("stage.noReply"));
        accepted = await api.send(text, () => active(job));
        if (!active(job)) return;
        if (!accepted) return stop("stage.sendFailed");
        update();
      } catch {
        if (active(job)) stop("stage.sendFailed");
      }
    }
    function listen(job, monitor = false) {
      if (!active(job)) return;
      if (!monitor && job.loop && (latest.current.running() || latest.current.draft() || synth?.speaking || synth?.pending)) return stop("stage.paused");
      const cfg = job.settings;
      let input, text = "", preview = "";
      const valid2 = () => active(job) && input === job.input;
      function progress(value) {
        if (!valid2() || monitor) return;
        preview = value;
        setPartial(value);
      }
      function failed(reason) {
        if (!valid2()) return;
        if (!monitor && (text || preview) && !job.loop && !job.hold) latest.current.edit(latest.current.draft() + (text || preview));
        stop(reason);
      }
      function finish(value) {
        if (!valid2() || monitor) return;
        clearTimeout(job.timer);
        job.input = null;
        setPartial("");
        if (!value) return stop("stage.silence");
        const api = latest.current;
        const draft = api.draft();
        const normalized = (s) => s.replace(/[\s\p{P}]/gu, "").toLowerCase();
        const words = normalized(value);
        if (job.echo && (!words || normalized(job.echo).includes(words))) return stop("mic.echo");
        job.echo = "";
        api.edit(draft + value);
        if (draft || !job.loop && !job.hold) return stop();
        if (job.hold) {
          const send = async () => {
            if (!active(job)) return;
            setPhase("waiting");
            const ok = await api.send(value, () => active(job));
            if (active(job)) stop(ok ? "" : "stage.sendFailed");
          };
          if (job.released) send();
          else {
            job.deferred = send;
            later(job, 1e4, () => stop("mic.timeout"));
          }
          return;
        }
        submit(job, value);
      }
      function arm() {
        setPhase("listening");
        later(job, 45e3, () => failed("mic.timeout"));
      }
      try {
        if (!monitor) arm();
        job.flush = () => {
          if (!valid2()) return;
          setPhase("processing");
          later(job, 22e3, () => failed("mic.timeout"));
          try {
            input.stop();
          } catch {
            finish(text || (!job.loop && !job.hold ? preview : ""));
          }
        };
        if (cfg.local) {
          input = job.input = capture(cfg, {
            level: (n) => {
              if (valid2() && meter.current) meter.current.value = n;
            },
            failed,
            complete: finish,
            partial: progress,
            manual: job.hold,
            processing: () => {
              if (!valid2() || monitor) return;
              setPhase("processing");
              later(job, 24e3, () => failed("mic.timeout"));
            },
            onSpeech: monitor ? () => {
              if (!valid2() || !job.utter) return;
              monitor = false;
              job.echo = job.stream.queued;
              job.stream = null;
              const utter = job.utter;
              job.utter = null;
              pulse.current = 0;
              cancel(utter);
              arm();
            } : null
          });
        } else {
          input = job.input = new Recognition();
          input.lang = cfg.language || lang;
          input.continuous = job.hold;
          input.interimResults = true;
          input.onresult = (e) => {
            if (!valid2()) return;
            const results = Array.from(e.results);
            const join = (rows) => rows.map((r) => r[0]?.transcript || "").join("").trim();
            text = join(results.filter((r) => r.isFinal !== false));
            progress(join(results));
          };
          input.onerror = (e) => failed(micError(e));
          input.onend = () => finish(text || (!job.loop && !job.hold ? preview : ""));
          input.start();
        }
      } catch (e) {
        if (owner2.current === job) stop(micError(e));
      }
    }
    function begin(mode, text) {
      if (owner2.current || !latest.current.valid() || document.hidden) return;
      const continuous = mode === "loop", hold = mode === "hold", read2 = mode === "read";
      const settings = inputSettings();
      const barge = continuous && settings.local && settings.barge;
      if (hold && !settings.hold) return;
      if ((read2 || continuous) && !voice) return options.warn("stage.noVoice");
      if (read2 && remote && !window.confirm(options.t("stage.cloudConsent"))) return;
      if ((continuous || hold) && (options.draft() || options.running())) return options.warn("stage.finishDraft");
      if (!read2 && !hold) {
        const consent = continuous ? settings.local ? "mic.loopConsent" : "stage.loopConsent" : settings.local ? "mic.consent" : "stage.consent";
        if (!window.confirm(options.t(consent) + (barge ? "\n" + options.t("mic.bargeHint") : "") + (continuous && remote ? "\n" + options.t("stage.cloudConsent") : ""))) return;
      }
      const job = { loop: continuous, voice, hold, settings, barge };
      owner2.current = job;
      setLoop(continuous);
      options.warn("");
      if (read2) {
        job.stream = { queue: [], queued: "", done: true };
        enqueue(job, text, true);
      } else listen(job);
    }
    function finishInput() {
      const job = owner2.current;
      if (!job || job.loop) return;
      job.released = true;
      if (job.deferred) {
        const submit2 = job.deferred;
        job.deferred = null;
        submit2();
      } else job.flush?.();
    }
    function interrupt() {
      const job = owner2.current;
      if (!job?.utter) return;
      const utter = job.utter;
      job.utter = null;
      pulse.current = 0;
      cancel(utter);
      if (!job.stream.done) {
        job.stream.skip = true;
        job.stream.queue = [];
        setPhase("waiting");
        later(job, 12e4, () => stop("stage.noReply"));
      } else resume(job);
    }
    return {
      phase,
      loop,
      pulse,
      meter,
      local: config.local,
      streaming: !!owner2.current?.stream && !owner2.current.stream.done,
      partial,
      hold: config.hold,
      holding: !!owner2.current?.hold,
      monitoring: !!owner2.current?.barge && phase === "speaking",
      finishInput,
      allVoices: voices2,
      voices: available,
      voice,
      lang,
      refresh,
      begin,
      interrupt,
      stop: () => stop(),
      mic: config.local ? !!window.navigator?.mediaDevices?.getUserMedia : !!Recognition,
      tts: !!model2 || !!synth && !!window.SpeechSynthesisUtterance
    };
  }

  // src/client/voice-setup.js
  var css = `
dialog.dp-voice{
 --dv-line:color-mix(in srgb,currentColor 13%,transparent);
 --dv-accent:light-dark(#4256c8,#b0bdff);
 --dv-soft:color-mix(in srgb,#8096ed 12%,transparent);
 --dv-muted:color-mix(in srgb,currentColor 69%,transparent);
 box-sizing:border-box;width:min(464px,95vw);max-width:none;max-height:94dvh;
 padding:0;overflow:hidden;border:1px solid var(--dv-line);border-radius:22px;
 background:var(--dsw-alias-bg-layer-1,Canvas);color:var(--dsw-alias-label-primary,CanvasText);
 box-shadow:0 24px 80px #0d153739;font:14px/1.5 system-ui;pointer-events:auto;text-align:left;
}
dialog.dp-voice[open]{display:grid;grid-template-rows:auto minmax(0,1fr) auto}
dialog.dp-voice *{min-width:0;box-sizing:border-box}
.dp-voice::backdrop{background:#111b3980;backdrop-filter:blur(3px)}
dialog.dp-voice .dv-head{display:flex;align-items:center;gap:14px;padding:20px 22px;background:linear-gradient(118deg,#768ffc26,#a8cff620 60%,#a298fb23)}
.dp-voice .dv-avatar{flex:none;display:grid;place-items:center;width:62px;height:62px;border-radius:21px;border:1px solid #ffffff70;background:#ffffff71;color:#4652bb;font-size:23px;font-weight:700;overflow:hidden}
.dp-voice .dv-avatar img{width:100%;height:100%;object-fit:contain}
.dp-voice .dv-title{font-size:19px;font-weight:680;letter-spacing:-.35px}
.dp-voice .dv-title,.dp-voice .dv-sub{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.dp-voice .dv-sub{color:var(--dv-muted);margin-top:4px;font-size:12px}
.dp-voice .dv-wave{display:flex;gap:3px;align-items:center;margin-left:auto;flex:none;color:var(--dv-accent);opacity:.65}
.dp-voice .dv-wave i{background:currentColor;width:3px;border-radius:4px}
.dp-voice .dv-body{overflow:auto;padding:17px 22px 12px;overscroll-behavior:contain}
dialog.dp-voice button,dialog.dp-voice select,dialog.dp-voice textarea{font:inherit;font-size:13px;line-height:1.45;color:inherit;background:transparent;border:1px solid var(--dv-line);border-radius:10px;padding:8px 11px;height:auto;cursor:pointer;white-space:normal}
dialog.dp-voice button{display:inline-flex;align-items:center;justify-content:center;gap:6px;transition:background .15s ease}
dialog.dp-voice button:hover:enabled{background:var(--dv-soft)}
dialog.dp-voice button:disabled{opacity:.52;cursor:default}
dialog.dp-voice :focus-visible{outline:2px solid var(--dv-accent);outline-offset:2px}
dialog.dp-voice .dv-rec{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;padding:13px 14px;border:1px solid #9983f943;background:linear-gradient(112deg,#ad8aff19,#8ba4fc16);border-radius:15px;margin-bottom:16px}
.dp-voice .dv-tag{display:flex;align-items:center;gap:6px;color:light-dark(#6745b8,#d1bbff);font-weight:650}
dialog.dp-voice .dv-rec button{color:var(--dv-accent);font-weight:600;border-color:#7583db47;background:var(--dsw-alias-bg-layer-1,Canvas);font-size:12px}
.dp-voice .dv-note{font-size:12px;color:var(--dv-muted);overflow-wrap:anywhere;margin:5px 0}
.dp-voice .dv-rec .dv-note{margin:4px 0 0}
.dp-voice .dv-tabs+.dv-rec{margin:12px 0}
.dp-voice .dv-tabs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));background:color-mix(in srgb,currentColor 6%,transparent);padding:4px;gap:3px;border-radius:12px}
dialog.dp-voice .dv-tabs button{border:0;font-weight:550;padding:7px 2px;border-radius:9px;color:var(--dv-muted)}
dialog.dp-voice .dv-tabs button[aria-pressed=true]{background:var(--dsw-alias-bg-layer-1,Canvas);box-shadow:0 1px 5px #12174521;color:var(--dv-accent)}
dialog.dp-voice .dv-field{display:grid;align-items:center;grid-template-columns:28% 1fr;gap:6px;margin:13px 0;font-size:13px;font-weight:550}
dialog.dp-voice select,dialog.dp-voice input{width:100%;max-width:none;accent-color:var(--dv-accent)}
dialog.dp-voice select{padding:7px 9px;font-weight:400;text-overflow:ellipsis}
.dp-voice option{background:Canvas;color:CanvasText}
.dp-voice .dv-mixer{border-block:1px solid var(--dv-line);margin-top:14px;padding:2px 0}
.dp-voice .dv-slide{display:flex;align-items:center;gap:14px}
dialog.dp-voice .dv-slide input{margin:0;cursor:pointer}
.dp-voice .dv-value{flex:none;min-width:44px;text-align:center;color:var(--dv-accent);background:var(--dv-soft);font:600 12px/24px system-ui;font-variant-numeric:tabular-nums;border-radius:8px}
.dp-voice .dv-links,.dp-voice .dv-actions,.dp-voice .dv-row{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.dp-voice .dv-links{justify-content:space-between;margin-top:6px}
dialog.dp-voice .dv-links button{border:0;color:var(--dv-accent);padding:6px 0;font-size:12px}
.dp-voice .dv-guide{background:var(--dv-soft);border-radius:12px;padding:12px;margin-top:8px;overflow-wrap:anywhere}
.dp-voice .dv-guide .dv-row{margin-top:9px}
dialog.dp-voice textarea{width:100%;cursor:text;resize:vertical}
.dp-voice .dv-alert{background:#ffaf3026;padding:9px;border-radius:9px;font-size:13px;margin-top:8px}
.dp-voice .dv-actions{padding:14px 22px;border-top:1px solid var(--dv-line)}
dialog.dp-voice .dv-actions button{min-width:75px;font-weight:550}
dialog.dp-voice .dv-play{margin-right:auto;color:var(--dv-accent);border-color:#768ae166}
dialog.dp-voice .dv-primary{background:#445bd4;color:#fff;border-color:transparent}
dialog.dp-voice .dv-primary:hover:enabled{background:#354abe}
@media(max-width:440px){
 dialog.dp-voice .dv-head{padding:14px;gap:10px}
 .dp-voice .dv-avatar{width:48px;height:48px;border-radius:15px}
 .dp-voice .dv-wave{gap:2px}
 .dp-voice .dv-title{font-size:17px}
 .dp-voice .dv-body{padding:12px 14px 8px}
 dialog.dp-voice .dv-rec{padding:10px;gap:6px;margin-bottom:12px}
 .dp-voice .dv-actions{padding:10px 14px}
 dialog.dp-voice .dv-tabs button{font-size:12px;gap:4px}
}
`;
  var paths = {
    local: "M3 4h18v12H3z M8 20h8m-4-4v4",
    cloud: "M6 18a4 4 0 0 1 0-8 6 6 0 0 1 12-1 4.5 4.5 0 0 1 0 9Z",
    offline: "M4 10v4m4-8v12m4-15v18m4-14v10m4-7v4",
    star: "M10 3Q10 12 2 12Q10 12 10 21Q10 12 18 12Q10 12 10 3ZM19 2v6m-3-3h6",
    preview: "M6 4l13 8-13 8Z",
    stop: "M5 5h14v14H5z",
    refresh: "M20 11a8 8 0 1 0-2 6M20 4v7h-7"
  };
  function icon(key5) {
    return h("svg", { width: 16, height: 16, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true }, h("path", { d: paths[key5] }));
  }
  function shortName(name) {
    return name.replace(/^(Microsoft .+?) - .+$/, "$1");
  }
  function voiceOwner(skin) {
    const label2 = companionName(skin);
    return skin === "deepseek" && label2 === "Deepseek" ? "DeepSeek" : label2;
  }
  function VoiceSetup({ skin, t, disabled, preferences }) {
    const [open2, show] = React.useState(false);
    return h(
      React.Fragment,
      null,
      h("button", { type: "button", className: "dp-button", "data-action": "voice-setup", disabled, onClick: () => show(true) }, t("stage.voice") + (preferences ? " · " + voiceOwner(skin) : "")),
      open2 && h(Setup, { key: skin, skin, t, close: () => show(false) })
    );
  }
  function Setup({ skin, t, close: close2 }) {
    const modal = React.useRef();
    const [input, showInput] = React.useState(false);
    const [failed, setFailed] = React.useState(false);
    const saved = voiceProfile(store.get().settings.voices?.[skin]);
    const [profile, set] = React.useState(saved);
    const drafts4 = React.useRef({});
    const [error, warn] = React.useState("");
    const [guide, expand] = React.useState(false);
    const [copy, copied] = React.useState("");
    const voice = useStageVoice({ profile, t, warn, lang: services.language(), valid: () => store.get().settings.skin === skin });
    const playing = !!voice.phase;
    const download = React.useRef();
    const [pack, status2] = React.useState(null);
    const [pending2, wait] = React.useState("");
    const recommended = skinMeta(skin)?.recommendedVoice === modelId;
    const offline = !!profile.model;
    const installed = pack?.installed;
    const users = [.../* @__PURE__ */ new Set([...pack?.users || [], ...voiceUsers(store.get().settings.voices)])];
    const using = users.map(voiceOwner).join("、");
    const blocked = !!(users.length || pack?.other || offline || playing);
    async function releaseMissing(id) {
      if (pending2 || skinMeta(id) || !window.confirm(t("stage.unlink") + " · " + id + "?")) return;
      wait("save");
      try {
        const ok = await saveVoicePatch((previous) => {
          const voices2 = { ...previous };
          if (voices2[id]?.model === modelId) {
            const { model: model2, ...settings } = voices2[id];
            voices2[id] = settings;
          }
          return { voices: voices2 };
        });
        if (ok) status2(await voiceStatus());
        else warn("v.temporary");
      } catch {
        warn("stage.unverified");
      } finally {
        wait("");
      }
    }
    function remember2() {
      if (!offline) drafts4.current[profile.remote ? "cloud" : "local"] = { language: profile.language, choice: profile.choice };
    }
    function choose() {
      remember2();
      change2({ model: modelId, language: "zh-CN", remote: false, choice: "" });
      expand(false);
    }
    async function manage(op) {
      if (pending2) return;
      if (op === "install" && !window.confirm(t("stage.packConsent"))) return;
      if (op === "remove" && (blocked || !window.confirm(t("stage.removeConsent")))) return;
      voice.stop();
      warn("");
      wait(op);
      try {
        if (op === "install") download.current = new AbortController();
        const state = op === "install" ? await voiceApi(op, {}, download.current.signal) : await voiceStatus(op === "remove");
        status2(state);
        if (op === "install" && state.installed) choose();
        if (op === "remove") expand(false);
      } catch (e) {
        if (download.current?.signal.aborted) return;
        if (e.message === "inUse") {
          try {
            status2(await voiceStatus());
          } catch {
            status2(null);
          }
          return warn("stage.inUse");
        }
        if (op !== "status" || offline || e.message === "busy") warn(e.message === "busy" ? "stage.packBusy" : "stage.packFailed");
      } finally {
        download.current = null;
        wait("");
      }
    }
    React.useEffect(() => {
      const node = modal.current;
      node.showModal();
      manage("status");
      return () => {
        download.current?.abort();
        node.close();
      };
    }, []);
    function change2(patch) {
      voice.stop();
      set({ ...profile, ...patch });
      warn("");
      copied("");
    }
    const locked = pending2 === "install" || pending2 === "remove" || pending2 === "save";
    async function save2() {
      if (pending2) return;
      wait("save");
      voice.stop();
      try {
        if (await saveVoicePatch((previous) => {
          if (store.get().settings.skin !== skin || !modal.current?.open) throw Error();
          return { voices: { ...previous, [skin]: profile } };
        }, offline)) close2();
        else warn("v.temporary");
      } catch {
        warn("stage.unverified");
      } finally {
        wait("");
      }
    }
    const button2 = (key5, onClick, props = {}, glyph2) => h("button", { type: "button", onClick, ...props }, glyph2 && icon(glyph2), t(key5));
    const note = (text) => h("div", { className: "dv-note" }, text);
    const field = (key5, control) => h("label", { className: "dv-field" }, t("stage." + key5), control);
    const range = (key5, label2, min, max) => field(key5, h(
      "span",
      { className: "dv-slide" },
      h("input", { type: "range", min, max, step: 0.1, value: profile[key5], disabled: locked, onChange: (e) => change2({ [key5]: Number(e.target.value) }) }),
      h("span", { className: "dv-value" }, label2)
    ));
    const prompt = t("stage.installPrompt").replace("%LANG%", voice.lang);
    const ready = offline ? installed : voice.tts && !!voice.voice;
    const name = voiceOwner(skin);
    const meta = skinMeta(skin);
    const thumb = meta && appearance(meta, store.get().settings)?.thumbUrl;
    const source = offline ? "offline" : profile.remote ? "cloud" : "local";
    const savedLanguage = saved.language || (services.language() === "zh" ? "zh-CN" : "en-US");
    const candidates = voice.allVoices.filter((v) => v.lang?.replaceAll("_", "-").toLowerCase() === savedLanguage.toLowerCase() && v.localService === !saved.remote);
    const savedVoice = saved.model ? t("stage.xiao") : (candidates.find((v) => v.voiceURI === saved.choice) || candidates[0])?.name || t(saved.remote ? "stage.cloud" : "stage.default");
    const caption = t("stage.currentVoice") + shortName(savedVoice);
    const action = pack && !pending2 && !pack.broken && button2(
      offline && installed ? "stage.selected" : installed ? "stage.choosePack" : "stage.getPack",
      installed ? choose : () => manage("install"),
      { disabled: offline && installed }
    );
    const packCard = (isRecommendation) => h(
      "div",
      { className: "dv-rec", "data-role": isRecommendation ? "recommended" : "shared" },
      h(
        "div",
        null,
        h("div", { className: "dv-tag" }, icon(isRecommendation ? "star" : "offline"), t(isRecommendation ? "stage.recommended" : "stage.packName")),
        note(t("stage.packInfo"))
      ),
      action,
      !pack && !pending2 && note(t("stage.packUnavailable")),
      pack?.broken && note(t("stage.broken")),
      pending2 === "install" && h("div", { role: "status" }, t("stage.downloading")),
      pending2 === "install" && button2("stage.cancelDownload", () => download.current?.abort())
    );
    function selectSource(next) {
      if (next === source) return;
      if (next === "offline") return choose();
      remember2();
      const previous = drafts4.current[next];
      change2({
        remote: next === "cloud",
        choice: previous?.choice || "",
        model: void 0,
        language: offline ? previous?.language || "" : profile.language
      });
      if (guide !== "library") expand(false);
    }
    const toggleGuide = (key5) => expand(guide === key5 ? false : key5);
    return h(
      "dialog",
      {
        ref: modal,
        className: "dp-voice",
        "aria-label": name + " · " + t("stage.voice"),
        "data-owner": skin,
        onCancel: (e) => {
          e.preventDefault();
          e.stopPropagation();
          if (!locked) close2();
        },
        onKeyDown: (e) => e.stopPropagation()
      },
      h("style", null, css),
      input ? h(InputSettings, { t, back: () => showInput(false), close: close2, language: voice.lang, voice, error, warn }) : h(
        React.Fragment,
        null,
        h(
          "div",
          { className: "dv-head" },
          h("div", { className: "dv-avatar", "aria-hidden": true }, thumb && !failed ? h("img", { alt: "", src: thumb, onError: () => setFailed(true) }) : Array.from(name)[0]),
          h(
            "div",
            null,
            h("div", { className: "dv-title", title: name }, name + " · " + t("stage.voice")),
            h("div", { className: "dv-sub", title: t("stage.currentVoice") + savedVoice }, caption)
          ),
          h("div", { className: "dv-wave", "aria-hidden": true }, [6, 16, 10, 26, 38, 20, 12, 24, 14, 6].map((height, i) => h("i", { key: i, style: { height } })))
        ),
        h(
          "div",
          { className: "dv-body" },
          h(
            "div",
            { className: "dv-links", style: { margin: "0 0 10px" } },
            h("b", null, t("mic.output")),
            button2("mic.title", () => {
              voice.stop();
              warn("");
              showInput(true);
            }, { disabled: !!pending2, "data-action": "input-settings" })
          ),
          recommended && packCard(true),
          h("div", { className: "dv-tabs", role: "group", "aria-label": t("stage.voiceName") }, ["local", "offline", "cloud"].map((key5) => button2("stage." + key5, () => selectSource(key5), { key: key5, disabled: locked, "aria-pressed": source === key5 }, key5))),
          !recommended && (offline || pending2 === "install") && packCard(false),
          offline && note(t("stage.offlineNote")),
          !offline && note(t(profile.remote ? "stage.cloudNote" : "stage.localNote")),
          field("language", h(
            "select",
            {
              "data-field": "language",
              value: profile.language,
              disabled: locked,
              onChange: (e) => change2({ language: e.target.value, choice: "", model: void 0 })
            },
            h("option", { value: "" }, t("stage.follow") + " · " + (services.language() === "zh" ? "普通话" : "English")),
            Object.entries(languages).map(([code, [label2]]) => h("option", { key: code, value: code }, label2))
          )),
          !offline && !ready && h("div", { className: "dv-alert", role: "status" }, t(!voice.tts ? "stage.noHost" : profile.remote ? "stage.noRemote" : "stage.noLocal")),
          ready && h(
            React.Fragment,
            null,
            !offline && field("voiceName", h(
              "select",
              {
                "data-field": "voice",
                disabled: locked,
                value: voice.voices.some((v) => v.voiceURI === profile.choice) ? profile.choice : "",
                onChange: (e) => change2({ choice: e.target.value })
              },
              h("option", { value: "", title: voice.voices[0].name }, t("stage.default") + " · " + shortName(voice.voices[0].name || voice.lang)),
              voice.voices.map((v, i) => h("option", { key: i, value: v.voiceURI, title: v.name }, shortName(v.name || v.lang)))
            )),
            h(
              "div",
              { className: "dv-mixer" },
              range("rate", profile.rate.toFixed(1) + "×", 0.6, 1.6),
              range("volume", Math.round(profile.volume * 100) + "%", 0.1, 1)
            )
          ),
          h(
            "div",
            { className: "dv-links" },
            !offline && voice.tts && !profile.remote && button2("stage.install", () => toggleGuide("install"), { "aria-expanded": guide === "install", disabled: locked }),
            (installed || pack?.broken || users.length > 0) && button2("stage.library", () => toggleGuide("library"), { "aria-expanded": guide === "library", disabled: locked }),
            button2("stage.refresh", () => {
              voice.refresh();
              manage("status");
            }, { disabled: !!pending2 }, "refresh")
          ),
          guide === "library" && (installed || pack?.broken || users.length > 0) && h(
            "div",
            { className: "dv-guide" },
            h("b", null, t("stage.packName")),
            note(using ? t("stage.shared") + using : t("stage.noUsers")),
            users.filter((id) => !skinMeta(id)).map((id) => h("button", {
              key: id,
              type: "button",
              disabled: !!pending2,
              onClick: () => releaseMissing(id)
            }, t("stage.unlink") + " · " + id)),
            pack?.other && note(t("stage.otherProfile")),
            (users.length > 0 || offline) && note(t("stage.inUse")),
            pending2 === "remove" && note(t("stage.removing")),
            (installed || pack?.broken) && h("div", { className: "dv-row" }, button2("stage.removePack", () => manage("remove"), { disabled: blocked || !!pending2 }))
          ),
          guide === "install" && h(
            "div",
            { className: "dv-guide" },
            note(t("stage.installHelp")),
            h("textarea", { rows: 4, readOnly: true, value: prompt, "aria-label": t("stage.install"), onFocus: (e) => e.target.select() }),
            button2("stage.copy", async () => {
              try {
                await navigator.clipboard.writeText(prompt);
                copied("stage.copied");
              } catch {
                copied("stage.manual");
              }
            }),
            copy && note(t(copy))
          ),
          !voice.mic && note(t("stage.noRecognition")),
          error && h("div", { role: "alert", className: "dv-alert" }, t(error))
        ),
        h(
          "div",
          { className: "dv-actions" },
          button2(
            playing ? "stage.stop" : "stage.preview",
            playing ? voice.stop : () => voice.begin("read", languages[voice.lang][1]),
            { disabled: locked || !ready && !playing, className: "dv-play" },
            playing ? "stop" : "preview"
          ),
          button2("stage.cancel", close2, { disabled: locked }),
          button2("stage.apply", save2, { className: "dv-primary", disabled: !!pending2 || (offline || profile.remote) && !ready })
        )
      )
    );
  }

  // src/client/recorded.js
  var sheets = /* @__PURE__ */ new Map();
  function acquireSheet(url, size = 192, expected = 0, output = size) {
    const cacheKey = output + "|" + url;
    let entry = sheets.get(cacheKey);
    if (!entry) {
      const image = new Image();
      entry = { image, refs: 0, bitmap: null };
      sheets.set(cacheKey, entry);
      image.src = url;
      entry.ready = (async () => {
        await image.decode();
        if (!entry.refs) return;
        if (image.naturalWidth !== 15 * size || image.naturalHeight % size || image.naturalHeight < size || image.naturalHeight > 12 * size || expected && image.naturalHeight !== expected * size / 15) throw Error("Invalid animation sheet");
        entry.frames = image.naturalHeight / size * 15;
        let bitmap = image;
        if (window.createImageBitmap && expected !== 15) {
          try {
            bitmap = output < size ? await window.createImageBitmap(image, {
              resizeWidth: output * 15,
              resizeHeight: output * entry.frames / 15,
              resizeQuality: "medium"
            }) : await window.createImageBitmap(image);
          } catch {
          }
        }
        entry.image = null;
        if (!entry.refs) {
          bitmap.close?.();
          return;
        }
        entry.bitmap = bitmap;
      })();
    }
    entry.refs++;
    let released = false;
    return {
      ready: entry.ready,
      get bitmap() {
        return entry.bitmap;
      },
      get frames() {
        return entry.frames;
      },
      release() {
        if (released) return;
        released = true;
        if (--entry.refs) return;
        sheets.delete(cacheKey);
        entry.image?.removeAttribute("src");
        entry.bitmap?.close?.();
        entry.bitmap = null;
      }
    };
  }
  function recordedPlayer(canvas, root, revision, failed, wake, variants2 = {}, size = 192) {
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext("2d");
    const previousFrame = document.createElement("canvas");
    previousFrame.width = previousFrame.height = size;
    const copy = previousFrame.getContext("2d");
    let clip, lease, timeout, previous, elapsed = 0, lastIndex = -1, fade = 0, transition = 0.12, fading = false;
    let spare, expiry, prefetch, lastQuality, lastMain;
    const failures = /* @__PURE__ */ new Map();
    let intro, requested, disposed = false;
    function acquire(key5, kind = "") {
      const name = recordedSheet(key5);
      if (!name) throw Error("Unknown animation");
      const file = kind ? name.replace(".webp", "." + kind + ".webp") : name;
      const url = new URL("recorded/" + file, root);
      url.searchParams.set("v", revision);
      const source = kind === "hd" ? 256 : 192;
      return acquireSheet(url.href, source, kind === "intro" ? 15 : 0, kind === "intro" ? source : Math.min(size, source));
    }
    function evict() {
      clearTimeout(expiry);
      clearTimeout(prefetch);
      prefetch = null;
      spare?.lease.release();
      spare = null;
    }
    function keep(key5, entry) {
      spare = { key: key5, lease: entry };
      expiry = setTimeout(evict, 4e3);
    }
    function load(key5, kind) {
      const active = lease = acquire(key5, kind);
      function reject() {
        if (disposed || lease !== active) return;
        clearTimeout(timeout);
        active.release();
        lease = null;
        if (kind === "hd") return load(key5, "");
        failures.set(key5, Date.now() + 3e4);
        intro?.release();
        intro = null;
        clip = null;
        if (key5 === "Idle:0") failed({ type: "sheet" });
        else wake();
      }
      timeout = setTimeout(reject, 5e3);
      active.ready.then(() => {
        if (lease !== active) return;
        clearTimeout(timeout);
        const started = !!intro?.bitmap && !first && previous === key5;
        intro?.release();
        intro = null;
        if (!started || stalled) wake();
      }, reject);
    }
    let stalled = false, first = false;
    function select(key5, quality, main) {
      intro?.release();
      intro = null;
      stalled = false;
      first = true;
      clearTimeout(prefetch);
      prefetch = null;
      const hit = spare?.key === key5 ? spare.lease : null;
      if (hit) spare = null;
      clearTimeout(timeout);
      if (lease?.bitmap || hit || !main || quality === "eco") evict();
      if (main && quality !== "eco" && lease?.bitmap) keep(clip, lease);
      else lease?.release();
      clip = key5;
      lease = null;
      if (hit) {
        lease = hit;
        if (!hit.bitmap) {
          const retry = () => {
            if (lease !== hit) return;
            clearTimeout(timeout);
            hit.release();
            load(key5, "");
          };
          timeout = setTimeout(retry, 5e3);
          hit.ready.then(() => {
            if (lease !== hit) return;
            clearTimeout(timeout);
            wake();
          }, retry);
        }
        return;
      }
      const kind = size === 256 && variants2.hd?.includes(key5) ? "hd" : "";
      if (!variants2.intro?.includes(key5)) return load(key5, kind);
      const row = intro = acquire(key5, "intro");
      const begin = () => {
        if (intro !== row || lease || disposed) return;
        clearTimeout(timeout);
        if (row.bitmap) wake();
        else {
          row.release();
          intro = null;
        }
        load(key5, kind);
      };
      timeout = setTimeout(begin, 250);
      row.ready.then(begin, begin);
    }
    function predict(key5, quality, main) {
      const next = key5 === "Read:0" ? "Type:0" : key5 === "Type:0" ? "Read:0" : null;
      if (size === 192 && !prefetch && !(failures.get(next) > Date.now()) && main && quality === "high" && next && spare?.key !== next) {
        prefetch = setTimeout(() => {
          evict();
          const predicted = acquire(next);
          keep(next, predicted);
          predicted.ready.catch(() => {
            if (spare?.lease === predicted) evict();
          });
        }, 650);
      }
    }
    return {
      get degraded() {
        return requested !== clip;
      },
      get currentClip() {
        return clip;
      },
      pause: evict,
      frame(key5, dt, { quality, main, restart }) {
        requested = key5;
        if (failures.get(key5) > Date.now()) key5 = "Idle:0";
        const policyChanged = quality !== lastQuality || main !== lastMain;
        if (policyChanged) {
          clearTimeout(prefetch);
          prefetch = null;
          if (!main || quality === "eco") evict();
        }
        if (clip !== key5) select(key5, quality, main);
        const sheet = lease?.bitmap || intro?.bitmap;
        if (!sheet) return null;
        const changed = first || previous !== key5 || restart;
        first = false;
        if (policyChanged || changed) predict(key5, quality, main);
        lastQuality = quality;
        lastMain = main;
        if (previous && changed) {
          copy.clearRect(0, 0, size, size);
          copy.drawImage(canvas, 0, 0);
          const urgent = ["Grab:0", "Wait:0", "Oops:0", "Land:0", "Fall:0", "Rise:0"].includes(key5);
          transition = Math.min(urgent ? 0.05 : 0.12, (lease?.frames || 180) / 300);
          fade = Math.max(0, transition - Math.min(dt || 1 / 60, 1 / 30));
        } else fade = Math.max(0, fade - dt);
        elapsed = changed ? 0 : elapsed + dt * 30;
        if (!lease?.bitmap && elapsed >= 15) {
          elapsed = 15;
          stalled = true;
          return null;
        }
        if (lease?.bitmap) elapsed %= lease.frames;
        const index = Math.floor(elapsed);
        if (!changed && index === lastIndex && !fade && !fading) return;
        previous = key5;
        lastIndex = index;
        fading = fade > 0;
        ctx.clearRect(0, 0, size, size);
        ctx.globalAlpha = 1 - fade / transition;
        const tile = (sheet.width || 2880) / 15;
        ctx.drawImage(sheet, index % 15 * tile, Math.floor(index / 15) * tile, tile, tile, 0, 0, size, size);
        if (fade) {
          ctx.globalCompositeOperation = "lighter";
          ctx.globalAlpha = fade / transition;
          ctx.drawImage(previousFrame, 0, 0);
          ctx.globalCompositeOperation = "source-over";
        }
        ctx.globalAlpha = 1;
        return fade > 0;
      },
      dispose() {
        disposed = true;
        intro?.release();
        intro = null;
        evict();
        clearTimeout(timeout);
        lease?.release();
        lease = null;
      }
    };
  }

  // src/client/rig-motion.js
  var basePose = {
    "idle-calm": "idle-calm",
    "idle-full": "idle-calm",
    "idle-anxious": "thinking",
    "idle-critical": "idle-calm",
    thinking: "thinking",
    "working-calm": "working-calm",
    "working-stressed": "working-stressed",
    executing: "working-calm",
    waiting: "thinking",
    sleeping: "sleeping",
    reading: "reading",
    compacting: "reading",
    grabbed: "idle-calm",
    rising: "idle-calm",
    falling: "idle-calm",
    landing: "idle-calm",
    petted: "idle-calm",
    celebrating: "idle-calm",
    error: "idle-calm"
  };
  function clipFor(clips, pose) {
    return clips[pose] || clips[basePose[pose]] || clips["idle-calm"];
  }
  var rates = { eco: [10, 24, 5], balanced: [15, 30, 10], high: [30, 60, 15] };
  function frameRate(quality, pose, recorded, blending, steadyMs = 0, quiet = false) {
    const index = blending ? 1 : pose === "sleeping" ? 2 : pose.startsWith("idle-") ? 0 : 1;
    if (quiet && quality !== "high" && !blending && steadyMs >= 12e3) {
      if (pose === "idle-calm") return 6;
      if (["working-calm", "reading", "thinking"].includes(pose)) return 10;
    }
    if (quality === "balanced" && !blending && steadyMs >= 12e3) {
      if (pose === "idle-calm") return 10;
      if (!recorded && ["working-calm", "reading", "thinking"].includes(pose)) return 20;
    }
    return Math.min(recorded ? 30 : 60, (rates[quality] || rates.balanced)[index]);
  }
  function recordedSize(size, dpr, quality, hd) {
    if (hd) return 256;
    if (quality === "high") return 192;
    return Math.min(192, Math.max(128, Math.ceil(size * dpr / 32) * 32));
  }
  function resolution(size, quality, dpr) {
    const scale = quality === "high" ? 4 : quality === "eco" ? 1 : 2;
    return Math.max(128, Math.min(size > 256 && quality !== "eco" ? 1024 : 512, Math.ceil(size * Math.max(scale, Math.min(2, dpr)) / 32) * 32));
  }
  function reactionFrames(pose, zone, repeat) {
    const pat = {
      tuft: "scaleY(.9) rotate(3deg)",
      tail: "rotate(-8deg)",
      hands: "translateY(-5%)",
      cheek: "rotate(7deg) scaleX(.96)",
      head: "scaleY(.92)"
    };
    const moves = {
      "idle-full": ["scale(1.035, .97)", "scale(.99,1.02)"],
      "idle-anxious": ["rotate(-3deg)", "rotate(2deg)"],
      "idle-critical": ["translateX(-1.4%)", "translateX(1.4%)"],
      waiting: ["rotate(5deg)", "rotate(3deg)"],
      executing: ["translateY(-2%)", "translateY(0)"],
      compacting: ["scaleX(.91)", "scaleX(1.02)"],
      celebrating: ["translateY(-9%) rotate(5deg)", "translateY(-2%) rotate(-4deg)"],
      error: ["rotate(-5deg) scaleY(.94)", "rotate(3deg) scaleY(.96)"],
      petted: [pat[zone] || pat.head, repeat ? "rotate(-6deg)" : "scaleY(1.025)"],
      grabbed: ["scale(.96,1.06)", "rotate(-4deg)"],
      rising: ["scale(.95,1.06)"],
      falling: ["scale(.94,1.08)"],
      landing: ["scale(1.09,.86)", "scale(.98,1.03)"]
    };
    return moves[pose]?.map((transform) => ({ transform }));
  }

  // src/client/artwork.js
  function heatLines(x) {
    return h("path", {
      className: "dsh-desk-pet__heat-lines",
      transform: "translate(" + x + " 3)",
      d: "M4 16C-1 10 9 9 4 4M10 13C6 8 14 7 9 1",
      stroke: "#ed8466",
      fill: "none",
      strokeWidth: 1.7,
      strokeLinecap: "round",
      shapeRendering: "geometricPrecision"
    });
  }
  function WorkingFx(props) {
    var level = props.level || "calm";
    var pose = props.pose || "";
    if (props.effect === "none") return null;
    if (props.effect) {
      pose = { heart: "petted", surprise: "grabbed" }[props.effect] || "";
      level = { stars: "full", steam: "critical", sweat: "anxious" }[props.effect] || "calm";
    }
    if (pose === "celebrating") level = "calm";
    if (pose === "error") level = "anxious";
    var shapes = [];
    if (pose === "sleeping" || pose === "reading" || pose === "compacting") return null;
    if (pose === "landing") return null;
    if (pose === "rising" || pose === "falling") {
      shapes.push(h("path", {
        key: "air",
        fill: "#89b8ef",
        stroke: "#fff",
        strokeWidth: 0.6,
        transform: pose === "rising" ? "translate(0 100) scale(1 -1)" : void 0,
        d: "M10 12 Q14 38 10 39 Q7 38 10 12 M16 22 Q19 38 16 38 Z M89 5 Q93 30 89 31 Q86 30 89 5 M95 21 Q97 34 94 35 Z"
      }));
    } else if (pose === "petted") {
      shapes.push(h("path", {
        key: "heart",
        className: "dsh-desk-pet__fx-spark",
        d: "M81 23 C67 14 77 8 81 14 C85 8 95 14 81 23",
        fill: "#ff8199",
        stroke: "#fff",
        strokeWidth: 1
      }));
    } else if (pose === "grabbed") {
      shapes.push(
        h(
          "g",
          { key: "grab-1", className: "dsh-desk-pet__fx-spark" },
          h("rect", { x: 10, y: 16, width: 3, height: 8, fill: "#FFE47A" }),
          h("rect", { x: 7.5, y: 18.5, width: 8, height: 3, fill: "#FFE47A" })
        ),
        h(
          "g",
          { key: "grab-2", className: "dsh-desk-pet__fx-spark", style: { animationDelay: "300ms" } },
          h("rect", { x: 86, y: 14, width: 2.5, height: 7, fill: "#8FE3FF" }),
          h("rect", { x: 84, y: 16, width: 7, height: 2.5, fill: "#8FE3FF" })
        ),
        h(
          "g",
          { key: "grab-3", className: "dsh-desk-pet__fx-spark", style: { animationDelay: "600ms" } },
          h("rect", { x: 8, y: 34, width: 3.5, height: 3.5, fill: "#FFE47A" }),
          h("rect", { x: 88, y: 32, width: 3.5, height: 3.5, fill: "#8FE3FF" })
        )
      );
    } else if (pose === "working-stressed") {
      shapes.push(
        h("path", {
          key: "rush",
          d: "M12 10L4 23H11L8 33L22 17H15L20 10Z",
          fill: "#ffd45d",
          stroke: "#aa4526",
          strokeWidth: 1.6,
          strokeLinejoin: "round",
          shapeRendering: "geometricPrecision"
        }),
        h(
          "g",
          { key: "rush-drop", className: "dsh-desk-pet__fx-sweat" },
          h("path", {
            d: "M89 18C87 22 79 30 86 34C96 38 98 30 89 18Z",
            fill: "#6cdaff",
            stroke: "#24547a",
            strokeWidth: 1.4,
            shapeRendering: "geometricPrecision"
          }),
          h("circle", { cx: 87, cy: 30, r: 1.4, fill: "white" })
        )
      );
    } else if (level === "calm" || level === "full") {
      shapes.push(
        h(
          "g",
          { key: "spark-1", className: "dsh-desk-pet__fx-spark" },
          h("rect", { x: 11, y: 14, width: 3, height: 9, fill: "#FFD452" }),
          h("rect", { x: 8, y: 17, width: 9, height: 3, fill: "#FFD452" }),
          h("rect", { x: 11, y: 17, width: 3, height: 3, fill: "#FFF9D6" })
        ),
        h(
          "g",
          { key: "spark-r", className: "dsh-desk-pet__fx-spark", style: { animationDelay: "520ms" } },
          h("rect", { x: 84, y: 18, width: 3, height: 9, fill: "#FFD452" }),
          h("rect", { x: 81, y: 21, width: 9, height: 3, fill: "#FFD452" }),
          h("rect", { x: 84, y: 21, width: 3, height: 3, fill: "#FFF9D6" })
        )
      );
      if (level === "full") {
        shapes.push(
          h(
            "g",
            { key: "spark-2", className: "dsh-desk-pet__fx-spark", style: { animationDelay: "260ms" } },
            h("rect", { x: 82, y: 6, width: 2.5, height: 7.5, fill: "#6ED0FF" }),
            h("rect", { x: 79.5, y: 8.5, width: 7.5, height: 2.5, fill: "#6ED0FF" }),
            h("rect", { x: 82, y: 8.5, width: 2.5, height: 2.5, fill: "#FFFFFF" })
          ),
          h(
            "g",
            { key: "spark-3", className: "dsh-desk-pet__fx-spark", style: { animationDelay: "720ms" } },
            h("rect", { x: 6, y: 31, width: 4, height: 4, fill: "#FFD452" })
          )
        );
      }
    } else if (level === "anxious") {
      shapes.push(
        h(
          "g",
          { key: "sweat-1", className: "dsh-desk-pet__fx-sweat" },
          h("rect", { x: 12, y: 18, width: 3, height: 3, fill: "#5CD3FF", stroke: "#1E3A5F", strokeWidth: 1 }),
          h("rect", { x: 10.5, y: 21, width: 6, height: 6, fill: "#5CD3FF", stroke: "#1E3A5F", strokeWidth: 1 }),
          h("rect", { x: 12, y: 22.5, width: 2, height: 2, fill: "#FFFFFF" })
        ),
        h(
          "g",
          { key: "sweat-2", className: "dsh-desk-pet__fx-sweat", style: { animationDelay: "400ms" } },
          h("rect", { x: 84, y: 24, width: 2.5, height: 2.5, fill: "#5CD3FF", stroke: "#1E3A5F", strokeWidth: 1 }),
          h("rect", { x: 83, y: 26.5, width: 5, height: 5, fill: "#5CD3FF", stroke: "#1E3A5F", strokeWidth: 1 }),
          h("rect", { x: 84, y: 27.5, width: 1.8, height: 1.8, fill: "#FFFFFF" })
        )
      );
    } else {
      shapes.push(
        h(
          "g",
          { key: "steam-1", className: "dsh-desk-pet__fx-steam" },
          heatLines(13),
          h("rect", { x: 14, y: 10, width: 10, height: 6, fill: "#FFFFFF", stroke: "#D9534F", strokeWidth: 1.2 }),
          h("rect", { x: 17, y: 7, width: 6, height: 4, fill: "#FFFFFF" })
        ),
        h(
          "g",
          { key: "steam-2", className: "dsh-desk-pet__fx-steam", style: { animationDelay: "340ms" } },
          heatLines(75),
          h("rect", { x: 75, y: 8, width: 11, height: 6, fill: "#FFF0EC", stroke: "#D9534F", strokeWidth: 1.2 }),
          h("rect", { x: 78, y: 5, width: 6, height: 4, fill: "#FFF0EC" })
        ),
        h(
          "g",
          { key: "heat-1", className: "dsh-desk-pet__fx-spark" },
          h("rect", { x: 7, y: 26, width: 4, height: 4, fill: "#FF6B57" }),
          h("rect", { x: 88, y: 24, width: 4, height: 4, fill: "#FFBE3B" })
        )
      );
    }
    return h(
      "svg",
      {
        className: "dsh-desk-pet__fx",
        "data-pet-fx": level,
        "data-explicit": props.effect || void 0,
        viewBox: "0 0 100 100",
        focusable: "false",
        role: "presentation",
        shapeRendering: "crispEdges",
        style: {
          position: "absolute",
          left: 0,
          top: 0,
          width: "100%",
          height: "100%",
          overflow: "visible",
          pointerEvents: "none",
          zIndex: 5
        }
      },
      shapes
    );
  }
  var LAYER_STYLE = {
    position: "absolute",
    left: 0,
    top: 0,
    display: "block",
    width: "100%",
    height: "100%",
    objectFit: "contain",
    userSelect: "none",
    pointerEvents: "none",
    // Keep 256px 2x-supersampled sprite crisp across 32px–128px.
    imageRendering: "auto"
  };
  var boundary = "0% 41%,16% 41%,22% 31%,22% 4%,70% 4%,70% 24%,83% 41%,100% 41%";
  var characterClip = "polygon(" + boundary + ",100% 100%,0% 100%)";
  var accentClip = "polygon(" + boundary + ",100% 0%,0% 0%)";
  var typingHands = {
    "ai-deepseek": [[206, 424, 20], [244, 431, 25]],
    "ai-grok": [[212, 410, 18], [251, 417, 23]],
    "ai-kimi": [[224, 390, 18], [259, 396, 23]],
    "ai-doubao": [[236, 398, 18], [282, 410, 26]],
    "ai-minimax": [[256, 410, 31], [297, 403, 18]],
    "ai-glm": [[209, 400, 17], [242, 410, 22]],
    "ai-claude": [[213, 389, 17], [245, 395, 23]],
    "ai-chatgpt": [[211, 433, 18], [245, 436, 22]],
    "ai-gemini": [[221, 405, 20], [251, 409, 22]],
    "ai-qwen": [[204, 429, 19], [241, 433, 24]]
  };
  function WhaleArt(props) {
    var pose = props.pose || "idle-calm";
    var level = props.level || "calm";
    var size = props.size;
    var failed = React.useState(null);
    var layers = props.draft?.poses[pose] || layersOf(props.skin, pose, props.literal);
    var broken = failed[0] && failed[0].list === skinState.list ? failed[0].urls : [];
    if (layers && broken.includes(layers.body)) layers = layersOf(props.skin, "idle-calm", true);
    const meta = props.draft || skinMeta(props.skin);
    const actual = Object.keys(meta?.poses || {}).find((key5) => meta.poses[key5] === layers);
    const chibi = isChibiCompanion(meta);
    const companion = !chibi && isStoreCompanion(meta);
    const hasRushArt = chibi && actual === "working-stressed" && layers.fxL && layers.fxL !== meta.poses["working-calm"]?.fxL && !broken.includes(layers.fxL);
    const atDesk = companion && actual && layers.body === meta.poses["working-calm"]?.body;
    const seated = companion && (atDesk || actual === "idle-calm" || actual === "reading");
    const typing = atDesk && (actual.startsWith("working-") || actual === "executing");
    const clip = meta?.motion?.strips?.[actual];
    const effect = store.get().settings.effectOverrides[props.skin]?.[props.event || pose] || props.reactionEffect || meta?.motion?.effects?.[props.event || pose];
    const corners = meta?.motion?.whaleCorners || (meta?.builtin && ["deepseek", "whale", "whale-hoodie"].includes(meta.id) ? ["petted", "celebrating"] : null);
    const separate = corners?.includes(actual);
    const donor = effect === "heart" ? "petted" : effect === "stars" ? "celebrating" : !effect && separate ? actual : null;
    const accent2 = corners?.includes(donor) && meta.poses[donor]?.body;
    const confetti = !effect && actual === "celebrating" && layers?.fxL && !broken.includes(layers.fxL);
    function layerImg(key5, className, src, zIndex) {
      if (!src || broken.includes(src)) return null;
      if (effect && (meta?.motion?.decorations?.[actual]?.includes(key5) || actual === "celebrating" && (key5 === "fxL" || key5 === "fxR"))) return null;
      const strip = clip?.layer === key5;
      const image = h("img", {
        onError: function() {
          failed[1](function(prev) {
            return { list: skinState.list, urls: (prev?.list === skinState.list ? prev.urls : []).concat(src) };
          });
        },
        key: key5,
        className,
        "data-decoration": meta?.motion?.decorations?.[actual]?.includes(key5) ? "true" : void 0,
        src,
        alt: "",
        width: size,
        height: size,
        draggable: false,
        style: { ...LAYER_STYLE, zIndex, ...separate && key5 === "body" ? { clipPath: characterClip } : {}, ...strip ? {
          width: clip.frames * 100 + "%",
          maxWidth: "none",
          objectFit: "fill",
          ...Number.isInteger(props.frame) ? {
            animation: "none",
            transform: "translateX(" + -100 * props.frame / clip.frames + "%)"
          } : { animation: "dsh-strip " + clip.frames / clip.fps + "s steps(" + clip.frames + ",end) infinite" }
        } : {} }
      });
      if (!strip) return image;
      return h("span", {
        key: key5 + src,
        className: "dsh-desk-pet__strip",
        "data-confetti": actual === "celebrating" && (key5 === "fxL" || key5 === "fxR") ? "true" : void 0,
        style: { ...LAYER_STYLE, overflow: "hidden", zIndex }
      }, image);
    }
    if (!layers?.body || broken.includes(layers.body)) {
      return h(PetArt, { level, pose, size, preview: props.preview });
    }
    const sprites = spriteLayers.map(([key5, css3, z]) => layerImg(key5, "dsh-desk-pet__" + css3, layers[key5], z));
    return h(
      "div",
      {
        className: "dsh-desk-pet__sprite-box",
        "data-standing": companion || chibi || void 0,
        "data-chibi": chibi || void 0,
        "data-temper": companion ? meta.motion?.personality : void 0,
        "data-at-desk": atDesk || void 0,
        "data-seated": seated || void 0,
        style: { position: "relative", width: "100%", height: "100%", isolation: "isolate" }
      },
      seated ? [
        h("span", { key: "lap", className: "dsh-companion-lap", style: LAYER_STYLE }, layerImg("base", "", layers.body, 2)),
        h("span", { key: "upper", className: "dsh-companion-upper", style: LAYER_STYLE }, sprites),
        typing && typingHands[meta.id]?.map(([x, y, r], i) => {
          const radius = r / 5.12 + "%";
          const mask = "radial-gradient(ellipse " + radius + " " + radius + " at " + x / 5.12 + "% " + y / 5.12 + "%,black 65%,transparent 100%)";
          return h("span", { key: "hand" + i, className: "dsh-companion-hand", style: {
            ...LAYER_STYLE,
            maskImage: mask,
            WebkitMaskImage: mask
          } }, layerImg("hand" + i, i ? "dsh-tap-right" : "dsh-tap-left", layers.body, 2));
        })
      ] : sprites,
      accent2 && !confetti ? h("img", {
        src: accent2,
        alt: "",
        draggable: false,
        "data-decoration": "true",
        "data-explicit": effect || void 0,
        className: "dsh-desk-pet__accent",
        style: { ...LAYER_STYLE, clipPath: accentClip, zIndex: 5 }
      }) : (
        // Hand-drawn reactions already carry their own heart, sparkle or tears.
        effect ? h(WorkingFx, { effect }) : hasRushArt || meta?.motion?.decorations?.[actual]?.some((key5) => layers[key5]) || (pose === "petted" || pose === "celebrating" || pose === "error") && meta?.poses?.[pose] && !Object.values(meta.poses).some((other) => other !== layers && other.body === layers.body) ? null : h(WorkingFx, { level, pose })
      )
    );
  }
  var PALETTE = {
    calm: { body: "#5FC8A8", deep: "#2F8F76", eye: "#12332B", blush: "#FF9EB5" },
    full: { body: "#9BD05A", deep: "#5F8F2E", eye: "#233312", blush: "#FFA8BE" },
    anxious: { body: "#F0B44E", deep: "#A97722", eye: "#3A2A0C", blush: "#FF9E80" },
    critical: { body: "#EE7E6B", deep: "#A04134", eye: "#3C140F", blush: "#FF8A72" }
  };
  var BODY_PATH = "M50 13 C66 13 81 30 82 51 C83 73 68 87 50 87 C32 87 17 73 18 51 C19 30 34 13 50 13 Z";
  var INNER_PATH = "M50 17 C64 17 77 32 78 51 C79 71 66 83 50 83 C34 83 21 71 22 51 C23 32 36 17 50 17 Z";
  function gelProp(pose) {
    function path2(d, fill, stroke) {
      return h("path", {
        d,
        fill: fill || "none",
        stroke: stroke || "#20395a",
        strokeWidth: 2.4,
        strokeLinejoin: "round",
        strokeLinecap: "round"
      });
    }
    var gold = "#ffca46";
    switch (pose) {
      case "reading":
        return h(
          "g",
          null,
          path2("M50 69 Q40 62 26 64 V83 Q40 81 50 87 Q60 81 74 83 V64 Q60 62 50 69Z", "#ec8260"),
          path2("M50 69 V86 M32 70 L43 72 M57 72 L68 70", null, "#fff5de")
        );
      case "executing":
        return h(
          "g",
          null,
          path2("M29 63 H71 L68 83 H32Z M24 84 H76", "#384968"),
          path2("M40 69 L45 73 L40 77 M51 77 H59", null, "#97ffd2")
        );
      case "compacting":
        return h(
          "g",
          null,
          path2("M29 82 V60 H45 L50 65 H71 V82Z", gold),
          path2("M29 84 L25 69 H75 L71 84Z", "#ffdf82"),
          path2("M44 76 H56")
        );
      case "sleeping":
        return path2("M71 26 H81 L71 36 H81 M79 6 H93 L79 20 H93", null, "#58679d");
      case "petted":
        return path2("M77 32 C49 15 72 4 77 16 C84 4 104 15 77 32Z", "#ff7899", "#ad3659");
      case "celebrating":
        return path2("M21 12 L24 21 L33 24 L24 27 L21 36 L18 27 L9 24 L18 21Z M78 4 L82 16 L94 20 L82 24 L78 36 L74 24 L62 20 L74 16Z", gold, "#b87714");
      case "error":
        return path2("M36 56 Q24 73 35 73 Q45 73 36 56 M64 56 Q53 73 65 73 Q76 73 64 56", "#8adfff", "#3075bd");
      case "thinking":
        return path2("M69 17 C69 4 90 5 86 17 Q85 21 78 24 V27 M78 33 V34", null, "#6653b3");
      case "waiting":
        return path2("M77 8 V24 M77 31 V33", null, "#c07111");
      case "falling":
        return path2("M16 12 V33 M10 22 V36 M84 11 V30 M90 21 V34", null, "#89b8ef");
      case "rising":
        return path2("M16 88 V67 M10 78 V64 M84 89 V70 M90 79 V66", null, "#89b8ef");
      case "grabbed":
        return path2("M16 31 L8 24 M23 24 L19 13 M84 31 L92 24 M77 24 L81 13", null, "#e88423");
      case "working-calm":
      case "working-stressed":
        return h(
          "g",
          null,
          path2("M31 69 H69 L75 84 H25Z", pose === "working-calm" ? "#badeff" : "#ffac8a"),
          path2("M34 75 H66 M38 80 H62")
        );
      default:
        return null;
    }
  }
  function PetArt(props) {
    var level = props.level;
    var size = props.size;
    var gradient = props.preview ? "dsh-desk-pet-preview-" + props.size + "-" + (typeof props.preview === "string" ? props.preview : props.pose || "thumbnail") + "-" : "dsh-desk-pet-";
    var tone = PALETTE[level] || PALETTE.calm;
    var bubbles = level === "critical" ? 4 : level === "anxious" ? 2 : 0;
    var dots = [];
    for (var i = 0; i < bubbles; i++) {
      dots.push(
        h("circle", {
          key: "bubble-" + i,
          className: "dsh-desk-pet__bubble",
          cx: 22 + i * 16,
          cy: 38 - i % 2 * 10,
          r: 1.8 + i % 3 * 0.6,
          fill: "#FFFFFF",
          opacity: 0.5,
          style: { animationDelay: i * 240 + "ms" }
        })
      );
    }
    var pose = props.pose;
    var asleep = pose === "sleeping";
    var pleased = pose === "petted" || pose === "celebrating";
    var happy = pleased || asleep || pose !== "error" && (level === "calm" || level === "full");
    return h(
      "svg",
      {
        viewBox: "0 0 100 100",
        width: size,
        height: size,
        focusable: "false",
        role: "presentation",
        style: { display: "block", overflow: "visible" }
      },
      h(
        "defs",
        { key: "defs" },
        // Vertical transparency: the crown is see-through, the base is solid.
        h(
          "linearGradient",
          { id: gradient + "body", x1: "0", y1: "0", x2: "0", y2: "1" },
          h("stop", { offset: "0%", stopColor: tone.body, stopOpacity: 0.34 }),
          h("stop", { offset: "42%", stopColor: tone.body, stopOpacity: 0.62 }),
          h("stop", { offset: "78%", stopColor: tone.body, stopOpacity: 0.88 }),
          h("stop", { offset: "100%", stopColor: tone.body, stopOpacity: 1 })
        ),
        h(
          "radialGradient",
          { id: gradient + "sheen", cx: "34%", cy: "24%", r: "72%" },
          h("stop", { offset: "0%", stopColor: "#FFFFFF", stopOpacity: 0.5 }),
          h("stop", { offset: "45%", stopColor: "#FFFFFF", stopOpacity: 0.06 }),
          h("stop", { offset: "100%", stopColor: "#000000", stopOpacity: 0.1 })
        ),
        h(
          "linearGradient",
          { id: gradient + "base", x1: "0", y1: "0", x2: "0", y2: "1" },
          h("stop", { offset: "0%", stopColor: tone.deep, stopOpacity: 0 }),
          h("stop", { offset: "100%", stopColor: tone.deep, stopOpacity: 0.34 })
        )
      ),
      // Contact shadow: grounds the blob on whatever it stands on.
      !["grabbed", "rising", "falling"].includes(pose) && h("ellipse", { className: "dsh-desk-pet__shadow", cx: 50, cy: 90, rx: 24, ry: 3.2, fill: "#000000", opacity: 0.14 }),
      h("path", {
        className: "dsh-desk-pet__blob",
        d: BODY_PATH,
        fill: "url(#" + gradient + "body)"
      }),
      // A darker base so the bottom reads heavier, matching the opacity ramp.
      h("path", { d: BODY_PATH, fill: "url(#" + gradient + "base)" }),
      h("path", { d: BODY_PATH, fill: "url(#" + gradient + "sheen)" }),
      h("path", {
        d: INNER_PATH,
        fill: "none",
        stroke: "#FFFFFF",
        strokeOpacity: 0.4,
        strokeWidth: 1.6
      }),
      dots,
      // Highlight across the crown, the classic gel tell.
      h("ellipse", {
        className: "dsh-desk-pet__gloss",
        cx: 35,
        cy: 30,
        rx: 9,
        ry: 5.5,
        fill: "#FFFFFF",
        opacity: 0.35,
        transform: "rotate(-18 35 30)"
      }),
      // Blush.
      h("ellipse", { cx: 30, cy: 61, rx: 6.4, ry: 3.6, fill: tone.blush, opacity: 0.5 }),
      h("ellipse", { cx: 70, cy: 61, rx: 6.4, ry: 3.6, fill: tone.blush, opacity: 0.5 }),
      asleep || pleased ? h("path", {
        d: asleep ? "M32 51 Q39 56 46 51 M54 51 Q61 56 68 51" : "M32 52 Q39 41 46 52 M54 52 Q61 41 68 52",
        stroke: tone.eye,
        strokeWidth: 3,
        fill: "none",
        strokeLinecap: "round"
      }) : h(
        "g",
        { key: "face", className: "dsh-desk-pet__face" },
        h("ellipse", { cx: 39, cy: 50, rx: 6.2, ry: 7, fill: tone.eye }),
        h("ellipse", { cx: 61, cy: 50, rx: 6.2, ry: 7, fill: tone.eye }),
        h("circle", { cx: 36.8, cy: 47, r: 2.2, fill: "#FFFFFF", opacity: 0.95 }),
        h("circle", { cx: 58.8, cy: 47, r: 2.2, fill: "#FFFFFF", opacity: 0.95 }),
        h("circle", { cx: 41.4, cy: 53.4, r: 1, fill: "#FFFFFF", opacity: 0.6 }),
        h("circle", { cx: 63.4, cy: 53.4, r: 1, fill: "#FFFFFF", opacity: 0.6 })
      ),
      happy ? h("path", {
        d: "M43.5 64 Q50 70.5 56.5 64",
        stroke: tone.eye,
        strokeWidth: 2.4,
        strokeLinecap: "round",
        fill: "none"
      }) : level === "anxious" ? h("path", {
        d: "M44 65 Q47 62.5 50 65 Q53 67.5 56 65",
        stroke: tone.eye,
        strokeWidth: 2,
        strokeLinecap: "round",
        fill: "none"
      }) : h("path", {
        d: "M44.5 66 Q50 62.5 55.5 66",
        stroke: tone.eye,
        strokeWidth: 2.2,
        strokeLinecap: "round",
        fill: "none"
      }),
      gelProp(pose),
      level === "critical" ? h("path", { d: "M70 30 q4 6 0 8 q-4 -2 0 -8 Z", fill: "#BFE8FF", opacity: 0.85 }) : null
    );
  }

  // src/client/rig-art.js
  var bundledBytes = /* @__PURE__ */ new Map();
  function modelBytes(url, signal, shared) {
    async function read2(signal2) {
      const response = await fetch(url, { signal: signal2, redirect: "error", mode: "same-origin" });
      if (!response.ok) throw Error("Model unavailable");
      return response.arrayBuffer();
    }
    if (!shared) return read2(signal);
    const key5 = url.href;
    let item = bundledBytes.get(key5);
    if (!item) {
      const controller = new AbortController();
      item = { controller, refs: 0 };
      bundledBytes.set(key5, item);
      item.ready = read2(controller.signal).catch((error) => {
        if (bundledBytes.get(key5) === item) bundledBytes.delete(key5);
        throw error;
      });
    }
    clearTimeout(item.timer);
    item.refs++;
    signal.addEventListener("abort", () => {
      if (--item.refs) return;
      item.timer = setTimeout(() => {
        if (bundledBytes.get(key5) !== item) return;
        bundledBytes.delete(key5);
        item.controller.abort();
      }, 500);
    }, { once: true });
    return item.ready;
  }
  function mountRig(canvas, meta, current, base = routeBase()) {
    const rig = meta.rig;
    const abort = new AbortController();
    const { signal } = abort;
    let player, raf, timer, last = 0, disposed = false, started = false;
    let steadySince = 0, nextFrame = 0, lastClip, lastPose, lastPat, lastReplay, shown = false, deadline;
    let tilt, offset, grace, expiry, problem;
    let gazeX = 0, gazeY = 0, nextGlance = 0, glanceUntil = 0, look = 0;
    let moodUntil = 0, mood = "";
    function report(mode, reason) {
      if (canvas.dataset.mode === mode && problem === reason) return;
      problem = reason;
      canvas.dataset.mode = mode;
      current.current.status?.(mode, reason);
    }
    function show(live) {
      if (shown === live && canvas.style.opacity) return;
      shown = live;
      canvas.style.opacity = live ? "1" : "0";
      if (canvas.previousElementSibling) canvas.previousElementSibling.style.visibility = live ? "hidden" : "visible";
    }
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    function stopClock() {
      clearTimeout(timer);
      cancelAnimationFrame(raf);
    }
    function dispose() {
      if (disposed) return;
      disposed = true;
      clearTimeout(deadline);
      clearTimeout(grace);
      abort.abort();
      stopClock();
      document.removeEventListener("visibilitychange", schedule);
      reduced?.removeEventListener?.("change", schedule);
      canvas.removeEventListener("webglcontextlost", failed);
      show(false);
      player?.dispose();
      if (rig.recorded && !canvas.isConnected) canvas.width = canvas.height = 0;
      if (!rig.recorded && player && !canvas.isConnected) {
        const gl = canvas.getContext("webgl2") || canvas.getContext("webgl");
        gl?.getExtension("WEBGL_lose_context")?.loseContext();
      }
    }
    function failed(event) {
      if (disposed) return;
      event?.preventDefault?.();
      current.current.failed?.(event?.type === "webglcontextlost" ? "context" : event?.type === "sheet" ? "sheet" : "fallback");
      canvas.dataset.state = "poster";
      dispose();
    }
    function releaseSheet() {
      if (rig.recorded && player) {
        player.dispose();
        player = null;
        started = false;
      }
    }
    function schedule() {
      stopClock();
      last = 0;
      nextFrame = 0;
      steadySince = 0;
      clearTimeout(grace);
      if (disposed) return;
      if (document.hidden || reduced?.matches || !current.current.animated) {
        expiry = 0;
        show(false);
        releaseSheet();
        report("static");
        return;
      }
      if (current.current.suspended) {
        player?.pause?.();
        if (rig.recorded && player) {
          expiry || (expiry = performance.now() + 1500);
          grace = setTimeout(releaseSheet, Math.max(0, expiry - performance.now()));
        }
        return;
      }
      expiry = 0;
      if (current.current.frozen && shown) return;
      if (!started) {
        started = true;
        report("loading");
        deadline = setTimeout(failed, 15e3);
        init().then(() => clearTimeout(deadline), () => {
          if (!disposed) failed();
        });
      }
      if (!player) return;
      raf = requestAnimationFrame(tick);
    }
    function tick(now2) {
      if (disposed) return;
      const pose = current.current.pose;
      const clip = clipFor(rig.clips, pose);
      const pat = pose === "petted" ? current.current.reaction : null;
      const replay = current.current.replay;
      const restart = lastPose === pose && (!!pat && pat !== lastPat || replay !== lastReplay);
      const changed = restart || clip !== lastClip || pose !== lastPose;
      if (changed || now2 >= nextFrame - 1) {
        try {
          const { quality, attentive, gaze, autonomous } = current.current;
          const dt = last ? Math.min(0.25, (now2 - last) / 1e3) : 0;
          const target = attentive && pose === "idle-calm" ? gaze?.current : null;
          if (!nextGlance) nextGlance = now2 + 12e3 + Math.random() * 12e3;
          if (now2 >= nextGlance) {
            look = Math.random() > 0.5 ? 0.6 : -0.6;
            glanceUntil = now2 + 1200 + Math.random() * 900;
            nextGlance = now2 + 18e3 + Math.random() * 18e3;
          }
          if (changed && ["error", "celebrating"].includes(lastPose)) {
            mood = lastPose;
            moodUntil = now2 + 2300;
          }
          const idle = pose === "idle-calm";
          const residual = idle && now2 < moodUntil ? (mood === "error" ? 0.45 : -0.35) * (moodUntil - now2) / 2300 : 0;
          const glance = autonomous && idle && !target && now2 < glanceUntil;
          const ease = 1 - Math.exp(-dt * 7);
          gazeX += ((target?.x ?? (glance ? look : 0)) - gazeX) * ease;
          gazeY += ((target?.y ?? (["reading", "working-calm", "executing"].includes(pose) ? 0.5 : residual)) - gazeY) * ease;
          const { stage, voice } = current.current;
          const beat = voice?.current;
          const since = beat ? (now2 - beat.at) * beat.rate : -1;
          const opening = since >= 0 ? Math.max(0.42, 1 - since / 650) * (0.22 + 0.78 * Math.pow(Math.cos(since / 76), 2)) : 0;
          const blending = player.frame(clip, dt, { stage, opening, x: gazeX, y: gazeY, pose, quality, restart, main: current.current.main, zone: pat?.zone });
          if (rig.recorded && blending === null) return;
          lastPat = pat;
          lastReplay = replay;
          if (!steadySince || changed || blending || glance || target && (Math.abs(target.x - gazeX) > 0.03 || Math.abs(target.y - gazeY) > 0.03)) steadySince = now2;
          const fps = frameRate(
            quality,
            pose,
            rig.recorded,
            blending === true,
            current.current.main ? now2 - steadySince : 0,
            !!current.current.lastInput && now2 - current.current.lastInput.current >= 3e4
          );
          if (rig.recorded) {
            if (canvas.dataset.clip !== player.currentClip) canvas.dataset.clip = player.currentClip;
            const x = Math.round(gazeX * 200), y = Math.round(gazeY * 90);
            if (tilt !== x || offset !== y) {
              tilt = x;
              offset = y;
              canvas.style.transform = "rotate(" + x / 100 + "deg) translateY(" + y / 100 + "%)";
            }
          }
          const interval = 1e3 / fps;
          nextFrame = (changed || now2 - nextFrame >= interval ? now2 : nextFrame) + interval;
          lastPose = pose;
          lastClip = clip;
          last = now2;
          if (blending !== null) {
            if (canvas.dataset.state !== "ready") canvas.dataset.state = "ready";
            show(true);
            if (current.current.frozen) return;
            report(rig.recorded ? "recorded" : rig.type, player.degraded ? "sheet" : void 0);
          }
        } catch {
          failed();
          return;
        }
      }
      const delay = nextFrame - performance.now() - 12;
      if (delay > 10) timer = setTimeout(() => {
        raf = requestAnimationFrame(tick);
      }, delay);
      else raf = requestAnimationFrame(tick);
    }
    async function init() {
      if (!["live2d", "glb"].includes(rig.type)) throw Error("Unknown renderer");
      const root = new URL(base + "/", location.origin);
      if (root.origin !== location.origin) throw Error("Unexpected mount");
      if (meta.id === "deepseek-live2d" && rig.recorded) {
        player = recordedPlayer(canvas, root, meta.revision, failed, schedule, rig.sheets, canvas.width);
        return;
      }
      const module = import(new URL("runtime/" + rig.type + ".mjs", root).href);
      const files = /* @__PURE__ */ new Map();
      const queue = rig.files.slice();
      async function worker() {
        while (queue.length && !disposed) {
          const file = queue.shift();
          const url = new URL("model/" + meta.id + "/" + file, root);
          url.searchParams.set("v", meta.revision);
          files.set(file, await modelBytes(url, signal, meta.builtin && meta.id === "deepseek-live2d"));
        }
      }
      const [runtime] = await Promise.all([module, ...Array.from({ length: Math.min(4, queue.length) }, worker)]);
      if (disposed) return;
      player = await runtime.create(canvas, rig, files);
      if (disposed) {
        player.dispose();
        return;
      }
      schedule();
    }
    show(false);
    canvas.dataset.state = "loading";
    canvas.addEventListener("webglcontextlost", failed);
    document.addEventListener("visibilitychange", schedule);
    reduced?.addEventListener?.("change", schedule);
    schedule();
    return { schedule, dispose };
  }
  var marks = { waiting: "?", executing: "›_", compacting: "⇥⇤", celebrating: "✦", error: "!", "idle-full": "♪" };
  function RigEffects({ event, level, effect }) {
    const mark = !effect && marks[event];
    return h(
      "div",
      { style: { position: "absolute", inset: 0, pointerEvents: "none" } },
      h(WorkingFx, { pose: event, level, effect }),
      mark && h(
        "svg",
        { viewBox: "0 0 100 100", style: { position: "absolute", inset: 0, width: "100%", height: "100%" } },
        h("text", {
          x: 85,
          y: 22,
          textAnchor: "middle",
          fill: event === "error" ? "#dc4860" : "#4065ba",
          stroke: "#fff",
          strokeWidth: 3,
          paintOrder: "stroke",
          fontSize: 16,
          fontWeight: 900
        }, mark)
      )
    );
  }
  function RigArt(props) {
    const { meta, pose, event = pose, size = 128, quality = "balanced", animated, main, reaction } = props;
    const ref = React.useRef(null), owner2 = React.useRef(null), current = React.useRef();
    const shell = React.useRef(null), gesture = React.useRef(null);
    const [fallback, setFallback] = React.useState(null);
    const [retry, setRetry] = React.useState(0);
    const [paused, setPaused] = React.useState(() => !!window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches);
    const local = meta.builtin && ["deepseek-live2d", "deepseek-3d"].includes(meta.id);
    const forced = local && meta.rig.type === "live2d" && props.recordedOnly && !meta.rig.recorded;
    const recorded = !!(forced || meta.rig.recorded || fallback?.mode === "recorded");
    const layers = fallback?.mode === "layers";
    const dpr = window.devicePixelRatio || 1;
    const hd = recorded && main && quality === "high" && size * dpr > 192 && meta.rig.sheets?.hd?.length;
    const target = recorded ? recordedSize(size, dpr, quality, hd) : resolution(size, quality, dpr);
    const [stable, setStable] = React.useState(target);
    React.useEffect(() => {
      if (recorded || stable === target) return;
      const timer = setTimeout(() => setStable(target), 160);
      return () => clearTimeout(timer);
    }, [target, recorded, stable]);
    const pixels = recorded ? target : stable;
    const active = animated && !paused;
    const [dormant, setDormant] = React.useState(false);
    const warm = main && local && meta.rig.type === "live2d" && !recorded && quality !== "eco";
    React.useEffect(() => {
      if (layers || fallback?.mode === "poster") return;
      let timer;
      const sync3 = () => {
        clearTimeout(timer);
        if (!document.hidden && !props.suspended) setDormant(false);
        else timer = setTimeout(() => {
          if (document.hidden || props.suspended) setDormant(true);
        }, warm ? 6e4 : 15e3);
      };
      document.addEventListener("visibilitychange", sync3);
      sync3();
      return () => {
        clearTimeout(timer);
        document.removeEventListener("visibilitychange", sync3);
      };
    }, [recorded, layers, fallback?.mode, warm, props.suspended]);
    const retired = dormant || !recorded && !active;
    const status2 = (mode, reason) => {
      if (main) store.put({ rigStatus: { id: meta.id, mode, reason: reason || fallback?.reason || (meta.rig.recorded && mode === "recorded" ? "missing" : null) } });
    };
    const isolated = fallback?.reason === "sheet" && fallback.pose !== pose;
    React.useEffect(() => {
      if (isolated) setFallback(null);
    }, [isolated]);
    current.current = { ...props, status: status2, failed: (reason) => {
      const mode = !local ? "poster" : meta.rig.type === "live2d" && !recorded ? "recorded" : "layers";
      setFallback({ mode, reason, pose });
    } };
    React.useEffect(() => {
      const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)");
      const update = () => setPaused(!!reduced?.matches);
      update();
      reduced?.addEventListener?.("change", update);
      return () => reduced?.removeEventListener?.("change", update);
    }, []);
    React.useEffect(() => {
      if (!["context", "sheet"].includes(fallback?.reason) || retry || !active || props.suspended) return;
      const timer = setTimeout(() => {
        setRetry(1);
        setFallback(null);
      }, fallback.reason === "sheet" ? 3e4 : 2e3);
      return () => clearTimeout(timer);
    }, [fallback, retry, active, props.suspended]);
    React.useEffect(() => {
      if (layers || fallback?.mode === "poster") {
        status2(active ? fallback.mode : "static");
        return;
      }
      if (retired) {
        status2("static");
        return;
      }
      const instance = mountRig(ref.current, { ...meta, rig: { ...meta.rig, recorded } }, current);
      owner2.current = instance;
      return () => {
        owner2.current = null;
        instance.dispose();
      };
    }, [meta.id, meta.revision, recorded, pixels, fallback, retry, retired, layers && active]);
    React.useEffect(() => owner2.current?.schedule(), [animated, props.suspended, pose, quality, props.frozen, props.replay, pose === "petted" ? reaction : null]);
    React.useEffect(() => {
      if (!active || !shell.current?.animate || fallback?.mode === "poster" || layers) return;
      const moves = reactionFrames(event, reaction?.zone, reaction?.repeat);
      if (!moves) return;
      const animation = shell.current.animate([{ transform: "none" }, ...moves, { transform: "none" }], {
        duration: event === "landing" ? 260 : event === "celebrating" ? 650 : 480,
        easing: "ease-in-out",
        iterations: event === "celebrating" || event === "idle-critical" || reaction?.repeat && event === "petted" ? 2 : 1
      });
      gesture.current = animation;
      return () => {
        animation.cancel();
        gesture.current = null;
      };
    }, [event, active, layers, props.replay, event === "petted" ? reaction : null]);
    React.useEffect(() => {
      const motion = gesture.current;
      if (!motion) return;
      if (props.frozen || props.suspended) motion.pause();
      else if (motion.playState === "paused") motion.play();
    }, [props.frozen, props.suspended, event, props.replay, active, layers]);
    const style = { position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" };
    if (layers && active) return h(WhaleArt, { skin: "deepseek", pose, event, size, level: props.level, reactionEffect: props.effect });
    return h(
      "div",
      { ref: shell, "data-pet-paused": props.frozen ? "true" : void 0, style: { position: "relative", width: "100%", height: "100%", transformOrigin: "50% 88%" }, "data-rig": meta.rig.type },
      h("img", { src: meta.thumbUrl, alt: "", draggable: false, style }),
      !retired && !layers && fallback?.mode !== "poster" && h("canvas", {
        ref,
        key: [meta.id, meta.revision, recorded, pixels, retry].join("/"),
        width: pixels,
        height: pixels,
        style: { ...style, opacity: 0, transformOrigin: "50% 88%" },
        "aria-hidden": true
      }),
      active && !props.suspended && fallback?.mode !== "poster" && props.decorations && h(RigEffects, { event, level: props.level, effect: props.effect })
    );
  }

  // src/client/notifications.js
  function clipSummary(raw, maxLen) {
    if (typeof raw !== "string" || !raw.trim()) return "";
    var lines = raw.replace(/\r\n/g, "\n").split("\n");
    var kept = [];
    var inFence = false;
    for (var i = 0; i < lines.length; i++) {
      var line = lines[i].trim();
      if (line.indexOf("```") === 0 || line.indexOf("~~~") === 0) {
        inFence = !inFence;
        continue;
      }
      if (inFence || !line) continue;
      if (/^\|[\s:|-]+\|$/.test(line)) continue;
      line = line.replace(/^#{1,6}\s+/, "").replace(/^[-*+]\s+/, "").replace(/^\d+\.\s+/, "").replace(/!\[([^\]]*)\]\([^)]+\)/g, "$1").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/(\*\*|~~|\x60)(.+?)\1/g, "$2").replace(/(^|\s)(_{1,2}|\*)(\S.*?)(?:\2)(?=$|[\s.,!?。，！？])/g, "$1$3").replace(/\|/g, " ").replace(/\s+/g, " ").trim();
      if (line) kept.push(line);
    }
    var text = kept.join(" ").trim();
    if (!text) return "";
    var limit = maxLen || 110;
    return text.length > limit && [...text].length > limit ? [...text].slice(0, limit - 1).join("").trim() + "…" : text;
  }
  function sessionTitleOf(sessionId) {
    if (!sessionId || !services.sessions || !services.sessions.list || typeof services.sessions.list.getSnapshot !== "function") {
      return "";
    }
    try {
      var snap = services.sessions.list.getSnapshot();
      var row = snap && snap.byId ? snap.byId[sessionId] : null;
      var title = row && typeof row.title === "string" ? row.title.trim() : "";
      return title;
    } catch (error) {
      return "";
    }
  }
  function isPageFocusedAndVisible() {
    try {
      var doc = window.document;
      if (!doc) return false;
      if (doc.hidden === true || doc.visibilityState === "hidden") return false;
      if (typeof doc.hasFocus === "function") return doc.hasFocus();
      return true;
    } catch (error) {
      return false;
    }
  }
  function notificationAccess() {
    const permission = window.Notification?.permission;
    if (!window.Notification) return { label: "prefs.noNotify", hint: "notify.testUnsupported" };
    if (permission === "denied") return { label: "prefs.notifyDenied", hint: "notify.testDenied" };
    if (permission === "default") return { label: "prefs.notifyDefault", hint: "notify.permission" };
    return { label: "prefs.notifyGranted" };
  }
  function requestNotificationPermission() {
    try {
      var N = window.Notification;
      if (!N || typeof N.requestPermission !== "function") return;
      if (N.permission === "default") {
        return Promise.resolve(N.requestPermission()).catch(function() {
        });
      }
    } catch (error) {
    }
  }
  function focusAndOpenSession(sessionId) {
    if (sessionId && services.workspace && typeof services.workspace.openSession === "function") {
      try {
        services.workspace.openSession(sessionId);
      } catch (error) {
      }
    }
    try {
      if (typeof window.focus === "function") window.focus();
    } catch (error) {
    }
    try {
      if (typeof window.fetch === "function") {
        window.fetch(routeBase() + "/reveal", { method: "POST" }).catch(function() {
        });
      }
    } catch (error) {
    }
  }
  var liveToasts = /* @__PURE__ */ new Set();
  var slimeIcon = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64"><ellipse cx="32" cy="32" rx="28" ry="30" fill="#5FC8A8"/><g fill="#12332B"><circle cx="22" cy="31" r="5"/><circle cx="42" cy="31" r="5"/></g><path d="M26 42Q32 48 38 42" stroke="#12332B" stroke-width="3" fill="none"/><ellipse cx="21" cy="14" rx="6" ry="4" fill="white" opacity=".65"/></svg>'
  );
  function showSystemNotification(title, body, sessionId, onResult) {
    var report = typeof onResult === "function" ? onResult : function() {
    };
    try {
      let done = function(code) {
        if (timer !== null) window.clearTimeout(timer);
        timer = null;
        report(code);
      };
      var N = window.Notification;
      if (!N) return report("unsupported");
      if (N.permission === "denied") return report("denied");
      if (N.permission === "default") {
        if (!onResult || typeof N.requestPermission !== "function") return report("denied");
        Promise.resolve(N.requestPermission()).then(function(perm) {
          if (perm === "granted" && N.permission === "granted") showSystemNotification(title, body, sessionId, report);
          else report("denied");
        }).catch(function() {
          report("denied");
        });
        return;
      }
      const id = boundPet(sessionId) || store.get().settings.skin;
      const meta = skinMeta(id);
      const name = companionName(id);
      const icon2 = meta?.thumbUrl || meta?.poses?.["idle-calm"]?.body;
      const heading2 = title === name ? title : name + " · " + title;
      const options = { body };
      if (icon2 && /^\/(?!\/)/.test(icon2)) options.icon = icon2;
      else if (meta?.kind === "slime") options.icon = slimeIcon;
      var toast = new N(heading2, options);
      liveToasts.add(toast);
      var timer = null;
      toast.onshow = function() {
        done("ok");
      };
      toast.onclick = function() {
        liveToasts.delete(toast);
        done("ok");
        try {
          toast.close();
        } catch (error) {
        }
        focusAndOpenSession(sessionId);
      };
      toast.onclose = function() {
        liveToasts.delete(toast);
        if (timer !== null) done("timeout");
      };
      toast.onerror = function() {
        liveToasts.delete(toast);
        done("onerror");
      };
      if (typeof window.setTimeout === "function") {
        timer = window.setTimeout(function() {
          timer = null;
          liveToasts.delete(toast);
          report("timeout");
        }, 6e3);
      }
    } catch (error) {
      report("error:" + String(error && error.message || error));
    }
  }
  function sendTestNotification(t, setStatus) {
    store.put({ notifyError: null });
    setStatus(t("notify.pending"));
    showSystemNotification(
      t("notify.testTitle"),
      t("notify.testBody"),
      null,
      function(code) {
        if (typeof setStatus !== "function") return;
        if (code === "ok") setStatus(t("notify.testSent"));
        else if (code === "denied") setStatus(t("notify.testDenied"));
        else if (code === "timeout") setStatus(t("notify.timeout"));
        else if (code === "unsupported") setStatus(t("notify.testUnsupported"));
        else setStatus(t("notify.testError") + " (" + code + ")");
      }
    );
  }
  var notifyFromSession = null;
  function observeCompletions(sessions) {
    var list = sessions && sessions.list;
    if (!list || typeof list.subscribe !== "function" || typeof list.getSnapshot !== "function") return;
    var running = /* @__PURE__ */ new Set();
    function sync3() {
      var snap = list.getSnapshot();
      if (!snap || !snap.byId || snap.phase === "pending") return;
      var next = /* @__PURE__ */ new Set();
      var ids = snap.ids || Object.keys(snap.byId);
      for (var i = 0; i < ids.length; i++) {
        var id = ids[i];
        var row = snap.byId[id];
        if (!row || row.origin === "subagent" || row.delegationDepth > 0) continue;
        if (row.running) next.add(id);
        else if (row.running === false && running.has(id) && notifyFromSession) {
          running.delete(id);
          notifyFromSession(id);
        }
      }
      running = next;
    }
    sync3();
    return list.subscribe(sync3);
  }
  function completedTurn(id, source = sessionEvents(id)) {
    var snap = source && typeof source.getSnapshot === "function" && source.getSnapshot();
    var entries = snap && snap.entries;
    var kind = null;
    var turn;
    var summary = "";
    for (var i = entries ? entries.length - 1 : -1; i >= 0; i--) {
      var ev = entries[i].event || entries[i];
      if (ev.type === "turn/start" || ev.type === "user/message") break;
      if (ev.type === "turn/end") {
        if (kind) break;
        turn = ev.data && ev.data.turn;
        kind = ev.data && ev.data.reason && ev.data.reason.kind;
        if (kind !== "completed" && kind !== "error" && kind !== "max-tokens") return null;
      }
      if (ev.type === "assistant/message") {
        var content = ev.data && ev.data.message && ev.data.message.content;
        summary = replyText(content);
        if (summary) break;
      }
    }
    return kind ? { sessionId: id, turn, kind, summary } : null;
  }
  function startNotifyPoller(t) {
    if (typeof window.fetch !== "function" || typeof window.setInterval !== "function") {
      return function() {
      };
    }
    var stopped = false;
    var cursor = null;
    var delay = 1500;
    var leader = false;
    var channel, election, relinquish;
    var fallback = false;
    var handledLocally = /* @__PURE__ */ new Map();
    function connection2(offline) {
      fallback = offline;
      const next = offline ? Math.min(3e4, delay * 2) : 1500;
      if (delay !== next) {
        delay = next;
        if (timerId !== null) {
          window.clearInterval(timerId);
          timerId = window.setInterval(poll, delay);
        }
      }
      store.put({ notifyOffline: offline });
    }
    notifyFromSession = function(id) {
      if (stopped || !enabled || !leader || !fallback) return;
      var event;
      try {
        event = completedTurn(id);
      } catch (error) {
        return;
      }
      if (!event) return;
      handledLocally.set(id, { turn: event.turn, at: Date.now() });
      if (handledLocally.size > 20) handledLocally.delete(handledLocally.keys().next().value);
      handleEvent(event);
    };
    var generation = 0;
    var inFlight = false;
    var enabled = store.get().settings.notifyOnComplete;
    var unsubscribe = store.subscribe(function() {
      var next = store.get().settings.notifyOnComplete;
      if (next === enabled) return;
      enabled = next;
      connection2(false);
      cursor = null;
      handledLocally.clear();
      syncTimer();
    });
    function handleEvent(ev) {
      if (!ev || typeof ev !== "object") return;
      var settings = store.get().settings;
      if (!settings || settings.notifyOnComplete === false) return;
      var sameActiveSession = ev.sessionId && store.get().sessionId === ev.sessionId;
      if (!settings.notifyWhenFocused && isPageFocusedAndVisible() && sameActiveSession) {
        return;
      }
      var title = sessionTitleOf(ev.sessionId) || t("notify.defaultTitle");
      var summary = clipSummary(ev.summary, 110);
      var fallbackBody = ev.kind === "error" ? t("notify.errorBody") : ev.kind === "max-tokens" ? t("notify.truncatedBody") : t("notify.doneBody");
      if (window.Notification && window.Notification.permission === "default") {
        store.put({ notifyError: t("notify.permission") });
        return;
      }
      showSystemNotification(title, summary || fallbackBody, ev.sessionId || null, function(code) {
        if (stopped) return;
        var key5 = code === "denied" ? "testDenied" : code === "unsupported" ? "testUnsupported" : code === "timeout" ? "timeout" : "testError";
        store.put({ notifyError: code === "ok" ? null : t("notify." + key5) });
      });
    }
    function poll() {
      if (stopped || !leader || inFlight) return;
      var settings = store.get().settings;
      if (!settings || settings.notifyOnComplete === false) return;
      inFlight = true;
      var requestGeneration = generation;
      var url = routeBase() + "/notify" + (cursor === null ? "" : "?since=" + encodeURIComponent(String(cursor)));
      var options = { headers: { accept: "application/json" }, cache: "no-store" };
      if (window.AbortSignal && window.AbortSignal.timeout) options.signal = window.AbortSignal.timeout(6e3);
      window.fetch(url, options).then(function(resp) {
        if (!resp.ok) return null;
        return resp.json();
      }).then(function(data) {
        if (stopped || requestGeneration !== generation) return;
        if (!data || data.ready === false || !Number.isFinite(data.seq) || !Array.isArray(data.events)) return connection2(true);
        connection2(false);
        var firstSync = cursor === null;
        cursor = data.seq;
        channel?.postMessage({ cursor });
        if (firstSync) return;
        for (var i = 0; i < data.events.length; i++) {
          var ev = data.events[i];
          var local = ev && handledLocally.get(ev.sessionId);
          if (local && (local.turn != null && ev.turn != null ? local.turn === ev.turn : Math.abs((ev.at || Date.now()) - local.at) < 5e3)) {
            handledLocally.delete(ev.sessionId);
            continue;
          }
          handleEvent(ev);
        }
      }).catch(function() {
        if (!stopped && requestGeneration === generation) connection2(true);
      }).then(function() {
        if (requestGeneration === generation) inFlight = false;
      });
    }
    var timerId = null;
    function start() {
      leader = true;
      timerId = window.setInterval(poll, delay);
      poll();
    }
    function leave() {
      leader = false;
      generation++;
      inFlight = false;
      if (timerId !== null) window.clearInterval?.(timerId);
      timerId = null;
      election?.abort();
      relinquish?.();
      election = relinquish = null;
      channel?.close();
      channel = null;
    }
    function syncTimer() {
      leave();
      if (!enabled || stopped) return;
      if (!window.navigator?.locks?.request || !window.BroadcastChannel) return start();
      const name = "desk-pet:notify:" + routeBase();
      const controller = election = new AbortController();
      try {
        channel = new window.BroadcastChannel(name);
        channel.onmessage = ({ data }) => {
          if (controller.signal.aborted) return;
          if (!leader && Number.isSafeInteger(data?.cursor)) cursor = data.cursor;
          if (leader && data?.hello && cursor !== null) channel.postMessage({ cursor });
          if (leader && data?.focus && !isPageFocusedAndVisible() && !inFlight) syncTimer();
        };
        channel.postMessage({ hello: true, focus: isPageFocusedAndVisible() });
        window.navigator.locks.request(name, { signal: controller.signal }, () => {
          if (controller.signal.aborted) return;
          return new Promise((resolve) => {
            relinquish = resolve;
            start();
          });
        }).catch(() => {
          if (!controller.signal.aborted) {
            leave();
            start();
          }
        });
      } catch {
        leave();
        start();
      }
    }
    function requestFocus() {
      if (!leader) channel?.postMessage({ focus: true });
    }
    function restore(event) {
      if (event.persisted) syncTimer();
    }
    window.addEventListener?.("focus", requestFocus);
    window.addEventListener?.("pagehide", leave);
    window.addEventListener?.("pageshow", restore);
    syncTimer();
    return function() {
      stopped = true;
      notifyFromSession = null;
      liveToasts.clear();
      unsubscribe();
      leave();
      window.removeEventListener?.("focus", requestFocus);
      window.removeEventListener?.("pagehide", leave);
      window.removeEventListener?.("pageshow", restore);
    };
  }

  // src/client/policy.js
  function toolPose(name) {
    const normalized = String(name || "").replace(/([a-z])([A-Z])/g, "$1_$2");
    return /(^|[._:/-])(read|search|find|list|fetch|glob|grep|lookup|browse|view|open|ls|cat)([._:/-]|$)/i.test(normalized) ? "reading" : "executing";
  }
  function priorityPose(...candidates) {
    let best = null;
    for (const key5 of candidates) {
      if (actions[key5] && (!best || actions[key5].priority > actions[best].priority)) best = key5;
    }
    return best;
  }
  function activityPose(level, mode, running) {
    if (mode === "working" || mode === "idle" && running) {
      return level === "critical" || level === "anxious" ? "working-stressed" : "working-calm";
    }
    return mode === "idle" ? "idle-" + level : mode;
  }

  // src/client/anchor.js
  var ANCHOR_MIN_WIDTH = 240;
  var ANCHOR_MAX_DEPTH = 8;
  function rectOf(node) {
    try {
      return node.getBoundingClientRect();
    } catch (error) {
      return null;
    }
  }
  function editingSurface() {
    var doc = window.document;
    if (!doc || typeof doc.querySelectorAll !== "function") return null;
    var nodes;
    try {
      nodes = doc.querySelectorAll('[contenteditable="true"],[contenteditable=""],textarea');
    } catch (error) {
      return null;
    }
    var best = null;
    var bestScore = -1;
    for (var i = 0; i < nodes.length; i++) {
      var node = nodes[i];
      if (node.closest && node.closest(".dsh-desk-pet")) continue;
      var rect = rectOf(node);
      if (!rect || rect.width < 80 || rect.height < 8) continue;
      if (rect.top < 0 || rect.top > (window.innerHeight || 0)) continue;
      var score = rect.width * rect.height;
      var active = false;
      try {
        active = doc.activeElement === node || node.contains && node.contains(doc.activeElement);
      } catch (error) {
        active = false;
      }
      if (active) score += 1e7;
      if (score > bestScore) {
        bestScore = score;
        best = node;
      }
    }
    return best;
  }
  function isComposerCard(node) {
    try {
      return !!(node && typeof node.hasAttribute === "function" && node.hasAttribute("data-composer-card"));
    } catch (error) {
      return false;
    }
  }
  function directComposerCard() {
    var doc = window.document;
    if (!doc || typeof doc.querySelectorAll !== "function") return null;
    var nodes;
    try {
      nodes = doc.querySelectorAll("[data-composer-card]");
    } catch (error) {
      return null;
    }
    if (!nodes || !nodes.length) return null;
    var viewWidth = window.innerWidth || 0;
    var viewHeight = window.innerHeight || 0;
    var best = null;
    var bestScore = -1;
    for (var i = 0; i < nodes.length; i++) {
      var node = nodes[i];
      if (node.closest && node.closest(".dsh-desk-pet")) continue;
      var rect = rectOf(node);
      if (!rect || rect.width < ANCHOR_MIN_WIDTH || rect.height < 16) continue;
      if (viewWidth && rect.width > viewWidth - 8) continue;
      if (rect.top < 0 || viewHeight && rect.top > viewHeight) continue;
      var score = rect.width * rect.height;
      var active = false;
      try {
        active = doc.activeElement === node || node.contains && node.contains(doc.activeElement);
      } catch (error) {
        active = false;
      }
      if (active) score += 1e7;
      if (score > bestScore) {
        bestScore = score;
        best = {
          left: rect.left,
          top: rect.top,
          right: rect.right,
          bottom: rect.bottom,
          width: rect.width,
          height: rect.height,
          source: "composer-card-direct",
          depth: 0,
          element: node
        };
      }
    }
    return best;
  }
  function composerAnchor() {
    var direct = directComposerCard();
    if (direct) {
      lastAnchorTrace = [{
        depth: 0,
        tag: direct.element && direct.element.tagName ? direct.element.tagName : "DIV",
        cls: direct.element && typeof direct.element.className === "string" ? direct.element.className.slice(0, 80) : "",
        w: Math.round(direct.width),
        h: Math.round(direct.height),
        top: Math.round(direct.top),
        ok: true,
        card: true
      }];
      return direct;
    }
    var seed = editingSurface();
    if (!seed) return null;
    var viewWidth = window.innerWidth || 0;
    var trace = [];
    var fallback = null;
    var result = null;
    var node = seed;
    for (var depth2 = 0; node && depth2 < ANCHOR_MAX_DEPTH; depth2++) {
      if (node.classList && typeof node.classList.contains === "function" && node.classList.contains("dsh-desk-pet")) break;
      var rect = rectOf(node);
      if (rect) {
        var wideEnough = rect.width >= ANCHOR_MIN_WIDTH;
        var insideWindow = !viewWidth || rect.width <= viewWidth - 8;
        var tallEnough = rect.height >= 16;
        var markedCard = isComposerCard(node);
        var ok = wideEnough && insideWindow && tallEnough;
        trace.push({
          depth: depth2,
          tag: node.tagName || "",
          cls: typeof node.className === "string" ? node.className.slice(0, 80) : "",
          w: Math.round(rect.width),
          h: Math.round(rect.height),
          top: Math.round(rect.top),
          ok,
          card: markedCard
        });
        if (markedCard && ok) {
          result = {
            left: rect.left,
            top: rect.top,
            right: rect.right,
            bottom: rect.bottom,
            width: rect.width,
            height: rect.height,
            source: "composer-card",
            depth: depth2,
            element: node
          };
          break;
        }
        if (!fallback && depth2 > 0 && ok) {
          fallback = {
            left: rect.left,
            top: rect.top,
            right: rect.right,
            bottom: rect.bottom,
            width: rect.width,
            height: rect.height,
            source: "composer",
            depth: depth2,
            // Kept out of the store comparison by `store.put`, which only looks
            // at own enumerable values; the element is what the observer needs.
            element: node
          };
        }
      }
      node = node.parentElement;
    }
    lastAnchorTrace = trace;
    return result || fallback;
  }
  var lastAnchorTrace = [];

  // src/client/personality.js
  var profiles = {
    playful: {
      interval: 24e3,
      duration: 3600,
      choices: ["idle-full", "stretch", "peek"],
      phrases: { hello: "我在这儿！", "idle-full": "开饭啦！", stretch: "伸个懒腰～", petted: "再摸一下！", celebrating: "搞定啦！", waiting: "轮到你啦。" }
    },
    focused: {
      interval: 34e3,
      duration: 4600,
      choices: ["working-calm", "reading", "stretch"],
      phrases: { hello: "准备好啦！", "working-calm": "练练手速。", reading: "翻几页书。", petted: "收到鼓励！", celebrating: "收工！", waiting: "等你确认。" }
    },
    quiet: {
      interval: 48e3,
      duration: 5600,
      choices: ["reading", "peek", "idle-full"],
      phrases: { hello: "我在哦。", reading: "再读一页。", "idle-full": "喝杯茶吧。", petted: "唔……", celebrating: "这样就好了。", waiting: "还在吗？" }
    }
  };
  var common = { peek: "看看这边～", stretch: "伸个懒腰～", reading: "翻几页书。", "idle-full": "休息一下。", "working-calm": "练练手速。", error: "遇到问题了。" };
  var english = {
    hello: "Here I am!",
    peek: "Peekaboo!",
    error: "Something went wrong.",
    "idle-full": "Break time!",
    stretch: "Big stretch!",
    "working-calm": "Practice time.",
    reading: "One more page.",
    petted: "Thanks!",
    celebrating: "All done!",
    waiting: "Your turn."
  };
  var voices = {
    playful: { hello: "Here I am!", petted: "One more pat!", celebrating: "Nailed it!", waiting: "Your turn!" },
    focused: { hello: "Ready to work!", petted: "Thanks for the boost!", celebrating: "All done!", waiting: "Ready for review." },
    quiet: { hello: "I’m here.", petted: "Mm…", celebrating: "There we go.", waiting: "Still there?", "idle-full": "Tea time." }
  };
  function idleDuration(name) {
    return (profiles[name] || profiles.playful).duration;
  }
  function idleDefaults(name) {
    return (profiles[name] || profiles.playful).choices;
  }
  function skinProfile(skin) {
    return skin?.motion?.personality ?? (skin?.id === "sakiko" ? "quiet" : "playful");
  }
  function profileName(skin) {
    const choices = store.get().settings.personalities;
    if (skin && Object.hasOwn(choices, skin.id)) return choices[skin.id];
    return skinProfile(skin);
  }
  function idleRange(skin) {
    const seconds = personality(skin).interval / 1e3;
    return seconds + "–" + Math.round(seconds * 1.6);
  }
  function personality(skin) {
    return profiles[profileName(skin)];
  }
  function idleChoices(skin, profile, standard, animated, routines2) {
    const defaults = skin.id === "slime" ? ["stretch", "peek"] : profile.choices;
    return (standard ? defaults : skin.motion?.pastimes || defaults).filter((key5) => {
      if (key5 === "peek" || key5 === "stretch") return animated;
      if (skin.poses?.[key5]?.body) return true;
      if (standard) return false;
      return skin.poses?.[skin.motion?.bindings?.[key5]]?.body || skin.motion?.pastimes?.includes(key5) && skin.poses?.["idle-calm"]?.body || animated && routines2 && skin.motion?.reactions?.[key5]?.some((row) => row.loop.some((k) => skin.poses?.[k]?.body));
    });
  }
  function usePastime(skin, enabled, session, ref, accent2, animated) {
    const [activity, setActivity] = React.useState(null);
    const previous = React.useRef(/* @__PURE__ */ new Map());
    const dayCycle = store.get().settings.dayCycle;
    const profile = personality(skin);
    const routines2 = store.get().settings.routines;
    const standard = store.get().settings.defaultActions?.[skin?.id] === true;
    React.useEffect(() => {
      setActivity(null);
      if (!enabled || !skin || !window.setTimeout) return;
      const choices = idleChoices(skin, profile, standard, animated, routines2);
      if (!choices.length) return;
      let start, end, animation;
      function reset() {
        window.clearTimeout(start);
        window.clearTimeout(end);
        animation?.cancel?.();
        setActivity(null);
        if (document.hidden) return;
        start = window.setTimeout(() => {
          if (document.hidden) return;
          const hour = (/* @__PURE__ */ new Date()).getHours();
          const preferred = hour < 6 || hour >= 22 ? "reading" : hour < 11 ? "stretch" : hour < 14 ? "idle-full" : "peek";
          const recent2 = previous.current.get(skin.id) || [];
          const timed = dayCycle && choices.includes(preferred) && !recent2.includes(preferred);
          const key5 = rotateChoice(timed ? [preferred] : choices, recent2);
          previous.current.set(skin.id, recent2);
          setActivity({ key: key5, skin, session });
          if (key5 === "stretch" || key5 === "peek") animation = accent2(ref, key5);
          end = window.setTimeout(reset, profile.duration);
        }, profile.interval * (1 + Math.random() * 0.6));
      }
      reset();
      document.addEventListener("visibilitychange", reset);
      window.addEventListener("keydown", reset);
      window.addEventListener("pointerdown", reset, true);
      return () => {
        window.clearTimeout(start);
        window.clearTimeout(end);
        animation?.cancel?.();
        document.removeEventListener("visibilitychange", reset);
        window.removeEventListener("keydown", reset);
        window.removeEventListener("pointerdown", reset, true);
      };
    }, [enabled, skin, session, animated, profile, standard, dayCycle, routines2]);
    return enabled && activity?.skin === skin && activity?.session === session ? activity.key : null;
  }
  function preset2(skin, event, lang) {
    if (skin?.speech?.[lang]?.[event]) return [].concat(skin.speech[lang][event])[0];
    if (lang === "en") return voices[profileName(skin)][event] || english[event];
    return personality(skin).phrases[event] || common[event];
  }
  var conversations = /* @__PURE__ */ new Map();
  function conversation(id) {
    if (!conversations.has(id)) {
      if (conversations.size >= 64) conversations.delete(conversations.keys().next().value);
      conversations.set(id, { recent: /* @__PURE__ */ new Map(), lastIdle: -Infinity });
    }
    return conversations.get(id);
  }
  function customLines(text) {
    return [...new Set((text || "").split("\n").map((line) => line.trim()).filter(Boolean))];
  }
  function phrase(skin, event, lang = services.language(), bundle) {
    const { settings, speechScope: speechScope2 } = store.get();
    const { recent: recent2 } = conversation(speechScope2);
    const key5 = settings.skin + ":" + lang + ":" + event;
    const hour = (/* @__PURE__ */ new Date()).getHours();
    const slot = hour < 6 || hour >= 22 ? 0 : hour < 11 ? 1 : hour < 14 ? 2 : hour < 18 ? 3 : 4;
    const timed = settings.dayCycle && event === "hello" ? (lang === "zh" ? ["夜深了，早点休息。", "早安！", "午安，记得吃饭。", "下午好！", "晚上好！"] : ["Rest well tonight.", "Good morning!", "Time for lunch!", "Good afternoon!", "Good evening!"])[slot] : "";
    const history = recent2.get(key5) || [];
    const last = history[0];
    const custom = customLines(settings.lines[key5]);
    const lines = custom.length ? custom : bundle?.[lang] ? [bundle[lang]] : timed && timed !== last ? [timed] : [].concat(skin?.speech?.[lang]?.[event] || preset2(skin, event, lang)).filter(Boolean);
    const line = rotateChoice(lines, history);
    recent2.set(key5, history);
    return line;
  }
  function Bubble({ text, style }) {
    return h("span", { className: "dsh-desk-pet__speech", style: {
      display: "inline-block",
      whiteSpace: "normal",
      overflowWrap: "anywhere",
      maxWidth: "min(176px, 95vw)",
      width: "max-content",
      boxSizing: "border-box",
      padding: "5px 10px",
      borderRadius: "12px",
      fontSize: "13px",
      lineHeight: "20px",
      color: "#273757",
      background: "#fff",
      border: "1px solid #c7d2e7",
      boxShadow: "0 2px 9px #182b5024",
      ...style
    } }, text);
  }
  function Speech({ speechScope: speechScope2, skin, event, idle, token, bundle, pending: pending2, sample, x, y, size, inline, dragging, running }) {
    const [line, setLine] = React.useState(null);
    const seen = React.useRef(null);
    React.useEffect(() => {
      if (document.hidden || !window.setTimeout || speechScope2 !== store.get().speechScope) return;
      const chat = conversation(speechScope2);
      const testing = sample && sample.speechScope === speechScope2 && sample !== seen.current && sample.until > Date.now();
      if (pending2 && !testing) return;
      seen.current = sample;
      if (!testing && !event) {
        setLine((previous) => running || previous?.idle || previous?.event === "waiting" ? null : previous);
        return;
      }
      if (!testing && idle && Date.now() - chat.lastIdle < 45e3) return;
      const reply = event === "celebrating" && token?.pose === event ? token.reply : void 0;
      const text = testing ? sample.text : reply ?? phrase(skin, event, services.language(), bundle);
      if (!text) {
        setLine(null);
        return;
      }
      if (!testing && idle) chat.lastIdle = Date.now();
      setLine({ text, reply: !!reply, event: testing ? null : event, idle: !testing && idle });
    }, [speechScope2, event, idle, token, sample, running, pending2, bundle]);
    React.useEffect(() => {
      if (!line) return;
      const timer = window.setTimeout(() => setLine(null), line.reply ? 6500 : 3400);
      return () => window.clearTimeout(timer);
    }, [line]);
    if (!line || dragging) return null;
    if (inline) return h(Bubble, { text: line.text });
    const half = Math.min(88, window.innerWidth * 0.475);
    const center = Math.max(half, Math.min(window.innerWidth - half, x + size / 2));
    const below = y < 108 && y + size + 108 <= window.innerHeight;
    return h(Bubble, { text: line.text, style: {
      position: "absolute",
      left: center - x,
      transform: "translateX(-50%)",
      ...below ? { top: "100%" } : { bottom: Math.min(size, y + size - 108) },
      pointerEvents: "none"
    } });
  }

  // src/client/motion.js
  function nowMs() {
    if (typeof performance !== "undefined" && typeof performance.now === "function") {
      return performance.now();
    }
    return Date.now();
  }
  function prefersReducedMotion() {
    try {
      return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    } catch (error) {
      return false;
    }
  }
  function accent(ref, name) {
    var node = ref.current && ref.current.firstElementChild;
    if (!node || !node.animate || !behavior(store.get().settings, "animations") || prefersReducedMotion()) return;
    var frames = {
      wake: [{ translate: "0 0" }, { translate: "0 -7%" }, { translate: "0 0" }],
      relief: [{ rotate: "0deg" }, { rotate: "-5deg" }, { rotate: "2deg" }, { rotate: "0deg" }],
      stretch: [
        { transformOrigin: "50% 96%", scale: "1" },
        { transformOrigin: "50% 96%", scale: "1.035 .96", offset: 0.18 },
        { transformOrigin: "50% 96%", scale: ".98 1.055", rotate: "-3deg", offset: 0.48 },
        { transformOrigin: "50% 96%", scale: ".98 1.045", rotate: "2deg", offset: 0.72 },
        { transformOrigin: "50% 96%", scale: "1", rotate: "0deg" }
      ],
      peek: [{ rotate: "0deg" }, { rotate: "5deg" }, { rotate: "5deg" }, { rotate: "0deg" }]
    };
    return node.animate(frames[name], {
      duration: name === "stretch" ? 2300 : name === "peek" ? 1500 : name === "relief" ? 850 : 380,
      easing: "ease-in-out"
    });
  }
  function cueFor(pose, sessionId) {
    const skin = skinMeta(store.get().settings.skin);
    const duration = skin?.motion?.durations?.[pose] ?? actions[pose].duration;
    return { sessionId, pose, until: nowMs() + duration };
  }
  function usePetPose(snapshot, dragging, ref, inactive) {
    var session = snapshot.sessionId;
    const scope = snapshot.speechScope;
    var level = snapshot.level || "calm";
    var mode = snapshot.activity || "idle";
    var cue = snapshot.toolCue;
    React.useEffect(function() {
      if (!cue || !window.setTimeout) return;
      var timer = window.setTimeout(function() {
        if (store.get().toolCue === cue) store.put({ toolCue: null });
      }, Math.max(0, cue.until - nowMs()));
      return function() {
        window.clearTimeout(timer);
      };
    }, [cue]);
    const skin = skinMeta(snapshot.settings.skin);
    const delay = skin?.motion?.sleepAfterMs ?? actions.sleeping.delay;
    const liveCue = cue && cue.sessionId === session && cue.until > nowMs() && cue.pose;
    var desired = priorityPose(activityPose(level, mode, snapshot.running), liveCue);
    var inWork = !!actions[desired]?.hold;
    var sleeping = React.useState(false);
    var reaction = snapshot.reaction;
    var impulse = snapshot.impulse;
    var idle = mode === "idle" && !snapshot.running && !dragging && !reaction;
    const canNap = idle && !liveCue && behavior(snapshot.settings, "nap");
    var last = React.useRef(null);
    var held = React.useState(null);
    React.useEffect(function() {
      var previous = last.current;
      function commit() {
        last.current = { scope, pose: desired, at: nowMs() };
        held[1](last.current);
      }
      if (!inWork || !window.setTimeout) {
        last.current = null;
        held[1](null);
        return;
      }
      if (!previous || previous.scope !== scope) return commit();
      if (previous.pose === desired) return;
      var wait = actions[previous.pose].hold - (nowMs() - previous.at);
      if (wait <= 0) return commit();
      var timer = window.setTimeout(commit, wait);
      return function() {
        window.clearTimeout(timer);
      };
    }, [scope, desired, inWork]);
    React.useEffect(function() {
      if (!reaction || !window.setTimeout) return;
      var timer = window.setTimeout(function() {
        if (store.get().reaction === reaction) store.put({ reaction: null });
      }, Math.max(0, reaction.until - nowMs()));
      return function() {
        window.clearTimeout(timer);
      };
    }, [reaction]);
    React.useEffect(function() {
      if (impulse && impulse.sessionId === session) accent(ref, impulse.name);
    }, [impulse, session]);
    React.useEffect(function() {
      sleeping[1](false);
      if (!canNap || !window.setTimeout) return;
      var nap, wake, asleep = false;
      function reset() {
        if (asleep) {
          asleep = false;
          sleeping[1](false);
          if (!document.hidden) wake = accent(ref, isAICompanion(skin) ? "stretch" : "wake");
        }
        window.clearTimeout(nap);
        nap = window.setTimeout(function() {
          asleep = true;
          sleeping[1](true);
        }, delay);
      }
      reset();
      window.addEventListener("keydown", reset);
      window.addEventListener("pointerdown", reset, true);
      return function() {
        window.removeEventListener("keydown", reset);
        window.removeEventListener("pointerdown", reset, true);
        window.clearTimeout(nap);
        wake?.cancel?.();
      };
    }, [canNap, scope, delay]);
    const stream = inWork && held[0]?.scope === scope ? held[0].pose : desired;
    const pastime2 = usePastime(skin, !inactive && idle && !liveCue && !sleeping[0] && level === "calm" && behavior(snapshot.settings, "autonomous") && !prefersReducedMotion(), session, ref, accent, behavior(snapshot.settings, "animations"));
    const pose = priorityPose(
      dragging && "grabbed",
      reaction && reaction.sessionId === session && reaction.until > nowMs() && reaction.pose,
      canNap && sleeping[0] && "sleeping",
      pastime2 && actions[pastime2] ? pastime2 : stream
    );
    return { pose, pastime: pastime2 };
  }

  // src/client/sessions.js
  function occupancyOf(value) {
    if (!value || typeof value !== "object") return null;
    var used = typeof value.pressureTokens === "number" ? value.pressureTokens : null;
    var window_ = typeof value.contextWindow === "number" ? value.contextWindow : null;
    if (used === null || window_ === null) return null;
    if (!Number.isFinite(used) || !Number.isFinite(window_) || window_ <= 0) return null;
    return Math.min(100, Math.max(0, Math.round(used / window_ * 100)));
  }
  function bindingFaceNamed(sessionId, name) {
    var sessions = services.sessions;
    if (!sessions || !sessionId) return null;
    try {
      var binding = typeof sessions.binding === "function" ? sessions.binding(sessionId) : null;
      var projections = binding && binding.session && binding.session.projections;
      if (!projections || typeof projections.faceOf !== "function") return null;
      var face = projections.faceOf(name);
      return face && typeof face.getSnapshot === "function" ? face : null;
    } catch (error) {
      return null;
    }
  }
  function bindingFace(sessionId) {
    return bindingFaceNamed(sessionId, "contextPressure");
  }
  function listedOccupancy(sessionId) {
    var sessions = services.sessions;
    if (!sessions || !sessionId) return void 0;
    try {
      var list = sessions.list && typeof sessions.list.getSnapshot === "function" ? sessions.list.getSnapshot() : null;
      var row = list && list.projectionsBySession ? list.projectionsBySession[sessionId] : null;
      var value = row && row.values ? row.values.contextPressure : null;
      return occupancyOf(value);
    } catch (error) {
      return void 0;
    }
  }
  function readOccupancy(sessionId) {
    var face = bindingFace(sessionId);
    if (face) {
      try {
        var live = occupancyOf(face.getSnapshot());
        if (live !== null) return live;
      } catch (error) {
      }
    }
    return listedOccupancy(sessionId);
  }
  var probes = [];
  var probeSeq = 0;
  var activeProbe = null;
  function originRank(sessionId) {
    try {
      var sessions = services.sessions;
      var list = sessions && sessions.list && typeof sessions.list.getSnapshot === "function" ? sessions.list.getSnapshot() : null;
      var row = list && list.byId ? list.byId[sessionId] : null;
      var origin = row && row.origin;
      if (origin === "side") return 2;
      if (origin === "subagent") return 1;
    } catch (error) {
    }
    return 0;
  }
  function readRunning(sessionId) {
    var sessions = services.sessions;
    if (!sessions || !sessionId) return false;
    try {
      var list = sessions.list && typeof sessions.list.getSnapshot === "function" ? sessions.list.getSnapshot() : null;
      var row = list && list.byId ? list.byId[sessionId] : null;
      if (row && typeof row.running === "boolean") return row.running;
    } catch (error) {
    }
    return false;
  }
  function hasPendingQuestions(snapshot) {
    if (!snapshot || typeof snapshot !== "object") return false;
    var list = Array.isArray(snapshot) ? snapshot : Array.isArray(snapshot.pending) ? snapshot.pending : Array.isArray(snapshot.questions) ? snapshot.questions : Array.isArray(snapshot.items) ? snapshot.items : null;
    if (!list || !list.length) return false;
    for (var i = 0; i < list.length; i++) {
      var item = list[i];
      if (!item) continue;
      if (item.answered || item.resolved) continue;
      if (item.status === "answered" || item.status === "resolved" || item.status === "dismissed") continue;
      return true;
    }
    return false;
  }
  function sessionEvents(id) {
    try {
      var b = services.sessions && services.sessions.binding(id);
      return b && (b.eventSource || b.session && b.session.eventSource);
    } catch (error) {
      return null;
    }
  }
  function readActivity(sessionId, running, tracker) {
    var qFace = bindingFaceNamed(sessionId, "userQuestions");
    try {
      if (qFace && hasPendingQuestions(qFace.getSnapshot())) return "waiting";
    } catch (error) {
    }
    var entries;
    try {
      var es = sessionEvents(sessionId);
      entries = es && es.getSnapshot().entries;
    } catch (error) {
    }
    if (!Array.isArray(entries)) return running ? "working" : "idle";
    var start = tracker.count || 0;
    if (!start || start > entries.length || entries[start - 1] !== tracker.last || entries[0] !== tracker.first) {
      start = entries.length;
      while (start > 0) {
        var entry = entries[--start];
        var boundary2 = (entry.event || entry).type;
        if (boundary2 === "turn/start" || boundary2 === "turn/end") break;
      }
      Object.assign(tracker, { tools: /* @__PURE__ */ new Map(), approvals: 0, compacting: false, phase: "working" });
    }
    var { tools, approvals, compacting, phase } = tracker;
    for (var i = start; i < entries.length; i++) {
      var ev = entries[i].event || entries[i];
      var type = ev.type || "";
      var data = ev.data || {};
      if (type === "turn/start" || type === "turn/end") {
        tools.clear();
        approvals = 0;
        compacting = false;
        phase = type === "turn/start" ? "thinking" : "working";
      } else if (type === "compaction/start" || type === "compaction/summary") {
        compacting = true;
      } else if (type === "compaction/end") {
        compacting = false;
      } else if (type === "approval/asked" || type === "approval/request" || type === "permission/request") {
        approvals++;
      } else if (type === "approval/decided" || type === "approval/response" || type === "permission/response") {
        approvals = Math.max(0, approvals - 1);
      } else if (type === "tool/call") {
        tools.set(data.callId || data.id, toolPose(data.name));
      } else if (type === "tool/result") {
        var source = data.message && data.message.source;
        tools.delete(data.callId || data.id || source && source.callId);
        phase = "thinking";
      } else if (type === "assistant/live-chunk" && data.chunk) {
        var chunk = data.chunk;
        if (chunk.type === "reasoning-delta" || chunk.blockType === "reasoning") phase = "thinking";
        if (chunk.type === "text-delta" || chunk.blockType === "text") phase = "working";
        if (chunk.type === "tool-call-delta" && chunk.name) phase = toolPose(chunk.name);
      } else if (type === "assistant/message") {
        phase = "working";
      } else if (type === "step/start" || type === "user/message" || /thinking|reasoning/.test(type)) {
        phase = "thinking";
      }
    }
    Object.assign(tracker, { approvals, compacting, phase, first: entries[0], last: entries[entries.length - 1], count: entries.length });
    if (approvals) return "waiting";
    if (compacting) return "compacting";
    if (!running) return "idle";
    if (tools.size) return priorityPose(...tools.values());
    return phase;
  }
  function reactToAppend(sessionId, source, membership) {
    var change2 = source.getSnapshot().change;
    if (!change2 || change2.kind !== "append") return;
    for (var item of change2.entries) {
      var ev = item.event || item;
      if (ev.type === "turn/start") {
        store.put({ toolCue: null, reaction: null, impulse: { sessionId, name: "wake" } });
      } else if (ev.type === "tool/call") {
        store.put({ toolCue: cueFor(toolPose(ev.data?.name), sessionId) });
      } else if (ev.type === "compaction/end") {
        store.put({ impulse: { sessionId, name: "relief" } });
      } else if (ev.type === "turn/end") {
        var reason = ev.data && ev.data.reason && ev.data.reason.kind;
        var pose = Object.hasOwn(outcomes, reason) ? outcomes[reason] : null;
        const reaction = pose && cueFor(pose, sessionId);
        if (pose === "celebrating" && store.get().settings.chatter) {
          const owner2 = boundPet(sessionId) || membership?.owner;
          if (owner2 || membership?.pending) {
            const turn = completedTurn(sessionId, source);
            const skin = store.get().settings.skin;
            const excerpt = turn?.kind === "completed" && (ev.data?.turn == null || turn.turn === ev.data.turn) ? clipSummary(turn.summary, 42) : "";
            reaction.reply = owner2 === skin ? excerpt : "";
            if (!owner2) membership.pending.then((id) => {
              if (store.get().reaction !== reaction || store.get().settings.skin !== skin || store.get().sessionId !== sessionId) return;
              store.put({ reaction: { ...reaction, reply: id ? id === skin ? excerpt : "" : void 0 } });
            });
          }
        }
        store.put({ toolCue: null, reaction });
      }
    }
  }
  function publishNone() {
    store.put({ pressure: null, level: "calm", running: false, activity: "idle", sessionId: null, reaction: null, toolCue: null, impulse: null });
  }
  function refreshAnchor() {
    var anchor = composerAnchor();
    if (anchor) {
      store.put({ anchor });
      return anchor;
    }
    return null;
  }
  function clearAnchorIfMissing() {
    var anchor = composerAnchor();
    store.put({ anchor });
    return anchor;
  }
  function electProbe() {
    var best = null;
    for (var i = 0; i < probes.length; i++) {
      var candidate = probes[i];
      if (!best || candidate.rank < best.rank) {
        best = candidate;
        continue;
      }
      if (candidate.rank === best.rank && candidate.seq < best.seq) best = candidate;
    }
    if (best === activeProbe) return;
    activeProbe = best;
    publishNone();
    if (best) best.publish();
    refreshAnchor();
  }
  function sessionsBecameAvailable() {
    activeProbe = null;
    for (const entry of probes) {
      entry.rank = originRank(entry.sessionId);
      entry.bind();
    }
    electProbe();
  }
  function SelectedSessionProbe(props) {
    var sessionId = props && props.sessionId ? props.sessionId : null;
    var hostRef = React.useRef(null);
    React.useEffect(function() {
      if (!sessionId) return void 0;
      var disposed = false;
      var tracker = {};
      var bindings = /* @__PURE__ */ new Map();
      var frame = 0;
      const membership = {};
      function checkOwner() {
        if (store.get().settings.chatter && !boundPet(sessionId) && !membership.checked) {
          membership.checked = true;
          membership.pending = sessionOwner(sessionId).then((owner2) => {
            membership.owner = owner2;
            membership.pending = null;
            return owner2;
          });
        }
      }
      function publish() {
        if (disposed || activeProbe !== entry) return;
        checkOwner();
        var percent = readOccupancy(sessionId);
        var running = readRunning(sessionId);
        var activity = readActivity(sessionId, running, tracker);
        var cue = store.get().toolCue;
        store.put({
          toolCue: cue?.sessionId === sessionId && activity !== "waiting" && activity !== "compacting" ? cue : null,
          pressure: percent === void 0 ? null : percent,
          level: levelOf(percent === void 0 ? null : percent),
          running,
          activity,
          sessionId
        });
      }
      function reportAnchor() {
        if (disposed) return;
        if (activeProbe !== entry) return;
        var anchor = refreshAnchor();
        if (anchor) {
          watchCard(anchor.element);
        }
      }
      function scheduleAnchor() {
        if (frame) return;
        frame = window.requestAnimationFrame(function() {
          frame = 0;
          reportAnchor();
        });
      }
      var cardObserver = null;
      var watchedCard = null;
      function watchCard(element) {
        if (!element || element === watchedCard) return;
        if (typeof window.ResizeObserver !== "function") return;
        if (cardObserver) {
          try {
            cardObserver.disconnect();
          } catch (error) {
          }
        }
        watchedCard = element;
        cardObserver = new window.ResizeObserver(scheduleAnchor);
        try {
          cardObserver.observe(element);
        } catch (error) {
          cardObserver = null;
          watchedCard = null;
        }
      }
      function watch(name, source, listener) {
        var old = bindings.get(name);
        if (old && old.source === source) return;
        if (typeof old?.off === "function") old.off();
        bindings.delete(name);
        if (name === "events") tracker = {};
        if (source && typeof source.subscribe === "function") {
          const binding = { source };
          bindings.set(name, binding);
          binding.off = source.subscribe(listener);
        }
      }
      function bind() {
        watch("list", services.sessions?.list, function() {
          if (disposed) return;
          var rank = originRank(sessionId);
          if (rank !== entry.rank) {
            entry.rank = rank;
            electProbe();
          }
          bind();
          if (activeProbe === entry) {
            publish();
            scheduleAnchor();
          }
        });
        watch("pressure", bindingFace(sessionId), publish);
        watch("questions", bindingFaceNamed(sessionId, "userQuestions"), publish);
        var es = sessionEvents(sessionId);
        watch("events", es, function() {
          if (disposed || activeProbe !== entry) return;
          checkOwner();
          reactToAppend(sessionId, es, membership);
          publish();
        });
      }
      var entry = {
        bind,
        seq: probeSeq++,
        rank: originRank(sessionId),
        sessionId,
        publish: function() {
          bind();
          publish();
        },
        reportAnchor: function() {
          bind();
          publish();
          reportAnchor();
        }
      };
      probes.push(entry);
      electProbe();
      scheduleAnchor();
      bind();
      return function() {
        disposed = true;
        for (var binding of bindings.values()) {
          try {
            binding.off?.();
          } catch (error) {
          }
        }
        bindings.clear();
        if (frame) window.cancelAnimationFrame(frame);
        if (cardObserver) {
          try {
            cardObserver.disconnect();
          } catch (error) {
          }
          cardObserver = null;
          watchedCard = null;
        }
        var index = probes.indexOf(entry);
        if (index >= 0) probes.splice(index, 1);
        if (activeProbe === entry) {
          activeProbe = null;
          publishNone();
          electProbe();
        }
      };
    }, [sessionId]);
    return h("div", {
      ref: hostRef,
      "data-pet-anchor": sessionId || "",
      "aria-hidden": "true",
      style: { width: 0, height: 0, overflow: "hidden", pointerEvents: "none" }
    });
  }
  function detachSessions() {
    activeProbe = null;
    for (const entry of probes) entry.bind();
    publishNone();
  }

  // src/client/stage.js
  var drafts3 = /* @__PURE__ */ new Map();
  function valid({ id, skin }) {
    const state = store.get();
    return !!id && state.sessionId === id && state.settings.skin === skin && !state.desktopId && companionSession(skin) === id;
  }
  function StageButton({ id }) {
    const { settings } = useSnapshot(["settings", "sessionId", "desktopId", "chatRevision"]);
    const stage = { id, skin: settings.skin };
    if (!valid(stage) || typeof window.HTMLDialogElement?.prototype?.showModal !== "function") return null;
    return h(ModeButton, {
      action: "enter-stage",
      settings,
      skin: stage.skin,
      t: services.t,
      name: companionName(stage.skin),
      onClick: () => {
        if (valid(stage)) store.put({ stage });
      }
    });
  }
  function transcript(entries) {
    const rows = [];
    for (let i = (entries?.length || 0) - 1; i >= 0 && rows.length < 40; i--) {
      const event = entries[i]?.event || entries[i];
      if (!["user/message", "assistant/message"].includes(event?.type)) continue;
      const text = replyText(event.data?.message?.content || event.data?.content);
      if (text) rows.push({ mine: event.type === "user/message", text });
    }
    return rows.reverse();
  }
  var css2 = `
.dpet-stage{box-sizing:border-box;position:fixed;inset:0;margin:auto;width:96vw;height:94vh;max-width:none;max-height:none;border:1px solid #8394bb44;border-radius:20px;padding:0;background:var(--dsw-alias-bg-layer-1,Canvas);color:var(--dsw-alias-label-primary,CanvasText);font:14px/1.55 system-ui;overflow:hidden;pointer-events:auto}
.dpet-stage[open]{display:grid;grid-template-rows:auto minmax(0,1fr)}
.dpet-stage::backdrop{background:#10183180}
.dpet-stage *{box-sizing:border-box;min-width:0}
.dpet-stage header,.dpet-stage footer,.dpet-stage nav{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:12px 16px}
.dpet-stage header{border-bottom:1px solid #8394bb44}
.dpet-stage strong{margin-right:auto;overflow-wrap:anywhere}
.dpet-stage button,.dpet-stage textarea{font:inherit;color:inherit;background:transparent;border:1px solid #8394bb66;padding:6px 12px;border-radius:10px}
.dpet-stage button{cursor:pointer}
.dpet-stage button:disabled{opacity:.45;cursor:default}
.dpet-stage button:hover,.dpet-stage button[aria-pressed=true]{background:#798eff25}
.dpet-stage .dp-send:enabled{background:#405bce;color:white}
.dpet-stage main{display:grid;grid-template-columns:48% minmax(0,1fr);min-height:0}
.dpet-stage figure{margin:0;position:relative;min-height:0;display:grid;place-items:center;background:radial-gradient(ellipse,#86c8ff36,transparent),linear-gradient(145deg,#7589ff22,#ba94fc18)}
.dpet-stage article{display:grid;grid-template-rows:minmax(0,1fr) auto;min-height:0}
.dpet-stage section{overflow:auto;padding:16px;overscroll-behavior:contain}
.dpet-stage p{white-space:pre-wrap;overflow-wrap:anywhere;background:#8997b51a;padding:10px 14px;border-radius:14px;width:fit-content;max-width:94%;margin:0 0 14px}
.dpet-stage p[data-mine=true]{margin-left:auto;background:#688bff27}
.dpet-stage footer{border-top:1px solid #8394bb44}
.dpet-stage textarea{width:100%;resize:none}
.dpet-stage .dp-stop{color:inherit;background:#df434320;border-color:#df434395}
.dpet-stage footer details{width:100%;font-size:13px}
.dpet-stage summary{cursor:pointer}
.dpet-stage footer label{display:flex;align-items:center;gap:10px;justify-content:space-between;margin:8px 0}
.dpet-stage select,.dpet-stage input{max-width:65%;font:inherit}
.dpet-stage small{width:100%;opacity:.8}
.dpet-stage footer{max-height:42vh;overflow:auto}
.dpet-stage figure{overflow:hidden}
.dpet-stage figure span{position:absolute;bottom:4%;left:50%;transform:translateX(-50%);background:var(--dsw-alias-bg-layer-1,Canvas);border-radius:20px;padding:4px 12px}
.dpet-stage[data-large=true]{width:100vw;height:100vh;border:0;border-radius:0}
.dpet-stage[data-large=true] main{grid-template-columns: minmax(0,1fr) min(34vw,440px)}
@media(max-width:700px){.dpet-stage main,.dpet-stage[data-large=true] main{grid-template-columns:1fr;grid-template-rows:32% minmax(0,1fr)}.dpet-stage[data-large=true] main{grid-template-rows:45% minmax(0,1fr)}.dpet-stage footer,.dpet-stage header{padding:7px;gap:5px}.dpet-stage button{padding:5px 8px}}
`;
  function Stage({ stage }) {
    const { skin, id } = stage, t = services.t;
    const { settings, running, activity, chatRevision } = useSnapshot(["settings", "running", "activity", "chatRevision"]);
    const modal = React.useRef(), figure = React.useRef(), log = React.useRef(), gaze = React.useRef(null);
    const sending = React.useRef(false);
    const held = React.useRef(null);
    const [size, resize] = React.useState(192), [large, enlarge] = React.useState(false);
    const draftKey = JSON.stringify([skin, id]);
    const [rows, setRows] = React.useState([]), [draft, setDraft] = React.useState(() => drafts3.get(draftKey) || ""), [error, warn] = React.useState("");
    function edit(text) {
      if (text) drafts3.set(draftKey, text);
      else drafts3.delete(draftKey);
      setDraft(text);
    }
    const [busy, lock] = React.useState(false);
    const close2 = () => {
      if (store.get().stage === stage) store.put({ stage: null });
    };
    const meta = skinMeta(skin), art = appearance(meta, settings);
    const label2 = companionName(skin);
    const name = skin === "deepseek" && label2 === "Deepseek" ? "DeepSeek" : label2;
    const voice = useStageVoice({
      t,
      profile: settings.voices?.[skin],
      lang: services.language(),
      warn,
      edit,
      send,
      source: () => sessionEvents(id),
      draft: () => drafts3.get(draftKey) || "",
      running: () => store.get().running || sending.current,
      valid: () => store.get().stage === stage && valid(stage)
    });
    const listen = voice.phase === "listening", talk = voice.phase === "speaking";
    const last = rows.slice().reverse().find((row) => !row.mine)?.text;
    React.useEffect(() => {
      if (!valid(stage)) return close2();
      const element = modal.current;
      element.showModal();
      const observer = new ResizeObserver(([entry]) => {
        const { width, height } = entry.contentRect;
        resize(Math.max(32, Math.floor(Math.min(width, height) * 0.93)));
      });
      observer.observe(figure.current);
      return () => {
        observer.disconnect();
        element.close();
      };
    }, []);
    React.useEffect(() => {
      if (!valid(stage)) return close2();
      const source = sessionEvents(id);
      if (!source?.getSnapshot) {
        warn("stage.unavailable");
        return;
      }
      let raf;
      function read2() {
        raf = 0;
        const node = log.current;
        const follow = node && node.scrollHeight - node.clientHeight - node.scrollTop < 48;
        setRows(transcript(source.getSnapshot()?.entries));
        if (follow) requestAnimationFrame(() => {
          if (log.current) log.current.scrollTop = log.current.scrollHeight;
        });
      }
      read2();
      const off = source.subscribe?.(() => {
        if (!raf) raf = requestAnimationFrame(read2);
      });
      return () => {
        if (raf) cancelAnimationFrame(raf);
        off?.();
      };
    }, [chatRevision, id]);
    async function send(raw = draft, allowed = () => !voice.phase) {
      const text = raw.trim();
      if (!text || store.get().running || !sessionEvents(id)?.getSnapshot || sending.current || !allowed() || !valid(stage)) return false;
      sending.current = true;
      lock(true);
      warn("");
      let expired = false;
      try {
        const api = services.sessions;
        const result = await bounded(api.using(id, { source: "workspaceOperation" }, (ref) => {
          if (expired || !allowed() || store.get().stage !== stage || !valid(stage) || api !== services.sessions) throw Error();
          return ref.binding.session.prompt([{ type: "text", text }], "queue");
        }));
        if (!result?.ok) throw Error();
        if (drafts3.get(draftKey) === raw) edit("");
        return true;
      } catch {
        warn("stage.sendFailed");
        return false;
      } finally {
        expired = true;
        sending.current = false;
        lock(false);
      }
    }
    const pose = listen ? "waiting" : talk ? "idle-calm" : running || voice.phase === "waiting" ? activity === "reading" ? "reading" : "thinking" : "idle-calm";
    const button2 = (key5, onClick, props = {}) => h("button", { type: "button", onClick, ...props }, t("stage." + key5));
    function press(e) {
      if (held.current !== null || voice.phase || e.repeat) return;
      if (e.type === "pointerdown") {
        if (e.button !== 0 || !e.isPrimary) return;
        e.currentTarget.setPointerCapture(e.pointerId);
      } else if (![" ", "Enter"].includes(e.key)) return;
      e.preventDefault();
      held.current = e.pointerId ?? e.key;
      voice.begin("hold");
    }
    function release(e) {
      if (held.current !== (e.pointerId ?? e.key)) return;
      held.current = null;
      if (e.type === "pointercancel" || e.type === "lostpointercapture") voice.stop();
      else voice.finishInput();
    }
    React.useEffect(() => {
      if (!voice.holding) held.current = null;
    }, [voice.holding]);
    const animated = behavior(settings, "animations");
    return h(
      "dialog",
      {
        className: "dpet-stage",
        ref: modal,
        "data-large": large,
        "aria-label": t("stage.open"),
        onCancel: (e) => {
          e.preventDefault();
          close2();
        },
        onKeyDown: (e) => e.stopPropagation(),
        onPointerMove: (e) => {
          const b = figure.current.getBoundingClientRect();
          const clamp = (v) => Math.min(1, Math.max(-1, v));
          gaze.current = { x: clamp((e.clientX - b.left - b.width / 2) * 2 / size), y: clamp((e.clientY - b.top - b.height / 2) * 2 / size) };
        },
        onPointerLeave: () => {
          gaze.current = null;
        }
      },
      h("style", null, css2),
      h("header", null, h("strong", null, name), button2(large ? "split" : "large", () => enlarge(!large)), h(ModeButton, { action: "stage-close", back: true, skin, settings, t, name, onClick: close2 })),
      h(
        "main",
        null,
        h(
          "figure",
          { ref: figure },
          h(
            "div",
            {
              className: "dsh-desk-pet",
              "data-pet": "calm",
              "data-pet-pose": pose,
              "data-pet-skin-kind": skinKindOf(skin),
              "data-pet-animated": String(animated),
              "data-pet-motion": settings.motionStyle,
              style: { position: "relative", width: size, height: size, ...motionStyle(meta) }
            },
            art?.rig ? h(RigArt, {
              key: art.id,
              meta: art,
              size,
              pose,
              animated,
              recordedOnly: settings.recordedOnly,
              quality: settings.rigQuality,
              stage: true,
              voice: voice.pulse,
              attentive: behavior(settings, "pointerReaction"),
              gaze,
              autonomous: behavior(settings, "autonomous"),
              decorations: settings.decorations
            }) : h(skinKindOf(skin) === "layers" ? WhaleArt : PetArt, { skin, pose, size, level: "calm" })
          ),
          h("span", { role: "status" }, t(voice.phase ? "stage." + voice.phase : "pose." + pose))
        ),
        h(
          "article",
          null,
          h("section", { ref: log, role: "log" }, rows.length ? rows.map((row, i) => h("p", { key: i, "data-mine": row.mine }, row.text)) : t("stage.start")),
          h(
            "footer",
            null,
            h("textarea", {
              value: draft + voice.partial,
              rows: 2,
              disabled: busy || !!voice.phase,
              placeholder: t("stage.input"),
              "aria-label": t("stage.input"),
              onChange: (e) => edit(e.target.value),
              onKeyDown: (e) => {
                if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                  e.preventDefault();
                  send();
                }
              }
            }),
            voice.mic && voice.hold && (!voice.phase || voice.holding) && h(
              "button",
              {
                type: "button",
                key: "hold",
                "data-action": "voice-hold",
                disabled: !voice.holding && (busy || running || !!draft),
                style: { touchAction: "none", userSelect: "none" },
                onPointerDown: press,
                onPointerUp: release,
                onPointerCancel: release,
                onLostPointerCapture: release,
                onKeyDown: press,
                onKeyUp: release,
                onBlur: () => {
                  if (typeof held.current === "string") {
                    held.current = null;
                    voice.stop();
                  }
                },
                onContextMenu: (e) => e.preventDefault()
              },
              t(voice.holding ? voice.phase === "listening" ? "mic.release" : "stage.processing" : "mic.press")
            ),
            voice.phase ? h(
              React.Fragment,
              null,
              voice.local && (listen || voice.monitoring) && h("meter", { ref: voice.meter, min: 0, max: 100, "aria-label": t("mic.level"), style: { width: 70 } }),
              listen && !voice.loop && !voice.holding && button2("finishInput", voice.finishInput, { "data-action": "voice-finish" }),
              button2(voice.loop ? "hangup" : voice.holding || listen || voice.phase === "processing" ? "cancel" : "stop", voice.stop, { "data-action": "voice-stop", className: "dp-stop" }),
              voice.loop && talk && button2(voice.streaming ? "skip" : "interrupt", voice.interrupt, { "data-action": "voice-interrupt" })
            ) : h(
              React.Fragment,
              null,
              voice.mic && button2("mic", () => voice.begin("mic"), { disabled: busy }),
              voice.tts && button2("read", () => voice.begin("read", last), { disabled: !last || busy }),
              voice.mic && voice.tts && button2("loop", () => voice.begin("loop"), { "data-action": "voice-loop", disabled: busy || running }),
              button2("send", () => send(), { disabled: busy || running || !draft.trim() || !sessionEvents(id)?.getSnapshot, className: "dp-send" })
            ),
            !voice.phase && h(VoiceSetup, { key: skin, skin, t, disabled: busy }),
            h("small", { role: "status" }, t(error || (voice.monitoring ? "mic.monitor" : voice.loop ? "stage.autoHint" : voice.holding ? "mic.holdHint" : "stage.hint")))
          )
        )
      )
    );
  }

  // src/client/moment-dock.js
  var updates = /* @__PURE__ */ new Set();
  var temporary = /* @__PURE__ */ new Map();
  function access(id, value) {
    return new Promise((resolve, reject) => {
      const request = window.indexedDB.open("dsh-desk-pet.moments", 1);
      request.onupgradeneeded = () => request.result.createObjectStore("cards");
      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        const db = request.result;
        try {
          const tx = db.transaction("cards", value === void 0 ? "readonly" : "readwrite");
          const cards = tx.objectStore("cards");
          const op = value === void 0 ? cards.get(id) : value === null ? cards.delete(id) : cards.put(value, id);
          tx.oncomplete = () => resolve(op.result);
          tx.onabort = () => reject(tx.error);
        } catch (error) {
          reject(error);
        } finally {
          db.close();
        }
      };
    });
  }
  async function publishMoment(id, card) {
    let saved = true;
    try {
      await access(id, card);
      temporary.delete(id);
    } catch {
      saved = false;
      temporary.set(id, card);
    }
    for (const update of updates) update(id, card);
    return saved;
  }
  function MomentDock({ sessionId }) {
    return sessionId ? h(React.Fragment, null, h(StageButton, { id: sessionId }), h(Card, { key: sessionId, id: sessionId })) : null;
  }
  function Card({ id }) {
    const [photo, setPhoto] = React.useState(null);
    const [large, expand] = React.useState(false);
    const [error, fail] = React.useState(false);
    React.useEffect(() => {
      let current = true;
      function update(key5, value) {
        if (id !== key5) return;
        current = false;
        fail(false);
        expand(false);
        setPhoto(value);
      }
      updates.add(update);
      if (temporary.has(id)) update(id, temporary.get(id));
      else access(id).then((value) => {
        if (current) setPhoto(value);
      }, () => {
      });
      return () => {
        current = false;
        updates.delete(update);
      };
    }, [id]);
    const t = services.t;
    if (photo?.ai !== true || typeof photo?.url !== "string" || !/^data:image\/png;base64,iVBORw0KGgo/.test(photo.url)) return null;
    const style = { cursor: "pointer", background: "transparent", border: 0, color: "inherit", padding: 0 };
    async function remove() {
      try {
        await access(id, null);
        temporary.delete(id);
      } catch {
        if (!temporary.has(id)) {
          fail(true);
          return;
        }
        temporary.set(id, null);
      }
      for (const update of updates) update(id, null);
    }
    return h(
      "div",
      { "data-companion-photo": photo.skin, style: { display: "flex", alignItems: "center", gap: 12, padding: "8px 12px", flexWrap: "wrap" } },
      h(
        "button",
        { type: "button", style, "aria-expanded": large, "aria-label": t(large ? "photo.small" : "photo.large"), onClick: () => expand(!large) },
        h("img", { src: photo.url, alt: photo.line, style: { display: "block", borderRadius: 10, width: large ? "min(320px,60vw,40vh)" : "104px", height: "auto" } })
      ),
      h(
        "div",
        { style: { flex: "1 1 130px", fontSize: 13, overflowWrap: "anywhere" } },
        h("strong", null, photo.name),
        h("div", { style: { margin: "4px 0" } }, photo.line),
        h("a", { href: photo.url, download: photo.skin + "-moment.png" }, t("photo.save")),
        h("button", { type: "button", style: { ...style, marginLeft: 14 }, onClick: remove }, t("photo.remove")),
        error && h("div", { role: "alert" }, t("photo.removeFailed"))
      )
    );
  }

  // src/client/original-clock.js
  function sampleOriginal(box, pose, quality, quiet) {
    if (!box?.getAnimations || quality === "high") return;
    const loops = box.getAnimations({ subtree: true }).filter((a) => a.animationName?.startsWith("dsh-") && a.effect?.getTiming().iterations === Infinity);
    if (!loops.length) return;
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    if (reduced?.matches) return;
    const offsets = loops.map((a) => a.currentTime || 0);
    const targets = new Set(loops.map((a) => a.effect.target));
    for (const node of targets) node.setAttribute("data-sampled", "");
    const start = performance.now();
    let timer, deadline = start;
    function tick() {
      const now2 = performance.now();
      const fps = pose === "idle-calm" ? quality === "eco" ? 8 : 12 : quality === "eco" ? 12 : 20;
      const delay = 1e3 / (quiet() ? Math.min(8, fps) : fps);
      if (!box.isConnected) return;
      if (!document.hidden) {
        for (let i = 0; i < loops.length; i++) loops[i].currentTime = offsets[i] + now2 - start;
      }
      deadline = Math.max(deadline + delay, now2 + delay / 2);
      timer = setTimeout(tick, deadline - now2);
    }
    reduced?.addEventListener?.("change", stop);
    tick();
    return stop;
    function stop() {
      reduced?.removeEventListener?.("change", stop);
      clearTimeout(timer);
      for (const node of targets) node.removeAttribute("data-sampled");
    }
  }

  // src/client/sequence.js
  function playable(skin, list) {
    return (list || []).filter((k) => skin.kind === "slime" || skin.poses?.[k]?.body);
  }
  function sequenceParts(skin, seq, repeat, last) {
    const repeats = repeat ? playable(skin, seq?.repeat) : [];
    const loop = repeats.length ? repeats : playable(skin, seq?.loop);
    const variants2 = playable(skin, seq?.variants);
    const weighted = new Set(variants2).size < variants2.length;
    return {
      intro: playable(skin, seq?.start),
      loop,
      pick: loop.length ? null : chooseLine(variants2, weighted ? null : last),
      end: playable(skin, seq?.end)
    };
  }
  function availableReactions(skin, event) {
    return (skin?.motion?.reactions?.[event] || []).filter((item) => playable(skin, item.loop).length);
  }
  function timing(event, seq, motion, idleMs, parts) {
    const tick = 1e3 / (seq?.fps || 4);
    const count = (parts?.intro?.length ?? seq?.start?.length ?? 0) + Math.max(1, parts?.loop?.length ?? seq?.loop?.length ?? 0);
    const duration = idleMs || motion?.durations?.[event] || actions[event]?.duration || Math.max(1800, count * tick);
    return { duration, ms: Math.min(tick, duration / count), endMs: Math.min(tick, 800 / (seq?.end?.length || 1)), compressed: count * tick > duration };
  }
  function playback(parts, clock2) {
    const { intro, loop, pick, end } = parts;
    const frames = [];
    for (let i = 0; i * clock2.ms < clock2.duration - 1e-3; i++) {
      const key5 = intro[i] || (loop.length ? loop[(i - intro.length) % loop.length] : pick);
      const ms = Math.min(clock2.ms, clock2.duration - i * clock2.ms);
      if (frames.length && frames.at(-1).key === key5) frames.at(-1).ms += ms;
      else frames.push({ key: key5, ms });
    }
    for (const key5 of end || []) frames.push({ key: key5, ms: clock2.endMs });
    return frames;
  }
  function inspectMotion(motion, art, defaults) {
    const activities = motion.pastimes?.length ? motion.pastimes : defaults;
    const routes = Object.entries(motion.reactions || {}).flatMap(([key5, items]) => items.map((item) => [key5, item]));
    const allSequences = [...Object.entries(motion.sequences || {}), ...routes];
    const broken = allSequences.filter(([, seq]) => Object.values(seq).some((list) => Array.isArray(list) && list.some((key5) => !art[key5])));
    const inactive = [...new Set(routes.map(([key5]) => key5).filter((key5) => idleActivities.includes(key5) && !activities.includes(key5)))];
    return { allSequences, broken, inactive };
  }
  function useSequence(skin, pose, snapshot, enabled, pastime2) {
    const [frame, setFrame] = React.useState(null);
    const prior = React.useRef(null);
    const last = React.useRef({});
    const { settings, sessionId } = snapshot;
    const history = React.useRef(/* @__PURE__ */ new Map());
    const pat = snapshot.reaction?.pose === pose ? snapshot.reaction : null;
    const selected = localPose(settings, skin, pose);
    const active = !selected && enabled && settings.routines && settings.defaultActions[skin?.id] !== true;
    const event = idleActivities.includes(pose) ? pastime2 === pose ? pose : null : pose;
    const base = skin?.motion?.sequences?.[pose];
    const options = active && event && !(pat?.repeat && base?.repeat?.length) ? availableReactions(skin, event) : [];
    React.useEffect(() => {
      const old = prior.current;
      prior.current = null;
      setFrame(null);
      if (!active || !skin || !window.setTimeout) return;
      const slot = skin.id + ":" + pose;
      const recent2 = history.current.get(slot) || [];
      const bundle = rotateChoice(options, recent2);
      if (bundle) {
        if (history.current.size >= 64) history.current.delete(history.current.keys().next().value);
        history.current.set(slot, recent2);
      }
      const seq = bundle || base;
      const ending = old && old.skin === skin && old.sessionId === sessionId && pose.startsWith("idle-") && old.pose !== pose ? playable(skin, old.seq.end) : [];
      if (seq) prior.current = { skin, sessionId, seq, pose };
      if (!seq && !ending.length) return;
      const historyKey = skin.id + ":" + pose;
      const { intro, loop, pick } = sequenceParts(skin, seq, pat?.repeat, last.current[historyKey]);
      if (pick) last.current[historyKey] = pick;
      const clock2 = timing(pose, seq, skin.motion, pastime2 === pose ? personality(skin).duration : null, { intro, loop });
      let timer, i = 0;
      function step() {
        let key5, ms = clock2.ms;
        if (i < ending.length) {
          key5 = ending[i];
          ms = Math.min(1e3 / old.seq.fps, 800 / ending.length);
        } else if (i < ending.length + intro.length) key5 = intro[i - ending.length];
        else if (loop.length) key5 = loop[(i - ending.length - intro.length) % loop.length];
        else key5 = pick;
        setFrame(key5 ? { pose, sessionId, skin, key: key5, bundle, pat, event } : null);
        i++;
        if (i <= ending.length + intro.length || loop.length > 1) timer = window.setTimeout(step, ms);
      }
      step();
      return () => window.clearTimeout(timer);
    }, [skin, sessionId, active, pose, pat, event]);
    const live = active && frame?.pose === pose && frame.skin === skin && frame.sessionId === sessionId && frame.pat === pat && frame.event === event ? frame : null;
    return { frame: selected || live?.key, bundle: live?.bundle, pending: options.length > 0 && !live };
  }
  function Timeline({ meta, setMeta, art, t, locked, expanded }) {
    const [event, setEvent] = React.useState("reading");
    const [phase, setPhase] = React.useState("start");
    const [playing, setPlaying] = React.useState(false);
    const [index, setIndex] = React.useState(0);
    const source = meta.sequences?.[event] || { fps: 4 };
    const frames = source[phase] || [];
    const current = frames[index] || frames[0];
    const url = art[current]?.url;
    React.useEffect(() => {
      if (!playing || !frames.length) return;
      const timer = window.setTimeout(() => setIndex((index + 1) % frames.length), 1e3 / source.fps);
      return () => window.clearTimeout(timer);
    }, [index, playing, frames, source.fps]);
    React.useEffect(() => {
      reset();
    }, [locked, expanded, art, meta.sequences]);
    function reset() {
      setIndex(0);
      setPlaying(false);
    }
    function change2(patch) {
      reset();
      setMeta({ ...meta, sequences: { ...meta.sequences, [event]: { ...source, ...patch } } });
    }
    function shift(i, j) {
      const items = frames.slice();
      items.splice(j, 0, items.splice(i, 1)[0]);
      change2({ [phase]: items });
    }
    function select(label2, list, value, update, title) {
      return h(
        "select",
        { "aria-label": label2, value, onChange: (e) => {
          reset();
          update(e.target.value);
        } },
        list.map((k) => h("option", { key: k, value: k }, title(k)))
      );
    }
    const pose = (k) => t("pose." + k);
    const phaseTitle = (k) => t("seq." + k);
    const phases = ["start", "loop", "end", "variants", ...event === "petted" ? ["repeat"] : []];
    const valid2 = normalizeMotion({ sequences: meta.sequences }).sequences;
    return h(
      "details",
      { name: "dp-making", className: "dp-community", onToggle: (e) => {
        if (!e.currentTarget.open) reset();
      } },
      h("summary", null, t("seq.title") + " · " + Object.keys(valid2 || {}).length),
      h(
        "fieldset",
        { disabled: locked, style: { border: 0, minWidth: 0, padding: 0, margin: 0 } },
        meta.reactions?.[event]?.length > 0 && h("p", { className: "dp-note" }, t("hub.routeWins")),
        phase === "variants" && source.loop?.length > 0 && h("p", { className: "dp-warning" }, t("hub.loopWins")),
        h("p", { className: "dp-note" }, t(phase === "variants" ? "seq.weights" : "seq.hint")),
        h(
          "div",
          { className: "dp-actions" },
          select(t("bind.title"), poseKeys, event, (v) => {
            setEvent(v);
            setPhase("start");
          }, pose),
          select(t("seq.title"), phases, phase, setPhase, phaseTitle),
          select(t("seq.add"), ["", ...poseKeys.filter((k) => art[k])], "", (k) => {
            if (k && frames.length < 24) change2({ [phase]: [...frames, k] });
          }, (k) => k ? pose(k) : t("seq.add")),
          h("label", null, source.fps + " fps ", h("input", { type: "range", min: 1, max: 12, value: source.fps, onChange: (e) => change2({ fps: Number(e.target.value) }) }))
        ),
        frames.map((key5, i) => h(
          "div",
          { key: i, className: "dp-actions" },
          h("span", { style: { flex: 1 } }, i + 1 + " · " + pose(key5) + (art[key5] ? "" : " ⚠")),
          ...[-1, 1].map((dir) => h("button", { key: dir, type: "button", disabled: i + dir < 0 || i + dir >= frames.length, onClick: () => shift(i, i + dir) }, dir < 0 ? "↑" : "↓")),
          h("button", { type: "button", onClick: () => change2({ [phase]: frames.filter((_, n) => i !== n) }) }, "×")
        )),
        frames.length > 0 && h(
          "div",
          { className: "dp-actions" },
          url && h("img", { src: url, width: 88, height: 88, alt: pose(current) }),
          h("button", { type: "button", onClick: () => setPlaying(!playing) }, t(playing ? "preview.pause" : "preview.play")),
          h("button", { type: "button", onClick: () => change2({ [phase]: [] }) }, t("seq.clear"))
        )
      )
    );
  }

  // image-format.js
  function matchesArtwork(file, bytes) {
    if (bytes.length < 20) return false;
    const at = (offset, text) => {
      for (let i = 0; i < text.length; i++) if (bytes[offset + i] !== text.charCodeAt(i)) return false;
      return true;
    };
    switch (file.split(".").pop().toLowerCase()) {
      case "png":
        return at(0, "PNG\r\n\n") && at(12, "IHDR") && at(bytes.length - 8, "IEND");
      case "gif":
        return at(0, "GIF87a") || at(0, "GIF89a");
      case "webp":
        return at(0, "RIFF") && at(8, "WEBP");
      default:
        return false;
    }
  }

  // skin-pack.js
  function crc32(bytes) {
    let sum = -1;
    for (const byte of bytes) {
      sum ^= byte;
      for (let bit = 0; bit < 8; bit++) sum = sum >>> 1 ^ (sum & 1 ? 3988292384 : 0);
    }
    return ~sum >>> 0;
  }
  function zip(entries) {
    const content = [], directory = [];
    let offset = 0, length = 0;
    for (const [file, data] of entries) {
      const name = new TextEncoder().encode(file);
      const head = new DataView(new ArrayBuffer(30));
      head.setUint32(0, 67324752, true);
      head.setUint16(4, 20, true);
      head.setUint16(6, 2048, true);
      head.setUint16(12, 33, true);
      head.setUint32(14, crc32(data), true);
      head.setUint32(18, data.length, true);
      head.setUint32(22, data.length, true);
      head.setUint16(26, name.length, true);
      const index = new DataView(new ArrayBuffer(46));
      index.setUint32(0, 33639248, true);
      index.setUint16(4, 20, true);
      new Uint8Array(index.buffer, 6, 26).set(new Uint8Array(head.buffer, 4));
      index.setUint32(42, offset, true);
      directory.push(index, name);
      content.push(head, name, data);
      length += 46 + name.length;
      offset += 30 + name.length + data.length;
    }
    const end = new DataView(new ArrayBuffer(22));
    end.setUint32(0, 101010256, true);
    end.setUint16(8, entries.length, true);
    end.setUint16(10, entries.length, true);
    end.setUint32(12, length, true);
    end.setUint32(16, offset, true);
    const blob = new Blob([...content, ...directory, end], { type: "application/zip" });
    if (blob.size > 32 * 1048576) throw Error("skin.limits");
    return blob;
  }
  function validNewSkinId(id) {
    return typeof id === "string" && /^[a-z0-9][a-z0-9_-]{0,47}$/.test(id) && !Object.hasOwn(bundledNames, id) && !/^(drafts|slime|previews|catalog-previews|con|prn|aux|nul|com\d|lpt\d)$/.test(id);
  }
  async function makeSkinPack({ id, zh, en, personality: personality2, files, speech, persona, bindings, sequences, effects, art = {}, motion = {}, reactions, pastimes, overhang, preview }) {
    if (!validNewSkinId(id)) throw Error("skin.badId");
    if (!files["idle-calm"]) throw Error("maker.need");
    const poses = {};
    const entries = [];
    let total = 0;
    const strips = {};
    const paths2 = /* @__PURE__ */ new Map();
    async function add(file, stem) {
      if (art && Object.keys(art).length && paths2.has(file)) return paths2.get(file);
      const ext = file.name.match(/\.(png|webp|gif)$/i)?.[1].toLowerCase();
      total += file.size;
      if (!ext || file.size > 4 * 1048576 || total > 32 * 1048576) throw Error("skin.limits");
      const path2 = stem + "." + ext;
      const bytes = new Uint8Array(await file.arrayBuffer());
      if (!matchesArtwork(path2, bytes)) throw Error("maker.format");
      paths2.set(file, path2);
      entries.push([path2, bytes]);
      return path2;
    }
    for (const key5 of poseKeys) {
      if (!files[key5]) continue;
      poses[key5] = { body: await add(files[key5], key5) };
      const item = art[key5];
      if (item?.clip) strips[key5] = item.clip;
      for (const [layer, file] of Object.entries(item?.layers || {})) {
        if (!/^[a-zA-Z0-9_-]+$/.test(layer) || layer === "body") throw Error("maker.format");
        poses[key5][layer] = await add(file, key5 + "-" + layer);
      }
    }
    for (const key5 of required) if (!poses[key5]) {
      poses[key5] = poses["idle-calm"];
      if (strips["idle-calm"]) strips[key5] = strips["idle-calm"];
    }
    const cover = preview || art["idle-calm"]?.still;
    const name = { zh: zh.trim() || en.trim() || id, en: en.trim() || zh.trim() || id };
    const manifest = {
      id,
      name,
      version: "1.0.0",
      renderer: "layers",
      overhang,
      preview: cover ? await add(cover, "preview") : poses["idle-calm"].body,
      minPluginVersion: normalizeMotion({ reactions }).reactions ? "2.6.0" : Object.keys(strips).length ? "2.1.0" : normalizeMotion({ effects }).effects ? "2.1.0" : normalizeMotion({ sequences }).sequences ? "2.0.0" : "1.5.0",
      persona: publicPersona(persona),
      motion: normalizeMotion({ ...motion, strips, reactions, pastimes, personality: personality2, sequences, effects, bindings: Object.fromEntries(Object.entries(bindings || {}).filter(([, target]) => Object.hasOwn(files, target) && !!files[target])) }),
      speech: normalizeSpeech(speech),
      poses
    };
    const json = new TextEncoder().encode(JSON.stringify(manifest, null, 2));
    if (json.length > 65536) throw Error("maker.manifestSize");
    entries.unshift(["manifest.json", json]);
    return zip(entries);
  }

  // src/client/photo-activities.js
  var favorites = {
    playful: ["snack", "clouds", "bubbles", "sketch"],
    focused: ["book", "work", "code", "sketch"],
    quiet: ["tea", "book", "plants", "music"]
  };
  var routines = /* @__PURE__ */ new Map([
    ["deepseek", ["shells clouds", "shells sketch", "shells stars", "stars shells"]],
    ["whale", ["plants tea", "plants snack", "tea plants", "tea book"]],
    ["whale-hoodie", ["work code", "code work", "code sketch", "dream book"]],
    ["slime", ["bubbles morning", "bubbles plants", "bubbles clouds", "stars bubbles"]],
    ["sakiko", ["music book", "music tea", "music dream", "score tea"]]
  ]);
  var pastime = /* @__PURE__ */ new Map([["working-calm", "work"], ["reading", "book"], ["idle-full", "tea"], ["sleeping", "rest"], ["executing", "code"]]);
  var topics = [
    ["music", /钢琴|音乐|弹琴|听歌|旋律|\b(piano|music|song)\b/i],
    ["book", /看书|读书|小说|阅读|\b(books?|novel|reading)\b/i],
    ["tea", /咖啡|喝茶|下午茶|\b(tea|coffee)\b/i],
    ["snack", /蛋糕|点心|甜品|烘焙|\b(cake|pastry|baking)\b/i],
    ["sketch", /绘画|画画|素描|\b(sketch|painting|drawing)\b/i],
    ["plants", /园艺|种花|浇花|花店|植物|\b(gardening|plants?|flowers?)\b/i],
    ["shells", /海洋|贝壳|海边|\b(ocean|beach|seashells?)\b/i],
    ["stars", /天文|观星|星空|\b(astronomy|stargazing)\b/i],
    ["rest", /午睡|睡觉|晚安|\b(nap|sleep)\b/i],
    ["code", /程序员|编程|代码|开发者|\b(coding|programmer|developer)\b/i],
    ["work", /工作|\bwork\b/i]
  ];
  function interests(text) {
    return topics.filter(([, pattern]) => pattern.test(text)).map(([key5]) => key5);
  }
  function takeMoment(previous, date = /* @__PURE__ */ new Date(), random = Math.random, profile = "playful", topic, id, role = "", pastimes = []) {
    const hour = date.getHours();
    const period = hour < 6 ? 3 : hour < 11 ? 0 : hour < 17 ? 1 : hour < 20 ? 2 : 3;
    const late = hour < 6 || hour >= 22;
    const recent2 = Array.isArray(previous) ? previous : [previous];
    const fit = (key6) => {
      if (key6 === "music" && late) return "score";
      if (key6 === "stars" && period < 2) return "book";
      if (period === 3 && ["clouds", "work", "snack", "plants"].includes(key6)) return null;
      if (late && ["code", "bubbles", "tea"].includes(key6)) return null;
      return key6;
    };
    const eligible = (keys) => keys.map(fit).filter((k) => k && !recent2.includes(k));
    const routine = eligible(routines.get(id)?.[period].split(" ") || []);
    const hobbies = eligible(interests(role));
    const personal = eligible(pastimes.map((p) => pastime.get(p)));
    const general = eligible([["morning", "book", "clouds"], ["work", "book", "clouds", "rest"], ["clouds", "book", "dream"], ["rest", "stars", "dream"]][period]);
    const style = eligible(favorites[profile] || favorites.playful);
    const hint = eligible([topic])[0];
    const related = !!hint && random() < 0.7;
    const pool = [...hobbies, ...hobbies, ...routine, ...routine, ...personal, ...general, ...style, ...routine.slice().reverse()];
    const key5 = related ? hint : pool[Math.floor(random() * pool.length)] || "dream";
    return { key: key5, period, time: date.toTimeString().slice(0, 5), related };
  }

  // src/client/photo-props.js
  function drawActivity(ctx, key5, oval) {
    const rect = (x, y, w, h2, r, color) => {
      ctx.beginPath();
      ctx.roundRect(x, y, w, h2, r);
      ctx.fillStyle = color;
      ctx.fill();
    };
    const shadow = () => oval(68, 474, 53, 8, "#58374138");
    ctx.save();
    if (key5 === "shells") {
      shadow();
      for (const [x, y, r, c] of [[48, 448, 34, "#fff0c8"], [89, 457, 25, "#ffad97"]]) {
        ctx.save();
        ctx.translate(x, y);
        for (let i = -3; i <= 3; i++) {
          ctx.rotate(i * 0.28);
          oval(0, -r * 0.24, r * 0.24, r * 0.72, i % 2 ? c : "#ffd6bc");
          ctx.rotate(-i * 0.28);
        }
        rect(-r * 0.38, r * 0.24, r * 0.76, 9, 4, c);
        ctx.restore();
      }
    } else if (key5 === "plants") {
      shadow();
      for (const [x, y] of [[48, 378], [82, 348]]) {
        rect(x - 3, y, 6, 440 - y, 2, "#397858");
        oval(x - 9, y + 37, 14, 7, "#629e67");
        for (let i = 0; i < 8; i++) oval(x + Math.sin(i * Math.PI / 4) * 18, y + Math.cos(i * Math.PI / 4) * 18, 10, 10, "#ffc24f");
        oval(x, y, 13, 13, "#8b5031");
      }
      rect(30, 421, 72, 52, 12, "#c26a50");
      rect(24, 416, 84, 16, 6, "#f49969");
    } else if (key5 === "bubbles") {
      for (const [x, y, r] of [[65, 357, 38], [109, 280, 19], [46, 234, 14], [648, 185, 35], [603, 122, 12]]) {
        const gleam = ctx.createLinearGradient(x - r, y - r, x + r, y + r);
        gleam.addColorStop(0, "#ffffffe0");
        gleam.addColorStop(0.55, "#97faff42");
        gleam.addColorStop(1, "#ff93e5ee");
        oval(x, y, r, r, gleam);
        ctx.strokeStyle = "#ffffffcc";
        ctx.lineWidth = 2;
        ctx.stroke();
        oval(x - r * 0.34, y - r * 0.45, r * 0.23, r * 0.14, "white");
      }
    } else if (key5 === "music" || key5 === "score") {
      shadow();
      rect(63, 383, 7, 89, 3, "#533b51");
      rect(15, 354, 103, 77, 5, "#584555");
      rect(20, 359, 93, 65, 3, "#fff4d7");
      for (let i = 0; i < 5; i++) rect(27, 377 + i * 7, 79, 1, 0, "#877265");
      for (const [x, y] of [[36, 400], [57, 392], [82, 396], [98, 386]]) {
        oval(x, y, 5, 4, "#443951");
        rect(x + 3, y - 21, 2, 21, 1, "#443951");
      }
    } else if (key5 === "code" || key5 === "work") {
      shadow();
      rect(16, 392, 104, 74, 7, "#323853");
      rect(22, 398, 92, 62, 4, "#1b2843");
      for (let i = 0; i < 5; i++) rect(30 + i % 2 * 10, 407 + i * 10, 25 + i * 8, 4, 2, i % 2 ? "#86e3b6" : "#ffc478");
      rect(10, 464, 116, 8, 4, "#d6e1ee");
    } else if (key5 === "tea" || key5 === "snack" || key5 === "morning") {
      shadow();
      oval(64, 465, 53, 10, "#fff3d9");
      if (key5 === "snack") {
        rect(30, 424, 68, 39, 6, "#fff3cd");
        rect(30, 440, 68, 6, 2, "#ef8977");
        rect(28, 417, 72, 11, 5, "#fffaf0");
        oval(66, 410, 11, 10, "#d95658");
      } else {
        oval(97, 433, 19, 17, "#fff4d8");
        oval(97, 433, 11, 10, "#c99067");
        rect(23, 409, 67, 52, 17, "#fff4d8");
        oval(56, 411, 33, 8, "#fbebcc");
        oval(56, 411, 27, 5, "#ab6336");
      }
    } else if (key5 === "sketch" || key5 === "book") {
      shadow();
      for (let i = 0; i < 3; i++) {
        const x = 18 + i * 4, y = 454 - i * 17;
        rect(x, y, 91, 18, 5, ["#567aa1", "#ad6752", "#55a496"][i]);
        rect(x + 10, y + 4, 81, 10, 2, "#fff7e1");
      }
    }
    ctx.restore();
  }

  // src/client/moment.js
  var moments = {
    shells: ["thinking", "在给海边捡来的贝壳排队。", "Sorting seashells from the beach."],
    plants: ["idle-calm", "在照料窗台上的小花。", "Tending flowers on the windowsill."],
    code: ["executing", "在调试一个小程序。", "Debugging a little program."],
    bubbles: ["idle-calm", "在追一串彩色泡泡。", "Chasing rainbow bubbles."],
    score: ["reading", "在灯下悄悄标记明天要练的乐谱。", "Marking tomorrow’s piano score by lamplight."],
    music: ["working-calm", "在练习喜欢的旋律。", "Practicing a favorite melody."],
    tea: ["idle-full", "刚好到了喝茶的时间。", "Taking a tea break."],
    sketch: ["thinking", "正在构思一幅小画。", "Planning a little drawing."],
    snack: ["idle-full", "想来一份甜点。", "Thinking about a pastry."],
    morning: ["idle-calm", "在窗边晒一会儿太阳。", "Catching some morning sun."],
    book: ["reading", "刚翻到故事最精彩的地方。", "Just got to the best part of the story."],
    work: ["working-calm", "正在整理今天的灵感。", "Putting today’s ideas in order."],
    rest: ["sleeping", "眯一会儿，等下见。", "Just a little nap. See you soon."],
    clouds: ["thinking", "在猜那朵云会飘去哪儿。", "Wondering where that cloud is going."],
    stars: ["idle-calm", "在窗边数星星。", "Counting stars by the window."],
    dream: ["thinking", "想一想明天要做的事。", "Thinking about tomorrow."]
  };
  function recentTopic(entries) {
    let seen = 0;
    for (let i = (entries?.length || 0) - 1; i >= 0 && seen < 6 && i >= entries.length - 60; i--) {
      const ev = entries[i]?.event || entries[i];
      if (!["user/message", "assistant/message"].includes(ev?.type)) continue;
      seen++;
      const text = replyText(ev.data?.message?.content || ev.data?.content).slice(0, 1200);
      const [match] = interests(text);
      if (match) return match;
    }
  }
  var recent = /* @__PURE__ */ new Map();
  function remember(id, key5) {
    recent.set(id, [key5, ...(recent.get(id) || []).filter((k) => k !== key5)].slice(0, 2));
  }
  function newScene(id, previous, native = false) {
    const prefs = photoSettings(id);
    if (prefs.mode === "auto") prefs.mode = "local";
    const sessionId = companionSession(id);
    const meta = skinMeta(id);
    const profile = profileName(meta);
    let topic;
    if ((native || prefs.context) && sessionId) {
      try {
        topic = recentTopic(sessionEvents(sessionId)?.getSnapshot()?.entries);
      } catch {
      }
    }
    const last = recent.get(id) || [];
    const history = previous && !last.includes(previous) ? [previous, ...last].slice(0, 2) : last;
    const role = readRole(id, services.t).prompt;
    const moment = takeMoment(history, /* @__PURE__ */ new Date(), Math.random, profile, topic, id, role, meta?.motion?.pastimes);
    return { ...moment, profile, prefs, origin: store.get().speechScope, lang: services.language() };
  }
  function chatPhotoPrompt(id, t) {
    const scene = newScene(id, null, true);
    remember(id, scene.key);
    const activity = moments[scene.key][scene.lang === "zh" ? 1 : 2];
    const light = t("photo.light" + scene.period);
    const detail = t("photo.detail" + Math.floor(Math.random() * 3));
    return t(Math.random() < 0.5 ? "photo.request" : "photo.candid", { time: scene.time, activity, light, detail, mood: t("profile." + scene.profile) });
  }
  async function renderPhoto(id, moment, caption, svg) {
    const canvas = document.createElement("canvas");
    canvas.width = 720;
    canvas.height = 640;
    const ctx = canvas.getContext("2d");
    const { period, time, key: key5 } = moment;
    const [top, bottom, roof] = [
      ["#86caeb", "#ffe5ae", "#928eae"],
      ["#62b9ec", "#ddf5ff", "#7196b0"],
      ["#9382d5", "#ffb182", "#83668f"],
      ["#192651", "#655d99", "#35315c"]
    ][period];
    const sky = ctx.createLinearGradient(0, 0, 0, 450);
    sky.addColorStop(0, top);
    sky.addColorStop(1, bottom);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 720, 500);
    function oval(x, y, w, h2, c) {
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.ellipse(x, y, w, h2, 0, 0, 2 * Math.PI);
      ctx.fill();
    }
    if (period === 3) {
      for (let i = 1; i <= 55; i++) oval(i * 137 % 720, i * i * 13 % 270, 2, 2, "#fff8df");
    } else {
      for (const [x, y] of [[40, 130], [490, 196], [163, 70]]) {
        oval(x, y, 78, 12, "#ffffff88");
        oval(x - 13, y - 12, 40, 16, "#ffffff88");
      }
    }
    oval(539, period === 2 ? 220 : 88, 44, 44, "#fff3c9");
    for (let i = 0; i < 14; i++) {
      const y = 260 + i * 73 % 109;
      ctx.fillStyle = roof;
      ctx.fillRect(i * 56, y, 55, 210);
      ctx.fillStyle = period === 3 ? "#ffda89" : "#ffffff66";
      for (let j = 0; j < 4; j++) ctx.fillRect(i * 56 + 12 + j % 2 * 22, y + 16 + Math.floor(j / 2) * 24, 9, 12);
    }
    ctx.fillStyle = "#ffeedc";
    for (const x of [100, 600]) ctx.fillRect(x, 0, 18, 460);
    ctx.fillRect(0, 431, 720, 18);
    ctx.fillStyle = "#d6a985";
    ctx.fillRect(0, 449, 720, 81);
    if (!svg) oval(360, 476, 174, 15, "#573b6238");
    const pose = moments[key5][0];
    async function image(src) {
      if (!src.startsWith("data:image/svg+xml;") && new URL(src, document.baseURI).origin !== location.origin) throw Error("local artwork only");
      const img = new Image();
      img.src = src;
      await img.decode();
      return img;
    }
    if (svg) {
      const img = await image("data:image/svg+xml;charset=utf-8," + encodeURIComponent(new XMLSerializer().serializeToString(svg)));
      ctx.drawImage(img, 150, 98, 420, 420);
    } else {
      const layers = layersOf(id, pose, true);
      if (!layers?.body) throw Error("no artwork");
      const meta = skinMeta(id);
      const actual = Object.keys(meta.poses).find((k) => meta.poses[k] === layers);
      const strip = meta.motion?.strips?.[actual];
      const parts = spriteLayers.map(([part]) => part).filter((part) => part !== "blink" && layers[part]);
      const images = await Promise.all(parts.map((part) => image(layers[part])));
      images.forEach((img, i) => {
        const frames = strip?.layer === parts[i] ? strip.frames : 1;
        ctx.drawImage(img, 0, 0, img.width / frames, img.height, 130, 65, 460, 460);
      });
    }
    drawActivity(ctx, key5 === "code" && skinMeta(id)?.builtin ? "tea" : key5, oval);
    let reference;
    if (moment.prefs.mode === "custom" && moment.prefs.source) {
      const crop = document.createElement("canvas");
      crop.width = 720;
      crop.height = 530;
      crop.getContext("2d").drawImage(canvas, 0, 0);
      reference = crop.toDataURL("image/png").split(",")[1];
    }
    ctx.fillStyle = "#fffaf3";
    ctx.fillRect(0, 530, 720, 110);
    ctx.fillStyle = "#443951";
    ctx.font = "bold 24px sans-serif";
    ctx.fillText(companionName(id), 32, 570, 530);
    ctx.font = "22px monospace";
    ctx.fillText(time, 610, 570);
    ctx.font = "24px sans-serif";
    ctx.fillText(caption, 32, 610, 656);
    return { url: canvas.toDataURL("image/png"), reference };
  }
  function Moment({ id, t, fallback }) {
    const [scene, setScene] = React.useState(() => newScene(id));
    const [result, setResult] = React.useState(null);
    const [status2, setStatus] = React.useState("");
    const ref = React.useRef(null);
    const [pose, zh, en] = moments[scene.key];
    const line = scene.lang === "zh" ? zh : en;
    const sent = React.useRef(null);
    const mounted = React.useRef(null);
    async function send(photo) {
      const valid2 = () => mounted.current === photo.scene;
      setStatus("photo.sending");
      try {
        const session = await openMomentChat(id, photo.origin, valid2);
        const saved = await publishMoment(session, { ai: true, skin: id, name: photo.name, line: photo.line, url: photo.url });
        if (valid2()) setStatus(saved ? "photo.sent" : "photo.temporary");
      } catch {
        if (valid2()) setStatus("photo.failed");
      }
    }
    React.useEffect(() => {
      mounted.current = scene;
      const origin = scene.origin;
      const name = companionName(id);
      let active = true;
      const controller = new AbortController();
      let timer;
      setStatus("");
      renderPhoto(id, scene, line, ref.current?.querySelector("svg")).then(async ({ url: url2, reference }) => {
        if (!active || sent.current === scene) return;
        sent.current = scene;
        remember(id, scene.key);
        const photo = { scene, url: url2, line, origin, name };
        if (reference) {
          setResult({ ...photo, generating: true });
          timer = setTimeout(() => controller.abort(), 3e5);
          try {
            const generated = await studioPhoto(scene, reference, controller.signal);
            if (generated) {
              photo.url = generated;
              photo.ai = true;
            }
          } catch {
          } finally {
            clearTimeout(timer);
          }
        }
        if (!active) return;
        setResult(photo);
        if (photo.ai) send(photo);
      }, () => {
        if (active) setResult({ scene, line });
      });
      return () => {
        active = false;
        mounted.current = null;
        clearTimeout(timer);
        controller.abort();
      };
    }, [id, scene, line]);
    const ready = result?.scene === scene && result.line === line;
    const url = ready && result.url;
    return h(
      "div",
      { className: "dp-detail" },
      skinMeta(id)?.kind === "slime" && h("div", { ref, hidden: true }, h(PetArt, { preview: "moment", pose, level: "calm", size: 420 })),
      url ? h("img", { src: url, alt: line, style: { width: "100%", borderRadius: 12 } }) : h("div", { role: "status" }, t(ready ? "photo.error" : "skin.loading")),
      fallback && h("div", { className: "dp-note", role: "status" }, t("photo.chatFailed")),
      url && scene.prefs.mode !== "local" && h(
        "div",
        { className: "dp-note", role: "status" },
        t(result.generating ? "photo.generating" : result.ai ? "photo.generated" : "photo.fallback")
      ),
      url && scene.related && h("div", { className: "dp-note" }, t("photo.related")),
      h(
        "div",
        { className: "dp-actions" },
        h("button", { type: "button", disabled: !ready || !!result?.generating, onClick: () => setScene(newScene(id, scene.key)) }, t(scene.prefs.mode === "local" ? "photo.again" : "photo.againAI")),
        url && h("a", { download: id + "-" + scene.time.replace(":", "") + ".png", href: url }, t("photo.save"))
      ),
      url && status2 && h(
        "div",
        { role: "status", className: "dp-note" },
        t(status2),
        status2 === "photo.failed" && h("button", { type: "button", onClick: () => send({ ...result, origin: store.get().speechScope }) }, t("photo.retry"))
      ),
      url && !result.ai && !result.generating && h(
        "details",
        null,
        h("summary", null, t("photo.prompt")),
        h("p", { className: "dp-note" }, t("photo.hint")),
        h("textarea", {
          readOnly: true,
          rows: 4,
          style: { width: "100%" },
          onFocus: (e) => e.target.select(),
          value: t("photo.draw", { time: scene.time, line })
        })
      )
    );
  }

  // src/client/controls.js
  var button = (title, onClick, props = {}) => h("button", { type: "button", onClick, ...props }, title);
  function Manager({ skin, t, busy, run, catalog = [] }) {
    const [id, setId] = React.useState("");
    const [confirm, setConfirm] = React.useState("");
    const [file, setFile] = React.useState(null);
    if (skin.kind === "slime") return null;
    const conflict = !!id && (!!skinMeta(id) || catalog.some((item) => item.id === id));
    const problem = conflict ? "v.idTaken" : id && !validNewSkinId(id) ? "v.idFormat" : "";
    const canCopy = !skin.needsRepair && !!id && !problem;
    function accept() {
      const task = confirm === "replace" ? importSkin([file], "zip", skin.id) : manageSkin(confirm, skin.id, id);
      run(task, "v.done");
      setConfirm("");
      setFile(null);
    }
    return h(
      "details",
      { name: "dp-installed" },
      h("summary", null, t("v.manage")),
      h("p", { className: "dp-note" }, t("v.manageHint")),
      h(
        "div",
        { className: "dp-actions dp-community" },
        h("input", {
          type: "text",
          maxLength: 48,
          "data-action": "copy-id",
          "aria-invalid": !!problem,
          placeholder: t("v.copyId"),
          "aria-label": t("v.copyId"),
          value: id,
          onChange: (e) => {
            setId(e.target.value.trim());
            setConfirm("");
          }
        }),
        button(t("v.copy"), () => setConfirm("copy"), { "data-action": "copy-companion", disabled: busy || !canCopy }),
        skin.backupVersion && button(t("v.rollback") + " · " + skin.backupVersion, () => setConfirm("rollback"), { disabled: busy }),
        !skin.builtin && !skin.fromStore && h(
          "span",
          null,
          h("input", { type: "file", hidden: true, accept: ".zip", disabled: busy, onChange: (e) => {
            const f = e.target.files[0];
            if (f) {
              setFile(f);
              setConfirm("replace");
            }
            e.target.value = "";
          } }),
          button(t("v.replace"), (e) => e.currentTarget.previousElementSibling.click(), { disabled: busy })
        )
      ),
      problem && h("span", { className: "dp-note dp-invalid", role: "status" }, t(problem)),
      confirm && (confirm !== "copy" || canCopy) && h(
        "div",
        { className: "dp-actions" },
        t("v." + confirm) + " · " + skin.id + " → " + (confirm === "replace" ? file.name : confirm === "copy" ? id : skin.backupVersion),
        button(t("v.confirm"), accept, { disabled: busy }),
        button(t("skin.cancel"), () => setConfirm(""))
      )
    );
  }
  var fields = ["modeLabels", "voices", "appearances", "personalities", "poseOverrides", "movement", "defaultActions", "effectOverrides", "lines"];
  var sections = [
    ["stage.voice", ["voices"]],
    ["mode.title", ["modeLabels"]],
    ["rig.look", ["appearances"]],
    ["profile.title", ["personalities"]],
    ["hub.drawing", ["poseOverrides"]],
    ["hub.posture", ["movement"]],
    ["bind.useDefault", ["defaultActions"]],
    ["fx.title", ["effectOverrides"]],
    ["lines.title", ["lines"]]
  ];
  function companionPatch(settings, id, base = {}, selected = fields) {
    const belongs = (key5) => key5 === id || key5.startsWith(id + ":");
    const out = {};
    for (const field of selected) {
      const keep = Object.entries(base[field] || {}).filter(([key5]) => !belongs(key5));
      const take = Object.entries(settings[field] || {}).filter(([key5, value]) => belongs(key5) && (field !== "defaultActions" || value === true));
      out[field] = Object.fromEntries([...keep, ...take]);
    }
    return out;
  }
  function backupSections(raw, normalized, current, id) {
    const before = companionPatch(current, id);
    const after = companionPatch(normalized, id);
    const canonical = (value) => JSON.stringify(value, (_, v) => v && typeof v === "object" && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => a.localeCompare(b))) : v);
    return sections.flatMap(([title, keys]) => {
      const changed = keys.filter((key5) => {
        if (!Object.hasOwn(raw, key5)) return false;
        const map = raw[key5];
        if (!map || typeof map !== "object" || Array.isArray(map)) throw Error("backup");
        const items = Object.keys(map).filter((k) => k === id || k.startsWith(id + ":"));
        if (key5 === "defaultActions" && map[id] === false) return !!before[key5][id];
        if (!items.length && Object.keys(map).length) return false;
        if (items.length !== Object.keys(after[key5]).length || items.some((k) => canonical(map[k]) !== canonical(after[key5][k]))) throw Error("backup");
        return canonical(before[key5]) !== canonical(after[key5]);
      });
      if (!changed.length) return [];
      const hasValues = changed.some((key5) => Object.keys(after[key5]).length);
      return [{ title, changed, hasValues }];
    });
  }
  function Maintenance({ t, skinText: skinText2, openInstalled }) {
    const snap = useSnapshot(), skins = useSkins();
    const readVersion = React.useRef(0);
    const [choices, setChoices] = React.useState([]);
    const [restore, setRestore] = React.useState(null);
    const [msg, setMsg] = React.useState("");
    const skin = skinMeta(snap.settings.skin);
    const [health, setHealth] = React.useState(null);
    const report = health?.id === snap.settings.skin ? health : null;
    async function inspect() {
      const id = snap.settings.skin;
      setHealth({ id, chat: "model.loading" });
      try {
        setHealth({ id, ...await checkCompanion(id) });
      } catch {
        setHealth({ id, chat: "model.failed" });
      }
    }
    const [privateData, setPrivate] = React.useState([]);
    const [include, setInclude] = React.useState(false);
    const [working, setWorking] = React.useState(false);
    async function save2(full = false, single = false) {
      setWorking(true);
      setMsg("");
      try {
        const id = snap.settings.skin;
        const personal = full ? await exportPrivate(single ? [{ id }] : skins.list) : void 0;
        const settings = single ? { skin: id, ...companionPatch(snap.settings, id) } : snap.settings;
        const a = document.createElement("a");
        const blob = new Blob([JSON.stringify({ plugin: "dsh-desk-pet", schema: 2, settings, personal, scope: single ? "companion" : void 0 }, null, 2)], { type: "application/json" });
        if (blob.size > 32 * 1048576) throw Error();
        a.href = URL.createObjectURL(blob);
        a.download = single ? id + "-private.json" : full ? "companion-private.json" : "desk-pet-settings.json";
        a.click();
        window.setTimeout(() => URL.revokeObjectURL(a.href), 3e4);
      } catch {
        setMsg("hub.backupFailed");
      } finally {
        setWorking(false);
      }
    }
    function applyBackup() {
      const selected = restore.single ? restore.sections.filter((s) => choices.includes(s.title)).flatMap((s) => s.changed) : null;
      if (selected && !selected.length && !include) return;
      const finish = async (failed) => {
        setWorking(true);
        const patch = (voices2) => restore.single ? companionPatch(restore, restore.skin, { ...store.get().settings, voices: voices2 }, selected) : { ...restore, skin: target, companionStats: store.get().settings.companionStats };
        let ok;
        try {
          const current = store.get().settings.voices;
          const next = patch(current);
          if (!next.voices || JSON.stringify(current) === JSON.stringify(next.voices)) {
            delete next.voices;
            ok = writeSettings(next);
          } else ok = await saveVoicePatch(patch);
        } catch {
          setMsg("hub.backupFailed");
          setWorking(false);
          return;
        }
        setRestore(null);
        setMsg(failed.length ? { failed } : ok ? "v.done" : "");
        setWorking(false);
      };
      if (!include) return finish([]);
      setWorking(true);
      return importPrivate(privateData).then(finish, () => {
        setWorking(false);
        setMsg("hub.backupFailed");
      });
    }
    async function load(e) {
      const request = ++readVersion.current;
      const file = e.target.files[0];
      e.target.value = "";
      setRestore(null);
      setInclude(false);
      setPrivate([]);
      setMsg("");
      if (!file) return;
      try {
        if (file.size > 32 * 1048576) throw Error();
        const data = JSON.parse(await file.text());
        const single = data.scope === "companion";
        if (data.scope !== void 0 && !single) throw Error();
        if (data.plugin !== "dsh-desk-pet" || ![1, 2].includes(data.schema) || typeof data.settings?.skin !== "string" || !/^[a-z0-9][a-z0-9_-]{0,47}$/.test(data.settings.skin) || !single && !Number.isFinite(data.settings.size)) throw Error();
        const settings = readSettings(JSON.stringify(data.settings));
        if (single) {
          settings.single = true;
          settings.sections = backupSections(data.settings, settings, store.get().settings, settings.skin);
          if (request === readVersion.current) setChoices(settings.sections.filter((s) => s.hasValues).map((s) => s.title));
        }
        const rows = data.personal ?? [];
        if (!Array.isArray(rows) || new Set(rows.map((row) => row.id)).size !== rows.length) throw Error();
        const entries = rows.map(({ id, role, model: model2 }) => {
          if (single && id !== settings.skin || typeof id !== "string" || !/^[a-z0-9][a-z0-9_-]{0,47}$/.test(id)) throw Error();
          if (role && (!["name", "address", "prompt"].every((key5) => typeof role[key5] === "string") || !role.name.trim())) throw Error();
          if (model2 && (!["provider", "model"].every((key5) => typeof model2[key5] === "string") || model2.reasoningEffort != null && typeof model2.reasoningEffort !== "string")) throw Error();
          return { id, role: role && { name: role.name, address: role.address, prompt: role.prompt }, model: model2 && { provider: model2.provider, model: model2.model, reasoningEffort: model2.reasoningEffort } };
        });
        if (request === readVersion.current) {
          setPrivate(entries);
          setRestore(settings);
        }
      } catch {
        if (request === readVersion.current) setMsg("v.badBackup");
      }
    }
    const missing = restore && !skinMeta(restore.skin);
    const target = missing ? "whale" : restore?.skin;
    const audit = report && skin && inspectMotion(skin.motion || {}, skin.poses || {}, personality(skin).choices);
    const permission = notificationAccess();
    return h(
      "div",
      { className: "dp-item" },
      h("p", { className: "dp-note" }, t("v.private")),
      h(
        "div",
        { className: "dp-actions" },
        button(t("v.backup"), () => save2(), { disabled: working }),
        button(t("hub.single") + " · " + (skinText2(skin?.name) || snap.settings.skin), () => save2(true, true), { disabled: working || !skin || !!skins.busy, "data-action": "single-export" }),
        button(t("hub.private"), () => save2(true), { disabled: working || !skins.loaded || !!skins.error || !!skins.busy || skins.refreshing, "data-action": "private-export" }),
        h("input", { type: "file", hidden: true, accept: ".json", disabled: working, "data-action": "settings-file", onChange: load }),
        button(t("v.restore"), (e) => e.currentTarget.previousElementSibling.click(), { disabled: working, "data-action": "choose-backup" })
      ),
      h("span", { className: "dp-note" }, t("hub.privateHint")),
      restore && h(
        "div",
        { className: "dp-actions dp-restore" },
        missing && h("span", { role: "alert", "data-action": "missing-backup-companion" }, t(restore.single ? "hub.installFirst" : "prefs.backupMissing", { id: restore.skin })),
        h("div", { className: "dp-note" }, restore.single ? t("hub.singleReview") + " · " + restore.skin : t("prefs.backupPreview", { name: skinText2(skinMeta(target)?.name) || target, size: restore.size })),
        restore.single && h(
          "div",
          { className: "dp-selective", "data-action": "restore-fields" },
          h("strong", null, skinText2(skinMeta(restore.skin)?.name) || restore.skin),
          !restore.sections.length && h("p", { className: "dp-note" }, t("hub.same")),
          restore.sections.map(({ title, hasValues }) => h(
            "label",
            { className: "dp-toggle", key: title },
            h("span", null, t(title), !hasValues && h("small", { className: "dp-note" }, " · " + t("hub.toDefault"))),
            h("input", {
              type: "checkbox",
              role: "switch",
              "data-restore-field": title,
              checked: choices.includes(title),
              disabled: working,
              onChange: (e) => setChoices(e.target.checked ? [...choices, title] : choices.filter((key5) => key5 !== title))
            })
          ))
        ),
        privateData.length > 0 && h(
          "details",
          { style: { width: "100%" } },
          h("summary", null, t("hub.review")),
          privateData.map(({ id, role, model: model2 }) => h("pre", { key: id, className: "dp-prompt" }, [id, role?.name, role?.address, role?.prompt, model2?.provider, model2?.model, model2?.reasoningEffort].filter(Boolean).join("\n"))),
          h("label", { className: "dp-toggle" }, t("hub.trust"), h("input", { type: "checkbox", role: "switch", checked: include, disabled: working, "data-action": "include-private", onChange: (e) => setInclude(e.target.checked) }))
        ),
        button(t(include ? "hub.apply" : restore.single ? "hub.restorePicked" : "prefs.backupConfirm"), applyBackup, { disabled: working || !!(restore.single && (missing || !include && !choices.length)), "data-action": "restore-settings" }),
        button(t("skin.cancel"), () => setRestore(null), { disabled: working })
      ),
      msg && h("p", { role: "status" }, msg.failed ? t("hub.partial") + " " + msg.failed.join(", ") : t(msg)),
      h("h4", null, t("v.diagnostics")),
      h("div", { className: "dp-note" }, t("meta.title") + " 2.20.0-beta.8 · " + t("prefs.diagnostic", {
        name: skinText2(skin?.name) || snap.settings.skin,
        version: skin?.version || "—",
        count: skin?.kind === "slime" ? "SVG" : t("preview.coverage", { n: Object.keys(skin?.poses || {}).length, total: poseKeys.length }),
        state: t("pose." + activityPose(snap.level || "calm", snap.activity || "idle", snap.running))
      })),
      h("div", { className: "dp-note" }, t("skin.store") + " · " + (skins.offline || skins.error ? t("skin.cached") : t("prefs.catalogCount", { n: skins.catalog.length })) + " · " + t("notify.label") + " · " + (!snap.settings.notifyOnComplete ? t("prefs.notifyOff") : snap.notifyError || t(snap.notifyOffline ? "notify.offline" : permission.label))),
      skin?.needsRepair && h("p", { className: "dp-warning" }, t("skin.damaged")),
      report && skin && h("div", { className: "dp-note" }, t("hub.assets") + " · " + (skin.needsRepair ? t("skin.damaged") : skin.kind === "slime" ? "SVG" : Object.keys(skin.poses || {}).length + "/" + poseKeys.length) + " · " + t("hub.reactions") + " " + Object.values(skin.motion?.reactions || {}).flat().length + " · " + t("lines.title") + " " + Object.values(skin.speech || {}).reduce((sum, events) => sum + Object.values(events).flat().length, 0)),
      audit?.broken.length > 0 && h("p", { className: "dp-warning" }, t("maker.missingFrame") + " " + audit.broken.map(([key5]) => t("pose." + key5)).join(" · ")),
      audit?.inactive.length > 0 && h("p", { className: "dp-warning" }, t("hub.inactiveIdle") + " " + audit.inactive.map((key5) => t("pose." + key5)).join(" · ")),
      report && h(
        "div",
        { className: "dp-note", role: "status" },
        t(report.chat),
        report.model && " · " + report.model,
        report.mismatch && h("p", null, t("hub.mismatch"))
      ),
      h(
        "div",
        { className: "dp-actions" },
        button(t("hub.check"), inspect, { "data-action": "diagnose", disabled: report?.chat === "model.loading" }),
        (skins.offline || skins.error) && button(t("skin.refresh"), () => loadSkins("?refresh=1"), { disabled: skins.refreshing || !!skins.busy }),
        (report || skin?.needsRepair) && button(t("hub.manage"), openInstalled)
      )
    );
  }
  function useVisibility(snapshot) {
    const [inactive, setInactive] = React.useState(!!document.hidden || document.hasFocus?.() === false);
    const hide = snapshot.hide;
    React.useEffect(() => {
      if (!snapshot.pauseUntil) return;
      const timer = window.setTimeout(() => store.put({ pauseUntil: null }), Math.max(0, snapshot.pauseUntil - Date.now()));
      return () => window.clearTimeout(timer);
    }, [snapshot.pauseUntil]);
    React.useEffect(() => {
      const change2 = (e) => setInactive(e.type === "blur" || document.hidden || e.type !== "focus" && document.hasFocus?.() === false);
      document.addEventListener("visibilitychange", change2);
      window.addEventListener("focus", change2);
      window.addEventListener("blur", change2);
      return () => {
        document.removeEventListener("visibilitychange", change2);
        window.removeEventListener("focus", change2);
        window.removeEventListener("blur", change2);
      };
    }, []);
    React.useEffect(() => {
      if (!hide) return;
      if (hide.until) {
        const timer = window.setTimeout(() => store.put({ hide: null }), Math.max(0, hide.until - Date.now()));
        return () => window.clearTimeout(timer);
      }
      if (snapshot.sessionId !== hide.session) store.put({ hide: null });
    }, [hide, snapshot.sessionId]);
    return inactive || !!hide;
  }
  function Quick({ point, close: close2 }) {
    const t = services.t;
    const { settings, sessionId, pauseUntil } = useSnapshot();
    const { list } = useSkins();
    const [panel, setPanel] = React.useState(false);
    const profile = skinMeta(settings.skin);
    const art = appearance(profile, settings);
    const showingPhoto = panel?.photoFor === settings.skin;
    const request = React.useRef(null);
    const [asking, setAsking] = React.useState(false);
    const mode = photoSettings(settings.skin).mode;
    React.useEffect(() => () => {
      request.current = null;
    }, []);
    async function askPhoto() {
      if (request.current) return;
      const id = settings.skin;
      if (mode !== "auto") {
        setPanel({ photoFor: id });
        return;
      }
      const ticket = {};
      request.current = ticket;
      setAsking(true);
      const valid2 = () => request.current === ticket && store.get().settings.skin === id;
      try {
        await openMomentChat(id, store.get().speechScope, valid2, () => chatPhotoPrompt(id, t));
        if (valid2()) close2();
      } catch {
        if (valid2()) setPanel({ photoFor: id, fallback: true });
      } finally {
        if (request.current === ticket) {
          request.current = null;
          setAsking(false);
        }
      }
    }
    React.useEffect(() => {
      if (panel?.photoFor && !showingPhoto) setPanel(false);
    }, [panel, showingPhoto]);
    const ref = React.useRef(null);
    React.useEffect(() => {
      function dismiss(e) {
        if (e.type === "pointerdown") {
          if (!ref.current?.contains(e.target)) close2();
          return;
        }
        if (e.key !== "Escape" || e.isComposing || e.defaultPrevented) return;
        if (panel) setPanel(false);
        else close2();
      }
      window.addEventListener("pointerdown", dismiss, true);
      window.addEventListener("keydown", dismiss);
      return () => {
        window.removeEventListener("pointerdown", dismiss, true);
        window.removeEventListener("keydown", dismiss);
      };
    }, [panel, close2]);
    React.useEffect(() => {
      if (ref.current) ref.current.scrollTop = 0;
    }, [panel]);
    const width = Math.min(showingPhoto ? 380 : panel ? 570 : 235, window.innerWidth - 20);
    const top = Math.max(8, Math.min(point.y, window.innerHeight - (panel ? 650 : 405)));
    function hide(minutes) {
      store.put({ hide: minutes ? { until: Date.now() + 6e4 * minutes } : { session: sessionId } });
      close2();
    }
    return h(
      "div",
      { ref, role: "dialog", "aria-label": t("skin.preferences"), className: "dpet-settings", style: {
        position: "fixed",
        pointerEvents: "auto",
        top,
        left: Math.max(8, Math.min(point.x, window.innerWidth - width - 10)),
        width,
        maxHeight: "calc(100vh - " + (top + 8) + "px)",
        overflow: "auto",
        borderRadius: 14,
        boxShadow: "0 8px 32px #0003",
        padding: 14,
        gap: 9,
        background: "var(--dsw-alias-bg-layer-1,Canvas)",
        color: "var(--dsw-alias-label-primary,CanvasText)",
        fontSize: 13
      } },
      h("div", { className: "dp-head" }, panel ? button("‹ " + t("ui.back"), () => setPanel(false), { "data-action": "quick-back" }) : h("strong", null, t("skin.label")), button("×", close2, { "aria-label": t("v.close") })),
      showingPhoto ? h(Moment, { key: settings.skin, id: settings.skin, t, fallback: panel.fallback }) : panel === true ? h(services.Panel) : h(
        "div",
        { className: "dp-detail" },
        h(
          "select",
          { value: settings.skin, "aria-label": t("skin.label"), onChange: (e) => writeSettings({ skin: e.target.value }) },
          profileList(list || []).map((item) => h("option", { key: item.id, value: item.id }, item.builtin && variants.includes(item.id) ? "DeepSeek" : typeof item.name?.[services.language()] === "string" ? item.name[services.language()] : item.id))
        ),
        profile?.builtin && variants.includes(profile.id) && h(
          "label",
          { className: "dp-head" },
          t("rig.look"),
          h(
            "select",
            { "data-action": "quick-appearance", value: art.id, onChange: (e) => writeSettings({ appearances: { ...settings.appearances, [profile.id]: e.target.value } }) },
            variants.filter((id) => list?.some((s) => s.builtin && s.id === id)).map((id) => h("option", { key: id, value: id }, t("rig." + id)))
          )
        ),
        h(PetChat, { key: settings.skin, skin: settings.skin, t, close: close2 }),
        button(
          asking ? t("photo.sending") : t(mode === "local" ? "photo.ask" : "photo.paidAsk"),
          askPhoto,
          { "data-action": "moment", disabled: asking, title: t(mode === "auto" ? "photo.chatHint" : mode === "custom" ? "photo.cost" : "photo.local") }
        ),
        h(
          "div",
          { className: "dp-head" },
          button("−", () => writeSettings({ size: clampSize(settings.size - 8) }), { "aria-label": t("ui.smaller"), disabled: settings.size <= SIZE_MIN }),
          settings.size + " px",
          button("+", () => writeSettings({ size: clampSize(settings.size + 8) }), { "aria-label": t("ui.larger"), disabled: settings.size >= SIZE_MAX })
        ),
        settings.basicMode || settings.focusMode ? button(settings.basicMode ? t("ui.leaveBasic") : t("focusMode.label") + " · " + t("v.resume"), () => {
          if (!settings.basicMode) store.put({ pauseUntil: null });
          writeSettings(settings.basicMode ? { basicMode: false } : { focusMode: false });
        }) : button(t(pauseUntil ? "hub.resume" : "hub.pause"), () => store.put({ pauseUntil: pauseUntil ? null : Date.now() + 6e5, speechTest: null }), { "data-action": "pause-ten" }),
        button(t("v.hide10"), () => hide(10)),
        button(t("v.hide30"), () => hide(30)),
        sessionId && button(t("v.session"), () => hide(0)),
        button(t("v.openPanel"), () => setPanel(true), { "data-action": "quick-settings" })
      )
    );
  }

  // src/client/settings-style.js
  var settingsCSS = `
.dpet-settings .dp-drafts{display:grid;grid-template-columns:repeat(auto-fit,minmax(106px,1fr));gap:6px;margin-block:10px}
.dpet-settings .dp-drafts button{display:grid;justify-items:center;white-space:normal;overflow-wrap:anywhere;min-width:0;height:auto;gap:3px}
.dpet-settings .dp-drafts button[aria-current]{background:var(--tint);opacity:1}
.dpet-settings .dp-batch{border:1px dashed var(--accent);border-radius:10px;padding:10px;margin-block:10px}
.dpet-settings .dp-batch p{margin:5px 0 0}
.dpet-settings .dp-quick-preview{justify-self:center}
.dpet-settings [data-action=quick-install]:enabled{background:var(--blue);color:white}
.dpet-settings .dp-start .dp-note{flex:1 1 160px}
.dpet-settings .dp-start [data-action=start-making]{color:var(--accent);border-color:var(--accent);font-weight:600}
.dpet-settings .dp-single{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.dpet-settings .dp-single>span:last-child{flex:1 1 145px}
.dpet-settings .dp-create .dp-modes{display:grid;grid-template-columns:1fr 1fr;background:var(--soft);padding:4px;border-radius:10px;gap:4px}
.dpet-settings .dp-create .dp-modes button{border-color:transparent}
.dpet-settings .dp-create .dp-modes [aria-pressed=true]{background:var(--surface);color:var(--accent);border-color:var(--rule);font-weight:600}
.dpet-settings .dp-quick .dp-note{margin:0}
.dpet-settings .dp-quick [data-action=quick-image]{width:100%;border:1px dashed var(--accent);color:var(--accent);min-height:42px}
.dpet-settings [hidden]{display:none!important}
.dpet-settings .dp-quick{display:grid;gap:12px;padding:14px;border:1px solid var(--dsw-alias-border-l1);border-radius:12px}
.dpet-settings .dp-quick label{display:grid;gap:6px}
.dpet-settings .dp-quick[data-dragging=true]{border-color:#6487ed;background:var(--dsw-alias-bg-layer-2)}
.dpet-settings .dp-quick input[type=text]{padding:8px;border:1px solid var(--dsw-alias-border-l1);border-radius:8px;background:var(--dsw-alias-bg-layer-2);color:inherit}
.dpet-settings .dp-quick-preview{width:144px;height:144px;object-fit:contain;border-radius:10px;background:var(--dsw-alias-bg-layer-2)}
.dpet-settings {
  --ink:var(--dsw-alias-label-primary,inherit);
  --muted:var(--dsw-alias-label-secondary,GrayText);
  --surface:var(--dsw-alias-bg-layer-1,Canvas);
  --rule:color-mix(in srgb,currentColor 13%,transparent);
  --soft:color-mix(in srgb,currentColor 5%,transparent);
  --blue:#405bce;
  --accent:color-mix(in srgb,#5272ff 65%,currentColor);
  --tint:color-mix(in srgb,#6484ff 10%,transparent);
  color:var(--ink); font:inherit; font-size:14px; line-height:1.5;
  width:100%; max-width:680px; container-type:inline-size; padding:2px 2px 24px;
  display:grid; grid-template-columns:minmax(0,1fr); gap:18px;
}
.dpet-settings .dp-maker {min-width:0;overflow-wrap:anywhere}
.dpet-settings .dp-maker :is(input,select,textarea) {max-width:100%;min-width:0}
.dpet-settings .dp-maker .dp-maker-meta label {min-width:0}
.dpet-settings .dp-effective,.dpet-settings [data-action=maker-review] {display:grid;gap:3px;padding:9px 12px;border-radius:9px;background:var(--soft);overflow-wrap:anywhere}
.dpet-settings [data-action=maker-review] p {margin:3px 0}
.dpet-settings .dp-maker summary {overflow-wrap:anywhere}
.dpet-settings .dp-reactions {padding-block:8px}
.dpet-settings .dp-reactions .dp-actions {gap:6px;margin-block:10px}
.dpet-settings .dp-reactions .dp-actions label {display:inline-flex;align-items:center;gap:5px;min-width:0;max-width:100%}
.dpet-settings .dp-reactions input[type=checkbox] {accent-color:var(--blue)}
.dpet-settings .dp-reactions .dp-actions>span {font-weight:600;min-width:42px}
.dpet-settings button[data-reaction][aria-pressed=true] {background:var(--tint);color:var(--accent);border-color:var(--accent)}
.dpet-settings .dp-maker h4 {margin:18px 0 9px;padding-top:12px;border-top:1px solid var(--rule);font-size:13px;color:var(--accent)}
.dpet-settings .dp-maker .dp-community select {max-width:100%;min-width:0}
.dpet-settings .dp-compact .dp-card img,.dpet-settings .dp-compact .dp-card>svg {height:50px!important;max-width:100%}
.dpet-settings .dp-compact .dp-card {padding-block:6px}
.dpet-settings .dp-search input[type=search] {background:var(--surface);color:inherit;border:1px solid var(--rule);border-radius:8px;min-width:0;padding:6px 9px;flex:1 1 140px}
.dpet-settings .dp-search select {font:inherit;font-size:12px;background:var(--surface);color:inherit;border:1px solid var(--rule);border-radius:8px}
.dpet-settings .dp-search [aria-pressed=true] {background:var(--tint);color:var(--accent);border-color:var(--accent)}
.dpet-settings .dp-maker {padding:12px;border:1px solid var(--rule);border-radius:12px;font-size:13px}
.dpet-settings .dp-thresholds summary,.dpet-settings .dp-maker summary {cursor:pointer;color:var(--accent);font-weight:600}
.dpet-settings .dp-maker-meta,.dpet-settings .dp-maker-grid {display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.dpet-settings .dp-maker-meta :is(select,input,textarea) {display:block;width:100%;margin-top:4px;padding:6px;color:inherit;background:var(--surface);border:1px solid var(--rule);border-radius:6px}
.dpet-settings .dp-maker-grid {grid-template-columns:repeat(4,minmax(0,1fr));margin-top:12px}
.dpet-settings .dp-maker-grid>div {position:relative}
.dpet-settings .dp-maker-grid button:first-child {width:100%;flex-direction:column;padding:6px 2px}
.dpet-settings .dp-maker-grid button:last-child {position:absolute;right:2px;top:2px;padding:0;width:23px;min-height:23px;background:var(--surface)}
.dpet-settings .dp-unsaved {position:sticky;top:0;z-index:2;padding:9px 12px;background:var(--surface);border:1px solid #e9ae50;border-radius:10px;font-size:13px}
.dpet-settings .dp-settings-body {display:grid;gap:10px;grid-template-columns:minmax(0,1fr)}
.dpet-settings .dp-lines {margin-top:10px;font-size:13px}
.dpet-settings .dp-lines summary {cursor:pointer;color:var(--accent);font-weight:500}
.dpet-settings .dp-lines .dp-head {margin-top:12px}
.dpet-settings .dp-line {display:grid;grid-template-columns:minmax(54px,20%) 1fr auto;gap:6px;align-items:center;margin:6px 0}
.dpet-settings .dp-line :is(input,textarea),.dpet-settings .dp-lines select {min-width:0;padding:6px 8px;border-radius:7px;color:inherit;background:var(--surface);border:1px solid var(--rule);font:inherit}
.dpet-settings .dp-prompt {box-sizing:border-box;width:100%;max-height:18rem;overflow:auto;white-space:pre-wrap;overflow-wrap:anywhere;resize:vertical;font:inherit;line-height:1.55;background:var(--surface);color:inherit;padding:9px;border:1px solid var(--rule);border-radius:7px}
.dpet-settings .dp-persona>summary .dp-version {margin-left:auto}
.dpet-settings .dp-persona button[data-action=save-role]:not(:disabled) {background:var(--blue);border-color:var(--blue);color:white}
.dpet-settings .dp-persona .dp-prompt-field {display:grid;gap:6px;margin-top:10px}
.dpet-settings .dp-persona .dp-review {padding:8px 0;border-bottom:1px solid var(--rule)}
.dpet-settings .dp-models {margin:0;border-top:1px solid var(--rule)}
.dpet-settings .dp-models select {width:100%;min-width:0;max-width:100%;padding:6px;border:1px solid var(--rule);border-radius:6px;background:var(--surface);color:inherit;font:inherit}
.dpet-settings .dp-models .dp-line,.dpet-settings .dp-persona .dp-line {grid-template-columns:minmax(68px,22%) minmax(0,1fr);align-items:start}
.dpet-settings .dp-persona[open] {padding-bottom:12px}
.dpet-settings .dp-line textarea {resize:vertical;line-height:1.4}
.dpet-settings .dp-line textarea::placeholder {color:var(--muted);opacity:1}
.dpet-settings .dp-line button {padding:3px 7px}
.dpet-settings .dp-line label {font-size:12px;overflow-wrap:anywhere}
.dpet-settings .dp-example {display:flex;flex-wrap:wrap;gap:6px;justify-content:center;align-items:center;background:var(--soft);border-radius:10px;padding:10px;margin:6px 0}
.dpet-settings,.dpet-settings * {box-sizing:border-box}
.dpet-settings :is(button,input,select,a,summary,textarea):focus-visible {outline:2px solid var(--accent);outline-offset:2px}
.dpet-settings button,.dpet-settings a[download] {
  font:inherit; font-size:12px; font-weight:500; color:inherit; text-decoration:none;
  display:inline-flex; justify-content:center; align-items:center; gap:6px; min-height:30px;
  padding:4px 11px; background:transparent; border:1px solid var(--rule); border-radius:8px;
  cursor:pointer; transition:background .15s,border-color .15s; overflow-wrap:anywhere;
}
.dpet-settings button:disabled {opacity:.55;cursor:not-allowed}
.dpet-settings button:enabled:hover,.dpet-settings a[download]:hover {background:var(--soft);border-color:var(--muted)}
.dpet-settings .dp-choice {position:relative;min-width:0;display:flex}
.dpet-settings .dp-choice .dp-card {width:100%}
.dpet-settings button.dp-trash {position:absolute;top:5px;left:5px;width:27px;min-height:27px;padding:0;
  color:#db414b;background:var(--surface);border-color:color-mix(in srgb,#db414b 25%,transparent)}
.dpet-settings button.dp-trash:enabled:hover,.dpet-settings button[data-action="confirm-remove"] {background:#c62938;color:white;border-color:transparent}
.dpet-settings button[data-action="confirm-remove"]:enabled:hover {background:#a51e2b}
.dpet-settings .dp-confirm {font-size:13px;padding:12px 14px;border-radius:12px;overflow-wrap:anywhere;
  background:color-mix(in srgb,#e04451 5%,transparent);border:1px solid color-mix(in srgb,#e04451 45%,transparent)}
.dpet-settings .dp-confirm .dp-actions {justify-content:flex-end}
.dpet-settings .dp-confirm label {margin-right:auto;gap:8px;font-size:12px;min-height:32px}
.dpet-settings button[data-action="download-skin"] {background:var(--blue);color:white;border-color:transparent}
.dpet-settings button[data-action="download-skin"]:hover {background:#3653c3}
.dpet-settings .dp-heading {display:flex;align-items:center;gap:8px;font-size:15px;font-weight:600;margin:0;line-height:24px}
.dpet-settings .dp-heading svg {color:var(--accent);flex:none}
.dpet-settings .dp-head {display:flex;gap:8px;justify-content:space-between;align-items:center;flex-wrap:wrap}
.dpet-settings .dp-group {border:1px solid var(--rule);border-radius:12px;min-width:0}
.dpet-settings .dp-group>summary{list-style:none;display:flex;align-items:center;gap:10px;padding:14px;border-radius:11px}
.dpet-settings .dp-group>summary::-webkit-details-marker{display:none}
.dpet-settings .dp-group>summary>.dp-heading{margin-right:auto}
.dpet-settings .dp-group[open]>summary .dp-note{display:none}
.dpet-settings .dp-tour{display:flex;flex-wrap:wrap;align-items:center;gap:6px;padding:8px;background:var(--tint);border-radius:9px;font-size:12px}
.dpet-settings .dp-tour div{flex:1 1 84px;min-width:0;text-align:center}
.dpet-settings .dp-tour progress{display:block;width:100%;height:6px;margin-top:4px;accent-color:var(--blue)}
.dpet-settings .dp-selective{width:100%;display:grid;gap:8px;padding:10px;background:var(--soft);border-radius:8px;box-sizing:border-box}
.dpet-settings .dp-selective .dp-toggle{min-height:30px}
.dpet-settings .dp-restore{border:1px solid var(--rule);border-radius:8px;padding:10px}
.dpet-settings .dp-restore :is(span,.dp-note){flex-basis:100%;overflow-wrap:anywhere}
.dpet-settings .dp-group>summary::after{content:'';width:6px;height:6px;flex:none;border:solid var(--muted);border-width:0 1.5px 1.5px 0;transform:rotate(-45deg);margin-right:3px}
.dpet-settings .dp-group>summary .dp-note{margin:0 0 0 auto;text-align:right;max-width:44%}
.dpet-settings .dp-group>summary:hover{background:var(--soft)}
.dpet-settings .dp-group[open]>summary{color:var(--accent);background:var(--tint);border-radius:11px 11px 0 0}
.dpet-settings .dp-group[open]>summary::after{transform:rotate(45deg)}
.dpet-settings .dp-group>.dp-panel{border:0}
.dpet-settings .dp-group-action{display:flex;justify-content:flex-end;padding:0 0 12px}
.dpet-settings .dp-scope{margin:0}
.dpet-settings .dp-motion{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:10px;align-items:center}
.dpet-settings .dp-motion select{max-width:120px}
.dpet-settings .dp-heading svg{flex:none}
.dpet-settings .dp-toggle[data-paused] .dp-caption{display:inline}
.dpet-settings .dp-pause{font-size:11px;display:inline-block;margin-left:6px;color:var(--muted);padding:2px 5px;background:var(--soft);border-radius:5px}
.dpet-settings .dp-toggle[data-paused]{cursor:default}
.dpet-settings .dp-toggle input:disabled{opacity:.48;cursor:not-allowed}
.dpet-settings .dp-invalid{color:color-mix(in srgb,#db414b 62%,currentColor);font-weight:600}
.dpet-settings :is(.dp-community,.dp-maker-meta) input[aria-invalid=true]{border-color:#db414b}
.dpet-settings [data-action=refresh-skins][aria-busy=true] svg {color:var(--accent)}
@media (prefers-reduced-motion:no-preference) {
  @keyframes dp-refresh-spin {to{transform:rotate(360deg)}}
  .dpet-settings [data-action=refresh-skins][aria-busy=true] svg {animation:dp-refresh-spin 1s linear infinite}
}
.dpet-settings .dp-field:has([aria-invalid=true]){border-color:#db7542}
.dpet-settings .dp-bubble-state{background:var(--soft);padding:8px;border-radius:8px}
.dpet-settings .dp-bubble-state span{flex:1 1 160px;margin:0}
.dpet-settings .dp-sections .dp-short{display:none}
.dpet-settings .dp-sections button{overflow-wrap:normal;word-break:normal}
.dpet-settings :is(button,summary,select,input,a):focus-visible{outline:2px solid var(--accent);outline-offset:2px}
@container (max-width:450px) {
  .dpet-settings .dp-sections .dp-short{display:inline}
  .dpet-settings .dp-sections .dp-long{display:none}
  .dpet-settings .dp-group>summary{padding:12px 10px;gap:7px}
  .dpet-settings .dp-group>summary .dp-heading{font-size:13px;line-height:1.35}
}
@container (max-width:300px) {
  .dpet-settings .dp-sections{flex-wrap:wrap}
  .dpet-settings .dp-sections button:not([data-action=refresh-skins]){flex:1 1 38%}
}
.dpet-settings .dp-panel {border:1px solid var(--rule);border-radius:13px;min-width:0;padding:0 15px}
.dpet-settings .dp-item {padding:10px 0;min-width:0}
.dpet-settings .dp-item + .dp-item {border-top:1px solid var(--rule)}
.dpet-settings .dp-toggle {display:flex;align-items:center;justify-content:space-between;gap:18px;cursor:pointer}
.dpet-settings .dp-caption {display:block;font-weight:500;line-height:20px}
.dpet-settings .dp-note {display:block;color:var(--muted);font-size:12px;line-height:1.55;margin-top:3px;overflow-wrap:anywhere;text-wrap:pretty}
.dpet-settings .dp-actions {display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-top:9px;font-size:12px}
.dpet-settings input[role="switch"] {
  appearance:none; display:block; box-sizing:border-box; margin:0; padding:3px; width:38px; height:22px; flex:0 0 38px;
  border:none; border-radius:20px; background:color-mix(in srgb,currentColor 28%,transparent);
  color:inherit; cursor:pointer; transition:background .18s; box-shadow:none;
}
.dpet-settings input[role="switch"]::before {
  content:""; display:block; width:16px; height:16px; border-radius:50%; background:white;
  box-shadow:0 1px 3px #0003; transition:transform .18s ease;
}
.dpet-settings input[role="switch"]:checked {background:var(--blue)}
.dpet-settings input[role="switch"]:checked::before {transform:translateX(16px)}
.dpet-settings .dp-toggle:hover input {box-shadow:0 0 0 4px var(--tint)}
.dpet-settings .dp-tabs {display:grid;grid-template-columns:1fr 1fr;gap:4px;padding:4px;background:var(--soft);border-radius:12px}
.dpet-settings .dp-tabs button {border:none;color:var(--muted);min-height:34px;font-size:13px;gap:8px}
.dpet-settings .dp-tabs button[aria-pressed=true] {color:var(--accent);background:var(--surface);font-weight:600;box-shadow:0 1px 4px #101c3c1a,inset 0 0 0 1px var(--tint)}
.dpet-settings .dp-sections {display:flex;align-items:stretch;border-bottom:1px solid var(--rule);gap:6px}
.dpet-settings .dp-sections button {position:relative;min-width:0;border:none;border-radius:6px 6px 0 0;margin-bottom:-1px;color:var(--muted);padding:6px 10px 10px;font-size:13px}
.dpet-settings .dp-sections button[aria-pressed=true] {color:var(--accent);font-weight:600}
.dpet-settings .dp-sections button[aria-pressed=true]::after {content:"";position:absolute;bottom:0;left:6px;right:6px;height:2px;background:var(--accent);border-radius:3px}
.dpet-settings .dp-sections [data-action=refresh-skins] {display:inline-flex;align-items:center;gap:4px;margin-left:auto;flex:none;padding:4px 7px;margin-bottom:4px;border-radius:7px}
@container (max-width:420px){.dpet-settings .dp-sections [data-action=refresh-skins] span{display:none}}
.dpet-settings .dp-count,.dpet-settings .dp-version {padding:1px 7px;border-radius:9px;background:var(--tint);color:var(--accent);font-size:11px;font-variant-numeric:tabular-nums}
.dpet-settings .dp-empty {display:grid;justify-items:center;text-align:center;gap:10px;padding:24px 16px;
  font-size:13px;color:var(--muted);background:var(--soft);border-radius:12px}
.dpet-settings .dp-empty svg {width:25px;height:25px;color:var(--accent)}
.dpet-settings .dp-empty button {color:var(--accent);background:var(--surface)}
.dpet-settings .dp-loading {font-size:12px;color:var(--accent);text-align:center}
.dpet-settings .dp-warning {padding:9px 12px;font-size:12px;background:color-mix(in srgb,#e9ae50 12%,transparent);border-left:3px solid #d99a32;border-radius:6px}
.dpet-settings .dp-feedback {background:var(--tint);padding:9px 12px;border-radius:8px;overflow-wrap:anywhere;font-size:13px}
.dpet-settings .dp-contributions {display:grid;gap:12px;grid-template-columns:minmax(0,1fr)}
.dpet-settings .dp-contributions .dp-actions {flex-wrap:wrap}
.dpet-settings .dp-contributions input[type=text] {flex:1 1 135px}
.dpet-settings .dp-contributions .dp-detail>strong {font-size:14px}
.dpet-settings .dp-search {display:flex;gap:8px;flex-wrap:wrap}
.dpet-settings .dp-search :is(input,select) {min-height:34px;max-width:100%}
.dpet-settings .dp-cards {display:grid;grid-template-columns:repeat(auto-fit,minmax(min(111px,100%),1fr));gap:10px}
.dpet-settings .dp-card {position:relative;display:flex;flex-direction:column;align-items:center;justify-content:space-between;
  gap:4px;min-width:0;border:1px solid var(--rule);border-radius:12px;padding:10px 5px 9px;text-align:center}
.dpet-settings .dp-choice .dp-card {background:linear-gradient(180deg,var(--soft),transparent 75%);transition:background-color .15s,border-color .15s,box-shadow .15s}
.dpet-settings .dp-choice .dp-card[data-skin-active="false"]:hover {background-color:var(--tint);border-color:var(--accent)}
.dpet-settings .dp-choice .dp-card[data-skin-active="true"] {border-color:var(--accent);box-shadow:inset 0 0 0 .5px var(--blue);background:linear-gradient(165deg,var(--tint),transparent),var(--tint)}
.dpet-settings .dp-card[data-skin-active="true"]::after {content:"✓";position:absolute;top:7px;right:7px;border-radius:50%;color:white;background:var(--blue);font:600 12px/17px system-ui;width:17px}
.dpet-settings .dp-card[data-skin-active="true"] .dp-status {color:var(--accent);font-weight:600}
.dpet-settings .dp-status {color:var(--muted);font-size:11px}
.dpet-settings .dp-size {display:flex;align-items:center;gap:16px}
.dpet-settings input[type=range] {flex:1;min-width:50px;accent-color:var(--blue);margin:0;cursor:pointer}
.dpet-settings output {min-width:62px;padding:3px 8px;text-align:center;border-radius:7px;background:var(--tint);color:var(--accent);font-size:13px;font-weight:600;font-variant-numeric:tabular-nums}
.dpet-settings .dp-fields {display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:10px 0}
.dpet-settings .dp-field {display:flex;align-items:center;gap:4px;font-size:12px;padding:6px 9px;border:1px solid var(--rule);border-radius:8px;color:var(--muted)}
.dpet-settings .dp-field:focus-within {border-color:var(--accent)}
.dpet-settings .dp-field input {width:38px;flex:1;min-width:0;padding:0;border:none;background:transparent;color:var(--ink);font:inherit;font-size:13px;text-align:right}
.dpet-settings .dp-meter {display:flex;gap:2px;height:5px;margin:12px 0 6px;border-radius:4px;overflow:hidden}
.dpet-settings .dp-meter span {border-radius:2px}
.dpet-settings .dp-submit {display:grid;gap:12px;border:1px solid var(--rule);border-radius:12px;min-width:0;padding:14px;margin:10px 0}
.dpet-settings .dp-submit legend {color:var(--accent);font-weight:600}
.dpet-settings .dp-source,.dpet-settings .dp-consent {display:flex;align-items:center;gap:9px;font-size:12px}
.dpet-settings .dp-item select,.dpet-settings .dp-detail select,.dpet-settings .dp-community :is(input,select) {background:var(--surface);color:inherit;font:inherit;font-size:12px;min-width:0;max-width:100%;border:1px solid var(--rule);border-radius:8px;padding:6px}
.dpet-settings .dp-link,.dpet-settings .dp-tags {font-size:12px;color:var(--accent);overflow-wrap:anywhere}
.dpet-settings button.dp-fav {position:absolute;right:4px;top:4px;background:var(--surface);padding:3px 7px;font-size:16px}
.dpet-settings button.dp-fav[aria-pressed=true] {color:var(--accent);background:var(--tint)}
.dpet-settings .dp-listing {position:relative;display:grid;grid-template-columns:104px minmax(0,1fr);gap:10px 14px;border:1px solid var(--rule);border-radius:14px;padding:14px;overflow-wrap:anywhere}
.dpet-settings .dp-cover {grid-row:1 / 3;display:grid;place-items:center;border-radius:12px;background:var(--soft);min-height:104px;align-self:start}
.dpet-settings .dp-description {padding-right:32px;min-width:0}
.dpet-settings button[data-action=view-author] {color:var(--accent);min-height:22px;border:none;padding:0;background:none}
.dpet-settings button[data-action=view-author]:hover {text-decoration:underline;background:none}
.dpet-settings .dp-listing-actions {display:flex;align-items:center;flex-wrap:wrap;gap:8px}
.dpet-settings .dp-listing .dp-fav {top:10px;right:10px;background:transparent;border:none}
.dpet-settings .dp-listing .dp-store-info {grid-column:1/-1;border-top:1px solid var(--rule);padding-top:8px;font-size:12px;color:var(--muted)}
.dpet-settings .dp-sheet {grid-column:1/-1;display:grid;gap:10px}
.dpet-settings .dp-sheet img {width:100%;border-radius:9px}
.dpet-settings .dp-filters {font-size:13px;color:var(--muted)}
.dpet-settings summary {cursor:pointer}
.dpet-settings .dp-drafts{display:grid;grid-template-columns:repeat(auto-fit,minmax(106px,1fr));gap:6px;margin-block:10px}
.dpet-settings .dp-drafts button{display:grid;justify-items:center;white-space:normal;overflow-wrap:anywhere;min-width:0;height:auto;gap:3px}
.dpet-settings .dp-drafts button[aria-current]{background:var(--tint);opacity:1}
.dpet-settings .dp-batch{border:1px dashed var(--accent);border-radius:10px;padding:10px;margin-block:10px}
.dpet-settings .dp-batch p{margin:5px 0 0}
.dpet-settings .dp-quick-preview{justify-self:center}
.dpet-settings [data-action=quick-install]:enabled{background:var(--blue);color:white}
.dpet-settings .dp-start .dp-note{flex:1 1 160px}
.dpet-settings .dp-start [data-action=start-making]{color:var(--accent);border-color:var(--accent);font-weight:600}
.dpet-settings .dp-single{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.dpet-settings .dp-single>span:last-child{flex:1 1 145px}
.dpet-settings .dp-create .dp-modes{display:grid;grid-template-columns:1fr 1fr;background:var(--soft);padding:4px;border-radius:10px;gap:4px}
.dpet-settings .dp-create .dp-modes button{border-color:transparent}
.dpet-settings .dp-create .dp-modes [aria-pressed=true]{background:var(--surface);color:var(--accent);border-color:var(--rule);font-weight:600}
.dpet-settings .dp-quick .dp-note{margin:0}
.dpet-settings .dp-quick [data-action=quick-image]{width:100%;border:1px dashed var(--accent);color:var(--accent);min-height:42px}
.dpet-settings [hidden] {display:none!important}
.dpet-settings textarea {font:inherit;resize:vertical;max-width:100%;min-width:0}
.dpet-settings input[type=file] {max-width:100%;font:inherit}
.dpet-settings .dp-detail {display:grid;grid-template-columns:minmax(0,1fr);overflow-wrap:anywhere;gap:10px;min-width:0;padding:14px;border:1px solid var(--rule);border-radius:12px;font-size:13px}
.dpet-settings .dp-current {gap:0;padding:0 16px}
.dpet-settings .dp-current>div,.dpet-settings :is(.dp-current,.dp-chat-area)>details,.dpet-settings .dp-current>.dp-profile {border-top:1px solid var(--rule);margin:0}
.dpet-settings .dp-action-options summary{font-size:12px;cursor:pointer;color:var(--muted)}
.dpet-settings .dp-action-options label{padding-top:6px}
.dpet-settings .dp-current>.dp-local {padding-block:10px}
.dpet-settings .dp-local .dp-head .dp-note {flex:1 1 190px;margin:0}
.dpet-settings .dp-local .dp-actions {justify-content:flex-end}
.dpet-settings .dp-current>.dp-identity {border:none;padding:14px 0;display:grid;gap:3px;grid-template-columns:minmax(0,1fr)}
.dpet-settings .dp-name {display:flex;align-items:center;gap:8px;font-size:15px;flex-wrap:wrap;min-width:0}
.dpet-settings .dp-current .dp-profile {padding:0 0 12px;gap:3px}
.dpet-settings :is(.dp-current,.dp-chat-area)>details>summary,.dpet-settings .dp-current button[data-action=preview-toggle] {
  display:flex;align-items:center;gap:8px;font-size:13px;font-weight:500;color:inherit;min-height:42px;
  padding:8px 0;list-style:none;width:100%;border:0;border-radius:0;justify-content:space-between;text-align:left}
.dpet-settings :is(.dp-current,.dp-chat-area)>details>summary::-webkit-details-marker {display:none}
.dpet-settings :is(.dp-current,.dp-chat-area)>details>summary::after,.dpet-settings .dp-current button[data-action=preview-toggle]::after {
  content:"";flex:none;width:6px;height:6px;margin-right:6px;border-right:1.5px solid currentColor;border-bottom:1.5px solid currentColor;transform:rotate(-45deg);color:var(--muted)}
.dpet-settings :is(.dp-current,.dp-chat-area)>details[open]>summary::after,.dpet-settings .dp-current button[data-action=preview-toggle][aria-expanded=true]::after {transform:rotate(45deg)}
.dpet-settings :is(.dp-current,.dp-chat-area)>details[open] {padding-bottom:10px}
.dpet-settings :is(.dp-current,.dp-chat-area)>details>summary:hover,.dpet-settings :is(.dp-current,.dp-chat-area)>details[open]>summary,
.dpet-settings .dp-current button[data-action=preview-toggle]:is(:hover,[aria-expanded=true]) {color:var(--accent);background:none}
.dpet-settings .dp-chat {display:flex;align-items:center;flex-wrap:wrap;gap:6px 10px}
.dpet-settings .dp-current>.dp-chat-area {border:none}
.dpet-settings .dp-chat-area>.dp-chat {padding:11px 0}
.dpet-settings .dp-current .dp-chat button:not(:disabled) {background:var(--blue);border-color:var(--blue);color:white}
.dpet-settings .dp-current .dp-chat-area .dp-persona {margin:0}
.dpet-settings .dp-chat-copy {flex:1 1 180px;min-width:0;font-size:12px;overflow-wrap:anywhere}
.dpet-settings .dp-chat-copy .dp-note {margin:0}
.dpet-settings .dp-chat-copy [data-action=chat-status] {font-weight:600}
.dpet-settings .dp-current .dp-chat button[data-action=chat-replace]:not(:disabled) {background:var(--surface);color:inherit;border-color:var(--rule)}
.dpet-settings .dp-feedback>span {flex:1 1 175px}
.dpet-settings .dp-models .dp-model-caption{flex:1;min-width:0;text-align:right;margin:0}
.dpet-settings .dp-edited{font-size:12px;color:var(--accent);background:var(--tint);border-radius:6px;padding:5px 8px;overflow-wrap:anywhere}
.dpet-settings .dp-current .dp-actions{margin-top:0}
.dpet-settings .dp-action-options {border-top:1px solid var(--rule);padding-top:8px}
.dpet-settings .dp-action-options .dp-size {font-size:12px;gap:8px;flex-wrap:wrap}
.dpet-settings .dp-action-options .dp-size input{min-width:70px}
.dpet-settings .dp-action-options .dp-size span{min-width:40px;text-align:right;font-variant-numeric:tabular-nums}
.dpet-settings .dp-chat button {color:var(--accent)}
.dpet-settings .dp-current .dp-actions {padding-block:6px}
.dpet-settings .dp-detail>.dp-lines {margin:0}
.dpet-settings .dp-detail>.dp-actions {margin:0}
.dpet-settings .dp-bindings {margin:14px 0}
.dpet-settings .dp-store-info {font-size:12px;overflow-wrap:anywhere}
.dpet-settings .dp-store-info a {display:block;margin:5px 0}
.dpet-settings .dp-submit {overflow-wrap:anywhere;font-size:13px}
.dpet-settings .dp-submit .dp-actions {margin-bottom:10px}
.dpet-settings .dp-submit .dp-consent {margin:10px 0}
@container (max-width:410px){
  .dpet-settings .dp-submit .dp-maker-meta {grid-template-columns:minmax(0,1fr)}
}
@container (max-width:410px){
  .dpet-settings .dp-maker-grid {grid-template-columns:repeat(2,minmax(0,1fr))}
}
@container (min-width:305px) and (max-width:473px) {
  .dpet-settings .dp-cards:has(>.dp-choice:nth-child(3):last-child) {grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}
}
@container (max-width:473px) {
  .dpet-settings .dp-cards {grid-template-columns:repeat(2,minmax(0,1fr))}
  .dpet-settings .dp-panel {padding:0 11px}
  .dpet-settings .dp-fields {gap:5px}
  .dpet-settings .dp-field {flex-wrap:wrap;padding:6px;gap:2px}
  .dpet-settings .dp-field span {width:100%}
  .dpet-settings .dp-field input {text-align:left}
  .dpet-settings .dp-tabs button {padding:4px 6px}
  .dpet-settings .dp-sections {gap:2px}
  .dpet-settings .dp-sections button {flex:auto;padding:5px 3px 9px;font-size:12px;line-height:1.3;gap:3px}
  .dpet-settings .dp-sections [data-action=refresh-skins] {padding:4px}
  .dpet-settings .dp-current {padding-inline:12px}
}
@container (max-width:380px) {
  .dpet-settings .dp-sections button {padding-inline:2px}
  .dpet-settings .dp-search :is(input,select) {width:100%!important;flex-basis:100%!important}
  .dpet-settings .dp-listing {grid-template-columns:76px minmax(0,1fr);padding:11px;gap:10px}
  .dpet-settings .dp-cover {grid-row:1;min-height:76px}
  .dpet-settings .dp-listing-actions {grid-column:1/-1}
  .dpet-settings .dp-listing .dp-fav {top:5px;right:5px}
}
@container (max-width:380px) {
  .dpet-settings .dp-confirm label {width:100%;justify-content:flex-start}
  .dpet-settings .dp-confirm button {flex:1}
}
@media (prefers-reduced-motion:reduce) {.dpet-settings *,.dpet-settings *::before{transition:none!important}}
@media (forced-colors:active) {.dpet-settings input[role="switch"]{appearance:auto;padding:0}.dpet-settings input[role="switch"]::before{display:none}}
`;

  // src/client/physics.js
  function restingPosition(surface, size, preferredX, overhang) {
    var viewWidth = window.innerWidth;
    var viewHeight = window.innerHeight;
    var maxX = Math.max(8, viewWidth - size - 8);
    var maxY = Math.max(8, viewHeight - size - 8);
    if (!surface) {
      return {
        x: Math.min(maxX, Math.max(8, viewWidth - size - 24)),
        y: Math.min(maxY, Math.max(8, viewHeight - size - 24))
      };
    }
    var minX = surface.left + 8;
    var limitX = Math.min(surface.right - size - 8, maxX);
    var x;
    if (typeof preferredX === "number" && Number.isFinite(preferredX)) {
      x = Math.min(Math.max(minX, preferredX - size / 2), limitX);
    } else {
      x = Math.min(Math.max(minX, surface.left + surface.width * 0.78), limitX);
    }
    var y = surface.top - size + (overhang || 0);
    return {
      x: Math.min(maxX, Math.max(8, x)),
      y: Math.min(maxY, Math.max(8, y))
    };
  }
  var REVEAL_PADDING = 26;
  var PHYSICS = {
    // Modest gravity: the pet should read as a light object being carried, not
    // as a stone. Measured against the composer, a full-height drop takes about
    // half a second and the first bounce is a short hop, not a bound.
    gravity: 1150,
    // Energy kept on each bounce off the resting surface.
    restitution: 0.3,
    // Horizontal energy kept per bounce, so a throw slides and then stops.
    friction: 0.7,
    airDrag: 0.9982,
    // Below this speed the pet is considered settled.
    sleepSpeed: 70,
    // Keep one speed unit of sanity on a flick.
    maxThrow: 2200,
    // Samples older than this do not contribute to the throw velocity.
    throwWindowMs: 90,
    // A throw is scaled down: the raw pointer velocity is much larger than a
    // comfortable flight across the composer.
    throwScale: 0.42
  };
  function flightVisual(flight, skin, overhang, size) {
    const gel = skin === "slime";
    const strength = gel ? 1.9 : skin?.startsWith("ai-") ? 0.58 : skin === "sakiko" ? 0.65 : skin === "whale-hoodie" ? 0.87 : 1;
    const speed = Math.min(1, Math.abs(flight.vy) / 950);
    const lean = Math.max(-1, Math.min(1, flight.vx / 1050));
    const age = flight.contactAge;
    const grounded = age !== void 0;
    const pose = grounded ? "landing" : flight.vy < 0 ? "rising" : "falling";
    const compression = grounded ? flight.impact * Math.exp(-age / 85) * Math.cos(age / 39) : 0;
    const stretch = strength * (grounded ? -0.12 * compression : speed * (flight.vy < 0 ? 0.037 : 0.071));
    const angle = grounded ? 3 * lean * compression : (lean * 12 + (flight.vy < 0 ? 3 : -3) * speed) * (gel ? 0.55 : strength);
    return {
      pose,
      origin: grounded ? "50% " + (gel ? 90 : 100 - 100 * overhang / size) + "%" : "50% 52%",
      transform: "rotate(" + angle.toFixed(2) + "deg) scale(" + (1 - stretch * 0.72).toFixed(3) + "," + (1 + stretch).toFixed(3) + ")"
    };
  }
  function usePhysics({
    size,
    skin,
    overhang,
    savedX,
    savedY,
    snapToSurface,
    anchor,
    resetPosition,
    settleTick,
    positionRef,
    setPosition,
    flightRef,
    dragRef,
    anchorRef,
    preferredXRef,
    launchRef,
    enabled
  }) {
    const previousReset = React.useRef(resetPosition);
    const wasSnapped = React.useRef(snapToSurface);
    const usePlacementEffect = React.useLayoutEffect || React.useEffect;
    usePlacementEffect(function() {
      const reset = previousReset.current !== resetPosition;
      previousReset.current = resetPosition;
      const detach = wasSnapped.current && !snapToSurface && savedX === null && savedY === null;
      wasSnapped.current = snapToSurface;
      if (reset) preferredXRef.current = null;
      if (reset || !snapToSurface || !enabled) flightRef.current = null;
      var frame = 0;
      var disposed = false;
      function apply(next, force) {
        if (disposed || !next) return;
        var prev = positionRef.current;
        if (!force && prev && prev.x === next.x && prev.y === next.y) return;
        positionRef.current = next;
        setPosition(next);
      }
      function fly() {
        if (disposed) return;
        var flight = flightRef.current;
        if (!flight) return;
        var last = nowMs();
        var step = function() {
          frame = 0;
          if (disposed) return;
          flight = flightRef.current;
          if (!flight) return;
          var time = nowMs();
          var dt = Math.min(0.05, Math.max(1e-3, (time - last) / 1e3));
          last = time;
          flight.vy += PHYSICS.gravity * dt;
          flight.vx *= Math.pow(PHYSICS.airDrag, dt * 60);
          flight.x += flight.vx * dt;
          flight.y += flight.vy * dt;
          var surface = snapToSurface ? anchorRef.current : null;
          var floorY = Math.max(8, window.innerHeight - size - 8);
          var contactY = floorY;
          if (surface) {
            var target = surface.top - size + overhang;
            contactY = Math.max(8, Math.min(floorY, target));
          }
          var minX = 8;
          var maxX = Math.max(8, window.innerWidth - size - 8);
          if (surface) {
            minX = Math.max(8, surface.left + 8);
            maxX = Math.max(minX, Math.min(surface.right - size - 8, maxX));
          }
          if (flight.x < minX) {
            flight.x = minX;
            flight.vx = Math.abs(flight.vx) * PHYSICS.friction;
          } else if (flight.x > maxX) {
            flight.x = maxX;
            flight.vx = -Math.abs(flight.vx) * PHYSICS.friction;
          }
          if (flight.contactAge !== void 0) {
            if (contactY > flight.surfaceY + 8) flight.contactAge = void 0;
            else flight.contactAge += dt * 1e3;
          }
          flight.surfaceY = contactY;
          flight.y = Math.min(flight.y, contactY);
          if (flight.y >= contactY && flight.vy >= 0) {
            if (flight.contactAge === void 0) {
              flight.contactAge = 0;
              flight.impact = Math.min(1, flight.vy / 950);
            }
            if (flight.vy * PHYSICS.restitution < PHYSICS.sleepSpeed) flight.vy = 0;
            if (Math.abs(flight.vy) > PHYSICS.sleepSpeed) {
              flight.vy = -Math.abs(flight.vy) * PHYSICS.restitution;
              flight.vx *= PHYSICS.friction;
              flight.bounces += 1;
            } else {
              flight.vy = 0;
              flight.vx *= PHYSICS.friction;
            }
          }
          if (flight.y < 8) {
            flight.y = 8;
            flight.vy = Math.abs(flight.vy) * PHYSICS.restitution;
          }
          var resting = flight.y >= contactY - 0.5 && Math.abs(flight.vy) < PHYSICS.sleepSpeed && Math.abs(flight.vx) < PHYSICS.sleepSpeed;
          if (resting && flight.contactAge !== void 0 && (flight.impact < 0.13 || flight.contactAge >= 160 + flight.impact * 120)) {
            flight.y = contactY;
            flight.x = Math.min(Math.max(minX, flight.x), maxX);
            preferredXRef.current = flight.x + size / 2;
            flightRef.current = null;
            apply({ x: flight.x, y: flight.y }, true);
            return;
          }
          apply({ x: flight.x, y: flight.y }, true);
          frame = window.requestAnimationFrame(step);
        };
        frame = window.requestAnimationFrame(step);
      }
      function place2() {
        if (dragRef.current) return;
        if (flightRef.current) return;
        var maxX = Math.max(8, window.innerWidth - size - 8);
        var maxY = Math.max(8, window.innerHeight - size - 8);
        var draggedWins = savedX !== null && savedY !== null && (!snapToSurface || !anchor);
        if (draggedWins) {
          apply({
            x: Math.min(Math.max(8, savedX), maxX),
            y: Math.min(Math.max(8, savedY), maxY)
          });
          return;
        }
        if (!snapToSurface) {
          apply(restingPosition(null, size));
          return;
        }
        var next = restingPosition(anchor || null, size, preferredXRef.current, overhang);
        if (anchor && preferredXRef.current === null) preferredXRef.current = next.x + size / 2;
        apply(next);
      }
      function launch(vx, vy) {
        var from = positionRef.current;
        if (!snapToSurface) return;
        const surface = anchorRef.current;
        const nearEdge = surface && from && from.y >= surface.top - size + overhang - 10;
        if (!from || !enabled || prefersReducedMotion() || nearEdge && vy >= -180) {
          flightRef.current = null;
          place2();
          return;
        }
        var scaledX = vx * PHYSICS.throwScale;
        var scaledY = vy * PHYSICS.throwScale;
        flightRef.current = {
          x: from.x,
          y: from.y,
          vx: Math.max(-PHYSICS.maxThrow, Math.min(PHYSICS.maxThrow, scaledX)),
          vy: Math.max(-PHYSICS.maxThrow, Math.min(PHYSICS.maxThrow, scaledY)),
          bounces: 0
        };
        if (frame) {
          window.cancelAnimationFrame(frame);
          frame = 0;
        }
        fly();
      }
      launchRef.current = launch;
      function schedule() {
        if (frame) return;
        frame = window.requestAnimationFrame(function() {
          frame = 0;
          place2();
        });
      }
      if (detach && !reset && positionRef.current) {
        const { x, y } = positionRef.current;
        writeSettings({ x, y });
      } else if (flightRef.current) fly();
      else place2();
      window.addEventListener("resize", schedule);
      window.addEventListener("scroll", schedule, true);
      return function() {
        disposed = true;
        window.removeEventListener("resize", schedule);
        window.removeEventListener("scroll", schedule, true);
        if (frame) window.cancelAnimationFrame(frame);
      };
    }, [size, skin, overhang, savedX, savedY, snapToSurface, anchor, resetPosition, settleTick, enabled]);
  }

  // src/client/chibi-motion.js
  var accessoryCSS = `
@media (prefers-reduced-motion:no-preference){
  [data-chibi] .dsh-desk-pet__ahoge {
    transform-origin:46.5% 24%; animation:dsh-curl 3.6s ease-in-out infinite;
  }
  [data-pet-skin="ai-grok"] [data-chibi] .dsh-desk-pet__ahoge {
    transform-origin:46% 18%; animation-duration:3.1s;
  }
  [data-chibi] .dsh-desk-pet__tail{
    transform-origin:70% 86%; animation:dsh-tail 4.8s ease-in-out infinite;
  }
  [data-pet-skin="ai-gemini"] [data-chibi] .dsh-desk-pet__tail{
    --arc:5deg;animation-duration:3.9s;
  }
  [data-chibi] .dsh-desk-pet__ear-r{
    transform-origin:76% 42%;animation:dsh-pendant 3.2s ease-in-out infinite;
  }
  [data-pet-skin="ai-glm"] [data-chibi] .dsh-desk-pet__ear-r{
    transform-origin:50% 59%;animation-name:dsh-earrings;
  }
  [data-pet-pose="sleeping"] [data-chibi] :is(.dsh-desk-pet__tail,.dsh-desk-pet__ahoge,.dsh-desk-pet__ear-r) {--arc:1deg;--curl:3deg;--swing:2deg}
  @keyframes dsh-curl {
    0%,48%,100%{transform:none}
    19%{transform:rotate(var(--curl,10deg))}
    34%{transform:rotate(calc(-.6 * var(--curl,10deg)))}
    75%{transform:rotate(calc(-.85 * var(--curl,10deg)))}
  }
  @keyframes dsh-tail{
    0%,100%{transform:none}
    36%{transform:rotate(calc(-1 * var(--arc,3deg)))}
    72%{transform:rotate(calc(.65 * var(--arc,3deg)))}
  }
  @keyframes dsh-pendant{
    0%,65%,100%{transform:none}
    20%{transform:rotate(var(--swing,8deg))}
    44%{transform:rotate(calc(-.75 * var(--swing,8deg)))}
  }
  @keyframes dsh-earrings{
    0%,75%,100%{transform:none}
    26%{transform:skewX(var(--swing,8deg))}
    51%{transform:skewX(calc(-.65 * var(--swing,8deg)))}
  }
}
`;

  // src/client/styles.js
  var CSS = [
    '[data-pet-contact="true"]::before{content:"";position:absolute;pointer-events:none;left:12%;width:76%;height:7%;top:var(--pet-edge);transform:translateY(-40%);background:radial-gradient(ellipse,rgba(36,31,63,.17),rgba(36,31,63,.08) 48%,transparent 72%)}',
    '[data-pet-physics="false"][data-pet-pose="grabbed"] .dsh-desk-pet__sprite-box{animation:none!important}',
    "@media (prefers-reduced-motion:no-preference){",
    '[data-flight-preview="rising"]{animation:dsh-rise 1.2s ease-in-out infinite}',
    '[data-flight-preview="falling"]{animation:dsh-fall 1.2s ease-in-out infinite}',
    '[data-flight-preview="landing"]{transform-origin:50% 90%;animation:dsh-touch 1.4s ease-out infinite}',
    '[data-flight-preview][data-pet-paused="true"]{animation-play-state:paused}',
    "@keyframes dsh-rise{55%{transform:translateY(-7%) rotate(8deg) scale(.97,1.04)}}",
    "@keyframes dsh-fall{55%{transform:translateY(7%) rotate(-6deg) scale(.95,1.07)}}",
    "@keyframes dsh-touch{12%{transform:scale(1.08,.88)}23%{transform:scale(.98,1.03)}38%{transform:none}}",
    "}",
    "[data-pet] [data-sampled]{animation-play-state:paused!important}",
    '[data-pet-paused="true"] *{animation-play-state:paused!important}',
    '[data-pet-animated="false"] *{animation:none!important;transition:none!important}',
    "@keyframes dsh-strip{from{transform:translateX(0)}to{transform:translateX(-100%)}}",
    "@media (prefers-reduced-motion: reduce){.dsh-desk-pet__strip img{animation:none!important}}",
    '@media (prefers-reduced-motion: no-preference){[data-pet-animated="true"] .dsh-desk-pet__float{transition:rotate .24s ease-out}[data-pet-attentive="true"] .dsh-desk-pet__float{rotate:calc(var(--pet-lean,0deg) * var(--pet-sway,1))}}',
    ".dsh-desk-pet__float{animation:dsh-desk-pet-float 4.6s ease-in-out infinite}",
    '@media (prefers-reduced-motion:no-preference){[data-pet-skin-kind="slime"][data-pet-pose="petted"] .dsh-desk-pet__blob{animation:dsh-jelly-jump .65s ease-out 2}}',
    "@keyframes dsh-jelly-jump{0%,100%{transform:translateY(0)}14%{transform:scale(1.12,.86)}40%{transform:translateY(-13%) scale(.94,1.06)}74%{transform:scale(1.08,.9)}}",
    "@keyframes dsh-desk-pet-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}",
    ".dsh-desk-pet__blob{transform-origin:50% 88%;animation:dsh-desk-pet-breathe 3.8s ease-in-out infinite}",
    "@keyframes dsh-desk-pet-breathe{0%,100%{transform:scale(1,1)}50%{transform:scale(1.045,0.955)}}",
    ".dsh-desk-pet__face{transform-origin:50% 50%;transform-box:fill-box;animation:dsh-desk-pet-blink 6.2s ease-in-out infinite}",
    "@keyframes dsh-desk-pet-blink{0%,92%,100%{transform:scaleY(1)}95%,97%{transform:scaleY(0.08)}}",
    ".dsh-desk-pet__shadow{transform-origin:50% 50%;transform-box:fill-box;animation:dsh-desk-pet-shadow 4.6s ease-in-out infinite}",
    "@keyframes dsh-desk-pet-shadow{0%,100%{opacity:.14;transform:scaleX(1)}50%{opacity:.09;transform:scaleX(.88)}}",
    '[data-pet="anxious"] .dsh-desk-pet__blob{animation-duration:1.4s}',
    '[data-pet="critical"] .dsh-desk-pet__blob{animation-duration:0.9s}',
    ".dsh-desk-pet__bubble{animation:dsh-desk-pet-bubble 2.2s ease-in-out infinite;transform-box:fill-box}",
    "@keyframes dsh-desk-pet-bubble{0%,100%{transform:translateY(0);opacity:.3}50%{transform:translateY(-3.5px);opacity:.75}}",
    '[data-pet-skin-kind="layers"] .dsh-desk-pet__float{animation:none}',
    '[data-pet-skin-kind="layers"] .dsh-desk-pet__sprite-box{transform-origin:50% 86%}',
    '[data-pet-skin-kind="layers"][data-pet-pose="idle-calm"] .dsh-desk-pet__sprite-box{animation:dsh-whale-calm 3.4s ease-in-out infinite}',
    "@keyframes dsh-whale-calm{0%,100%{transform:translateY(0) scale(1,1) rotate(calc(0deg * var(--pet-sway,1)))}25%{transform:translateY(.5px) scale(1.03,0.97) rotate(calc(-1.6deg * var(--pet-sway,1)))}50%{transform:translateY(-2.5px) scale(.985,1.02) rotate(calc(1.6deg * var(--pet-sway,1)))}75%{transform:translateY(.5px) scale(1.025,0.975) rotate(calc(-.8deg * var(--pet-sway,1)))}}",
    '[data-pet-skin-kind="layers"][data-pet-pose="idle-full"] .dsh-desk-pet__sprite-box{animation:dsh-whale-full 2.2s ease-in-out infinite}',
    "@keyframes dsh-whale-full{0%,100%{transform:translateY(0) scale(1,1) rotate(calc(0deg * var(--pet-sway,1)))}22%{transform:translateY(1px) scale(1.05,0.94) rotate(calc(-2.2deg * var(--pet-sway,1)))}48%{transform:translateY(-3.5px) scale(.97,1.04) rotate(calc(2.2deg * var(--pet-sway,1)))}74%{transform:translateY(.5px) scale(1.03,0.97) rotate(calc(-1deg * var(--pet-sway,1)))}}",
    '[data-pet-skin-kind="layers"][data-pet-pose="idle-anxious"] .dsh-desk-pet__sprite-box{animation:dsh-whale-anxious 1.15s ease-in-out infinite}',
    "@keyframes dsh-whale-anxious{0%,100%{transform:translate(0,0) scale(1,1)}25%{transform:translate(-1.2px,.5px) scale(1.04,0.96)}50%{transform:translate(1.2px,-1px) scale(.98,1.03)}75%{transform:translate(-.9px,.5px) scale(1.03,0.97)}}",
    '[data-pet-skin-kind="layers"][data-pet-pose="idle-critical"] .dsh-desk-pet__sprite-box{animation:dsh-whale-critical 1.5s ease-in-out infinite}',
    "@keyframes dsh-whale-critical{0%,100%{transform:translateY(0) rotate(0deg) scale(1,1)}25%{transform:translateY(-1px) rotate(-4.5deg) scale(1.04,0.96)}50%{transform:translateY(1px) rotate(0deg) scale(1.05,0.95)}75%{transform:translateY(-1px) rotate(4.5deg) scale(1.04,0.96)}}",
    '[data-pet-skin-kind="layers"][data-pet-pose="thinking"] .dsh-desk-pet__sprite-box{animation:dsh-whale-think 2.8s ease-in-out infinite}',
    '[data-pet-skin-kind="layers"][data-pet-pose="thinking"][data-pet="anxious"] .dsh-desk-pet__sprite-box{animation-duration:1.8s}',
    '[data-pet-skin-kind="layers"][data-pet-pose="thinking"][data-pet="critical"] .dsh-desk-pet__sprite-box{animation-duration:1.3s}',
    "@keyframes dsh-whale-think{0%,100%{transform:translateY(0) rotate(calc(0deg * var(--pet-sway,1))) scale(1,1)}35%{transform:translateY(-2px) rotate(calc(-3deg * var(--pet-sway,1))) scale(.99,1.015)}70%{transform:translateY(.5px) rotate(calc(2deg * var(--pet-sway,1))) scale(1.02,0.98)}}",
    '[data-pet-skin-kind="layers"][data-pet-pose="waiting"] .dsh-desk-pet__sprite-box{animation:dsh-whale-wait 2.0s ease-in-out infinite}',
    "@keyframes dsh-whale-wait{0%,100%{transform:translateY(0) scale(1,1)}30%{transform:translateY(-3.5px) scale(.975,1.03)}55%{transform:translateY(.8px) scale(1.035,0.965)}80%{transform:translateY(-1.5px) scale(.99,1.015)}}",
    '[data-pet-skin-kind="layers"][data-pet-pose="working-calm"] .dsh-desk-pet__sprite-box{animation:dsh-whale-work 0.72s ease-in-out infinite}',
    '[data-pet-skin-kind="layers"][data-pet-pose="working-calm"][data-pet="full"] .dsh-desk-pet__sprite-box{animation-duration:0.54s}',
    '[data-pet-skin-kind="layers"][data-pet-pose="working-stressed"] .dsh-desk-pet__sprite-box{animation:dsh-whale-work-hot 0.42s ease-in-out infinite}',
    '[data-pet-skin-kind="layers"][data-pet-pose="working-stressed"][data-pet="critical"] .dsh-desk-pet__sprite-box{animation-duration:0.28s}',
    "@keyframes dsh-whale-work{0%,100%{transform:translateY(0) scale(1,1)}45%{transform:translateY(-2.5px) scale(.98,1.03)}75%{transform:translateY(1px) scale(1.03,0.97)}}",
    "@keyframes dsh-whale-work-hot{0%,100%{transform:translate(0,0) scale(1,1)}25%{transform:translate(-1.4px,-2px) scale(.98,1.03)}55%{transform:translate(1.4px,1px) scale(1.04,0.96)}80%{transform:translate(-1px,-1px) scale(1.01,0.99)}}",
    '[data-pet-skin-kind="layers"][data-pet-pose="grabbed"] .dsh-desk-pet__sprite-box{transform-origin:50% 10%;animation:dsh-whale-dangle 0.48s ease-in-out infinite}',
    "@keyframes dsh-whale-dangle{0%,100%{transform:rotate(-2.5deg)}50%{transform:rotate(2.5deg)}}",
    ".dsh-desk-pet__fx-spark{transform-box:fill-box;transform-origin:50% 50%;animation:dsh-fx-spark 1.3s ease-in-out infinite}",
    '[data-pet="full"] .dsh-desk-pet__fx-spark{animation-duration:0.95s}',
    '[data-pet="critical"] .dsh-desk-pet__fx-spark{animation-duration:0.55s}',
    "@keyframes dsh-fx-spark{0%,100%{opacity:.25;transform:scale(.75)}50%{opacity:1;transform:scale(1.15)}}",
    ".dsh-desk-pet__fx-sweat{transform-box:fill-box;transform-origin:50% 50%;animation:dsh-fx-sweat 0.85s ease-in infinite}",
    "@keyframes dsh-fx-sweat{0%{opacity:0;transform:translateY(-3px)}25%{opacity:1}100%{opacity:0;transform:translateY(9px)}}",
    ".dsh-desk-pet__fx-steam{transform-box:fill-box;transform-origin:50% 50%;animation:dsh-fx-steam 0.9s ease-out infinite}",
    "@keyframes dsh-fx-steam{0%{opacity:0;transform:translateY(4px) scale(.7)}30%{opacity:.95}100%{opacity:0;transform:translateY(-10px) scale(1.15)}}",
    // Layered whale sub-part animations: ahoge bob, tail wag, natural eye blink,
    // and out-of-phase floating/twinkling surrounding sparkles.
    ".dsh-desk-pet__ahoge{transform-origin:42% 22%;animation:dsh-whale-ahoge 2.8s ease-in-out infinite}",
    '[data-pet-pose="working-calm"] .dsh-desk-pet__ahoge,[data-pet-pose="thinking"] .dsh-desk-pet__ahoge{animation-duration:1.5s}',
    '[data-pet-pose="working-stressed"] .dsh-desk-pet__ahoge,[data-pet-pose="idle-anxious"] .dsh-desk-pet__ahoge,[data-pet-pose="idle-critical"] .dsh-desk-pet__ahoge{animation-duration:1.05s}',
    "@keyframes dsh-whale-ahoge{0%,100%{transform:rotate(0deg)}35%{transform:rotate(-6deg)}70%{transform:rotate(5deg)}}",
    ".dsh-desk-pet__blink{opacity:0;animation:dsh-whale-blink 4.6s step-end infinite}",
    '[data-pet-pose="working-calm"] .dsh-desk-pet__blink,[data-pet-pose="thinking"] .dsh-desk-pet__blink,[data-pet-pose="waiting"] .dsh-desk-pet__blink{animation-duration:3.8s}',
    "@keyframes dsh-whale-blink{0%,96%,100%{opacity:0}93%{opacity:1}}",
    ".dsh-desk-pet__fx-r{transform-origin:86% 38%;animation:dsh-whale-fx-r 2.6s ease-in-out -1.1s infinite}",
    "@keyframes dsh-whale-fx-r{0%,100%{transform:translateY(0) scale(1);opacity:.74}50%{transform:translateY(-2.5px) scale(1.06);opacity:1}}",
    '[data-pet-pose="sleeping"] .dsh-desk-pet__sprite-box{animation:dsh-nap 4.8s ease-in-out infinite}',
    '[data-pet-pose="sleeping"] .dsh-desk-pet__blink{animation:none;opacity:1}',
    '[data-pet-pose="petted"] [data-standing] .dsh-desk-pet__blink{animation:none;opacity:1}',
    "@keyframes dsh-nap{50%{transform:rotate(3deg) scale(1.015,.96)}}",
    '[data-pet-pose="reading"] .dsh-desk-pet__sprite-box{animation:dsh-whale-think 3.6s ease-in-out infinite}',
    '[data-pet-pose="compacting"] .dsh-desk-pet__sprite-box{animation:dsh-whale-full 1.9s ease-in-out infinite}',
    '[data-pet-pose="executing"] .dsh-desk-pet__sprite-box{animation:dsh-whale-work .85s ease-in-out infinite}',
    '[data-pet-pose="celebrating"] .dsh-desk-pet__sprite-box{animation:dsh-nod 1.2s ease-in-out}',
    '[data-pet-pose="petted"] .dsh-desk-pet__sprite-box{animation:dsh-whale-think .75s ease-in-out 2}',
    '[data-pet-pose="error"] .dsh-desk-pet__sprite-box{animation:dsh-whale-anxious 1.4s ease-in-out 2}',
    "@keyframes dsh-nod{35%{transform:translateY(-4%) rotate(-3deg)}65%{transform:scale(1.03,.96)}}",
    "@media (prefers-reduced-motion: reduce){.dsh-desk-pet__float,.dsh-desk-pet__blob,.dsh-desk-pet__face,.dsh-desk-pet__bubble,.dsh-desk-pet__shadow,.dsh-desk-pet__sprite-box,.dsh-desk-pet__fx-spark,.dsh-desk-pet__fx-sweat,.dsh-desk-pet__fx-steam,.dsh-desk-pet__ahoge,.dsh-desk-pet__blink,.dsh-desk-pet__fx-r{animation:none!important}}",
    `
  @media (prefers-reduced-motion:no-preference){
    [data-pet-animated="true"] .dsh-desk-pet__accent{animation:dsh-accent 1.35s ease-in-out infinite}
    @keyframes dsh-accent{0%,100%{transform:translateY(0);opacity:.88}50%{transform:translateY(-2%);opacity:1}}
  }
  [data-pet-fx-enabled="false"] :is(.dsh-desk-pet__fx,.dsh-desk-pet__bubble,[data-confetti="true"],[data-decoration="true"]){display:none!important}
  @media (prefers-reduced-motion:no-preference){
    [data-pet-animated="true"][data-pet-pose="landing"] .dsh-desk-pet__blink{animation:dsh-land-blink .28s step-end both}
    @keyframes dsh-land-blink{0%{opacity:1}56%,100%{opacity:0}}
  }
  [data-pet-skin-kind="layers"]:not([data-pet-pose="grabbed"],[data-pet-pose="rising"],[data-pet-pose="falling"]) :is(.dsh-desk-pet__sprite-box,.dsh-desk-pet__float){transform-origin:50% var(--pet-seat,76%)}
  .dsh-desk-pet__heat-lines{display:none}
  @media (prefers-reduced-motion:no-preference){
    [data-pet-motion="gentle"][data-pet-animated="true"] {
      --rest:calc(4.6s / var(--pet-tempo,1));
    }
    [data-pet-motion="gentle"][data-pet-animated="true"] .dsh-desk-pet__float{animation-duration:var(--rest)}
    [data-pet-motion="gentle"][data-pet-animated="true"][data-pet-skin-kind="slime"] .dsh-desk-pet__blob{animation-duration:var(--rest)}
    [data-pet-motion="gentle"][data-pet-animated="true"][data-pet-skin-kind="slime"][data-pet-pose="petted"] .dsh-desk-pet__blob{animation:dsh-pat .85s ease-in-out}
    [data-pet-motion="gentle"] [data-confetti="true"] img{animation-iteration-count:1!important}
    [data-pet-motion="gentle"][data-pet="calm"]:not([data-pet-pose="grabbed"],[data-pet-pose="rising"],[data-pet-pose="falling"],[data-pet-pose="petted"],[data-pet-pose="celebrating"],[data-pet-pose="error"]) .dsh-desk-pet__fx:not([data-explicit]){display:none}
    [data-pet-motion="gentle"] .dsh-desk-pet__fx-steam{animation-duration:1.8s}
    [data-pet-motion="gentle"] .dsh-desk-pet__fx-steam rect{display:none}
    [data-pet-motion="gentle"] .dsh-desk-pet__heat-lines{display:block}
    [data-pet-motion="gentle"] .dsh-desk-pet__fx-spark{animation-duration:1.8s}
    [data-pet-motion="gentle"][data-pet-animated="true"]:is([data-pet-pose^="idle-"],[data-pet-pose="thinking"],[data-pet-pose="reading"],[data-pet-pose="compacting"]) .dsh-desk-pet__sprite-box{animation:dsh-rest var(--rest) ease-in-out infinite}
    [data-pet-motion="gentle"][data-pet-animated="true"][data-pet-pose^="working-"][data-pet] .dsh-desk-pet__sprite-box,
    [data-pet-motion="gentle"][data-pet-animated="true"][data-pet-pose="executing"] .dsh-desk-pet__sprite-box{animation:dsh-typing calc(1.3s / var(--pet-tempo,1)) ease-in-out infinite}
    [data-pet-motion="gentle"][data-pet-animated="true"][data-pet-pose="working-stressed"][data-pet] .dsh-desk-pet__sprite-box{animation-duration:calc(.95s / var(--pet-tempo,1))}
    [data-pet-motion="gentle"][data-pet-animated="true"][data-pet-pose="waiting"] .dsh-desk-pet__sprite-box{animation:dsh-ask calc(4s / var(--pet-tempo,1)) ease-in-out infinite}
    [data-pet-motion="gentle"][data-pet-animated="true"][data-pet-pose="celebrating"] .dsh-desk-pet__sprite-box{animation:dsh-yay .85s ease-in-out}
    [data-pet-motion="gentle"][data-pet-animated="true"][data-pet-pose="petted"] .dsh-desk-pet__sprite-box{animation:dsh-pat .85s ease-in-out}
    @keyframes dsh-rest{50%{transform:scale(1.004,.992) rotate(calc(.65deg * var(--pet-sway,1)))}}
    @keyframes dsh-typing{40%{transform:translateY(1px) scale(1.006,.988) rotate(-.45deg)}}
    @keyframes dsh-ask{70%,100%{transform:none}84%,90%{transform:translateY(-2px) rotate(calc(2deg * var(--pet-sway,1)))}}
    @keyframes dsh-yay{15%{transform:scale(1.024,.96)}42%{transform:translateY(-7px) rotate(-2deg)}74%{transform:scale(1.015,.975)}}
    @keyframes dsh-pat{22%{transform:scale(1.025,.95) rotate(1.5deg)}57%{transform:translateY(-2px) rotate(-2deg)}80%{transform:rotate(.6deg)}}
  }
  `,
    `
  .dsh-companion-lap,.dsh-companion-hand{display:none!important}
  @media (prefers-reduced-motion:no-preference){
    /* Keep the contact point on the composer. Each beat includes a recovery and a pause. */
    [data-pet-animated="true"][data-pet-motion] [data-standing]{
      --beat:calc(8s / var(--pet-tempo,1));
      --lean:calc(3deg * var(--pet-sway,1));
      --keys:calc(2.8s / var(--pet-tempo,1));
    }
    [data-pet-animated="true"][data-pet-motion="lively"] [data-standing]{
      --beat:calc(6.8s / var(--pet-tempo,1));
      --lean:calc(4.5deg * var(--pet-sway,1));
    }
    /* Keep the same blink phase through reading, thinking and typing. */
    [data-pet-animated="true"][data-pet-motion] [data-seated] .dsh-desk-pet__blink{
      animation:dsh-glance var(--beat) step-end infinite;
    }
    @keyframes dsh-glance{0%,17%,61%,66%,100%{opacity:0}15%,59%,64%{opacity:1}}
    [data-pet-animated="true"][data-pet-motion][data-pet-pose="working-stressed"] [data-standing]{
      --keys:calc(1.75s / var(--pet-tempo,1));
    }
    /* Seated poses share a contact line. A held character pivots from the grip instead. */
    [data-pet-animated="true"][data-pet-motion][data-pet-pose="sleeping"] .dsh-desk-pet__sprite-box[data-standing]{
      animation:dsh-breathe calc(5.4s / var(--pet-tempo,1)) ease-in-out infinite;
    }
    [data-pet-animated="true"][data-pet-motion][data-pet-pose="idle-full"] .dsh-desk-pet__sprite-box[data-standing]{
      animation:dsh-sigh var(--beat) ease-in-out infinite;
    }
    [data-pet-animated="true"][data-pet-motion][data-pet-pose="idle-anxious"] .dsh-desk-pet__sprite-box[data-standing]{
      animation:dsh-fidget calc(.55 * var(--beat)) ease-in-out infinite;
    }
    [data-pet-animated="true"][data-pet-motion][data-pet-pose="idle-critical"] .dsh-desk-pet__sprite-box[data-standing]{
      animation:dsh-droop calc(.68 * var(--beat)) ease-in-out infinite;
    }
    [data-pet-animated="true"][data-pet-motion][data-pet-pose="waiting"] .dsh-desk-pet__sprite-box[data-standing]{
      animation:dsh-inquire calc(.86 * var(--beat)) ease-in-out infinite;
    }
    [data-pet-animated="true"][data-pet-motion][data-pet-pose="error"] .dsh-desk-pet__sprite-box[data-standing]{
      animation:dsh-droop 2.6s ease-in-out;
    }
    [data-pet-animated="true"][data-pet-motion][data-pet-pose="petted"] .dsh-desk-pet__sprite-box[data-standing]{
      animation:dsh-nuzzle 1.45s ease-in-out;
    }
    [data-pet-animated="true"][data-pet-motion][data-pet-pose="celebrating"] .dsh-desk-pet__sprite-box[data-standing]{
      animation:dsh-cheer 1.25s ease-in-out;
    }
    [data-pet-animated="true"][data-pet-motion][data-pet-pose="grabbed"] .dsh-desk-pet__sprite-box[data-standing]{
      transform-origin:50% 9%;animation:dsh-suspend 1.55s ease-in-out infinite;
    }
    @keyframes dsh-suspend{25%{transform:rotate(3deg)}75%{transform:rotate(-3deg)}}
    @keyframes dsh-breathe{39%{transform:scale(1.004,1.018)}81%{transform:scaleY(.996)}}
    @keyframes dsh-sigh{22%{transform:scaleY(1.024)}43%,52%{transform:scale(1.01,.976)}81%{transform:scaleY(1.01)}}
    @keyframes dsh-fidget{
      15%,36%{transform:none}21%,31%{transform:rotate(-1.3deg) scaleY(.981)}
      26%{transform:rotate(1.1deg)}71%{transform:scaleY(1.014)}
    }
    @keyframes dsh-droop{27%,51%{transform:scale(1.012,.955) rotate(-1deg)}80%{transform:scaleY(1.008)}}
    @keyframes dsh-inquire{
      12%{transform:scaleY(.984)}21%,38%{transform:rotate(var(--lean)) scaleY(1.018)}
      53%{transform:none}76%{transform:scaleY(1.015)}
    }
    @keyframes dsh-nuzzle{
      19%{transform:scale(1.018,.957)}43%{transform:rotate(-3deg) scaleY(1.025)}
      67%{transform:rotate(2deg) scaleY(.98)}84%{transform:scaleY(1.01)}
    }
    @keyframes dsh-cheer{
      17%{transform:scale(1.016,.962)}39%,53%{transform:scaleY(1.028) rotate(-2deg)}
      73%{transform:scaleY(.988)}
    }
    /* Chibi packs animate hands, eyes and tools on one fixed seated body. */
    [data-pet-animated="true"][data-pet-motion][data-pet][data-pet-pose]:not([data-pet-pose="grabbed"]) .dsh-desk-pet__sprite-box[data-chibi]{
      animation:dsh-chibi-rest calc(5s / var(--pet-tempo,1)) ease-in-out infinite;
    }
    @keyframes dsh-chibi-rest{0%,100%{transform:none}50%{transform:rotate(calc(.55deg * var(--pet-sway,1)))}}
    [data-pet-animated="true"][data-pet-motion] [data-chibi] .dsh-desk-pet__blink{animation-duration:4.6s}
    /* Keep the keyboard fixed. The slight overlap hides subpixel seams at the waist. */
    [data-pet-animated="true"][data-pet-motion][data-pet][data-pet-pose] .dsh-desk-pet__sprite-box[data-seated]{
      animation:none;
    }
    @supports (clip-path:inset(0)){
      [data-pet-animated="true"] .dsh-companion-lap{
        display:block!important;clip-path:inset(60% 0 0);
      }
      [data-pet-animated="true"] .dsh-companion-upper{
        clip-path:inset(0 0 37%);transform-origin:50% 61%;
        mask-image:linear-gradient(black 60%,transparent 63%);
        animation:dsh-seated-breath var(--beat) ease-in-out infinite;
      }
      [data-temper="quiet"] .dsh-companion-upper{--head-turn:.38deg}
      [data-temper="playful"] .dsh-companion-upper{--head-turn:1.1deg}
    }
    @supports (mask-image:radial-gradient(black,transparent)){
      [data-pet-animated="true"] .dsh-companion-hand{display:block!important}
      .dsh-tap-left{animation:dsh-tap-left var(--keys) ease-out infinite}
      .dsh-tap-right{animation:dsh-tap-right var(--keys) ease-out infinite}
    }
    @keyframes dsh-tap-left{
      0%,10%,20%,30%,43%,54%,63%,73%,100%{transform:none}
      6%,25%,49%,69%{transform:translateY(1%)}
    }
    @keyframes dsh-tap-right{
      0%,10%,19%,30%,40%,54%,64%,73%,82%,100%{transform:none}
      15%,35%,60%,77%{transform:translateY(1%)}
    }
    @keyframes dsh-seated-breath{
      0%,46%,100%{transform:none}
      18%,24%{transform:translateY(-.48%) rotate(calc(-1 * var(--head-turn,.7deg) * var(--pet-sway,1)))}
      67%,75%{transform:translateY(-.52%) rotate(calc(var(--head-turn,.7deg) * var(--pet-sway,1)))}
    }
  }
  `,
    accessoryCSS
  ].join("");

  // src/client/overlay.js
  var OWNER_KEY = "__DSH_DESK_PET_OWNER__";
  var MODULE_TOKEN = Math.random().toString(36).slice(2);
  function claimOwnership() {
    try {
      window[OWNER_KEY] = MODULE_TOKEN;
    } catch (error) {
    }
  }
  function superseded() {
    try {
      var owner2 = window[OWNER_KEY];
      return typeof owner2 === "string" && owner2.length > 0 && owner2 !== MODULE_TOKEN;
    } catch (error) {
      return false;
    }
  }
  function evictStalePets() {
    try {
      var doc = window.document;
      if (!doc || typeof doc.querySelectorAll !== "function") return;
      var stray = doc.querySelectorAll(".dsh-desk-pet");
      for (var i = 0; i < stray.length; i++) {
        var node = stray[i];
        if (!node || node.getAttribute) {
          if (node && typeof node.getAttribute === "function" && node.getAttribute("data-pet-owner") === MODULE_TOKEN) continue;
        }
        var parent = node && node.parentElement;
        if (parent) parent.removeChild(node);
      }
    } catch (error) {
    }
  }
  function PetLayer() {
    const catalog = useSkins();
    var snapshot = useSnapshot();
    const inactive = useVisibility(snapshot);
    const [point, setPoint] = React.useState(null);
    var petRef = React.useRef(null);
    const gaze = React.useRef(null);
    React.useEffect(function() {
      claimOwnership();
      evictStalePets();
      return void 0;
    }, []);
    React.useEffect(function() {
      services.petNode = petRef.current;
      return function() {
        if (services.petNode === petRef.current) services.petNode = null;
      };
    }, [snapshot.anchor, snapshot.settings.size]);
    var positionRef = React.useRef(null);
    var hoverRef = React.useRef(false);
    var ctrlRef = React.useRef(false);
    var dragRef = React.useRef(null);
    var frameRef = React.useRef(0);
    var flightRef = React.useRef(null);
    var hoverPair = React.useState(false);
    var hovered = hoverPair[0];
    var setHovered = hoverPair[1];
    var ctrlPair = React.useState(false);
    var ctrlDown = ctrlPair[0];
    var setCtrlDown = ctrlPair[1];
    var posPair = React.useState(null);
    var position = posPair[0];
    var setPosition = posPair[1];
    var dragTick = React.useState(0);
    var bumpDrag = dragTick[1];
    const requestedSize = clampSize(snapshot.settings.size);
    const [viewport, setViewport] = React.useState(() => [window.innerWidth, window.innerHeight]);
    React.useEffect(() => {
      const update = () => setViewport([window.innerWidth, window.innerHeight]);
      window.addEventListener("resize", update);
      return () => window.removeEventListener("resize", update);
    }, []);
    const surface = snapshot.settings.snapToSurface && snapshot.anchor;
    const size = Math.max(32, Math.floor(Math.min(
      requestedSize,
      viewport[0] - 16,
      viewport[1] - 16,
      surface && Number.isFinite(surface.top) ? Math.max(32, surface.top - 8) : Infinity
    )));
    var skin = normalizeSkin(snapshot.settings.skin);
    var skinKind = skinKindOf(skin);
    const meta = skinMeta(skin);
    const loadingSkin = !meta && !catalog.loaded && typeof window.fetch === "function";
    const art = appearance(meta, snapshot.settings);
    const geometry = loadingSkin ? { overhang: 0.18 } : art;
    const landingDepth = perchOverhang(geometry, size, "landing");
    const animated = behavior(snapshot.settings, "animations");
    const physics = animated && snapshot.settings.physicsMotion && !prefersReducedMotion();
    const attentive = behavior(snapshot.settings, "pointerReaction");
    var passThrough = snapshot.settings.passThrough;
    var snapToSurface = snapshot.settings.snapToSurface;
    var swayPair = React.useState(0);
    var swayDeg = swayPair[0];
    var setSwayDeg = swayPair[1];
    var swayRef = React.useRef(0);
    var swayTimerRef = React.useRef(0);
    var facingLeftRef = React.useRef(false);
    var savedX = snapshot.settings.x;
    var savedY = snapshot.settings.y;
    var anchor = snapshot.anchor;
    var launchRef = React.useRef(null);
    var anchorRef = React.useRef(anchor);
    anchorRef.current = anchor;
    var preferredXRef = React.useRef(null);
    var settlePair = React.useState(0);
    var settleTick = settlePair[0];
    var bumpSettle = settlePair[1];
    React.useEffect(function() {
      var disposed = false;
      var frame2 = 0;
      var pending3 = 0;
      var clearTimer = 0;
      var cardObserver = null;
      var watchedCard = null;
      function watchCard(element) {
        if (element === watchedCard) return;
        if (cardObserver) {
          try {
            cardObserver.disconnect();
          } catch (error) {
          }
          cardObserver = null;
        }
        watchedCard = element || null;
        if (!element || typeof window.ResizeObserver !== "function") return;
        cardObserver = new window.ResizeObserver(scheduleMeasure);
        try {
          cardObserver.observe(element);
        } catch (error) {
          cardObserver = null;
          watchedCard = null;
        }
      }
      function measure() {
        if (disposed) return;
        var next = composerAnchor();
        if (next) {
          if (clearTimer) {
            window.clearTimeout(clearTimer);
            clearTimer = 0;
          }
          store.put({ anchor: next });
          watchCard(next.element);
          return;
        }
        if (!store.get().anchor) {
          watchCard(null);
          return;
        }
        if (clearTimer) return;
        if (typeof window.setTimeout === "function") {
          clearTimer = window.setTimeout(function() {
            clearTimer = 0;
            if (disposed) return;
            var retry = clearAnchorIfMissing();
            watchCard(retry ? retry.element : null);
          }, 250);
        } else {
          var cleared = clearAnchorIfMissing();
          watchCard(cleared ? cleared.element : null);
        }
      }
      function scheduleMeasure() {
        if (disposed || frame2) return;
        frame2 = window.requestAnimationFrame(function() {
          frame2 = 0;
          measure();
        });
      }
      measure();
      scheduleMeasure();
      window.addEventListener("resize", scheduleMeasure);
      window.addEventListener("scroll", scheduleMeasure, true);
      var observer = null;
      if (typeof window.MutationObserver === "function" && window.document && window.document.body) {
        observer = new window.MutationObserver(function(records) {
          if (pending3 || disposed || superseded()) return;
          const pet = petRef.current;
          if (pet && records?.length && records.every((record) => pet.contains?.(record.target))) return;
          pending3 = window.setTimeout(function() {
            pending3 = 0;
            scheduleMeasure();
          }, 80);
        });
        try {
          observer.observe(window.document.body, { childList: true, subtree: true });
        } catch (error) {
          observer = null;
        }
      }
      return function() {
        disposed = true;
        window.removeEventListener("resize", scheduleMeasure);
        window.removeEventListener("scroll", scheduleMeasure, true);
        if (frame2) window.cancelAnimationFrame(frame2);
        if (pending3) window.clearTimeout(pending3);
        if (clearTimer) window.clearTimeout(clearTimer);
        if (swayTimerRef.current) {
          window.clearTimeout(swayTimerRef.current);
          swayTimerRef.current = 0;
        }
        if (observer) observer.disconnect();
        if (cardObserver) {
          try {
            cardObserver.disconnect();
          } catch (error) {
          }
        }
      };
    }, []);
    React.useEffect(function() {
      function press(event) {
        if (event.key !== "Control" || ctrlRef.current) return;
        ctrlRef.current = true;
        setCtrlDown(true);
      }
      function releaseKey(event) {
        if (event.key !== "Control" || !ctrlRef.current) return;
        ctrlRef.current = false;
        setCtrlDown(false);
      }
      function release() {
        if (!ctrlRef.current) return;
        ctrlRef.current = false;
        setCtrlDown(false);
      }
      window.addEventListener("keydown", press, true);
      window.addEventListener("keyup", releaseKey, true);
      window.addEventListener("blur", release);
      document.addEventListener("visibilitychange", release);
      return function() {
        window.removeEventListener("keydown", press, true);
        window.removeEventListener("keyup", releaseKey, true);
        window.removeEventListener("blur", release);
        document.removeEventListener("visibilitychange", release);
      };
    }, []);
    React.useEffect(function() {
      if (inactive || snapshot.hide || snapshot.stage || snapshot.desktopId || superseded()) {
        hoverRef.current = false;
        setHovered(false);
        return;
      }
      var pointer = null;
      var pointerLean = null;
      function measure() {
        frameRef.current = 0;
        if (!pointer || dragRef.current || superseded()) return;
        var node = petRef.current;
        if (!node) return;
        var rect = node.getBoundingClientRect();
        var pad = hoverRef.current ? REVEAL_PADDING : 0;
        var inside = pointer.x >= rect.left - pad && pointer.x <= rect.right + pad && pointer.y >= rect.top - pad && pointer.y <= rect.bottom + pad;
        if (attentive && node.style?.setProperty) {
          const dx = pointer.x - (rect.left + rect.right) / 2;
          const dy = pointer.y - (rect.top + rect.bottom) / 2;
          gaze.current = Math.abs(dx) < 300 && Math.abs(dy) < 230 ? { x: Math.max(-1, Math.min(1, dx / 120)), y: Math.max(-1, Math.min(1, dy / 100)) } : null;
          const lean = Math.abs(dy) < 170 && Math.abs(dx) < 240 ? Math.max(-4, Math.min(4, dx / 32)) : 0;
          if (lean !== pointerLean) {
            if (lean || pointerLean) node.style.setProperty("--pet-lean", lean + "deg");
            pointerLean = lean;
          }
        }
        if (inside === hoverRef.current) return;
        hoverRef.current = inside;
        setHovered(inside);
      }
      function track(event) {
        if (typeof event.ctrlKey === "boolean" && event.ctrlKey !== ctrlRef.current) {
          ctrlRef.current = event.ctrlKey;
          setCtrlDown(event.ctrlKey);
        }
        if (dragRef.current || superseded()) return;
        pointer = { x: event.clientX, y: event.clientY };
        if (frameRef.current) return;
        frameRef.current = window.requestAnimationFrame(measure);
      }
      function leave(event) {
        if (event.type === "pointerout" && event.relatedTarget) return;
        pointer = null;
        gaze.current = null;
        pointerLean = null;
        petRef.current?.style?.removeProperty?.("--pet-lean");
        if (hoverRef.current) {
          hoverRef.current = false;
          setHovered(false);
        }
      }
      window.addEventListener("blur", leave);
      window.addEventListener("pointerout", leave);
      window.addEventListener("pointermove", track, { passive: true });
      return function() {
        gaze.current = null;
        window.removeEventListener("blur", leave);
        window.removeEventListener("pointerout", leave);
        petRef.current?.style?.removeProperty?.("--pet-lean");
        window.removeEventListener("pointermove", track);
        if (frameRef.current) {
          window.cancelAnimationFrame(frameRef.current);
          frameRef.current = 0;
        }
      };
    }, [inactive, attentive, snapshot.hide, snapshot.stage, snapshot.desktopId]);
    var dragging = dragRef.current !== null;
    var hidden = !!snapshot.stage || !!snapshot.desktopId || !!snapshot.hide || hovered && !!passThrough !== ctrlDown && !dragging;
    var interactive = !hidden && (passThrough ? ctrlDown || dragging : true);
    function onPointerDown(event) {
      if (!interactive || dragRef.current || event.button !== 0) return;
      var point2 = positionRef.current;
      if (!point2) return;
      event.preventDefault();
      event.stopPropagation();
      const recaptured = !!flightRef.current;
      flightRef.current = null;
      dragRef.current = {
        pointerId: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        offsetX: event.clientX - point2.x,
        offsetY: event.clientY - point2.y,
        moved: recaptured,
        // Recent samples, used to derive the throw velocity on release.
        samples: [{ t: nowMs(), x: point2.x, y: point2.y }]
      };
      try {
        event.currentTarget.setPointerCapture(event.pointerId);
      } catch (error) {
      }
      hoverRef.current = false;
      setHovered(false);
      bumpDrag(function(value) {
        return value + 1;
      });
    }
    function onPointerMove(event) {
      var drag = dragRef.current;
      if (!drag || drag.pointerId !== event.pointerId) return;
      if (!drag.moved && Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) < 4) return;
      drag.moved = true;
      var next = {
        x: Math.min(Math.max(8, event.clientX - drag.offsetX), Math.max(8, window.innerWidth - size - 8)),
        y: Math.min(Math.max(8, event.clientY - drag.offsetY), Math.max(8, window.innerHeight - size - 8))
      };
      positionRef.current = next;
      setPosition(next);
      var time = nowMs();
      var prevSample = drag.samples[drag.samples.length - 1];
      drag.samples.push({ t: time, x: next.x, y: next.y });
      while (drag.samples.length > 2 && time - drag.samples[0].t > PHYSICS.throwWindowMs) {
        drag.samples.shift();
      }
      if (prevSample && physics) {
        var dx = next.x - prevSample.x;
        var targetDeg = Math.max(-18, Math.min(18, dx * 16 / Math.max(8, time - prevSample.t)));
        var blended = Math.round((swayRef.current * 0.45 + targetDeg * 0.55) * 10) / 10;
        if (blended !== swayRef.current) {
          swayRef.current = blended;
          setSwayDeg(blended);
        }
        if (swayTimerRef.current) window.clearTimeout(swayTimerRef.current);
        if (typeof window.setTimeout === "function") {
          swayTimerRef.current = window.setTimeout(function() {
            swayTimerRef.current = 0;
            if (swayRef.current !== 0) {
              swayRef.current = 0;
              setSwayDeg(0);
            }
          }, 90);
        }
      }
    }
    function throwVelocity(drag) {
      var samples = drag.samples || [];
      if (samples.length < 2) return { vx: 0, vy: 0 };
      var release = nowMs();
      var recent2 = [];
      for (var i = 0; i < samples.length; i++) {
        if (release - samples[i].t <= PHYSICS.throwWindowMs) recent2.push(samples[i]);
      }
      if (recent2.length < 2) return { vx: 0, vy: 0 };
      var first = recent2[0];
      var last = recent2[recent2.length - 1];
      var span = (last.t - first.t) / 1e3;
      if (!(span > 8e-3)) return { vx: 0, vy: 0 };
      return {
        vx: (last.x - first.x) / span,
        vy: (last.y - first.y) / span
      };
    }
    function endDrag(event) {
      var drag = dragRef.current;
      if (!drag || event.pointerId !== drag.pointerId) return;
      dragRef.current = null;
      if (swayTimerRef.current) {
        window.clearTimeout(swayTimerRef.current);
        swayTimerRef.current = 0;
      }
      if (swayRef.current !== 0) {
        swayRef.current = 0;
        setSwayDeg(0);
      }
      try {
        event.currentTarget.releasePointerCapture(drag.pointerId);
      } catch (error) {
      }
      const cancelled = event.type === "pointercancel" || event.type === "lostpointercapture";
      var thrown = { vx: 0, vy: 0 };
      if (!cancelled) countGesture(skin, drag.moved);
      if (drag.moved && positionRef.current) {
        if (!cancelled) thrown = throwVelocity(drag);
        preferredXRef.current = positionRef.current.x + size / 2;
        if (snapToSurface) {
          writeSettings({ x: null, y: null });
        } else {
          writeSettings({ x: positionRef.current.x, y: positionRef.current.y });
        }
      }
      bumpDrag(function(value) {
        return value + 1;
      });
      if (!drag.moved) {
        if (cancelled) return;
        const state2 = store.get();
        const reaction = cueFor("petted", state2.sessionId);
        const box = petRef.current?.getBoundingClientRect?.();
        if (box?.width && box.height) {
          const x = (drag.startX - box.left) / box.width, y = (drag.startY - box.top) / box.height;
          reaction.zone = y < 0.2 ? "tuft" : x > 0.76 && y > 0.59 ? "tail" : y > 0.71 ? "hands" : y > 0.45 ? "cheek" : "head";
        }
        reaction.repeat = state2.reaction?.pose === "petted" && state2.reaction.sessionId === state2.sessionId && state2.reaction.until > nowMs();
        store.put({ reaction });
        return;
      }
      if (typeof launchRef.current === "function") {
        launchRef.current(thrown.vx, thrown.vy);
      } else {
        bumpSettle(function(value) {
          return value + 1;
        });
      }
    }
    var level = snapshot.level || "calm";
    const flight = physics && flightRef.current ? flightVisual(flightRef.current, skin, landingDepth, size) : null;
    const carrying = dragging && dragRef.current.moved;
    const state = usePetPose(snapshot, carrying || !!flight, petRef, inactive || hidden);
    const pose = flight ? flight.pose : state.pose;
    useDesktop(snapshot, skin, pose, requestedSize, animated && !prefersReducedMotion(), meta?.revision);
    const pastime2 = state.pastime;
    useCompanionTime(skin, !!snapshot.settings.companionStats && !!position && !hidden && !inactive && !superseded());
    const chibi = isChibiCompanion(meta);
    const companion = isAICompanion(meta);
    const { frame, bundle, pending: pending2 } = useSequence(meta, pose, snapshot, animated && !inactive && !hidden && !prefersReducedMotion(), pastime2);
    const visualPose = companion && frame ? frame : pose;
    const overhang = carrying || flight ? landingDepth : perchOverhang(geometry, size, frame || pose);
    usePhysics({
      size,
      skin,
      overhang,
      savedX,
      savedY,
      snapToSurface,
      anchor,
      settleTick,
      resetPosition: snapshot.resetPosition,
      positionRef,
      setPosition,
      flightRef,
      dragRef,
      anchorRef,
      preferredXRef,
      launchRef,
      enabled: physics
    });
    const perched = companion && snapToSurface && anchor && !carrying && (!flight || pose === "landing");
    const contact = perched && position && Math.abs(position.y + size - overhang - anchor.top) < 1;
    const boundedHit = companion && !dragging && !flight && interactive;
    const hitBottom = perched && position ? Math.max(overhang, position.y + size - anchor.top) : size / 32;
    const lastInput = React.useRef(0);
    React.useEffect(() => {
      const reset = () => {
        lastInput.current = performance.now();
      };
      reset();
      if (inactive || hidden || !animated || skin !== "deepseek" || snapshot.settings.rigQuality === "high") return;
      const events = ["pointermove", "pointerdown", "keydown", "wheel", "focus"];
      for (const type of events) window.addEventListener(type, reset, { passive: true });
      return () => {
        for (const type of events) window.removeEventListener(type, reset);
      };
    }, [inactive, hidden, animated, pose, skin, art?.id, snapshot.settings.rigQuality]);
    React.useEffect(() => {
      if (!animated || inactive || hidden || dragging || flight || art?.rig || art?.id !== "deepseek" || !art.builtin || !["idle-calm", "working-calm"].includes(visualPose) || prefersReducedMotion()) return;
      const box = petRef.current?.querySelector?.(".dsh-desk-pet__sprite-box");
      return sampleOriginal(box, visualPose, snapshot.settings.rigQuality, () => performance.now() - lastInput.current >= 3e4);
    }, [animated, inactive, hidden, dragging, !!flight, art, visualPose, frame, snapshot.settings.rigQuality, snapshot.settings.motionStyle]);
    const previousPose = React.useRef(null);
    React.useEffect(() => {
      const old = previousPose.current;
      previousPose.current = visualPose;
      const node = petRef.current?.firstElementChild;
      if (!animated || inactive || hidden) {
        for (const animation2 of node?.getAnimations?.() || []) animation2.cancel();
        return;
      }
      if (art?.rig || flight || old === "grabbed" || old === "landing" || !old || old === visualPose || dragging || !node?.animate || prefersReducedMotion()) return;
      if (companion) {
        if (chibi || visualPose !== "sleeping") return;
        const settle = node.animate([
          { scale: "1", transformOrigin: "50% var(--pet-seat)" },
          { scale: "1.012 .965", transformOrigin: "50% var(--pet-seat)", offset: 0.45 },
          { scale: "1", transformOrigin: "50% var(--pet-seat)" }
        ], { duration: 780, easing: "ease-in-out" });
        return () => settle.cancel();
      }
      const gentle = snapshot.settings.motionStyle === "gentle";
      const animation = node.animate([
        { scale: "1", transformOrigin: "50% 76%" },
        { scale: gentle ? "1.01 .986" : "1.025 .965", transformOrigin: "50% 94%", offset: 0.32 },
        { scale: gentle ? ".996 1.006" : ".99 1.015", transformOrigin: "50% 94%", offset: 0.7 },
        { scale: "1", transformOrigin: "50% 94%" }
      ], { duration: 235, easing: "ease-out" });
      return () => animation?.cancel();
    }, [visualPose, dragging, animated, inactive, hidden, skin]);
    const warm = React.useRef(null);
    React.useEffect(() => {
      if (art?.rig || !companion || inactive || hidden || !meta.poses || !window.Image) return;
      const cache = /* @__PURE__ */ new Map();
      warm.current = cache;
      return () => {
        cache.clear();
        warm.current = null;
      };
    }, [meta, art, inactive, hidden, companion, snapshot.settings.poseOverrides, snapshot.settings.defaultActions]);
    React.useEffect(() => {
      const cache = warm.current;
      if (!cache || flight || carrying && !physics) return;
      const events = chibi ? Object.keys(meta.poses) : carrying ? ["rising", "falling", "landing"] : dragging ? ["petted", "grabbed"] : snapshot.running ? ["reading", "working-calm", "idle-calm"] : [];
      for (const event of events) {
        const key5 = localPose(snapshot.settings, meta, event) || event;
        const art2 = meta.poses[key5];
        for (const src of chibi ? Object.values(art2 || {}) : [art2?.body, art2?.blink]) {
          if (!src || cache.has(src)) continue;
          const img = new window.Image();
          cache.set(src, img);
          img.onerror = () => cache.delete(src);
          img.src = src;
          img.decode?.().catch(() => cache.delete(src));
        }
      }
    }, [dragging, carrying, physics, !!flight, snapshot.running, meta, inactive, hidden, snapshot.settings.poseOverrides, snapshot.settings.defaultActions]);
    if (position) {
      var petCenterX = position.x + size / 2;
      var midX = anchor ? anchor.left + anchor.width / 2 : (window.innerWidth || 0) / 2;
      if (midX > 0) {
        if (facingLeftRef.current) {
          if (petCenterX > midX + 20) facingLeftRef.current = false;
        } else {
          if (petCenterX < midX - 20) facingLeftRef.current = true;
        }
      }
    }
    var flipped = !art?.rig && !chibi && skinKind === "layers" && facingLeftRef.current;
    if (superseded()) return null;
    return h(
      "div",
      { style: { position: "fixed", left: 0, top: 0, width: 0, height: 0, overflow: "visible", pointerEvents: "none", zIndex: 60 } },
      h("style", { key: "css" }, CSS + (point ? settingsCSS : "")),
      h(
        "div",
        {
          key: "pet",
          ref: petRef,
          className: "dsh-desk-pet",
          "data-pet": level,
          "data-pet-owner": MODULE_TOKEN,
          "data-pet-skin": skin,
          "data-pet-skin-kind": skinKind,
          "data-pet-pose": visualPose,
          "data-pet-event": pose,
          "data-pet-frame": frame || pose,
          "data-pet-contact": contact || void 0,
          "data-pet-flipped": flipped ? "true" : "false",
          "data-pet-motion": snapshot.settings.motionStyle,
          "data-pet-fx-enabled": String(snapshot.settings.decorations && animated),
          "data-pet-animated": animated ? "true" : "false",
          "data-pet-attentive": attentive && !pastime2 && !flight && !dragging && visualPose === "idle-calm" ? "true" : "false",
          "data-pet-hidden": hidden ? "true" : "false",
          "aria-hidden": "true",
          style: {
            position: "absolute",
            left: 0,
            top: 0,
            width: size,
            height: size,
            ...motionStyle(meta),
            ...perched && {
              "--pet-edge": size - overhang + "px",
              ...snapshot.settings.movement?.[skin]?.seat == null && { "--pet-seat": size - overhang + "px" }
            },
            // Positioning lives here and nowhere else: the idle float runs on
            // the inner wrapper so the two transforms never overwrite.
            transform: position ? "translate3d(" + position.x + "px," + position.y + "px,0)" : "translate3d(-9999px,-9999px,0)",
            transition: chibi || dragging || flight || !physics ? "none" : "transform 140ms ease-out",
            pointerEvents: interactive && !boundedHit ? "auto" : "none",
            touchAction: "none",
            cursor: dragging ? "grabbing" : "grab",
            visibility: position && !loadingSkin ? "visible" : "hidden",
            opacity: hidden ? 0 : 1
          },
          "data-pet-physics": physics ? "true" : "false",
          "data-pet-paused": inactive || hidden ? "true" : "false",
          onContextMenu: (event) => {
            if (!snapshot.settings.quickMenu || !interactive) return;
            event.preventDefault();
            event.stopPropagation();
            setPoint({ x: event.clientX, y: event.clientY });
          },
          onPointerDown,
          onPointerMove,
          onPointerUp: endDrag,
          onPointerCancel: endDrag,
          onLostPointerCapture: endDrag
        },
        h(
          "div",
          {
            className: dragging || flight ? "dsh-desk-pet__sway" : "dsh-desk-pet__float",
            style: {
              width: "100%",
              height: "100%",
              transformOrigin: flight?.origin || (dragging ? "50% 8%" : "50% var(--pet-seat,76%)"),
              transform: flight ? flight.transform : dragging && physics ? "rotate(" + swayDeg + "deg)" : void 0,
              transition: dragging && physics ? "transform 90ms ease-out" : void 0
            }
          },
          skinKind === "layers" ? h(
            "div",
            {
              className: "dsh-desk-pet__mirror",
              style: {
                width: "100%",
                height: "100%",
                transform: flipped ? "scaleX(-1)" : void 0,
                // A continuous scaleX flip collapses the sprite at its midpoint.
                transition: "none"
              }
            },
            art?.rig ? h(RigArt, {
              key: art.id + ":" + art.revision + ":" + snapshot.settings.recordedOnly + ":" + snapshot.rigRetry,
              recordedOnly: snapshot.settings.recordedOnly,
              meta: art,
              pose: frame || pose,
              event: pose,
              size,
              level,
              quality: snapshot.settings.rigQuality,
              main: true,
              lastInput,
              gaze,
              attentive,
              autonomous: behavior(snapshot.settings, "autonomous"),
              decorations: snapshot.settings.decorations,
              effect: snapshot.settings.effectOverrides[skin]?.[pose] ?? bundle?.effect,
              reaction: snapshot.reaction,
              animated: animated && !snapshot.hide && !snapshot.desktopId && !snapshot.stage,
              suspended: inactive || hidden
            }) : h(WhaleArt, { reactionEffect: bundle?.effect, event: pose, pose: frame || pose, literal: !!frame, level, size, skin: art?.id || skin })
          ) : h(PetArt, { level, size, pose: frame || pose })
        ),
        boundedHit && h("div", {
          className: "dsh-desk-pet__hit",
          style: {
            position: "absolute",
            top: "12%",
            left: "10%",
            right: "10%",
            bottom: Math.min(size * 0.4, hitBottom),
            pointerEvents: "auto",
            touchAction: "none",
            cursor: "grab"
          }
        }),
        position && !flight && behavior(snapshot.settings, "chatter") && h(Speech, {
          key: snapshot.speechScope,
          speechScope: snapshot.speechScope,
          skin: skinMeta(skin),
          sample: snapshot.speechTest,
          bundle,
          pending: pending2,
          event: pastime2 || (["celebrating", "error", "petted", "waiting"].includes(pose) ? pose : null),
          idle: !!pastime2,
          token: snapshot.reaction,
          dragging,
          running: snapshot.running,
          x: position.x,
          y: position.y,
          size
        })
      ),
      snapshot.stage && h(Stage, { key: snapshot.stage.id, stage: snapshot.stage }),
      point && h(Quick, { point, close: () => setPoint(null) })
    );
  }

  // src/client/settings-search.js
  var groups = {
    display: "size thresholds",
    placement: "place.title place.desktop place.free place.composer snapToSurface physicsMotion passThrough quickMenu position.reset",
    behavior: "basicMode focusMode chatter autonomous pointerReaction nap dayCycle",
    motion: "animations decorations routines",
    notifications: "notify notify.whenFocused",
    tools: "hub.stats"
  };
  var destinations = [
    ["installed", ".dp-mode-labels", "mode.title mode.enter mode.exit stage.open"],
    ["preferences", '[data-action="voice-setup"]', "stage.voice stage.language stage.voiceName stage.rate stage.volume stage.cloud stage.read mic.title mic.local mic.language mic.hold mic.barge"],
    ["installed", ".dp-persona", "role.title role.prompt role.address"],
    ["installed", ".dp-models", "model.title photo.mode photo.context"],
    ["installed", '[data-action="preview-toggle"]', "preview.open profile.title fx.title"],
    ["installed", ".dp-current details.dp-lines:not(.dp-models,.dp-persona)", "lines.title"],
    ["store", ".dp-search", "skin.store updateAlerts.label"],
    ["import", ".dp-maker", "skin.import"],
    ["import", ".dp-create", "maker.title create.quick"],
    ["import", ".dp-create", "create.advanced create.batch"],
    ["mine", null, "skin.mine"]
  ];
  function SettingsSearch({ t, show, openMaker, busy }) {
    const [text, setText] = React.useState("");
    const root = React.useRef(null);
    const pending2 = React.useRef(null);
    React.useEffect(() => {
      if (!pending2.current) return;
      const [tab, selector2] = pending2.current;
      pending2.current = null;
      const panel = root.current?.closest(".dpet-settings");
      const item = selector2 && panel?.querySelector(selector2) || panel?.querySelector('[data-action="tab-' + tab + '"]');
      if (!item) return;
      const section = item.closest("details");
      if (section) section.open = true;
      const target = section?.querySelector("summary") || item.querySelector("input,button") || item;
      target.focus({ preventScroll: true });
      target.scrollIntoView({ block: "nearest" });
    });
    const query = text.trim().toLowerCase();
    const matches = [];
    if (query) {
      const index = [...destinations, ...Object.entries(groups).map(([key5, values]) => [
        "preferences",
        '[data-group="' + key5 + '"]',
        "group." + key5 + " " + values.split(" ").map((v) => v.includes(".") ? v : v + ".label").join(" ")
      ])];
      for (const [tab, selector2, keys] of index) {
        const labels = keys.split(" ").map((key5) => t(key5));
        const found = labels.filter((label2) => label2.toLowerCase().includes(query));
        if (found.length) matches.push({ tab, selector: selector2, advanced: keys.startsWith("create.advanced"), title: [.../* @__PURE__ */ new Set([labels[0], ...found])].join(" · ") });
      }
    }
    function go(row) {
      if (!row || busy) return;
      pending2.current = [row.tab, row.selector];
      if (row.selector === ".dp-create") openMaker(row.advanced);
      else show(row.tab, false);
      setText("");
    }
    return h(
      "div",
      { ref: root },
      h("div", { className: "dp-search" }, h("input", {
        type: "search",
        value: text,
        placeholder: t("finder.search"),
        "aria-label": t("finder.search"),
        onChange: (e) => setText(e.target.value),
        onKeyDown: (e) => {
          if (e.nativeEvent?.isComposing) return;
          if (e.key === "Escape" && text) {
            e.stopPropagation();
            setText("");
          }
          if (e.key === "Enter" && query) {
            e.preventDefault();
            go(matches[0]);
          }
        }
      })),
      query && h(
        "div",
        { className: "dp-detail", style: { marginTop: 6, maxHeight: 200, overflow: "auto" } },
        !matches.length && h("span", { className: "dp-note", role: "status" }, t("finder.empty")),
        matches.map((row) => h("button", {
          key: row.title,
          type: "button",
          disabled: busy,
          style: { textAlign: "left", height: "auto", whiteSpace: "normal" },
          onClick: () => go(row)
        }, row.title))
      )
    );
  }

  // src/client/line-editor.js
  function localSpeech(skin, lines) {
    const out = {};
    for (const lang of ["zh", "en"]) {
      out[lang] = { ...skin.speech?.[lang] };
      for (const event of speechEvents) {
        const custom = customLines(lines[skin.id + ":" + lang + ":" + event]);
        if (custom.length) out[lang][event] = custom.length === 1 ? custom[0] : custom;
      }
    }
    return normalizeSpeech(out);
  }
  function LineEditor({ skin, name, settings, t, draft, onEdit, tools }) {
    const [language, setLanguage] = React.useState("");
    const [example, setExample] = React.useState("");
    const [limited, setLimited] = React.useState("");
    const [undo, setUndo] = React.useState(null);
    const lang = language || services.language();
    const prefix = skin.id + ":" + lang + ":";
    const custom = (key5) => draft ? [].concat(draft[lang]?.[key5] || "").join("\n") : settings.lines[prefix + key5] || "";
    const idle = speechEvents.slice(5);
    const modified = speechEvents.some((key5) => custom(key5).trim());
    function reset() {
      setLimited("");
      setUndo({ prefix, values: draft ? draft[lang] : Object.fromEntries(Object.entries(settings.lines).filter(([key5]) => key5.startsWith(prefix))) });
      if (draft) return onEdit({ ...draft, [lang]: {} });
      writeSettings({ lines: Object.fromEntries(Object.entries(settings.lines).filter(([key5]) => !key5.startsWith(prefix))) });
    }
    function restore() {
      if (draft) onEdit({ ...draft, [lang]: undo.values });
      else writeSettings({ lines: { ...settings.lines, ...undo.values } });
      setUndo(null);
    }
    function change2(key5, input) {
      setUndo(null);
      const value = limitLines(input);
      setLimited(input === value ? "" : prefix + key5);
      if (draft) return onEdit({ ...draft, [lang]: { ...draft[lang], [key5]: value.split("\n") } });
      const lines = { ...settings.lines };
      if (value) lines[prefix + key5] = value;
      else delete lines[prefix + key5];
      writeSettings({ lines });
    }
    function row(key5) {
      const title = t((["hello", "peek", "stretch"].includes(key5) ? "lines." : "pose.") + key5);
      const id = "dpet-line-" + key5;
      const enabled = draft || !settings.basicMode && settings.animations && settings.routines && !settings.defaultActions[skin.id] && !settings.poseOverrides[skin.id]?.[key5];
      const sets = (enabled && skin.motion?.reactions?.[key5] || []).map((row2) => row2[lang]).filter(Boolean);
      const samples = custom(key5).trim() && !draft ? customLines(custom(key5)) : [.../* @__PURE__ */ new Set([...sets, ...custom(key5).trim() ? customLines(custom(key5)) : [].concat(skin.speech?.[lang]?.[key5] || preset2(skin, key5, lang))])];
      return h(
        "div",
        { key: key5 },
        h(
          "div",
          { className: "dp-line" },
          h("label", { htmlFor: id }, title),
          h("textarea", {
            id,
            rows: draft ? 2 : custom(key5).split("\n").length,
            lang,
            "data-line": key5,
            placeholder: preset2(skin, key5, lang),
            value: custom(key5),
            onChange: (event) => change2(key5, event.target.value)
          }),
          h("button", {
            type: "button",
            "data-preview-line": key5,
            "aria-pressed": example === key5,
            "aria-label": t("lines.preview") + " · " + title,
            onClick: () => setExample(example === key5 ? "" : key5)
          }, t("lines.preview"))
        ),
        limited === prefix + key5 && h("small", { role: "status", className: "dp-note", "data-limit": key5 }, t("lines.limited")),
        example === key5 && h(
          "div",
          { className: "dp-example", role: "status", lang },
          sets.length > 0 && h("div", { className: "dp-note" }, t(!draft && custom(key5).trim() ? "hub.localWins" : "hub.setWins")),
          samples.map((text, index) => h(Bubble, { key: index, text }))
        )
      );
    }
    return h(
      "details",
      { name: draft ? "dp-making" : "dp-installed", className: "dp-lines" },
      h("summary", null, draft ? t("lines.title") + " · " + name : t("lines.title")),
      h("span", { className: "dp-note" }, t(draft ? "lines.packHint" : "lines.hint")),
      tools && tools(lang),
      h(
        "div",
        { className: "dp-head" },
        h(
          "select",
          {
            value: lang,
            "aria-label": t("lines.language"),
            "data-action": "line-language",
            onChange: (event) => setLanguage(event.target.value)
          },
          h("option", { value: "zh" }, "中文"),
          h("option", { value: "en" }, "English")
        ),
        undo?.prefix === prefix && !modified ? h("button", { type: "button", "data-action": "undo-lines", onClick: restore }, t("lines.undo")) : h("button", {
          type: "button",
          "data-action": "reset-lines",
          disabled: !modified,
          onClick: reset
        }, t("lines.reset"))
      ),
      h("div", { className: "dp-note" }, t("lines.interaction")),
      speechEvents.slice(0, 5).map(row),
      idle.length > 0 && h("div", { className: "dp-note" }, t("lines.idle")),
      idle.map(row)
    );
  }

  // src/client/community.js
  var repo = "caticat/dsh-desk-pet-skins";
  var home = "https://github.com/" + repo;
  var login = /^[a-z0-9][a-z0-9-]{0,38}$/i;
  var categories = ["character", "animal", "fantasy", "other"];
  function link(url, label2) {
    return h("a", { href: url, target: "_blank", rel: "noopener noreferrer", className: "dp-link" }, label2);
  }
  function selector(label2, keys, value, onChange, title, id) {
    return h(
      "select",
      { "aria-label": label2, "data-action": id, value, onChange: (e) => onChange(e.target.value) },
      keys.map((key5) => h("option", { key: key5, value: key5 }, title(key5)))
    );
  }
  function nextVersion(current) {
    const parts = typeof current === "string" ? current.split(".") : null;
    return parts?.length === 3 ? parts[0] + "." + parts[1] + "." + (Number(parts[2]) + 1) : "1.0.0";
  }
  function Submission({ skin, pack, preview, t, catalog, target, account = "" }) {
    const settings = useSnapshot(["settings"]).settings;
    const [approvedLines, setApprovedLines] = React.useState(null);
    const custom = !pack && Object.entries(settings.lines).some(([key5, line]) => key5.startsWith(skin.id + ":") && line.trim());
    const personal = custom ? localSpeech(skin, settings.lines) : null;
    const content = JSON.stringify([skin.id, skin.version, skin.revision, skin.speech, skin.persona, personal]);
    const include = custom && approvedLines === content;
    const speech = include ? personal : skin.speech || {};
    const previous = target;
    const original = previous || skin;
    const [fields2, setFields] = React.useState(() => ({
      id: original.id,
      github: account || original.github || "",
      author: original.author || "",
      zh: original.name?.zh || "",
      en: original.name?.en || "",
      descZh: original.description?.zh || "",
      descEn: original.description?.en || "",
      category: original.category || "other",
      tags: (original.tags || []).join(", "),
      license: original.license || "",
      version: previous ? nextVersion(previous.version) : skin.version || "1.0.0",
      rightsConfirmed: false
    }));
    const [review, setReview] = React.useState(false);
    const [confirmedContent, setConfirm] = React.useState(null);
    const confirm = confirmedContent?.content === content;
    React.useEffect(() => {
      setApprovedLines(null);
      setConfirm(null);
    }, [content]);
    const [busy, setBusy] = React.useState(false);
    const [message, setMessage] = React.useState("");
    const [url, setUrl] = React.useState("");
    const name = fields2.github.trim();
    const valid2 = login.test(name);
    function change2(key5, value) {
      setFields({ ...fields2, [key5]: value });
      setConfirm(null);
      setMessage("");
      setUrl("");
    }
    function field(key5, maxLength) {
      return h(
        "label",
        { key: key5 },
        key5 === "id" ? "ID" : t("sub." + key5),
        h(key5.startsWith("desc") ? "textarea" : "input", {
          "data-submission": key5,
          readOnly: key5 === "id" && !!previous,
          value: fields2[key5],
          maxLength,
          rows: 3,
          onChange: (e) => change2(key5, e.target.value)
        })
      );
    }
    async function send(publish) {
      if (busy) return;
      if (!previous && catalog.some((item) => item.id === fields2.id.trim())) return setMessage("sub.conflict");
      if (previous && previous.github?.toLowerCase() !== name.toLowerCase()) return setMessage("sub.owner");
      if (previous && fields2.version.trim().localeCompare(previous.version, "en", { numeric: true }) <= 0) return setMessage("sub.badVersion");
      if (!valid2 || !fields2.rightsConfirmed || ["author", "zh", "en", "descZh", "descEn", "license"].some((k) => !fields2[k].trim()))
        return setMessage("sub.invalid");
      const checking = publish && !confirm;
      setBusy(true);
      setConfirm(null);
      setMessage("");
      try {
        const form = new FormData();
        form.append("metadata", JSON.stringify({
          fingerprint: confirmedContent?.fingerprint,
          publicPrompt: skin.persona,
          sourceRevision: skin.revision,
          id: fields2.id.trim(),
          update: !!previous,
          localId: skin.id,
          speech,
          github: name,
          author: fields2.author.trim(),
          description: { zh: fields2.descZh.trim(), en: fields2.descEn.trim() },
          name: { zh: fields2.zh.trim(), en: fields2.en.trim() },
          tags: [...new Set(fields2.tags.split(/[,，]/).map((v) => v.trim()).filter(Boolean))],
          rightsConfirmed: fields2.rightsConfirmed,
          license: fields2.license.trim(),
          version: fields2.version.trim(),
          category: fields2.category
        }));
        if (pack) form.append("pack", pack, "source.zip");
        const res = await window.fetch(routeBase() + "/skins/submission", {
          method: "POST",
          headers: { "X-Desk-Pet": checking ? "review" : publish ? "submit" : "export" },
          body: form
        });
        if (!res.ok) {
          const { error } = await res.json();
          if (error === "changed") setConfirm(null);
          return setMessage("sub." + (error === "version" ? "badVersion" : error === "github" ? "failed" : error));
        }
        if (checking) {
          const { fingerprint } = await res.json();
          if (!fingerprint) throw Error();
          setConfirm({ content, fingerprint });
          return;
        }
        writeSettings({ contributor: name });
        if (publish) {
          const pr = await res.json();
          if (!Number.isSafeInteger(pr.number)) throw Error();
          if (pr.existing) setMessage("sub.existing");
          setUrl(home + "/pull/" + pr.number);
        } else {
          const a = document.createElement("a");
          a.href = URL.createObjectURL(await res.blob());
          a.download = fields2.id + ".zip";
          a.click();
          window.setTimeout(() => URL.revokeObjectURL(a.href), 3e4);
          setMessage("sub.saved");
        }
      } catch {
        setMessage("sub.failed");
      } finally {
        setBusy(false);
      }
    }
    return h(
      "fieldset",
      { className: "dp-submit", disabled: busy },
      h("legend", null, previous ? t("sub.revision", previous) : t("sub.new")),
      h("div", { className: "dp-source" }, preview && h("img", { src: preview, alt: "", width: 68, height: 68 }), t("sub.note")),
      h(
        "div",
        { className: "dp-maker-meta", hidden: review },
        field("id", 48),
        field("version", 32),
        field("zh", 48),
        field("en", 48),
        field("descZh", 160),
        field("descEn", 160),
        field("github", 39),
        field("author", 48),
        field("license", 120),
        h("label", null, t("sub.category"), selector(t("sub.category"), categories, fields2.category, (v) => change2("category", v), (k) => t("skin." + k), "submit-category")),
        field("tags", 126)
      ),
      !review && h("button", { type: "button", "data-action": "review-submission", onClick: () => setReview(true) }, t("sub.next")),
      review && h(
        "div",
        null,
        h("strong", null, fields2.id + " · " + fields2.version + " · @" + name),
        h("p", null, fields2.zh + " / " + fields2.en),
        h("p", null, fields2.descZh),
        h("p", null, fields2.descEn),
        h("p", null, fields2.author + " · " + fields2.license + " · " + t("skin." + fields2.category) + " · " + fields2.tags),
        h("button", { type: "button", onClick: () => {
          setReview(false);
          change2("rightsConfirmed", false);
        } }, t("sub.edit"))
      ),
      h(
        "div",
        { hidden: !review },
        skin.persona && h(
          "details",
          { open: true },
          h("summary", null, t("role.public")),
          h("pre", { className: "dp-prompt" }, skin.persona)
        ),
        custom && h("label", { className: "dp-consent" }, h("input", {
          type: "checkbox",
          "data-action": "include-lines",
          checked: include,
          onChange: (e) => {
            setApprovedLines(e.target.checked ? content : null);
            setConfirm(null);
            setUrl("");
            setMessage("");
          }
        }), t("sub.include")),
        h(
          "details",
          { open: include },
          h("summary", null, t("sub.lines")),
          Object.keys(speech).length ? Object.entries(speech).map(([lang, lines]) => h(
            "div",
            { key: lang, lang },
            Object.entries(lines).map(([key5, line]) => h("div", { key: key5 }, lang + " · " + key5 + " — " + [].concat(line).join(" · ")))
          )) : t("sub.noLines")
        ),
        h("label", { className: "dp-consent" }, h("input", {
          type: "checkbox",
          checked: fields2.rightsConfirmed,
          onChange: (e) => change2("rightsConfirmed", e.target.checked)
        }), t("sub.rights")),
        confirm && h("strong", null, t("sub.public", { user: name })),
        h(
          "div",
          { className: "dp-actions" },
          !url && h(
            "button",
            { type: "button", "data-action": "submit-pr", disabled: !fields2.rightsConfirmed, onClick: () => send(true) },
            t(busy ? "sub.wait" : confirm ? "sub.confirm" : "sub.cliButton")
          ),
          confirm ? h("button", { type: "button", onClick: () => setConfirm(null) }, t("sub.cancel")) : h("button", { type: "button", "data-action": "submit-zip", disabled: !fields2.rightsConfirmed, onClick: () => send(false) }, t("sub.export")),
          url && link(url, t("sub.done"))
        ),
        message && h("span", { role: "status", className: "dp-note" }, t(message)),
        h(
          "details",
          null,
          h("summary", null, t("sub.manual")),
          h("p", null, t("sub.steps")),
          h("code", null, "companion: " + fields2.id + " v" + fields2.version),
          h(
            "div",
            { className: "dp-actions" },
            link(home + "/fork", t("sub.forkLink")),
            valid2 && link("https://github.com/" + name + "/dsh-desk-pet-skins/upload/main", t("sub.upload")),
            valid2 && link(home + "/compare/main..." + name + ":dsh-desk-pet-skins:main?expand=1&title=" + encodeURIComponent("companion: " + fields2.id + " v" + fields2.version), t("sub.compare"))
          )
        )
      )
    );
  }
  function PersonalExport({ skin, t, settings }) {
    const [state, setState] = React.useState("");
    async function save2() {
      setState("sub.wait");
      try {
        const form = new FormData();
        form.append("metadata", JSON.stringify({ personal: true, localId: skin.id, speech: localSpeech(skin, settings.lines) }));
        const res = await window.fetch(routeBase() + "/skins/submission", {
          method: "POST",
          headers: { "X-Desk-Pet": "export" },
          body: form
        });
        if (!res.ok) throw Error();
        const a = document.createElement("a");
        a.href = URL.createObjectURL(await res.blob());
        a.download = skin.id + ".zip";
        a.click();
        window.setTimeout(() => URL.revokeObjectURL(a.href), 3e4);
        setState("");
      } catch {
        setState("maker.error");
      }
    }
    return h("div", { className: "dp-actions" }, h("button", {
      type: "button",
      "data-action": "personal-export",
      disabled: state === "sub.wait",
      onClick: save2
    }, t("sub.personal")), state && t(state));
  }
  function status(pr, catalog) {
    if (pr.state === "open") return pr.draft ? "draft" : "openPR";
    if (!pr.pull_request?.merged_at) return "closed";
    const match = /^(?:skin|companion): ([a-z0-9_-]+) v(\d+\.\d+\.\d+)$/i.exec(pr.title);
    return match && catalog.some((item) => item.id === match[1] && item.version.localeCompare(match[2], "en", { numeric: true }) >= 0) ? "listed" : "merged";
  }
  function Contributions({ t, catalog, installed, label: label2, create }) {
    const settings = useSnapshot(["settings"]).settings;
    const [account, setAccount] = React.useState(settings.contributor);
    const [history, setHistory] = React.useState(null);
    const [busy, setBusy] = React.useState(false);
    const [source, setSource] = React.useState("");
    const [target, setTarget] = React.useState(null);
    const local = installed.filter((s) => !s.builtin && !s.fromStore && !s.needsRepair);
    const skin = local.find((s) => s.id === source);
    const owned = catalog.filter((s) => account && s.github?.toLowerCase() === account.toLowerCase());
    const stale = target && !owned.some((s) => s.id === target.id && s.version === target.version && s.revision === target.revision);
    const query = encodeURIComponent("repo:" + repo + " is:pr author:" + account);
    async function refresh() {
      setBusy(true);
      setHistory(null);
      try {
        const r = await window.fetch(
          "https://api.github.com/search/issues?q=" + query + "&sort=updated&order=desc&per_page=50",
          { credentials: "omit", referrerPolicy: "no-referrer" }
        );
        if (!r.ok) throw Error();
        const { items } = await r.json();
        setHistory(items);
        writeSettings({ contributor: account });
      } catch {
        setHistory(false);
      } finally {
        setBusy(false);
      }
    }
    return h(
      "div",
      { className: "dp-community dp-contributions" },
      h(
        "section",
        { className: "dp-detail" },
        h("strong", null, t("sub.activity")),
        h("span", { className: "dp-note" }, t("sub.history")),
        h(
          "div",
          { className: "dp-actions" },
          h("input", {
            type: "text",
            "data-action": "submission-login",
            disabled: busy,
            maxLength: 39,
            placeholder: t("sub.github"),
            "aria-label": t("sub.github"),
            value: account,
            onChange: (e) => {
              setAccount(e.target.value.trim());
              setHistory(null);
              setTarget(null);
            }
          }),
          h("button", { type: "button", "data-action": "lookup-pr", disabled: busy || !login.test(account), onClick: refresh }, t(busy ? "sub.wait" : "sub.lookup")),
          h("button", { type: "button", "data-action": "refresh-submissions", onClick: () => loadSkins("?refresh=1") }, t("sub.refresh")),
          login.test(account) && link(home + "/pulls?q=" + query, t("sub.link"))
        ),
        history === false && h("p", { role: "status" }, t("sub.failed")),
        history?.length === 0 && h("p", null, t("sub.none")),
        Array.isArray(history) && history.map((pr) => h(
          "div",
          { key: pr.number, className: "dp-item dp-head" },
          link(home + "/pull/" + pr.number, "#" + pr.number + " " + pr.title),
          t("sub." + status(pr, catalog))
        ))
      ),
      h(
        "section",
        { className: "dp-detail" },
        h("strong", null, t("sub.prepare")),
        h("span", { className: "dp-note" }, t("sub.choose")),
        !local.length && h("button", { type: "button", onClick: create }, t("sub.start")),
        local.length > 0 && h(
          "div",
          { className: "dp-actions" },
          selector(t("sub.source"), ["", ...local.map((s) => s.id)], source, setSource, (k) => k ? label2(local.find((s) => s.id === k).name) || k : t("sub.source"), "local-source"),
          selector(
            t("sub.update"),
            ["", ...stale ? ["!"] : [], ...owned.map((s) => s.id)],
            stale ? "!" : target?.id || "",
            (v) => {
              if (v !== "!") setTarget(owned.find((s) => s.id === v));
            },
            (k) => k === "!" ? t("sub.update") : k || t("sub.new"),
            "update-id"
          )
        ),
        stale && h("span", { role: "status" }, t("sub.stale"))
      ),
      skin && !stale && h(Submission, { key: [skin.id, skin.version, target?.id, target?.version, target?.revision, account].join(":"), skin, preview: skin.thumbUrl, t, catalog, target, account })
    );
  }

  // src/client/reactions.js
  function RoutePreview({ event, current, art, meta, t, locked }) {
    const [step, setStep] = React.useState(-1);
    const loop = current.loop || [];
    const clock2 = timing(event, current, meta.motion, idleActivities.includes(event) ? idleDuration(meta.personality) : null);
    const frames = playback({ intro: current.start || [], loop, end: current.end }, clock2);
    const missing = !loop.length || frames.some((f) => !art[f.key]);
    const key5 = frames[step]?.key;
    const [draft, setDraft] = React.useState(null);
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    React.useEffect(() => {
      const urls = /* @__PURE__ */ new Map(), poses = {}, strips = {};
      function url(file) {
        if (!urls.has(file)) urls.set(file, URL.createObjectURL(file));
        return urls.get(file);
      }
      for (const [id, item] of Object.entries(art)) {
        poses[id] = { body: url(item.file) };
        for (const [layer, file] of Object.entries(item.layers || {})) poses[id][layer] = url(file);
        if (item.clip) strips[id] = item.clip;
      }
      setDraft({ poses, motion: { ...meta.motion, effects: meta.effects, strips } });
      return () => {
        for (const src of urls.values()) URL.revokeObjectURL(src);
      };
    }, [art, meta.motion, meta.effects]);
    React.useEffect(() => setStep(-1), [current, event, art, locked]);
    const delay = frames[step]?.ms;
    React.useEffect(() => {
      if (!delay) return;
      const timer = window.setTimeout(() => setStep(step + 1 < frames.length ? step + 1 : -1), delay);
      return () => window.clearTimeout(timer);
    }, [step, current, frames.length, delay]);
    return h(
      "div",
      null,
      h(
        "div",
        { className: "dp-actions" },
        h("button", {
          type: "button",
          "data-action": "reaction-preview",
          disabled: locked || missing,
          onClick: () => setStep(step < 0 ? 0 : -1)
        }, t(step < 0 ? "hub.trySet" : "hub.stopSet")),
        h("span", { className: "dp-note" }, t(missing ? "maker.missingFrame" : clock2.compressed ? "hub.fit" : "hub.quickHint"))
      ),
      key5 && draft?.poses[key5] && h(
        "div",
        { className: "dp-actions", "data-action": "reaction-sample" },
        h(
          "div",
          { "data-pet-pose": event, "data-pet-animated": String(!reduced), "data-pet-fx-enabled": String(!reduced), style: { position: "relative", width: 104, height: 104 } },
          h(WhaleArt, { draft, pose: key5, event, size: 104, level: actions[event]?.level, reactionEffect: current.effect, frame: reduced ? 0 : null })
        ),
        h("span", { style: { overflowWrap: "anywhere", flex: 1 } }, current[services.language()] || current.zh || current.en)
      )
    );
  }
  function ReactionEditor({ meta, setMeta, art, t, locked, expanded }) {
    const [event, setEvent] = React.useState("petted");
    const [index, setIndex] = React.useState(0);
    const [undo, setUndo] = React.useState(null);
    const [open2, setOpen] = React.useState(false);
    const groups2 = meta.reactions || {};
    const options = groups2[event] || [];
    const i = Math.min(index, options.length - 1);
    const current = options[i];
    const available = poseKeys.filter((key5) => art[key5]);
    const idle = meta.pastimes || [];
    const activeIdle = idle.length ? idle : idleDefaults(meta.personality);
    const name = (k) => t(["stretch", "peek"].includes(k) ? "hub." + k : "pose." + k);
    const button2 = (text, onClick, action, disabled) => h("button", { type: "button", disabled: locked || disabled, onClick, "data-action": action }, text);
    function save2(items, removing = false) {
      setUndo(removing ? { items, event, options, i } : null);
      setMeta({ ...meta, reactions: { ...groups2, [event]: items } });
    }
    function update(patch) {
      save2(options.map((row, n) => n === i ? { ...row, ...patch } : row));
    }
    function select(title, values, value, change2, label2, action) {
      return h("label", null, title, h(
        "select",
        { "aria-label": title || t("seq.add"), value, "data-action": action, disabled: locked, onChange: (e) => change2(e.target.value) },
        values.map((key5) => h("option", { key: key5, value: key5 }, label2(key5)))
      ));
    }
    return h(
      "details",
      { name: "dp-making", className: "dp-community dp-reactions", onToggle: (e) => setOpen(e.currentTarget.open) },
      h("summary", null, t("hub.reactions")),
      h("p", { className: "dp-note" }, t("hub.idleHint")),
      h("div", { className: "dp-actions" }, idleActivities.map((key5) => h("label", { key: key5 }, h("input", {
        type: "checkbox",
        checked: idle.includes(key5),
        "data-idle": key5,
        disabled: locked,
        onChange: (e) => setMeta({ ...meta, pastimes: e.target.checked ? [...idle, key5] : idle.filter((k) => k !== key5) })
      }), name(key5)))),
      h("p", { className: "dp-note" }, t("hub.reactionHint")),
      h(
        "div",
        { className: "dp-maker-meta" },
        select(t("bind.event"), reactionEvents, event, (key5) => {
          setEvent(key5);
          setIndex(0);
          setUndo(null);
        }, (key5) => (idleActivities.includes(key5) ? t("hub.idleOnly") + " · " : "") + name(key5), "reaction-event"),
        current && select(t("hub.reactions"), options.map((_, n) => String(n)), String(i), (v) => setIndex(Number(v)), (v) => t("hub.route", { n: Number(v) + 1 }), "reaction-choice")
      ),
      h(
        "div",
        { className: "dp-actions" },
        button2(t("hub.add"), () => {
          save2([...options, { fps: 3, weight: 1, loop: [art[event] ? event : available[0]] }]);
          setIndex(options.length);
        }, "reaction-add", !available.length || options.length >= 6),
        current && button2(t("hub.remove"), () => {
          save2(options.filter((_, n) => n !== i), true);
          setIndex(Math.max(0, i - 1));
        }, "reaction-remove"),
        undo && undo.event === event && undo.items === options && button2(t("hub.undoSet"), () => {
          save2(undo.options);
          setIndex(undo.i);
        }, "reaction-undo")
      ),
      !available.length && h("p", { className: "dp-note" }, t("hub.needImage")),
      current && idleActivities.includes(event) && !activeIdle.includes(event) && h(
        "div",
        { className: "dp-warning" },
        t("hub.inactiveIdle"),
        button2(t("hub.enableIdle"), () => setMeta({ ...meta, pastimes: [...activeIdle, event] }), "reaction-enable-idle")
      ),
      current && h(
        "div",
        null,
        ["start", "loop", "end"].map((phase) => {
          const list = current[phase] || [];
          return h(
            "div",
            { className: "dp-actions", key: phase },
            h("span", null, t("seq." + phase)),
            list.map((key5, n) => h("button", {
              type: "button",
              key: n,
              disabled: locked || phase === "loop" && list.length === 1,
              title: t("hub.removeFrame"),
              onClick: () => update({ [phase]: list.filter((_, j) => j !== n) })
            }, name(key5) + (art[key5] ? "" : " ⚠") + " ×")),
            list.length < 24 && select("", ["", ...available], "", (v) => v && update({ [phase]: list.concat(v) }), (k) => k ? name(k) : t("seq.add"), "reaction-" + phase)
          );
        }),
        h(
          "div",
          { className: "dp-maker-meta" },
          select(t("fx.title"), ["", ...petEffects], current.effect || "", (effect) => update({ effect }), (k) => t("fx." + (k || "auto")), "reaction-effect"),
          select(t("hub.weight"), Array.from({ length: 10 }, (_, n) => String(n + 1)), String(current.weight), (v) => update({ weight: Number(v) }), (v) => v, "reaction-weight"),
          ...["zh", "en"].map((lang) => h(
            "label",
            { key: lang },
            t("hub." + lang),
            h("input", { type: "text", maxLength: 32, disabled: locked, value: current[lang] || "", "data-reaction-line": lang, onChange: (e) => update({ [lang]: e.target.value }) })
          ))
        ),
        expanded && open2 && h(RoutePreview, { event, current, art, meta, t, locked }),
        h("label", { className: "dp-head" }, current.fps + " fps", h("input", { type: "range", min: 1, max: 12, value: current.fps, disabled: locked, onChange: (e) => update({ fps: Number(e.target.value) }) }))
      )
    );
  }

  // src/client/frames.js
  function png(canvas) {
    return new Promise((resolve, reject) => canvas.toBlob((blob) => blob ? resolve(new File([blob], "frames.png", { type: "image/png" })) : reject(Error("maker.canvas")), "image/png"));
  }
  async function framesFrom(files, bounds2) {
    if (!files.length || files.length > 32) throw Error("maker.canvas");
    const canvas = document.createElement("canvas");
    let size, count, first, still, shift = false;
    for (const [i, file2] of files.entries()) {
      if (!/\.(png|gif|webp)$/i.test(file2.name) || file2.size > 4194304) throw Error("skin.limits");
      const url = URL.createObjectURL(file2);
      try {
        const img = new Image();
        img.src = url;
        await img.decode();
        const n = img.naturalWidth / img.naturalHeight;
        if (!Number.isInteger(n) || n < 1 || n > 32 || files.length > 1 && n !== 1 || i && img.naturalHeight !== size) throw Error("maker.canvas");
        size = img.naturalHeight;
        count = Math.max(n, files.length);
        if (count === 1) {
          const box = bounds2(img);
          if (box?.height <= 0) throw Error("maker.canvas");
          return { file: file2, size, box };
        }
        if (count * size > 32767 || count * size * size > 32e6) throw Error("skin.limits");
        if (!i) {
          canvas.width = size * count;
          canvas.height = size;
        }
        const frame = document.createElement("canvas");
        frame.width = frame.height = size;
        for (let j = 0; j < n; j++) {
          const ctx = frame.getContext("2d");
          ctx.clearRect(0, 0, size, size);
          ctx.drawImage(img, j * size, 0, size, size, 0, 0, size, size);
          const box = bounds2(frame);
          if (!box || box.height <= 0) throw Error("maker.canvas");
          if (!first) {
            first = box;
            still = await png(frame);
          }
          if (box.edge || Math.abs(box.bottom - first.bottom) > 13 || Math.abs(box.center - first.center) > 13 || Math.abs(box.height - first.height) > first.height * 0.2) shift = true;
          canvas.getContext("2d").drawImage(frame, (i + j) * size, 0);
        }
      } finally {
        URL.revokeObjectURL(url);
      }
    }
    const file = await png(canvas);
    if (file.size > 4194304) throw Error("skin.limits");
    return { file, size, still, box: { ...first, shift }, clip: { layer: "body", frames: count, fps: 8 } };
  }
  async function fromInstalled(skin, bounds2) {
    const art = {}, cache = /* @__PURE__ */ new Map(), decoded = /* @__PURE__ */ new Map();
    async function load(src) {
      if (!cache.has(src)) {
        const res = await window.fetch(src);
        if (!res.ok) throw Error();
        cache.set(src, new File([await res.blob()], src.split("?")[0].split("/").pop()));
      }
      return cache.get(src);
    }
    for (const [key5, { body, ...rest }] of Object.entries(skin.poses)) {
      const file = await load(body);
      if (!decoded.has(file)) decoded.set(file, await framesFrom([file], bounds2));
      const item = { ...decoded.get(file) };
      item.file = file;
      item.clip = skin.motion?.strips?.[key5];
      item.layers = {};
      for (const [layer, src] of Object.entries(rest)) item.layers[layer] = await load(src);
      art[key5] = item;
    }
    const motion = skin.motion || {};
    return { art, draft: skin.speech || {}, meta: {
      id: "",
      zh: skin.name?.zh || "",
      en: skin.name?.en || "",
      reactions: motion.reactions,
      pastimes: motion.pastimes,
      personality: motion.personality || "playful",
      effects: motion.effects,
      sequences: motion.sequences,
      bindings: motion.bindings,
      persona: skin.persona,
      overhang: skin.overhang,
      motion,
      preview: skin.thumbUrl ? await load(skin.thumbUrl) : void 0
    } };
  }

  // src/client/draft.js
  var connection;
  function open() {
    if (!connection) connection = new Promise((resolve, reject) => {
      const request = window.indexedDB.open("dsh-desk-pet-maker", 1);
      request.onupgradeneeded = () => request.result.createObjectStore("draft");
      let blocked = false;
      request.onsuccess = () => {
        const db = request.result;
        if (blocked) return db.close();
        db.onversionchange = () => {
          db.close();
          connection = null;
        };
        db.onclose = () => {
          connection = null;
        };
        resolve(db);
      };
      request.onerror = request.onblocked = () => {
        blocked = true;
        reject(Error("storage"));
      };
    }).catch((error) => {
      connection = null;
      throw error;
    });
    return connection;
  }
  async function draftStore(value, key5 = "current", createOnly = false) {
    const db = await open();
    return new Promise((resolve, reject) => {
      const tx = db.transaction("draft", value === void 0 ? "readonly" : "readwrite");
      const store2 = tx.objectStore("draft");
      const request = value === void 0 ? store2.get(key5) : value === null ? store2.delete(key5) : createOnly ? store2.add(value, key5) : store2.put(value, key5);
      const timer = value !== void 0 && window.setTimeout?.(() => {
        try {
          tx.abort();
        } catch {
        }
        reject(Error("draft.error"));
      }, 15e3);
      function done() {
        if (timer) window.clearTimeout?.(timer);
      }
      tx.oncomplete = () => {
        done();
        resolve(request.result);
      };
      tx.onabort = tx.onerror = () => {
        done();
        reject(Error(request.readyState === "done" && request.error?.name === "ConstraintError" ? "hub.occupied" : "draft.error"));
      };
    });
  }

  // src/client/maker.js
  function storageAvailable() {
    try {
      return !!window.indexedDB;
    } catch {
      return false;
    }
  }
  function bounds(img) {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 128;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    ctx.drawImage(img, 0, 0, 128, 128);
    const bytes = ctx.getImageData(0, 0, 128, 128).data;
    let left = 128, top = 128, right = -1, bottom = -1;
    for (let i = 0; i < 16384; i++) if (bytes[4 * i + 3] >= 32) {
      const x = i % 128, y = i >> 7;
      left = Math.min(x, left);
      right = Math.max(x, right);
      top = Math.min(y, top);
      bottom = Math.max(y, bottom);
    }
    return { height: bottom - top + 1, center: (left + right) / 2, bottom, edge: left === 0 || right === 127 || top === 0 || bottom === 127 };
  }
  var slots = ["current", "2", "3", "4", "5"];
  var unsaved = /* @__PURE__ */ new Map();
  function DraftThumb({ file }) {
    const [src, setSrc] = React.useState("");
    React.useEffect(() => {
      if (!file) return;
      const url = URL.createObjectURL(file);
      setSrc(url);
      return () => URL.revokeObjectURL(url);
    }, [file]);
    return file && src ? h("img", { alt: "", src, width: 44, height: 44 }) : null;
  }
  function SkinMaker(props) {
    const [slot, setSlot] = React.useState(() => {
      try {
        const value = window.localStorage.getItem("dsh-desk-pet.slot");
        return ["2", "3", "4", "5"].includes(value) ? value : "current";
      } catch {
        return "current";
      }
    });
    const [reload, setReload] = React.useState(0);
    const changed = React.useRef(false);
    return h(Editor, { ...props, key: slot + reload, slot, keepOpen: changed.current, switchSlot: (next) => {
      changed.current = true;
      try {
        window.localStorage.setItem("dsh-desk-pet.slot", next);
      } catch {
      }
      if (next === slot) setReload((n) => n + 1);
      else setSlot(next);
    } });
  }
  function Editor({ t, creation, busy, install, catalog = [], installed = [], slot, switchSlot, keepOpen }) {
    const [expanded, setExpanded] = React.useState(!!keepOpen);
    const [advanced, setAdvanced] = React.useState(false);
    const [batch, setBatch] = React.useState(null);
    const [draggingImage, setDraggingImage] = React.useState(false);
    const [source, setSource] = React.useState("");
    const [copying, setCopying] = React.useState(false);
    const [fps, setFps] = React.useState(8);
    const [effectEvent, setEffectEvent] = React.useState("celebrating");
    const available = storageAvailable();
    const [storage, setStorage] = React.useState("loading");
    const ready = storage !== "loading";
    const maker = React.useRef(null);
    const requested = React.useRef(keepOpen ? creation : null);
    React.useEffect(() => {
      if (!ready || !creation || creation === requested.current || !maker.current) return;
      requested.current = creation;
      maker.current.open = true;
      setAdvanced(creation.advanced);
      setBatch(null);
      maker.current.querySelector("summary")?.scrollIntoView({ block: "nearest" });
    }, [ready, creation]);
    const baseline = React.useRef(null);
    const [savedAt, setSavedAt] = React.useState(0);
    const [retry, setRetry] = React.useState(0);
    const [discard, setDiscard] = React.useState("");
    const [directory, setDirectory] = React.useState({});
    const [destination, setDestination] = React.useState("");
    const [status2, setStatus] = React.useState(available ? "draft.loading" : "draft.error");
    const [reset, setReset] = React.useState(false);
    const [draft, setDraft] = React.useState({});
    const [submission, setSubmission] = React.useState(null);
    const [meta, setMeta] = React.useState({ id: "", zh: "", en: "", personality: "playful" });
    const [art, setArt] = React.useState({});
    const effect = meta.effects?.[effectEvent] || "";
    const taken = [...catalog, ...installed].some((item) => item.id === meta.id.trim().toLowerCase()) || Object.hasOwn(bundledNames, meta.id.trim().toLowerCase()) || /^(slime|previews|catalog-previews)$/i.test(meta.id.trim());
    const invalidId = !!meta.id && !validNewSkinId(meta.id);
    const [error, setError] = React.useState("");
    const [working, setWorking] = React.useState(false);
    const [repairUndo, setRepairUndo] = React.useState(null);
    React.useEffect(() => setRepairUndo(null), [art]);
    function cancelConfirm() {
      setReset(false);
      setDiscard("");
      setCopying(false);
    }
    React.useEffect(() => {
      setSubmission(null);
      cancelConfirm();
    }, [art, meta, draft]);
    const urls = React.useRef(/* @__PURE__ */ new Set());
    React.useEffect(() => {
      if (!expanded || !available || storage === "loading") return;
      let active = true;
      Promise.all(slots.filter((key5) => key5 !== slot).map(async (key5) => {
        const saved = unsaved.get(key5) || await draftStore(void 0, key5);
        const label2 = saved?.meta?.label || saved?.meta?.zh || saved?.meta?.en || saved?.meta?.id;
        const cover = saved?.art?.["idle-calm"];
        return [key5, saved ? { label: label2, savedAt: saved.savedAt, file: cover?.still || cover?.file } : null];
      })).then((entries) => {
        if (active) setDirectory(Object.fromEntries(entries));
      }).catch(() => {
      });
      return () => {
        active = false;
      };
    }, [expanded, available, storage, slot]);
    React.useEffect(() => () => {
      for (const url of urls.current) URL.revokeObjectURL(url);
      urls.current.clear();
    }, []);
    React.useEffect(() => {
      let alive = true;
      function restore(saved, failed) {
        if (!alive) return;
        const recovery = unsaved.get(slot);
        const data = recovery || saved;
        if (data) {
          const restored = Object.fromEntries(Object.entries(data.art).map(([key5, item]) => [key5, view(item)]));
          baseline.current = { meta: data.meta, draft: data.draft, art: restored };
          setSavedAt(saved?.savedAt || 0);
          setAdvanced(data.advanced ?? (Object.keys(data.art).some((key5) => key5 !== "idle-calm") || !!(data.meta.persona || data.meta.sequences || data.meta.reactions || data.meta.motion || !data.meta.id)));
          setMeta(data.meta);
          setDraft(data.draft);
          setArt(restored);
        } else baseline.current = { meta, draft, art };
        alive = false;
        setStatus(failed || recovery ? "draft.error" : saved ? "draft.saved" : "");
        setStorage(failed || recovery ? "temporary" : "ready");
      }
      if (!available) {
        restore(null, true);
        return;
      }
      const timeout = window.setTimeout(() => restore(null, true), 8e3);
      draftStore(void 0, slot).then((saved) => {
        window.clearTimeout(timeout);
        restore(saved, false);
      }).catch(() => {
        window.clearTimeout(timeout);
        restore(null, true);
      });
      return () => {
        alive = false;
        window.clearTimeout(timeout);
      };
    }, []);
    function snapshot() {
      const items = Object.fromEntries(Object.entries(art).map(([key5, item]) => [key5, { ...item, url: void 0 }]));
      return { advanced, meta, draft, art: items, savedAt: Date.now() };
    }
    async function duplicate() {
      setWorking(true);
      try {
        if (unsaved.has(destination)) throw Error("hub.occupied");
        await draftStore(snapshot(), destination, true);
        setError("");
        switchSlot(destination);
      } catch (e) {
        setError(e.message === "hub.occupied" ? "hub.occupied" : "draft.error");
      } finally {
        setWorking(false);
      }
    }
    const empty = !Object.keys(art).length && !meta.label && !meta.id && !meta.en && !meta.zh && !Object.keys(draft).length && !meta.persona && !meta.bindings && !meta.sequences && !meta.effects && !meta.reactions && !meta.pastimes && meta.personality === "playful";
    React.useEffect(() => {
      if (storage === "loading") return;
      const initial = baseline.current;
      if (initial && initial.meta === meta && initial.art === art && initial.draft === draft) return;
      baseline.current = null;
      const data = snapshot();
      if (empty) unsaved.delete(slot);
      else unsaved.set(slot, data);
      if (storage !== "ready") return;
      let active = true;
      setStatus("draft.saving");
      draftStore(empty ? null : data, slot).then(() => {
        if (unsaved.get(slot) === data) unsaved.delete(slot);
        if (active) {
          setSavedAt(empty ? 0 : data.savedAt);
          setStatus(empty ? "" : "draft.saved");
        }
      }).catch(() => {
        if (active) setStatus("draft.error");
      });
      return () => {
        active = false;
      };
    }, [storage, art, meta, draft, retry]);
    function clearDraft() {
      for (const url of urls.current) URL.revokeObjectURL(url);
      urls.current.clear();
      setMeta({ id: "", zh: "", en: "", personality: "playful" });
      setDraft({});
      setArt({});
      setBatch(null);
      setReset(false);
      setError("");
    }
    const base = art["idle-calm"]?.box;
    const warnings = Object.entries(art).filter(([, item]) => {
      const b = item.box;
      return b && (b.shift || b.edge || b.height <= 0 || base && (Math.abs(b.center - base.center) > 13 || Math.abs(b.bottom - base.bottom) > 13 || Math.abs(b.height - base.height) > base.height * 0.2));
    });
    const locked = busy || working || !ready;
    const { allSequences, broken, inactive } = inspectMotion(meta, art, idleDefaults(meta.personality));
    const incomplete = locked || !meta.id || invalidId || !art["idle-calm"] || !!batch || broken.length > 0;
    function replaced(prev, key5) {
      if (!prev.motion?.whaleCorners?.includes(key5)) return prev;
      return { ...prev, motion: { ...prev.motion, whaleCorners: prev.motion.whaleCorners.filter((k) => k !== key5) } };
    }
    function remove(key5) {
      setBatch(null);
      const copy = { ...art };
      URL.revokeObjectURL(copy[key5].url);
      urls.current.delete(copy[key5].url);
      delete copy[key5];
      setMeta((prev) => ({ ...replaced(prev, key5), preview: key5 === "idle-calm" ? void 0 : prev.preview }));
      if (Object.values(meta.bindings || {}).includes(key5)) {
        const bindings = Object.fromEntries(Object.entries(meta.bindings).filter(([, target]) => target !== key5));
        setMeta((prev) => ({ ...prev, bindings }));
      }
      setArt(copy);
      setError("");
    }
    function repair() {
      const sequences = {};
      for (const [event, seq] of Object.entries(meta.sequences || {})) {
        sequences[event] = Object.fromEntries(Object.entries(seq).map(([phase, list]) => [phase, Array.isArray(list) ? list.filter((k) => art[k]) : list]));
      }
      const reactions = {};
      for (const [key5, items] of Object.entries(meta.reactions || {})) {
        reactions[key5] = items.map((item) => ({ ...item, ...Object.fromEntries(["start", "loop", "end"].map((phase) => [phase, (item[phase] || []).filter((k) => art[k])])) })).filter((item) => item.loop.length);
      }
      const repaired = { ...meta, sequences, reactions };
      setRepairUndo({ meta, repaired });
      setMeta(repaired);
      setError("");
    }
    function view(item) {
      const url = URL.createObjectURL(item.still || item.file);
      urls.current.add(url);
      return { ...item, url };
    }
    async function copyExisting() {
      const skin = installed.find((s) => s.id === source);
      if (!skin || locked) return;
      setWorking(true);
      try {
        const data = await fromInstalled(skin, bounds);
        clearDraft();
        setAdvanced(true);
        setMeta(data.meta);
        setDraft(data.draft);
        setArt(Object.fromEntries(Object.entries(data.art).map(([key5, item]) => [key5, view(item)])));
        setCopying(false);
      } catch {
        setError("maker.error");
      } finally {
        setWorking(false);
      }
    }
    const nameKey = services.language?.() === "en" ? "en" : "zh";
    const otherKey = nameKey === "zh" ? "en" : "zh";
    const newId = () => "pet-" + Math.random().toString(36).slice(2, 12);
    function review(files) {
      if (locked || !files.length) return;
      setError("");
      setBatch(null);
      if (files.reduce((sum, file) => sum + file.size, 0) > 32 * 1048576) return setError("skin.limits");
      if (files.length > poseKeys.length) return setError("create.match");
      const rows = files.map((file) => {
        const stem = file.name.replace(/\.(png|webp|gif)$/i, "").toLowerCase();
        return { file, key: poseKeys.find((k) => stem === k || stem === t("pose." + k).toLowerCase()) };
      });
      if (rows.some((row) => !row.key) || new Set(rows.map((row) => row.key)).size !== rows.length) return setError("create.unmatched");
      setBatch(rows);
    }
    function drop(e) {
      e.preventDefault();
      setDraggingImage(false);
      const files = Array.from(e.dataTransfer.files || []);
      if (locked || !files.length) return;
      if (!advanced && files.length === 1) return choose("idle-calm", files);
      setAdvanced(true);
      review(files);
    }
    async function applyBatch() {
      if (!batch || locked) return;
      setWorking(true);
      try {
        const next = { ...art };
        let updated = { ...meta, bindings: { ...meta.bindings } };
        for (const { file, key: key5 } of batch) {
          const item = await framesFrom([file], bounds);
          if (item.clip) item.clip.fps = fps;
          next[key5] = item;
          updated = replaced(updated, key5);
          updated.bindings[key5] = "";
          if (key5 === "idle-calm") updated.preview = void 0;
        }
        if (new Set(Object.values(next).map((item) => item.size)).size !== 1) throw Error("maker.canvas");
        for (const { key: key5 } of batch) {
          next[key5] = view(next[key5]);
          if (art[key5]) {
            URL.revokeObjectURL(art[key5].url);
            urls.current.delete(art[key5].url);
          }
        }
        setArt(next);
        setMeta(updated);
        setBatch(null);
        setError("");
      } catch (e) {
        setError(e.message === "skin.limits" ? e.message : "maker.canvas");
      } finally {
        setWorking(false);
      }
    }
    async function choose(key5, files) {
      if (!files.length || locked) return;
      setBatch(null);
      setWorking(true);
      try {
        const item = await framesFrom(files, bounds);
        if (Object.entries(art).some(([id, old]) => id !== key5 && old.size !== item.size)) throw Error("maker.canvas");
        if (item.clip) item.clip.fps = fps;
        if (art[key5]) {
          URL.revokeObjectURL(art[key5].url);
          urls.current.delete(art[key5].url);
        }
        setMeta((prev) => ({ ...replaced(prev, key5), preview: key5 === "idle-calm" ? void 0 : prev.preview, bindings: { ...prev.bindings, [key5]: "" } }));
        setArt({ ...art, [key5]: view(item) });
        setError("");
      } catch (err) {
        setError(err.message === "skin.limits" ? err.message : "maker.canvas");
      } finally {
        setWorking(false);
      }
    }
    async function build(save2) {
      if (taken && save2 !== true) return setError("maker.taken");
      setWorking(true);
      setError("");
      try {
        for (const [, seq] of allSequences) {
          for (const list of Object.values(seq)) {
            if (Array.isArray(list) && list.some((key5) => !art[key5])) throw Error("maker.missingFrame");
          }
        }
        const files = Object.fromEntries(Object.entries(art).map(([key5, item]) => [key5, item.file]));
        const zip2 = await makeSkinPack({ ...meta, files, art, speech: draft });
        if (save2 === "submit") return setSubmission(zip2);
        if (!save2) return install(zip2);
        const link2 = document.createElement("a");
        link2.href = URL.createObjectURL(zip2);
        link2.download = meta.id + ".zip";
        link2.click();
        window.setTimeout(() => URL.revokeObjectURL(link2.href), 3e4);
      } catch (err) {
        setError(["maker.need", "maker.manifestSize", "maker.missingFrame", "skin.limits", "skin.badId", "maker.format"].includes(err.message) ? err.message : "maker.error");
      } finally {
        setWorking(false);
      }
    }
    const stills = Object.fromEntries(Object.entries(art).map(([key5, item]) => [key5, { body: item.url }]));
    const shown = [meta.bindings?.[effectEvent], effectEvent, actions[effectEvent].fallback, "idle-calm"].find((k) => stills[k]);
    function slotName(key5, i) {
      const title = t("hub.slot") + " " + (i + 1);
      const info = directory[key5];
      if (key5 === slot) return title + (meta.label ? " · " + meta.label : "");
      if (info === void 0) return title;
      return title + " · " + (info ? info.label || t("hub.used") : t("hub.free"));
    }
    const fast = [...new Set(allSequences.filter(([key5, seq]) => timing(key5, seq, meta.motion, idleActivities.includes(key5) ? idleDuration(meta.personality) : null).compressed).map(([key5]) => key5))];
    const labels = (keys) => keys.map((key5) => t("pose." + key5)).join(" · ");
    return h(
      "details",
      { ref: maker, name: "dp-import", className: "dp-maker dp-create", open: keepOpen || void 0, onToggle: (e) => {
        setExpanded(e.currentTarget.open);
        if (!e.currentTarget.open) cancelConfirm();
      } },
      h("summary", null, t("maker.title") + " · " + t("hub.slot") + " " + (slot === "current" ? 1 : slot) + (meta.label ? " · " + meta.label : "")),
      h(
        "div",
        { className: "dp-actions dp-community" },
        available && h(
          "select",
          { "aria-label": t("hub.slot"), "data-action": "draft-slot", value: slot, disabled: locked || status2 === "draft.saving", onChange: (e) => status2 === "draft.error" ? setDiscard(e.target.value) : switchSlot(e.target.value) },
          slots.map((s, i) => h("option", { key: s, value: s }, slotName(s, i)))
        ),
        h(
          "select",
          { value: source, disabled: locked, "data-action": "draft-source", "aria-label": t("hub.copy"), onChange: (e) => {
            setSource(e.target.value);
            setCopying(false);
          } },
          h("option", { value: "" }, t("hub.copy")),
          installed.filter((s) => s.poses && !s.needsRepair).map((s) => h("option", { key: s.id, value: s.id }, s.name?.[services.language()] || s.name?.zh || s.name?.en || s.id))
        ),
        source && h("button", { type: "button", disabled: locked, "data-action": "draft-import", onClick: () => copying ? copyExisting() : (setReset(false), setCopying(true)) }, t(copying ? "v.confirm" : "hub.copy")),
        copying && h("button", { type: "button", disabled: locked, onClick: cancelConfirm }, t("sub.cancel"))
      ),
      status2 === "draft.error" && unsaved.has(slot) && h("p", { className: "dp-warning" }, t("hub.inMemory")),
      status2 === "draft.error" && available && h(
        "div",
        { className: "dp-actions" },
        storage === "ready" && h("button", { type: "button", disabled: locked, onClick: () => setRetry((n) => n + 1) }, t("v.retry")),
        h("button", { type: "button", disabled: locked, "data-action": "draft-reload", onClick: () => setDiscard(slot) }, t("hub.reload")),
        discard && h(
          "div",
          { className: "dp-warning", role: "alert" },
          t("hub.discard") + " " + (slots.indexOf(discard) + 1),
          h("button", { type: "button", disabled: locked, "data-action": "draft-discard", onClick: () => {
            unsaved.delete(slot);
            switchSlot(discard);
          } }, t("v.confirm")),
          h("button", { type: "button", onClick: () => setDiscard("") }, t("sub.cancel"))
        )
      ),
      available && h(
        "details",
        { className: "dp-community" },
        h("summary", null, t("hub.organize") + (savedAt ? " · " + new Date(savedAt).toLocaleString() : "")),
        h("div", { className: "dp-drafts" }, slots.map((key5, i) => {
          const current = key5 === slot;
          const info = current ? { file: art["idle-calm"]?.still || art["idle-calm"]?.file, savedAt, label: meta.label || meta.zh || meta.en || meta.id } : directory[key5];
          return h(
            "button",
            {
              key: key5,
              type: "button",
              disabled: current || locked || status2 === "draft.saving",
              "aria-current": current ? "true" : void 0,
              "data-slot": key5,
              onClick: () => status2 === "draft.error" ? setDiscard(key5) : switchSlot(key5)
            },
            h(DraftThumb, { file: info?.file }),
            h("span", null, i + 1 + " · " + (info?.label || t(info ? "hub.used" : "hub.free"))),
            info?.savedAt ? h("small", null, new Date(info.savedAt).toLocaleString()) : null
          );
        })),
        h("label", null, t("hub.label"), h("input", { type: "text", maxLength: 32, disabled: locked, "data-action": "draft-name", value: meta.label || "", onChange: (e) => setMeta({ ...meta, label: e.target.value }) })),
        h(
          "div",
          { className: "dp-actions" },
          h(
            "select",
            { value: destination, disabled: locked, "aria-label": t("hub.dest"), "data-action": "draft-target", onChange: (e) => {
              setDestination(e.target.value);
              setError("");
            } },
            h("option", { value: "" }, t("hub.dest")),
            slots.map((s, i) => s !== slot && h("option", { key: s, value: s, disabled: !!directory[s] }, slotName(s, i)))
          ),
          h("button", { type: "button", "data-action": "draft-copy", onClick: duplicate, disabled: locked || !destination || !!directory[destination] || status2 === "draft.saving" }, t("hub.duplicate"))
        ),
        error === "hub.occupied" && h("span", { role: "alert" }, t(error))
      ),
      copying && h("p", { role: "alert", className: "dp-warning" }, t("hub.overwrite")),
      h(
        "div",
        { className: "dp-actions dp-modes", role: "group", "data-action": "create-mode", "aria-label": t("create.mode") },
        [false, true].map((mode) => h("button", {
          key: String(mode),
          type: "button",
          "aria-pressed": advanced === mode,
          disabled: locked,
          onClick: () => {
            if (mode === advanced) return;
            setError("");
            setAdvanced(mode);
            setBatch(null);
            setDraggingImage(false);
            cancelConfirm();
          }
        }, t(mode ? "create.advanced" : "create.quick")))
      ),
      h("p", { className: "dp-note" }, t(advanced ? "maker.hint" : "create.hint")),
      h(
        "div",
        { className: "dp-head" },
        h("span", { className: "dp-note", role: "status" }, status2 && t(status2)),
        h(
          "button",
          { type: "button", hidden: empty && !savedAt && !reset, disabled: locked, "data-action": "clear-draft", onClick: () => reset ? clearDraft() : (setCopying(false), setReset(true)) },
          t(reset ? "draft.sure" : "draft.clear")
        ),
        reset && h("button", { type: "button", onClick: () => setReset(false) }, t("sub.cancel"))
      ),
      !advanced && h(
        "div",
        {
          className: "dp-quick",
          "data-dragging": draggingImage,
          onDragOver: (e) => {
            e.preventDefault();
            if (!locked) setDraggingImage(true);
          },
          onDragLeave: (e) => {
            if (!e.currentTarget.contains(e.relatedTarget)) setDraggingImage(false);
          },
          onDrop: drop
        },
        h("label", null, t("create.name"), h("input", {
          type: "text",
          maxLength: 48,
          disabled: locked,
          value: meta[nameKey],
          placeholder: meta[otherKey],
          "data-action": "quick-name",
          onChange: (e) => {
            const name = e.target.value;
            setMeta((prev) => ({ ...prev, [nameKey]: name, id: prev.id || (name.trim() ? newId() : "") }));
          }
        })),
        (taken || invalidId || !meta.id && (meta.zh.trim() || meta.en.trim())) && h(
          "div",
          { role: "alert", className: "dp-warning" },
          t(taken ? "maker.taken" : invalidId ? "v.idFormat" : "hub.needId"),
          h("button", { type: "button", disabled: locked, "data-action": "quick-id", onClick: () => setMeta({ ...meta, id: newId() }) }, t("create.id"))
        ),
        h(
          "div",
          { className: "dp-head" },
          h(
            "button",
            {
              type: "button",
              disabled: locked,
              "data-action": "quick-image",
              onClick: (e) => e.currentTarget.nextElementSibling.click()
            },
            t(art["idle-calm"] ? "create.replace" : "create.image")
          ),
          h("input", { type: "file", hidden: true, accept: ".png,.webp,.gif", onChange: (e) => {
            choose("idle-calm", Array.from(e.target.files || []).slice(0, 1));
            e.target.value = "";
          } })
        ),
        art["idle-calm"] && h("img", { src: art["idle-calm"].url, alt: t("create.preview"), className: "dp-quick-preview" }),
        h("p", { className: "dp-note" }, t(Object.keys(art).some((key5) => key5 !== "idle-calm") ? "create.keep" : "create.fallback")),
        h("small", { className: "dp-note" }, t("create.drop")),
        broken.length > 0 && h("p", { role: "alert" }, t("maker.missingFrame") + " · " + t("create.advanced")),
        h("button", {
          type: "button",
          disabled: incomplete || !(meta.zh.trim() || meta.en.trim()) || taken,
          "data-action": "quick-install",
          onClick: () => build(false)
        }, t("maker.install")),
        h("button", { type: "button", disabled: incomplete, "data-action": "quick-export", onClick: () => build(true) }, t("maker.export"))
      ),
      h(
        "div",
        { hidden: !advanced },
        h("h4", null, t("hub.basic")),
        (taken || invalidId) && h("span", { role: "alert", className: "dp-note dp-invalid" }, t(taken ? "maker.taken" : "v.idFormat")),
        h(
          "div",
          { className: "dp-maker-meta" },
          ["id", "zh", "en"].map((key5) => h(
            "label",
            { key: key5 },
            key5 === "id" ? "ID" : t("maker." + key5),
            h("input", {
              type: "text",
              maxLength: 48,
              value: meta[key5],
              disabled: locked,
              "aria-invalid": key5 === "id" && (taken || invalidId),
              placeholder: key5 === "id" ? "my-pet" : "",
              onChange: (e) => setMeta({ ...meta, [key5]: e.target.value })
            })
          )),
          h("label", null, t("profile.title"), h(
            "select",
            {
              value: meta.personality,
              disabled: locked,
              onChange: (e) => setMeta({ ...meta, personality: e.target.value })
            },
            ["playful", "focused", "quiet"].map((value) => h("option", { key: value, value }, t("profile." + value)))
          ))
        ),
        h("h4", null, t("hub.assets")),
        h(
          "div",
          { className: "dp-batch", onDragOver: (e) => e.preventDefault(), onDrop: drop },
          h("button", { type: "button", disabled: locked, "data-action": "batch-pick", onClick: (e) => e.currentTarget.nextElementSibling.click() }, t("create.batch")),
          h("input", { type: "file", multiple: true, hidden: true, accept: ".png,.webp,.gif", onChange: (e) => {
            review(Array.from(e.target.files));
            e.target.value = "";
          } }),
          h("p", { className: "dp-note" }, t("create.match")),
          batch && h(
            "div",
            null,
            batch.map(({ key: key5, file }) => h("div", { key: key5 }, file.name + " → " + t("pose." + key5) + (art[key5] ? " · " + t("create.replace") : ""))),
            h("button", { type: "button", disabled: locked, "data-action": "batch-apply", onClick: applyBatch }, t("v.confirm")),
            h("button", { type: "button", disabled: locked, onClick: () => {
              setBatch(null);
              setError("");
            } }, t("sub.cancel"))
          ),
          error && h("div", { className: "dp-warning" }, t(error))
        ),
        h("p", { className: "dp-note" }, t("hub.frames")),
        h(
          "label",
          { className: "dp-head" },
          t("hub.rate") + " · " + fps + " fps",
          h("input", { type: "range", min: 1, max: 24, value: fps, onChange: (e) => setFps(Number(e.target.value)) })
        ),
        h("div", { className: "dp-maker-grid" }, poseKeys.map((key5) => {
          const title = t("pose." + key5);
          const source2 = [meta.bindings?.[key5], key5, actions[key5].fallback, "idle-calm"].find((k) => art[k]);
          const image = art[source2];
          const reuse = source2 && source2 !== key5 ? t("maker.reuse") + " · " + t("pose." + source2) : "";
          return h(
            "div",
            { key: key5 },
            h(
              "button",
              {
                type: "button",
                disabled: locked,
                "data-make": key5,
                "aria-label": t("maker.add") + " · " + title + (reuse ? " · " + reuse : ""),
                onClick: (e) => e.currentTarget.nextElementSibling.click()
              },
              image ? h("img", { src: image.url, alt: "", width: 60, height: 60, style: { opacity: reuse ? 0.68 : 1 } }) : h("span", { style: { lineHeight: "60px", fontSize: 21 } }, "+"),
              title + (key5 === "idle-calm" ? " *" : ""),
              h("small", { className: "dp-note" }, reuse || " ")
            ),
            h("input", { type: "file", hidden: true, multiple: true, accept: ".png,.webp,.gif", onChange: (e) => {
              choose(key5, Array.from(e.target.files || []).sort((a, b) => a.name.localeCompare(b.name, "en", { numeric: true })));
              e.target.value = "";
            } }),
            art[key5] && h("button", {
              type: "button",
              disabled: locked,
              "aria-label": t("maker.clear") + " · " + title,
              onClick: () => remove(key5)
            }, "×")
          );
        })),
        Object.entries(art).filter(([, item]) => item.clip).map(([key5, item]) => h(
          "label",
          { className: "dp-head", key: key5 },
          t("pose." + key5) + " · " + item.clip.frames + " × " + item.clip.fps + " fps",
          h("input", { type: "range", min: 1, max: 24, value: item.clip.fps, disabled: locked, onChange: (e) => setArt({ ...art, [key5]: { ...item, clip: { ...item.clip, fps: Number(e.target.value) } } }) })
        )),
        broken.length > 0 && h(
          "div",
          { className: "dp-warning" },
          t("maker.missingFrame") + " " + broken.map(([event]) => t("pose." + event)).join(", "),
          h("button", { type: "button", "data-action": "repair-timeline", disabled: locked, onClick: repair }, t("hub.repair"))
        ),
        repairUndo?.repaired === meta && h("button", {
          type: "button",
          disabled: locked,
          "data-action": "undo-repair",
          onClick: () => {
            setMeta(repairUndo.meta);
            setRepairUndo(null);
          }
        }, t("hub.undoFix")),
        warnings.length > 0 && h("p", { role: "status" }, t("v.warn") + " · " + warnings.map(([key5]) => t("pose." + key5)).join(", ")),
        h("h4", null, t("hub.actions")),
        h(
          "details",
          { name: "dp-making", className: "dp-bindings" },
          h("summary", null, t("bind.title")),
          h("p", { className: "dp-note" }, t("bind.hint")),
          h("div", { className: "dp-maker-meta" }, poseKeys.map((key5) => h(
            "label",
            { key: key5 },
            t("pose." + key5),
            h(
              "select",
              {
                value: art[meta.bindings?.[key5]] ? meta.bindings[key5] : "",
                disabled: locked,
                "data-bind": key5,
                onChange: (e) => setMeta({ ...meta, bindings: { ...meta.bindings, [key5]: e.target.value } })
              },
              h("option", { value: "" }, t("bind.default")),
              poseKeys.filter((k) => k !== key5 && art[k]).map((k) => h("option", { key: k, value: k }, t("pose." + k)))
            )
          )))
        ),
        ready && h(
          "details",
          { className: "dp-lines", name: "dp-making" },
          h("summary", null, t("fx.title")),
          h("p", { className: "dp-note" }, t("fx.hint")),
          h(
            "div",
            { className: "dp-actions" },
            h(
              "select",
              { "data-action": "effect-event", "aria-label": t("bind.event"), value: effectEvent, onChange: (e) => setEffectEvent(e.target.value) },
              poseKeys.map((key5) => h("option", { key: key5, value: key5 }, t("pose." + key5)))
            ),
            h("select", { "data-action": "effect-kind", "aria-label": t("fx.title"), disabled: locked, value: effect, onChange: (e) => {
              const effects = { ...meta.effects };
              if (e.target.value) effects[effectEvent] = e.target.value;
              else delete effects[effectEvent];
              setMeta({ ...meta, effects });
            } }, ["", ...petEffects].map((key5) => h("option", { key: key5, value: key5 }, t("fx." + (key5 || "auto"))))),
            effect && h("button", { type: "button", disabled: locked, onClick: () => {
              const effects = { ...meta.effects };
              delete effects[effectEvent];
              setMeta({ ...meta, effects });
            } }, t("fx.reset")),
            h(
              "div",
              { style: { position: "relative", width: 104, height: 104 } },
              shown ? h(WhaleArt, {
                draft: { poses: stills, motion: { effects: meta.effects, whaleCorners: meta.motion?.whaleCorners } },
                pose: shown,
                event: effectEvent,
                size: 104,
                level: actions[effectEvent].level
              }) : h(WorkingFx, { effect, pose: effectEvent, level: actions[effectEvent].level })
            )
          )
        ),
        ready && h(ReactionEditor, { meta, setMeta, art, t, locked, expanded: expanded && advanced }),
        ready && h(Timeline, { meta, setMeta, art, t, locked, expanded: expanded && advanced }),
        h("h4", null, t("hub.voice")),
        h(
          "details",
          { name: "dp-making", className: "dp-lines" },
          h("summary", null, t("role.public")),
          h("p", { className: "dp-note" }, t("role.author")),
          h("textarea", {
            className: "dp-prompt",
            "data-action": "maker-persona",
            "aria-label": t("role.public"),
            rows: 5,
            disabled: locked,
            value: meta.persona || "",
            onChange: (e) => setMeta({ ...meta, persona: e.target.value })
          })
        ),
        ready && h("fieldset", { disabled: locked, style: { border: 0, minWidth: 0, padding: 0, margin: 0 } }, h(LineEditor, { skin: { id: "", motion: { personality: meta.personality, reactions: meta.reactions } }, name: meta.zh || meta.en || meta.id || t("maker.title"), draft, onEdit: setDraft, t }))
      ),
      h("h4", { hidden: !advanced }, t("hub.finish")),
      h(
        "div",
        { className: "dp-note", hidden: !advanced, role: "status", "data-action": "maker-review" },
        t("hub.coverage") + " " + Object.keys(art).length + " / " + poseKeys.length + " · " + t("hub.reuse") + " " + (art["idle-calm"] ? poseKeys.length - Object.keys(art).length : 0),
        !meta.id && h("p", null, t("hub.needId")),
        broken.length > 0 && h("p", { className: "dp-warning" }, t("maker.missingFrame") + " " + labels(broken.map(([key5]) => key5))),
        inactive.length > 0 && h("p", { className: "dp-warning" }, t("hub.inactiveIdle") + " " + labels(inactive)),
        fast.length > 0 && h("p", null, t("hub.fit") + " " + labels(fast))
      ),
      advanced && !art["idle-calm"] && h("p", { className: "dp-note" }, t("maker.need")),
      h(
        "div",
        { className: "dp-actions", hidden: !advanced },
        h("button", { type: "button", disabled: incomplete || taken, "data-action": "maker-submit", onClick: () => build("submit") }, t("sub.open")),
        h("span", null, t("maker.count", { count: Object.keys(art).length })),
        h("button", { type: "button", disabled: incomplete, "data-action": "maker-export", onClick: () => build(true) }, t("maker.export")),
        h("button", { type: "button", disabled: incomplete || taken, "data-action": "maker-install", onClick: () => build(false) }, t("maker.install"))
      ),
      advanced && submission && h(Submission, {
        skin: { id: meta.id, persona: meta.persona, name: { zh: meta.zh, en: meta.en }, speech: normalizeSpeech(draft) },
        pack: submission,
        preview: art["idle-calm"]?.url,
        t,
        catalog
      }),
      error && h("span", { role: "alert", className: "dp-note" }, t(error))
    );
  }

  // src/client/preview.js
  var tourEvents = ["idle-calm", "thinking", "reading", "executing", "waiting", "celebrating", "idle-full", "petted", "grabbed", "falling", "landing", "error"];
  function PosePreview({ skins, current, t, profile }) {
    const [undo, setUndo] = React.useState(null);
    const [compare, setCompare] = React.useState(false);
    const [frame, setFrame] = React.useState(null);
    const [paused, setPaused] = React.useState(false);
    const [opened, setOpened] = React.useState(false);
    const stage = React.useRef(null);
    const [offscreen, setOffscreen] = React.useState(false);
    React.useEffect(() => {
      if (!opened || !stage.current) return;
      let outside = false;
      const sync3 = () => setOffscreen(outside || !!document.hidden);
      const observer = window.IntersectionObserver && new window.IntersectionObserver(([entry]) => {
        outside = !entry.isIntersecting;
        sync3();
      });
      observer?.observe(stage.current);
      document.addEventListener("visibilitychange", sync3);
      sync3();
      return () => {
        observer?.disconnect();
        document.removeEventListener("visibilitychange", sync3);
      };
    }, [opened]);
    const [pose, setPose] = React.useState("idle-calm");
    const skin = skins.find((item) => item.id === current);
    const [step, setStep] = React.useState(-1);
    const settings = store.get().settings;
    const standard = settings.defaultActions[skin?.id] === true;
    const selected = localPose(settings, skin, pose);
    const sequence = !standard && !selected && settings.routines && skin?.motion?.sequences?.[pose];
    const groups2 = !standard && !selected && settings.routines ? availableReactions(skin, pose) : [];
    const recent2 = React.useRef({});
    function pickReaction(event, list) {
      var _a;
      return rotateChoice(list, (_a = recent2.current)[event] ?? (_a[event] = []));
    }
    const animated = behavior(settings, "animations") && !prefersReducedMotion();
    const [timeline, setTimeline] = React.useState([]);
    const [run, setRun] = React.useState(0);
    const last = React.useRef({});
    function tour() {
      const frames = [];
      for (const event of tourEvents) {
        const custom2 = localPose(settings, skin, event);
        const bundle = !idleActivities.includes(event) && !standard && !custom2 && settings.routines && pickReaction(event, availableReactions(skin, event));
        const seq = bundle || !standard && !custom2 && settings.routines && skin.motion?.sequences?.[event];
        const { intro, loop, pick, end } = sequenceParts(skin, seq, false);
        const clock2 = timing(event, seq, skin.motion);
        for (const frame2 of playback({ intro, loop, pick, end }, clock2)) frames.push({ ...frame2, event, bundle, key: frame2.key || custom2 });
      }
      frames.push({ rest: true, key: "idle-calm" });
      setFrame(null);
      setPaused(false);
      setTimeline(frames);
      setRun((n) => n + 1);
      setStep(0);
    }
    function replay(repeat, explicit) {
      const bundle = repeat ? null : explicit || pickReaction(pose, groups2);
      const seq = bundle || sequence;
      const { intro, loop, pick, end } = sequenceParts(skin, seq, repeat, last.current[pose]);
      if (pick) last.current[pose] = pick;
      const clock2 = timing(pose, seq, skin.motion, bundle && idleActivities.includes(pose) ? personality(skin).duration : null, { intro, loop });
      const frames = playback({ intro, loop, pick, end }, clock2).map((frame2) => ({ ...frame2, bundle }));
      frames.push({ key: "idle-calm", rest: true });
      setFrame(null);
      setPaused(false);
      setTimeline(frames);
      setRun((n) => n + 1);
      setStep(0);
    }
    React.useEffect(() => setStep(-1), [skin?.id, pose, opened, standard, selected, animated, sequence]);
    const sample = timeline[step];
    const scene = tourEvents.indexOf(sample?.event);
    const remaining = React.useRef(null);
    React.useEffect(() => {
      if (!sample?.ms || !opened || paused || offscreen || !window.setTimeout) return;
      const ms = remaining.current?.sample === sample ? remaining.current.ms : sample.ms;
      const started = Date.now();
      const timer = window.setTimeout(() => setStep(step + 1), ms);
      return () => {
        window.clearTimeout(timer);
        remaining.current = { sample, ms: Math.max(1, ms - (Date.now() - started)) };
      };
    }, [step, sample, opened, paused, offscreen]);
    function jumpTo(index) {
      const start = timeline.findIndex((item) => item.event === tourEvents[index]);
      if (start >= 0) setStep(start);
    }
    if (!skin) return null;
    const layerSkin = skin.kind !== "slime";
    const defined = (key5) => !layerSkin || !!skin.poses?.[key5]?.body;
    const alternatives = animated && !sequence?.loop?.some(defined) ? (sequence?.variants || []).filter(defined) : [];
    const weights = /* @__PURE__ */ new Map();
    for (const key5 of alternatives) weights.set(key5, (weights.get(key5) || 0) + 1);
    const count = poseKeys.filter(defined).length;
    const fallbackName = (key5) => {
      const alternative = actions[key5].fallback;
      if (alternative && defined(alternative)) return t("pose." + alternative);
      return defined("idle-calm") ? t("pose.idle-calm") : t("skin.slime");
    };
    const actual = selected || resolvePose(skin, pose, standard);
    const saved = settings.poseOverrides[skin.id] || {};
    const missing = !standard && saved[pose] && !selected;
    const custom = standard || skin.motion?.bindings || skin.motion?.pastimes || skin.motion?.reactions || skin.motion?.sequences || Object.keys(saved).length;
    function assign(target) {
      setUndo(null);
      const map = { ...saved };
      if (target) map[pose] = target;
      else delete map[pose];
      const poseOverrides = { ...settings.poseOverrides };
      if (Object.keys(map).length) poseOverrides[skin.id] = map;
      else delete poseOverrides[skin.id];
      selectPose(pose);
      writeSettings({ poseOverrides });
    }
    const clip = !appearance(skin, settings, skins).rig && skin.motion?.strips?.[actual];
    const frameIndex = frame?.skin === skin.id && frame.pose === pose && clip && frame.index < clip.frames ? frame.index : null;
    function scrub(index) {
      setStep(-1);
      setFrame({ skin: skin.id, pose, index });
      setPaused(true);
    }
    function picture2(key5, size) {
      const playing = size === 128 && sample;
      if (playing?.event) key5 = playing.event;
      if (playing?.rest) key5 = "idle-calm";
      const literal = playing?.key || localPose(settings, skin, key5);
      const level = actions[key5].level || "calm";
      const visualPose = isAICompanion(skin) && literal ? literal : key5;
      const art = appearance(skin, settings, skins);
      if (art.rig && size === 128) return h(
        "div",
        { key: skin.id, style: { position: "relative", width: size, height: size } },
        h(RigArt, { key: art.id + ":" + art.revision + ":" + settings.recordedOnly, recordedOnly: settings.recordedOnly, meta: art, size, level, pose: literal || key5, event: key5, decorations: settings.decorations, quality: settings.rigQuality, effect: settings.effectOverrides[skin.id]?.[key5] ?? playing?.bundle?.effect, animated, suspended: offscreen, frozen: paused, replay: run })
      );
      return h(
        "div",
        {
          key: skin.id + key5 + (size === 128 ? run : ""),
          "data-pet-pose": visualPose,
          "data-pet-skin": skin.id,
          "data-pet-motion": settings.motionStyle,
          "data-pet-fx-enabled": String(settings.decorations && animated),
          "data-pet-frame": literal || key5,
          "data-pet-skin-kind": skin.kind,
          "data-pet-animated": String(size === 128 && animated),
          "data-flight-preview": animated && size === 128 ? key5 : void 0,
          "data-pet-paused": paused || offscreen ? "true" : "false",
          "data-pet": level,
          style: { ...motionStyle(skin), width: size, height: size, position: "relative", flexShrink: 0 }
        },
        h(layerSkin ? WhaleArt : PetArt, { level, reactionEffect: playing?.bundle?.effect, event: key5, pose: literal || key5, literal: !!literal, size, skin: art.id, preview: key5, frame: size === 128 ? frameIndex : null })
      );
    }
    const control = {
      minWidth: 0,
      maxWidth: "100%",
      border: "1px solid var(--dsw-alias-border-l1)",
      borderRadius: 6,
      padding: "5px 8px",
      font: "inherit",
      background: "var(--dsw-alias-bg-layer-1)",
      color: "inherit"
    };
    const button2 = { minWidth: 0, maxWidth: "100%" };
    function selectPose(next) {
      setFrame(null);
      setPaused(false);
      setStep(-1);
      setPose(next);
    }
    const move = (step2) => selectPose(poseKeys[(poseKeys.indexOf(pose) + step2 + poseKeys.length) % poseKeys.length]);
    const fx = settings.effectOverrides[skin.id] || {};
    function setFx(value) {
      const next = { ...fx }, effectOverrides = { ...settings.effectOverrides };
      if (value) next[pose] = value;
      else delete next[pose];
      if (Object.keys(next).length) effectOverrides[skin.id] = next;
      else delete effectOverrides[skin.id];
      selectPose(pose);
      writeSettings({ effectOverrides });
    }
    function applyStyle(style) {
      const personalities = { ...settings.personalities };
      const map = { ...settings.movement };
      const values = { ...map[skin.id] };
      if (style === "auto") {
        delete personalities[skin.id];
        delete values.sway;
      } else {
        personalities[skin.id] = style;
        values.sway = style === "quiet" ? 0.4 : style === "playful" ? 1.3 : 1;
      }
      if (values.sway != null || values.seat != null) map[skin.id] = values;
      else delete map[skin.id];
      writeSettings({ movement: map, personalities });
    }
    const tuning = movement(skin);
    function setMovement(key5, value) {
      const next = { ...settings.movement };
      if (key5) next[skin.id] = { ...next[skin.id], [key5]: value };
      else delete next[skin.id];
      writeSettings({ movement: next });
    }
    function slider(key5, min, max, step2, scale) {
      return h(
        "label",
        { className: "dp-size" },
        t("motion." + key5),
        h("input", { type: "range", min, max, step: step2, value: tuning[key5], "data-action": "motion-" + key5, onChange: (e) => setMovement(key5, Number(e.target.value)) }),
        h("span", null, Math.round(tuning[key5] * scale) + "%")
      );
    }
    function restoreActions() {
      setUndo({ saved, paused: standard });
      const overrides = { ...settings.poseOverrides }, defaults = { ...settings.defaultActions };
      delete overrides[skin.id];
      delete defaults[skin.id];
      selectPose(pose);
      writeSettings({ poseOverrides: overrides, defaultActions: defaults });
    }
    function undoReset() {
      const poseOverrides = { ...settings.poseOverrides, [skin.id]: undo.saved };
      const defaultActions = { ...settings.defaultActions, [skin.id]: undo.paused };
      setUndo(null);
      selectPose(pose);
      writeSettings({ poseOverrides, defaultActions });
    }
    function pauseActions(value) {
      setUndo(null);
      selectPose(pose);
      writeSettings({ defaultActions: { ...settings.defaultActions, [skin.id]: value } });
    }
    const lang = services.language();
    const displayed = sample?.event || pose;
    const local = localPose(settings, skin, displayed);
    const activeSet = sample?.bundle;
    const candidates = sample?.event || sample?.rest || !animated ? [] : groups2;
    const customText = customLines(settings.lines[skin.id + ":" + lang + ":" + displayed]);
    const canSpeak = !sample?.event || !idleActivities.includes(displayed);
    const text = canSpeak && (customText[0] || activeSet?.[lang] || preset2(skin, displayed, lang));
    const effect = fx[displayed] || activeSet?.effect || skin.motion?.effects?.[displayed] || "auto";
    const drawing = !sample?.rest && sample?.key || local || resolvePose(skin, displayed, standard) || displayed;
    const motionSource = local ? "hub.local" : activeSet || candidates.length || animated && !standard && settings.routines && skin.motion?.sequences?.[displayed] ? "bind.sequence" : "bind.auto";
    const effectLabel = !animated || !settings.decorations ? t("hub.disabled") : fx[displayed] ? t("hub.local") + " · " + t("fx." + effect) : !activeSet && candidates.some((g) => g.effect) ? t("hub.bySet") : t("fx." + effect);
    const lineLabel = !behavior(settings, "chatter") ? t("hub.disabled") : customText.length ? t("hub.local") + " · " + text : !activeSet && candidates.some((g) => g[lang]) ? t("hub.bySet") : text;
    return h(
      "details",
      { name: "dp-installed", style: { fontSize: "13px" }, onToggle: (e) => setOpened(e.currentTarget.open) },
      h("summary", {
        "data-action": "preview-toggle",
        "aria-expanded": opened,
        onClick: () => {
          selectPose(pose);
          setOpened(!opened);
        }
      }, t("preview.open")),
      h(
        "div",
        { hidden: !opened },
        profile,
        layerSkin && h(
          "div",
          { className: "dp-actions" },
          h("span", { className: "dp-note" }, t("hub.style")),
          ["quiet", "focused", "playful", "auto"].map((style) => h(
            "button",
            { key: style, type: "button", "data-style": style, onClick: () => applyStyle(style) },
            t(style === "focused" ? "hub.natural" : "profile." + style)
          ))
        )
      ),
      opened && h(
        "div",
        { style: { display: "flex", flexWrap: "wrap", gap: 14, justifyContent: "center", alignItems: "center", padding: "0 0 14px" } },
        h("div", { ref: stage, "data-pet-paused": offscreen ? "true" : void 0 }, picture2(pose, 128)),
        h(
          "div",
          { style: { display: "grid", gap: 8, flex: "1 1 234px", minWidth: 0 } },
          h(
            "div",
            { style: { display: "flex", alignItems: "center", gap: 6 } },
            h("span", { style: { flexShrink: 0 } }, t("bind.event")),
            h("button", { type: "button", style: button2, "aria-label": t("preview.prev"), onClick: () => move(-1) }, "‹"),
            h(
              "select",
              {
                "aria-label": t("bind.event"),
                "data-action": "preview-pose",
                value: pose,
                style: { ...control, flex: 1 },
                onChange: (event) => selectPose(event.target.value)
              },
              poseKeys.map((key5) => h("option", { key: key5, value: key5 }, t("pose." + key5) + (saved[key5] || fx[key5] ? " · " + t("bind.edited") : "")))
            ),
            h("button", { type: "button", style: button2, "aria-label": t("preview.next"), onClick: () => move(1) }, "›")
          ),
          h(
            "div",
            { className: "dp-note", role: "status" },
            h("span", { style: { color: "var(--accent)", marginRight: 8 } }, poseKeys.indexOf(pose) + 1 + " / " + poseKeys.length),
            h("span", { "data-action": "trigger-hint" }, t("trigger." + pose))
          ),
          h(
            "div",
            { style: { display: "grid", gap: 6 } },
            h(
              "div",
              { className: "dp-note dp-effective", "data-action": "effective" },
              h("div", null, t("hub.drawing") + " · " + t(motionSource) + " · " + t("pose." + drawing)),
              layerSkin && h("div", null, t("fx.title") + " · " + effectLabel),
              text && h("div", null, t("lines.title") + " · " + lineLabel)
            ),
            missing && h(
              "div",
              { className: "dp-head", role: "status" },
              h("span", { className: "dp-note" }, t("bind.missing", { pose: t("pose." + saved[pose]) })),
              h("button", { type: "button", "data-action": "forget-pose", onClick: () => assign("") }, t("bind.forget"))
            ),
            !standard && poseKeys.some(defined) && h(
              "label",
              { className: "dp-head" },
              t("bind.show"),
              h(
                "select",
                {
                  style: control,
                  "data-action": "pose-override",
                  value: selected || "",
                  onChange: (e) => assign(e.target.value)
                },
                h("option", { value: "" }, t("bind.auto") + (sequence || groups2.length ? " · " + t("bind.sequence") : !selected && actual && pose !== actual ? " · " + t("pose." + actual) : "")),
                poseKeys.filter(defined).map((k) => h("option", { key: k, value: k }, t("pose." + k)))
              )
            ),
            animated && groups2.length > 0 && h(
              "div",
              null,
              h("span", { className: "dp-note", "data-action": "preview-choices" }, t(idleActivities.includes(pose) ? "hub.idlePreview" : "hub.auto")),
              h("div", { className: "dp-actions" }, groups2.map((group, n) => h("button", {
                type: "button",
                key: n,
                "data-reaction": n,
                "aria-pressed": sample?.bundle === group,
                onClick: () => replay(false, group)
              }, t("hub.route", { n: n + 1 }) + " ×" + group.weight))),
              sample?.bundle?.[services.language()] && h(
                "div",
                { className: "dp-example", "data-action": "reaction-line" },
                t("hub.original") + " · " + sample.bundle[services.language()]
              )
            ),
            !groups2.length && weights.size > 1 && h(
              "div",
              { className: "dp-note", "data-action": "preview-choices" },
              t(weights.size === alternatives.length ? "hub.rotate" : "hub.weighted") + " · " + [...weights].map(([key5, n]) => t("pose." + key5) + (n > 1 ? " ×" + n : "")).join(" / ")
            ),
            selected && h(
              "div",
              { className: "dp-edited", role: "status" },
              t("bind.result", { event: t("pose." + pose), pose: t("pose." + selected) })
            ),
            selected && (skin.motion?.sequences?.[pose] || skin.motion?.reactions?.[pose]) && settings.routines && h("span", { className: "dp-note" }, t("bind.manual")),
            !selected && !undo && h("span", { className: "dp-note" }, t(standard ? "bind.paused" : "bind.autoSave")),
            standard && h("button", { type: "button", onClick: () => pauseActions(false) }, t("bind.resume")),
            undo && h(
              "div",
              { className: "dp-actions", role: "status" },
              h("span", { className: "dp-note" }, t("bind.resetDone")),
              h("button", { type: "button", "data-action": "undo-actions", onClick: undoReset }, t("bind.undo"))
            ),
            !!Object.keys(saved).length && h(
              "div",
              { className: "dp-actions" },
              !!saved[pose] && h("button", { type: "button", "data-action": "reset-one-action", onClick: () => assign("") }, t("bind.resetOne")),
              h("button", { type: "button", "data-action": "reset-actions", onClick: restoreActions }, t("bind.resetAll"))
            )
          ),
          layerSkin && h(
            "label",
            { className: "dp-head" },
            t("fx.title") + " · " + t("pose." + pose),
            h(
              "select",
              { style: control, "data-action": "pose-effect", value: fx[pose] || "", onChange: (e) => setFx(e.target.value) },
              ["", ...petEffects].map((k) => h("option", { key: k, value: k }, k ? t("fx." + k) : t("bind.auto") + " · " + t("fx." + (skin.motion?.effects?.[pose] || "auto"))))
            )
          ),
          !!fx[pose] && h("button", { type: "button", "data-action": "reset-effect", onClick: () => setFx("") }, t("fx.reset")),
          layerSkin && (!animated || !settings.decorations) && h("span", { className: "dp-note" }, t("fx.disabled")),
          clip && h(
            "details",
            { className: "dp-frames" },
            h("summary", { className: "dp-note", style: { cursor: "pointer", display: "list-item" } }, t("bind.frame") + " · " + t("preview.strip", clip)),
            h(
              "label",
              { className: "dp-size" },
              h("span", null, frameIndex === null ? t("preview.strip", clip) : t("preview.frame") + " " + (frameIndex + 1) + "/" + clip.frames),
              h("input", {
                type: "range",
                min: 1,
                max: clip.frames,
                step: 1,
                value: (frameIndex ?? 0) + 1,
                "data-action": "preview-frame",
                "aria-label": t("preview.frame"),
                onChange: (e) => scrub(Number(e.target.value) - 1),
                // A click on the first tick does not fire change when already at 1.
                onClick: (e) => scrub(Number(e.currentTarget.value) - 1),
                onKeyDown: (e) => {
                  if (e.key === "Home") scrub(0);
                }
              })
            )
          ),
          h(
            "div",
            { style: { display: "flex", flexWrap: "wrap", gap: 5 } },
            animated && h("button", { type: "button", "data-action": "preview-sequence", title: t("bind.testing"), onClick: () => replay(false) }, t("preview.try")),
            animated && h("button", { type: "button", "data-action": "preview-tour", onClick: scene >= 0 ? () => selectPose(pose) : tour }, t(scene >= 0 ? "hub.endTour" : "hub.tour")),
            animated && pose === "petted" && sequence?.repeat?.length > 0 && h("button", { type: "button", "data-action": "preview-repeat", onClick: () => replay(true) }, t("preview.again")),
            (animated || frame) && !sample?.rest && h("button", {
              type: "button",
              style: button2,
              "data-action": "preview-pause",
              "aria-pressed": paused,
              onClick: () => {
                setFrame(null);
                setPaused(!paused);
              }
            }, t(paused ? "preview.play" : "preview.pause")),
            h("button", {
              type: "button",
              style: button2,
              "data-action": "preview-all",
              "aria-expanded": compare,
              onClick: () => setCompare(!compare)
            }, t("preview.all"))
          ),
          scene >= 0 && h(
            "div",
            { className: "dp-tour", "data-action": "tour-progress" },
            h("button", { type: "button", "data-action": "tour-prev", disabled: scene === 0, "aria-label": t("preview.prev"), onClick: () => jumpTo(scene - 1) }, "‹"),
            h(
              "div",
              null,
              h("span", null, scene + 1 + " / " + tourEvents.length + " · " + t("pose." + sample.event)),
              h("progress", { max: tourEvents.length, value: scene + 1, "aria-label": t("hub.tour") })
            ),
            h("button", { type: "button", "data-action": "tour-next", disabled: scene === tourEvents.length - 1, "aria-label": t("preview.next"), onClick: () => jumpTo(scene + 1) }, "›"),
            h("button", { type: "button", "data-action": "tour-edit", onClick: () => selectPose(sample.event) }, t("hub.editScene"))
          ),
          (layerSkin || !!custom) && h(
            "details",
            { className: "dp-action-options" },
            h("summary", null, layerSkin ? t("bind.advancedTitle") : t("bind.advanced")),
            h(
              "div",
              { style: { display: "grid", gap: 8, paddingBlock: 8 } },
              layerSkin && slider("seat", 50, 100, 1, 1),
              layerSkin && slider("sway", 0, 2, 0.05, 100),
              settings.movement[skin.id] && h("button", { type: "button", onClick: () => setMovement() }, t("motion.reset")),
              !!custom && h(
                "label",
                { className: "dp-toggle" },
                t("bind.useDefault"),
                h("input", {
                  type: "checkbox",
                  role: "switch",
                  "data-action": "default-actions",
                  checked: standard,
                  onChange: (e) => pauseActions(e.target.checked)
                })
              )
            )
          ),
          sample && scene < 0 && h("span", { className: "dp-note" }, t("pose." + (sample.rest ? "idle-calm" : sample.event || sample.key || actual || pose))),
          layerSkin && !selected && !sequence && !defined(pose) && actual !== skin.motion?.bindings?.[pose] && h("span", null, t("preview.fallback") + " " + fallbackName(pose))
        ),
        compare && h(
          "div",
          { style: { flexBasis: "100%" } },
          h("div", { style: { marginBottom: 8 } }, t("preview.coverage", { n: count, total: poseKeys.length })),
          count < poseKeys.length && h("p", { className: "dp-note" }, poseKeys.filter((key5) => !defined(key5)).map((key5) => t("pose." + key5) + " → " + t("pose." + (localPose(settings, skin, key5) || resolvePose(skin, key5, standard)))).join(" · ")),
          h(
            "div",
            { style: { display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(103px,1fr))", gap: 6 } },
            poseKeys.map((key5) => {
              const assigned = localPose(settings, skin, key5) || !standard && skin.motion?.bindings?.[key5];
              const body = skin.poses?.[key5]?.body;
              const shared = body && poseKeys.find((other) => skin.poses?.[other]?.body === body);
              return h(
                "button",
                {
                  key: key5,
                  type: "button",
                  "data-compare": key5,
                  "aria-pressed": pose === key5,
                  title: t("trigger." + key5),
                  onClick: () => selectPose(key5),
                  style: {
                    ...button2,
                    padding: 4,
                    display: "flex",
                    alignItems: "center",
                    flexDirection: "column",
                    boxShadow: pose === key5 ? "0 0 0 2px var(--dsw-alias-brand-primary, #4d6bfe)" : void 0
                  }
                },
                picture2(key5, 88),
                t("pose." + key5),
                assigned && defined(assigned) ? h("small", null, t("bind.show") + " · " + t("pose." + assigned)) : !defined(key5) ? h("small", null, t("preview.fallback") + " " + fallbackName(key5)) : shared && shared !== key5 ? h("small", null, t("preview.reuseFrom", { name: t("pose." + shared) })) : null
              );
            })
          )
        )
      )
    );
  }

  // src/client/settings.js
  var STACK = { display: "flex", flexDirection: "column", gap: "12px" };
  var ROW = { display: "flex", alignItems: "center", gap: "10px" };
  var PRIMARY = { color: "var(--dsw-alias-label-primary)" };
  var SECONDARY = {
    color: "var(--dsw-alias-label-secondary)",
    display: "block",
    fontSize: "12px",
    lineHeight: "1.5"
  };
  var NUM_INPUT = {
    width: "56px",
    padding: "3px 6px",
    fontSize: "12px",
    borderRadius: "6px",
    border: "1px solid var(--dsw-alias-border-l1)",
    background: "var(--dsw-alias-bg-layer-2)",
    color: "var(--dsw-alias-label-primary)"
  };
  var SKIN_THUMB = {
    width: "100%",
    height: "88px",
    borderRadius: "8px",
    objectFit: "contain",
    imageRendering: "auto"
  };
  var icons = {
    refresh: "M20 11a8 8 0 1 0-2 6 M20 4v7h-7",
    skin: "M4 5h16v14H4z M4 16l5-5 4 4 3-3 4 4 M15 9h.1",
    display: "M3 7h4m4 0h10M3 17h10m4 0h4 M7 5h4v4H7z M13 15h4v4h-4z",
    behavior: "M12 21C8 18 3 14 3 9a5 5 0 0 1 9-3 5 5 0 0 1 9 3c0 5-5 9-9 12z",
    placement: "M12 2v4m0 12v4M2 12h4m12 0h4 M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0 M14 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0",
    tools: "M5 8a8 8 0 1 1-1 8 M5 3v5h5 M12 8v4l3 2",
    motion: "M12 3l2.1 6.9L21 12l-6.9 2.1L12 21l-2.1-6.9L3 12l6.9-2.1z M19 2v5 M16.5 4.5h5",
    notifications: "M5 11a7 7 0 0 1 14 0l2 6H3z M10 20q2 2 4 0 M12 2v2"
  };
  function glyph(icon2) {
    return h(
      "svg",
      {
        width: 17,
        height: 17,
        viewBox: "0 0 24 24",
        fill: "none",
        stroke: "currentColor",
        strokeWidth: 1.8,
        strokeLinecap: "round",
        strokeLinejoin: "round",
        "aria-hidden": true
      },
      h("path", { d: icons[icon2] })
    );
  }
  function heading(icon2, label2) {
    return h("span", { className: "dp-heading" }, glyph(icon2), label2);
  }
  function skinText(value) {
    if (!value) return "";
    if (typeof value === "string") return value;
    if (typeof value !== "object") return "";
    var lang = services.language?.() || "en";
    var text = value[lang] || value.en || value.zh;
    return typeof text === "string" ? text : "";
  }
  function SkinPreview(props) {
    var failed = React.useState(false);
    if (props.kind === "slime") return h(PetArt, { level: "calm", size: 88, preview: true });
    if (!props.src || failed[0]) {
      return h("span", { style: { ...SECONDARY, display: "grid", placeItems: "center", minHeight: 88, textAlign: "center" } }, props.unavailable);
    }
    return h("img", {
      loading: "lazy",
      decoding: "async",
      src: props.src,
      alt: "",
      style: SKIN_THUMB,
      draggable: false,
      onError: function() {
        failed[1](true);
      }
    });
  }
  function LocalPreferences({ id, name, t, busy, onReset }) {
    const [state, setState] = React.useState("");
    const waiting = state === "local.wait";
    async function confirm() {
      if (waiting || busy) return;
      setState("local.wait");
      try {
        const saved = await resetPet(id, t);
        onReset();
        setState(saved ? "local.done" : "local.failed");
      } catch {
        setState("local.failed");
      }
    }
    return h(
      "div",
      { className: "dp-local" },
      state === "confirm" || waiting ? h(
        "div",
        null,
        h("strong", null, t("local.ask", { name })),
        h("div", { className: "dp-note" }, t("local.scope")),
        h(
          "div",
          { className: "dp-actions" },
          h("button", { type: "button", "data-action": "cancel-reset-pet", disabled: waiting, onClick: () => setState("") }, t("skin.cancel")),
          h("button", { type: "button", "data-action": "confirm-reset-pet", disabled: waiting || busy, onClick: confirm }, t(waiting ? state : "local.confirm"))
        )
      ) : h(
        "div",
        { className: "dp-head" },
        h("span", { className: "dp-note", role: "status" }, t(state || "local.hint")),
        h("button", { type: "button", "data-action": "reset-pet", disabled: busy, onClick: () => setState("confirm") }, t("local.reset"))
      )
    );
  }
  function SkinPicker(props) {
    var t = props.t;
    var snapshot = useSkins();
    var tab = props.tab;
    const inSkins = tab[0] !== "preferences";
    var notice = React.useState("");
    const [creation, setCreation] = React.useState(null);
    const feedbackNode = React.useRef(null);
    React.useEffect(() => {
      if (notice[0]) feedbackNode.current?.scrollIntoView?.({ block: "nearest" });
    }, [notice[0]]);
    const lastSection = React.useRef("installed");
    var refresh = React.useState(0);
    var installed = snapshot.list || BUILTIN_SKINS;
    var catalog = snapshot.catalog || [];
    const [resetVersion, setResetVersion] = React.useState(0);
    const [clearPersonal, setClearPersonal] = React.useState(false);
    const [removing, setRemoving] = React.useState(null);
    const [query, setQuery] = React.useState("");
    const [filter, setFilter] = React.useState("all");
    const { settings, rigStatus } = useSnapshot(["settings", "rigStatus", "pauseUntil"]);
    const favorites2 = settings.favorites;
    const [category, setCategory] = React.useState("category");
    const [author, setAuthor] = React.useState("");
    const [roll, setRoll] = React.useState(false);
    const [sheet, setSheet] = React.useState("");
    const [sheetError, setSheetError] = React.useState(false);
    const [tag, setTag] = React.useState("");
    const [order2, setOrder] = React.useState("featured");
    const [search, setSearch] = React.useState("");
    const [compact, setCompact] = React.useState(false);
    const [sort, setSort] = React.useState("default");
    const tags = [...new Set(catalog.flatMap((item) => item.tags || []))];
    React.useEffect(() => {
      if (tag && !catalog.some((item) => item.tags?.includes(tag))) setTag("");
    }, [tag, catalog]);
    const byId = new Map(installed.map((skin) => [skin.id, skin]));
    const updates2 = catalog.filter((item) => item.update && byId.has(item.id));
    const visible = catalog.filter((item) => {
      if (author && item.github !== author) return false;
      if (filter === "updates" && !(item.update && byId.has(item.id))) return false;
      if (filter === "available" && byId.has(item.id)) return false;
      if (filter === "favorites" && !favorites2.includes(item.id)) return false;
      if (category !== "category" && category !== item.category) return false;
      if (tag && !item.tags?.includes(tag)) return false;
      const names = [item.id, item.author, item.github, ...item.tags || [], skinText(item.name), item.name?.zh, item.name?.en];
      return names.join(" ").toLowerCase().includes(query.trim().toLowerCase());
    });
    if (order2 === "newest") visible.sort((a, b) => (b.updated || 0) - (a.updated || 0));
    if (order2 === "byName") visible.sort((a, b) => skinText(a.name).localeCompare(skinText(b.name), services.language()));
    var busy = !!snapshot.busy || snapshot.refreshing;
    var nameStyle = { fontSize: "12px", textAlign: "center", overflowWrap: "anywhere" };
    const filtered = query || author || tag || category !== "category" || filter !== "all" || order2 !== "featured";
    function resetStore(next = "all") {
      setQuery("");
      setAuthor("");
      setFilter(next);
      setTag("");
      setCategory("category");
      setOrder("featured");
      setSheet("");
      setRoll(false);
    }
    function openMaker(advanced) {
      show("import", false);
      setCreation({ advanced });
    }
    function show(section, force) {
      if (section !== "import") setCreation(null);
      if (!force && section === tab[0]) return;
      if (section === "installed" && !force) setSearch("");
      if (section === "preferences" && tab[0] !== "preferences") lastSection.current = tab[0];
      setSheet("");
      setRoll(false);
      setSheetError(false);
      notice[1]("");
      setRemoving(null);
      tab[1](section);
      refresh[1](refresh[0] + 1);
      if (section === "store" || section === "mine") loadSkins(force ? "?refresh=1" : "?store=1");
      else if (section === "installed" && force) loadSkins("?refresh=1");
    }
    function run(promise, okKey, selectInstalled) {
      notice[1]("");
      promise.then(function(result) {
        if (selectInstalled) {
          setCreation(null);
          setSearch("");
          tab[1]("installed");
        }
        notice[1](okKey === "skin.imported" && result ? { imported: result } : t(okKey));
      }).catch(function(error) {
        var message = String(error.message || error);
        notice[1](message === "Cancelled" ? t("v.cancelled") : t("skin.error") + " · " + importError(message, t));
      });
    }
    function preview(skin, src) {
      return h(SkinPreview, {
        key: skin.id + ":" + src + ":" + refresh[0],
        kind: skin.kind,
        src,
        unavailable: t("skin.noPreview")
      });
    }
    function action(label2, key5, onClick, id) {
      return h("button", {
        type: "button",
        "data-action": key5,
        "data-skin": id,
        disabled: !!busy,
        onClick,
        title: key5 === "reinstall" ? t("skin.redownloadHint") : void 0
      }, label2);
    }
    function feedback() {
      const result = notice[0];
      if (!result) return null;
      const id = result.imported;
      if (!id) return h("div", { ref: feedbackNode, className: "dp-feedback", role: "status" }, result);
      const item = byId.get(id);
      if (!item) return h("div", { role: "status", ref: feedbackNode, className: "dp-feedback" }, t("ui.refreshImport", { id }));
      const name = skinText(item.name) || id;
      return h(
        "div",
        { ref: feedbackNode, className: "dp-feedback dp-head", role: "status" },
        h("span", null, t(props.current === id ? "skin.enabled" : "skin.justImported", { name })),
        props.current !== id && action(t("skin.activate"), "activate-import", () => {
          setRemoving(null);
          writeSettings({ skin: normalizeSkin(id) });
        }, id)
      );
    }
    React.useEffect(() => {
      setSearch("");
    }, [props.current]);
    const removeTrigger = React.useRef(null);
    React.useEffect(() => {
      if (removing && removing !== byId.get(props.current)) setRemoving(null);
    }, [props.current, installed, removing]);
    function cancelRemoval() {
      setRemoving(null);
      removeTrigger.current?.focus?.();
    }
    function removalPanel(skin) {
      const name = skinText(skin.name) || skin.id;
      const question = t("skin.removePrompt", { name });
      return h(
        "div",
        {
          className: "dp-confirm",
          role: "group",
          "aria-label": question,
          onKeyDown: (event) => {
            if (event.key === "Escape") {
              event.stopPropagation();
              cancelRemoval();
            }
          }
        },
        h(
          "div",
          { className: "dp-head" },
          h("strong", null, question),
          h("span", { className: "dp-status" }, skin.id + (skin.version ? " · v" + skin.version : ""))
        ),
        h("span", { className: "dp-note" }, t("chat.retain") + (skin.backupVersion ? " " + t("v.eraseBackup") : "")),
        h(
          "div",
          { className: "dp-actions" },
          h("label", { className: "dp-toggle" }, h("input", {
            type: "checkbox",
            role: "switch",
            checked: clearPersonal,
            "data-action": "clear-personal",
            onChange: (e) => setClearPersonal(e.target.checked)
          }), t("chat.clear")),
          h("button", { type: "button", autoFocus: true, "data-action": "cancel-remove", onClick: cancelRemoval }, t("skin.cancel")),
          action(t("skin.confirmRemove"), "confirm-remove", () => {
            if (store.get().settings.skin !== skin.id || busy || skinMeta(skin.id) !== skin) return;
            setRemoving(null);
            run(deletePet(skin.id, clearPersonal, removeSkin), "skin.removed");
          }, skin.id)
        )
      );
    }
    function installedPanel() {
      const skin = byId.get(props.current);
      const update = updates2.find((item) => item.id === props.current);
      const family = skin?.builtin && variants.includes(skin.id);
      const art = appearance(skin, settings, installed);
      const profiles2 = variants.filter((id) => byId.get(id)?.builtin);
      const choices = profileList(installed);
      const many = choices.length > 4;
      const shown = many ? choices.filter((item) => [item.id, item.name?.zh, item.name?.en, skinText(item.name)].join(" ").toLowerCase().includes(search.trim().toLowerCase())) : choices;
      if (many && sort === "name") shown.sort((a, b) => skinText(a.name).localeCompare(skinText(b.name)));
      if (many && sort === "active") shown.sort((a, b) => Number(b.id === props.current) - Number(a.id === props.current));
      const local = skin?.builtin === false && !skin.fromStore && !skin.needsRepair;
      return h(
        "div",
        { style: STACK },
        h(
          "div",
          { className: "dp-head dp-start" },
          h("span", { className: "dp-note" }, t("skin.activeHelp")),
          action("+ " + t("maker.title"), "start-making", () => openMaker(false))
        ),
        many && h(
          "div",
          { className: "dp-search" },
          h("input", { type: "search", value: search, "aria-label": t("hub.search"), placeholder: t("hub.search"), onChange: (e) => {
            setSearch(e.target.value);
            setRemoving(null);
          } }),
          selector(t("skin.order"), ["default", "active", "name"], sort, setSort, (key5) => t("hub." + key5), "local-order"),
          h("button", { type: "button", "aria-pressed": compact, onClick: () => setCompact(!compact) }, t("hub.compact"))
        ),
        !shown.length && h("span", { className: "dp-note" }, t("skin.empty")),
        h("div", { className: "dp-cards" + (many && compact ? " dp-compact" : "") }, shown.map(function(skin2) {
          const active = skin2.id === props.current;
          const removable = active && skin2.builtin === false;
          const name = skin2.builtin && variants.includes(skin2.id) ? "DeepSeek" : skinText(skin2.name) || skin2.id;
          const version = !skin2.builtin && skin2.version ? " · v" + skin2.version : "";
          const question = t("skin.removePrompt", { name }) + (skin2.backupVersion ? " " + t("v.eraseBackup") : "");
          const status2 = skin2.needsRepair ? "skin.damaged" : active ? "skin.active" : skin2.builtin ? "skin.builtin" : skin2.fromStore ? "skin.downloadedLabel" : "skin.local";
          return h(
            "div",
            { key: skin2.id, className: "dp-choice" },
            h(
              "button",
              {
                type: "button",
                "data-skin": skin2.id,
                "data-skin-active": active ? "true" : "false",
                "aria-pressed": active,
                title: skinText(appearance(skin2, settings, installed).description),
                className: "dp-card",
                onClick: () => {
                  setRemoving(null);
                  notice[1]("");
                  writeSettings({ skin: normalizeSkin(skin2.id) });
                }
              },
              preview(skin2, appearance(skin2, settings, installed).thumbUrl),
              h("span", { style: nameStyle }, name.length > 12 && name.includes("(") ? [name.slice(0, name.indexOf("(")), h("wbr", { key: "break" }), name.slice(name.indexOf("("))] : name),
              h("span", { className: "dp-status" }, t(status2) + version)
            ),
            removable && h("button", {
              type: "button",
              className: "dp-trash",
              "data-action": "remove-skin",
              "data-skin": skin2.id,
              ref: removeTrigger,
              title: question,
              "aria-label": question,
              "aria-expanded": removing === skin2,
              disabled: busy,
              onClick: () => {
                setClearPersonal(false);
                setRemoving(skin2);
              }
            }, h(
              "svg",
              {
                width: 15,
                height: 15,
                viewBox: "0 0 24 24",
                fill: "none",
                stroke: "currentColor",
                strokeWidth: 1.8,
                strokeLinecap: "round",
                strokeLinejoin: "round",
                "aria-hidden": true
              },
              h("path", { d: "M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7" })
            ))
          );
        })),
        skin && removing === skin && !skin.builtin && removalPanel(skin),
        skin && h(
          "section",
          { className: "dp-detail dp-current", key: "detail-" + skin.id },
          h(
            "div",
            { className: "dp-identity" },
            h(
              "div",
              { className: "dp-head" },
              h(
                "div",
                { className: "dp-name" },
                h("strong", null, family ? "DeepSeek" : skinText(skin.name) || skin.id),
                skin.version && h("span", { className: "dp-version" }, "v" + skin.version)
              ),
              update && action(t(update.repair ? "skin.reviewRepair" : "skin.reviewUpdate"), "review-update", () => {
                resetStore("updates");
                setQuery(skin.id);
                show("store", false);
              }),
              skin.github && link("https://github.com/" + skin.github, t("skin.author", { author: skin.author || skin.github }))
            ),
            family && h(
              "div",
              { style: STACK },
              h(
                "label",
                { className: "dp-head" },
                t("rig.look"),
                selector(t("rig.look"), profiles2, art.id, (id) => writeSettings({ appearances: { ...settings.appearances, [skin.id]: id } }), (id) => t("rig." + id), "appearance")
              ),
              h("span", { className: "dp-note" }, t("rig.shared"))
            ),
            family && art.id === "deepseek-live2d" && art.rig && !art.rig.recorded && h("label", { className: "dp-head" }, t("rig.force"), h("input", {
              type: "checkbox",
              "data-action": "recorded-only",
              checked: settings.recordedOnly,
              onChange: (e) => writeSettings({ recordedOnly: e.target.checked })
            })),
            art.rig && h(
              "label",
              { className: "dp-head" },
              t("rig.quality"),
              selector(t("rig.quality"), ["eco", "balanced", "high"], settings.rigQuality, (rigQuality) => writeSettings({ rigQuality }), (id) => t("rig." + id), "rig-quality")
            ),
            art.rig && rigStatus?.id === art.id && h(
              "span",
              { className: "dp-note", role: "status" },
              [t("rig." + rigStatus.mode), rigStatus.reason && t("rig." + rigStatus.reason)].filter(Boolean).join(" · "),
              rigStatus.mode === "recorded" && !art.rig.sheets?.hd?.length && h("div", null, t("rig.recordedSize")),
              ["sheet", "context", "fallback"].includes(rigStatus.reason) && h("button", {
                type: "button",
                "data-action": "rig-retry",
                onClick: () => store.put({ rigRetry: (store.get().rigRetry || 0) + 1 })
              }, t("rig.retry"))
            ),
            !family && skin.description && h("span", { className: "dp-note" }, skinText(skin.description)),
            h(
              "div",
              { className: "dp-note", "data-action": "skin-overview" },
              t("profile." + (Object.hasOwn(settings.personalities, skin.id) ? settings.personalities[skin.id] : skinProfile(skin))) + " · " + (family && art.rig ? t("rig.info", { n: new Set(Object.values(art.rig.clips)).size }) : skin.kind === "slime" ? t("skin.slime") : t(Object.keys(settings.poseOverrides[skin.id] || {}).length || Object.keys(settings.effectOverrides[skin.id] || {}).length ? "pet.stats" : "pet.baseStats", {
                n: poseKeys.filter((key5) => skin.poses?.[key5]?.body).length,
                total: poseKeys.length,
                clips: Object.keys(skin.motion?.strips || {}).length,
                custom: Object.keys(settings.poseOverrides[skin.id] || {}).length + Object.keys(settings.effectOverrides[skin.id] || {}).length
              }))
            ),
            skin.minPluginVersion && h("span", { className: "dp-note" }, t("meta.title") + " ≥ " + skin.minPluginVersion)
          ),
          h(PetChat, { key: "chat-" + skin.id, skin: skin.id, t, resetVersion }),
          h(ModeSettings, { key: "mode-" + skin.id + "-" + resetVersion, skin: skin.id, settings, t }),
          h(VoiceSetup, { key: "voice-" + skin.id, skin: skin.id, t, disabled: busy, preferences: true }),
          h(PosePreview, {
            key: "preview-" + props.current + resetVersion,
            current: props.current,
            t,
            skins: installed.map((skin2) => ({ ...skin2, label: skinText(skin2.name) })),
            profile: h(
              "label",
              { className: "dp-head dp-profile" },
              h("span", { className: "dp-caption" }, t("profile.title")),
              h("select", {
                "data-action": "personality",
                style: { ...NUM_INPUT, width: "auto", minHeight: 30 },
                value: Object.hasOwn(settings.personalities, skin.id) ? settings.personalities[skin.id] : "auto",
                onChange: (event) => {
                  const personalities = { ...settings.personalities };
                  if (event.target.value === "auto") delete personalities[skin.id];
                  else personalities[skin.id] = event.target.value;
                  writeSettings({ personalities });
                }
              }, ["auto", "playful", "focused", "quiet"].map((value) => h("option", { key: value, value }, t("profile." + value) + (value === "auto" ? " · " + t("profile." + skinProfile(skin)) : "")))),
              h(
                "span",
                { className: "dp-note", style: { width: "100%" } },
                t("profile.hint", { range: idleRange(skin) })
              )
            )
          }),
          h(LineEditor, { key: "lines-" + skin.id + "-" + resetVersion, skin, name: skinText(skin.name) || skin.id, settings, t, tools: props.tools }),
          h(LocalPreferences, { key: "local-" + skin.id, id: skin.id, name: skinText(skin.name) || skin.id, t, busy, onReset: () => setResetVersion((n) => n + 1) }),
          h(Manager, { key: "manage-" + skin.id, skin, t, busy, run, catalog }),
          local && h(PersonalExport, { key: "export-" + skin.id, skin, t, settings }),
          local && h(
            "details",
            { name: "dp-installed", key: "submit-" + skin.id },
            h("summary", null, t("sub.open") + " · " + skinText(skin.name)),
            h(Submission, { skin, preview: skin.thumbUrl, t, catalog, account: settings.contributor })
          )
        )
      );
    }
    function storeCard(item) {
      const id = item.id;
      const existing = byId.get(id);
      const updating = existing && item.update;
      const favorite = favorites2.includes(id);
      const expanded = sheet === id;
      const version = item.version && (updating && existing.version && !item.repair ? "v" + existing.version + " → v" + item.version : "v" + item.version);
      const canReinstall = existing?.fromStore && !updating && !item.incompatible && item.version === existing.version;
      const status2 = item.incompatible ? "v.incompatible" : existing && !updating ? !existing.fromStore ? "skin.idConflict" : existing.version === item.version ? "skin.current" : "skin.installed" : null;
      const downloadLabel = snapshot.busy === id ? "skin.downloading" : !updating ? "skin.download" : item.repair ? "skin.repair" : "skin.update";
      const resource = "caticat/dsh-desk-pet-skins/main/previews/" + id;
      return h(
        "div",
        { key: id, className: "dp-listing", "data-catalog-skin": id },
        h("div", { className: "dp-cover" }, preview(item, mountPath(item.preview))),
        h(
          "div",
          { className: "dp-description" },
          h(
            "div",
            { className: "dp-name" },
            h("strong", null, skinText(item.name) || id),
            version && h("span", { className: "dp-version" }, version)
          ),
          item.github && h(
            "button",
            { type: "button", "data-action": "view-author", onClick: () => {
              resetStore();
              setAuthor(item.github);
            } },
            t("skin.author", { author: item.author || item.github })
          ),
          h("span", { className: "dp-note" }, skinText(item.description))
        ),
        h("button", {
          type: "button",
          className: "dp-fav",
          "data-action": "favorite",
          "aria-label": t("skin.favorite") + " · " + skinText(item.name),
          "aria-pressed": favorite,
          onClick: () => writeSettings({ favorites: favorite ? favorites2.filter((key5) => key5 !== id) : [...favorites2, id] })
        }, favorite ? "★" : "☆"),
        h(
          "div",
          { className: "dp-listing-actions" },
          h("button", {
            type: "button",
            "data-action": "view-sheet",
            "aria-expanded": expanded,
            onClick: () => {
              setSheetError(false);
              setRoll(false);
              setSheet(expanded ? "" : id);
            }
          }, t(expanded ? "preview.close" : "preview.all")),
          existing?.fromStore && !existing.needsRepair && !updating && !item.incompatible && existing.id !== props.current && action(t("skin.activate"), "activate-store", () => {
            writeSettings({ skin: normalizeSkin(id) });
            show("installed", false);
          }, id),
          status2 ? h("span", { className: "dp-note" }, t(status2 === "skin.current" && props.current === id ? "skin.active" : status2)) : action(t(downloadLabel), "download-skin", () => run(downloadSkin(id, !existing), "skin.downloaded", !existing), id)
        ),
        h(
          "details",
          { className: "dp-store-info", name: "dp-catalog" },
          h("summary", null, t(updating ? "hub.changes" : "skin.more")),
          updating && !item.changelog && h("p", { className: "dp-note" }, t("hub.noNotes")),
          item.changelog && h("p", { className: "dp-note" }, item.changelog),
          updating && h("p", { className: "dp-note" }, t("hub.diff", { before: Object.keys(existing.poses || {}).length, after: item.poseCount ?? "?", old: Object.keys(existing.motion?.strips || {}).length, next: item.stripCount ?? "?" })),
          item.minPluginVersion && h("span", { className: "dp-note" }, t("meta.title") + " ≥ v" + item.minPluginVersion),
          !!item.poseCount && h("span", { className: "dp-note" }, t("skin.count", item)),
          !!Object.keys(item.fallbacks || {}).length && h(
            "span",
            { className: "dp-note" },
            Object.entries(item.fallbacks).map(([from, to]) => t("pose." + from) + " → " + t("pose." + to)).join(" · ")
          ),
          item.tags?.length > 0 && h("span", { className: "dp-tags" }, item.tags.map((tag2) => "#" + tag2).join(" ")),
          item.license && link("https://github.com/caticat/dsh-desk-pet-skins/tree/" + (item.revision || "main") + "/" + id, item.license),
          canReinstall && action(t("v.reinstall"), "reinstall", () => run(downloadSkin(id, false), "v.done"), id)
        ),
        expanded && h(
          "section",
          { className: "dp-sheet" },
          h(
            "div",
            { className: "dp-head" },
            link("https://github.com/caticat/dsh-desk-pet-skins/blob/main/previews/" + id + "-16.png", t("skin.sheet")),
            item.animatedPreview && h("button", { type: "button", onClick: () => {
              setSheetError(false);
              setRoll(!roll);
            } }, t(roll ? "preview.pause" : "preview.play"))
          ),
          sheetError ? h(
            "div",
            { className: "dp-head", role: "status" },
            t("skin.reloadFail"),
            action(t("v.retry"), "retry-sheet", () => {
              setRoll(false);
              setSheetError(false);
            })
          ) : h("img", {
            key: id + roll,
            onError: () => setSheetError(true),
            alt: t("preview.all"),
            referrerPolicy: "no-referrer",
            src: "https://raw.githubusercontent.com/" + resource + (roll ? "-poses.gif" : "-16.png")
          })
        )
      );
    }
    function storePanel() {
      const retry = snapshot.retry;
      const activate = retry?.activate && retry.previous === props.current && !byId.has(retry.id);
      const empty = query.trim() || author || tag || category !== "category" ? "skin.empty" : filter === "updates" ? "skin.noUpdates" : filter === "favorites" ? "skin.noFavorites" : filter === "available" ? "skin.allInstalled" : "skin.empty";
      return h(
        "div",
        { style: STACK },
        updates2.length > 0 && h("button", { type: "button", "data-action": "store-updates", disabled: busy, onClick: () => resetStore("updates") }, t("skin.updates") + " · " + updates2.length),
        snapshot.job && h(
          "div",
          { className: "dp-head" },
          h("progress", { value: snapshot.progress?.done, max: snapshot.progress?.total || 1 }),
          snapshot.progress && snapshot.progress.done + " / " + snapshot.progress.total,
          h("button", { type: "button", disabled: snapshot.progress?.committing, onClick: () => window.fetch(snapshot.job, { method: "POST" }).catch(() => {
          }) }, t("sub.cancel"))
        ),
        retry && catalog.some((item) => item.id === retry.id && !item.incompatible && (!byId.has(item.id) || byId.get(item.id).fromStore)) && action(t("v.retry") + " · " + retry.id, "retry-download", () => run(downloadSkin(retry.id, activate), "skin.downloaded", activate)),
        author && link("https://github.com/" + author, "@" + author),
        h(
          "div",
          { className: "dp-search" },
          h("input", {
            type: "search",
            placeholder: t("skin.search"),
            "aria-label": t("skin.search"),
            "data-action": "store-search",
            value: query,
            style: { ...NUM_INPUT, width: "auto", minWidth: 100, flex: "1 1 175px" },
            onChange: (event) => setQuery(event.target.value)
          }),
          h(
            "select",
            {
              "aria-label": t("skin.filter"),
              "data-action": "store-filter",
              value: filter,
              style: { ...NUM_INPUT, width: "auto" },
              onChange: (event) => setFilter(event.target.value)
            },
            ["all", "available", "updates", "favorites"].map((key5) => h(
              "option",
              { key: key5, value: key5 },
              t("skin." + key5) + (key5 === "updates" ? " (" + updates2.length + ")" : "")
            ))
          )
        ),
        h("details", { className: "dp-community dp-filters", name: "dp-catalog" }, h("summary", null, t("skin.advanced") + (tag || category !== "category" || order2 !== "featured" ? " •" : "")), h(
          "div",
          { className: "dp-actions" },
          selector(t("skin.category"), ["category", ...categories], category, setCategory, (k) => t("skin." + k), "store-category"),
          selector(t("skin.filterTag"), ["", ...tags], tag, setTag, (k) => k || t("skin.filterTag"), "store-tag"),
          selector(t("skin.order"), ["featured", "byName", "newest"], order2, setOrder, (k) => t("skin." + k), "store-order")
        )),
        !visible.length && !busy && !snapshot.error && !(snapshot.offline && !catalog.length) ? h(
          "div",
          { className: "dp-empty", role: "status", "data-empty": empty },
          glyph("skin"),
          h("span", null, t(empty)),
          !!filtered && action(t("skin.reset"), "store-reset", () => resetStore())
        ) : !!filtered && h(
          "div",
          { className: "dp-head" },
          h("span", { className: "dp-note", role: "status" }, t("skin.matches", { count: visible.length })),
          action(t("skin.reset"), "store-reset", () => resetStore())
        ),
        visible.map(storeCard),
        h(
          "div",
          { className: "dp-panel" },
          h("p", { className: "dp-note" }, t("skin.refreshHint")),
          props.toggle("updateAlerts")
        )
      );
    }
    function importPanel() {
      function picker(kind) {
        var input = {
          type: "file",
          style: { display: "none" },
          onChange: function(event) {
            var files = Array.from(event.target.files || []);
            event.target.value = "";
            if (files.length) run(importSkin(files, kind), "skin.imported", true);
          }
        };
        if (kind === "folder") input.ref = function(node) {
          if (node) node.webkitdirectory = true;
        };
        else input.accept = kind === "image" ? ".png,.webp,.gif" : ".zip,application/zip";
        return h(
          "span",
          null,
          h("input", input),
          action(
            t("skin." + kind),
            "import-" + kind,
            function(event) {
              event.currentTarget.previousElementSibling.click();
            }
          )
        );
      }
      function guide(keys) {
        return h(
          "div",
          { style: { display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(145px,1fr))", gap: "4px" } },
          keys.map(function(key5) {
            return h("span", { key: key5 }, t("pose." + key5), " ", h("code", null, key5));
          })
        );
      }
      return h(
        "div",
        { style: STACK },
        h(
          "details",
          { className: "dp-maker", name: "dp-import", open: true },
          h("summary", null, t("import.existing")),
          h(
            "div",
            { style: { ...STACK, marginTop: 12 } },
            h("div", { className: "dp-single" }, picker("image"), h("span", { style: SECONDARY }, t("skin.single"))),
            h("div", { style: PRIMARY }, t("skin.pack")),
            h("div", { style: SECONDARY }, t("skin.importHint")),
            h(
              "div",
              { style: Object.assign({}, ROW, { flexWrap: "wrap" }) },
              picker("folder"),
              picker("zip"),
              h("a", { href: routeBase() + "/skins/template.zip", download: "my-pet.zip", style: { fontSize: "12px" } }, t("skin.template"))
            ),
            h(
              "details",
              { style: SECONDARY },
              h("summary", { style: { cursor: "pointer" } }, t("skin.guide")),
              h(
                "div",
                { style: Object.assign({}, STACK, { padding: "8px 0", lineHeight: 1.6 }) },
                t("skin.steps"),
                h("strong", null, t("skin.required")),
                guide(required),
                h("strong", null, t("skin.optional")),
                guide(optionalPoses),
                h("code", { style: { overflowWrap: "anywhere" } }, '"reading": { "body": "reading.png" }')
              )
            ),
            h("span", { style: SECONDARY }, t("skin.limits"))
          )
        ),
        h(SkinMaker, { t, creation, catalog, installed, busy, install: (zip2) => run(importSkin([zip2], "zip"), "skin.imported", true) }),
        snapshot.busy ? h("span", { style: SECONDARY }, t("skin.importing")) : null
      );
    }
    return h(
      "div",
      { style: STACK },
      h(SettingsSearch, { t, show, openMaker, busy: !!snapshot.busy }),
      h(
        "div",
        { className: "dp-tabs", role: "group", "aria-label": t("skin.label") },
        h("button", {
          type: "button",
          "aria-pressed": inSkins,
          "data-action": "tab-skins",
          disabled: !!snapshot.busy,
          onClick: () => {
            if (!inSkins) show(lastSection.current, false);
          }
        }, glyph("skin"), t("skin.center")),
        h("button", {
          type: "button",
          "aria-pressed": !inSkins,
          "data-action": "tab-preferences",
          disabled: !!snapshot.busy,
          onClick: () => show("preferences", false)
        }, glyph("display"), t("skin.preferences"))
      ),
      inSkins && h(
        "div",
        { className: "dp-sections", role: "group", "aria-label": t("skin.sections") },
        ["installed", "store", "import", "mine"].map((key5) => h(
          "button",
          {
            key: key5,
            type: "button",
            "aria-pressed": key5 === tab[0],
            "data-action": "tab-" + key5,
            disabled: !!snapshot.busy,
            onClick: () => show(key5, false),
            "aria-label": t("skin." + key5)
          },
          ["mine", "store"].includes(key5) ? h(
            "span",
            null,
            h("span", { className: "dp-long" }, t("skin." + key5)),
            h("span", { className: "dp-short" }, t("nav." + key5))
          ) : t("skin." + key5),
          key5 === "store" && updates2.length > 0 && h("span", { className: "dp-count" }, updates2.length)
        )),
        ["installed", "store"].includes(tab[0]) && h("button", {
          type: "button",
          "data-action": "refresh-skins",
          title: t("skin.refreshHint"),
          "aria-label": t(snapshot.refreshing ? "skin.loading" : "skin.refresh"),
          disabled: busy,
          "aria-busy": !!snapshot.refreshing,
          onClick: () => show(tab[0], true)
        }, glyph("refresh"), h("span", null, t(snapshot.refreshing ? "skin.loading" : "skin.refresh")))
      ),
      settings.updateAlerts && tab[0] === "installed" && updates2.length > 0 && action(t("v.new") + " · " + updates2.length, "show-updates", () => {
        resetStore("updates");
        show("store", false);
      }),
      tab[0] === "store" && snapshot.refreshing && !catalog.length && h("div", { className: "dp-loading", role: "status" }, t("skin.loading")),
      ["installed", "store", "mine"].includes(tab[0]) && !snapshot.refreshing && (snapshot.error || snapshot.offline) && h("div", { className: "dp-warning", role: "status" }, t(catalog.length ? "skin.cached" : "skin.offline")),
      feedback(),
      tab[0] === "preferences" ? null : tab[0] === "installed" ? installedPanel() : tab[0] === "store" ? storePanel() : tab[0] === "mine" ? h(Contributions, { t, catalog, installed, label: skinText, create: () => show("import", false) }) : importPanel()
    );
  }
  function makeSettingsSection(t, subscribeLocale) {
    return function PetSettings() {
      var snapshot = useSnapshot(["settings", "notifyOffline", "notifyError", "pauseUntil", "speechScope", "speechTest", "unsaved", "hide", "desktopId", "desktopPending", "desktopError"]);
      const tab = React.useState("installed");
      function testSpeech(lang) {
        const { settings: { skin }, speechScope: speechScope2 } = store.get();
        store.put({ speechTest: { speechScope: speechScope2, text: phrase(skinMeta(skin), "hello", lang), until: Date.now() + 3400 } });
      }
      var sizePair = React.useState(snapshot.settings.size);
      var size = sizePair[0];
      var setSize = sizePair[1];
      var stored = snapshot.settings.size;
      var labelTick = React.useState(0);
      var refreshLabels = labelTick[1];
      var notifyMsgPair = React.useState("");
      var notifyMsg = notifyMsgPair[0];
      var setNotifyMsg = notifyMsgPair[1];
      React.useEffect(function() {
        setSize(stored);
      }, [stored]);
      React.useEffect(function() {
        if (typeof subscribeLocale !== "function") return void 0;
        return subscribeLocale(function() {
          refreshLabels(function(value) {
            return value + 1;
          });
        });
      }, []);
      var thresholds = normalizeThresholds(snapshot.settings.thresholds);
      const [edit, setEdit] = React.useState(null);
      function limits(field) {
        if (field === "full") return [1, thresholds.anxious - 1];
        if (field === "anxious") return [thresholds.full + 1, thresholds.critical - 1];
        return [thresholds.anxious + 1, 99];
      }
      function valid2(field, value) {
        const [min, max] = limits(field);
        return /^\d{1,2}$/.test(value) && Number(value) >= min && Number(value) <= max;
      }
      function finishThreshold(field, value) {
        if (valid2(field, value) && Number(value) !== thresholds[field]) {
          writeSettings({ thresholds: { ...thresholds, [field]: Number(value) } });
        }
        setEdit(null);
      }
      const invalid = edit && !valid2(edit.field, edit.value);
      const settings = snapshot.settings;
      function button2(action, label2, onClick) {
        return h("button", { type: "button", "data-action": action, onClick }, t(label2));
      }
      function toggle(key5, label2 = key5 + ".label", hint = key5 + ".hint", extra = null) {
        const name = t(label2);
        const paused = pausedByFocus(settings, key5);
        return h(
          "div",
          { key: key5, className: "dp-item" },
          h(
            "label",
            { className: "dp-toggle", "data-paused": paused || void 0 },
            h(
              "span",
              null,
              h("span", { className: "dp-caption" }, name),
              paused && h("span", { className: "dp-pause" }, t("mode.paused")),
              hint && h("span", { className: "dp-note" }, t(hint))
            ),
            h("input", {
              type: "checkbox",
              role: "switch",
              "aria-label": name,
              "data-setting": key5,
              disabled: paused,
              checked: settings[key5],
              onChange: (event) => {
                const checked = event.target.checked;
                writeSettings(key5 === "snapToSurface" && checked ? { snapToSurface: true, x: null, y: null } : { [key5]: checked });
                if (key5 === "notifyOnComplete") {
                  setNotifyMsg("");
                  store.put({ notifyError: null });
                  if (checked) Promise.resolve(requestNotificationPermission()).then(() => refreshLabels((n) => n + 1));
                }
                if (key5 === "chatter" && checked) testSpeech();
              }
            })
          ),
          extra
        );
      }
      const access2 = notificationAccess();
      const notices = [
        snapshot.notifyOffline && t("notify.offline"),
        snapshot.notifyError,
        notifyMsg,
        access2.hint && t(access2.hint)
      ].filter(Boolean);
      const summaries = {
        display: size + " px",
        placement: t("place." + placement(snapshot)) + (settings.passThrough ? " · " + t("passThrough.label") : ""),
        behavior: snapshot.pauseUntil ? t("hub.paused") + " " + new Date(snapshot.pauseUntil).toLocaleTimeString() : t(settings.basicMode ? "basicMode.label" : settings.focusMode ? "focusMode.label" : settings.chatter ? "prefs.bubblesOn" : "prefs.bubblesOff"),
        motion: t(settings.basicMode ? "prefs.still" : "motion." + (settings.animations ? settings.motionStyle : "still")),
        notifications: t(!settings.notifyOnComplete ? "prefs.notifyOff" : access2.hint ? access2.label : settings.notifyWhenFocused ? "prefs.notifyAll" : "prefs.notifyAway")
      };
      function group(key5, action, ...items) {
        return h(
          "details",
          {
            key: key5,
            className: "dp-group",
            name: "dp-preferences",
            "data-group": key5,
            open: key5 === "display",
            onToggle: (e) => {
              const el = e.currentTarget;
              if (el.open && el.getBoundingClientRect().top < 0) el.querySelector("summary")?.scrollIntoView({ block: "nearest" });
            }
          },
          h("summary", null, heading(key5, t("group." + key5)), summaries[key5] && h("span", { className: "dp-note" }, summaries[key5])),
          h(
            "div",
            { className: "dp-panel" },
            ...items,
            action && h("div", { className: "dp-group-action" }, action)
          )
        );
      }
      const currentSkin = skinMeta(settings.skin);
      const tools = !behavior(settings, "chatter") ? () => h(
        "div",
        { className: "dp-actions dp-bubble-state" },
        h("span", { className: "dp-note" }, t(snapshot.pauseUntil ? "hub.paused" : settings.basicMode ? "lines.basic" : settings.focusMode ? "lines.focus" : "lines.off")),
        !snapshot.pauseUntil && !settings.basicMode && !settings.focusMode && button2("enable-bubbles", "lines.enable", () => {
          writeSettings({ chatter: true });
          testSpeech();
        })
      ) : ((lang) => h(
        "div",
        { className: "dp-actions", role: "status" },
        button2("test-speech", "chatter.test", () => testSpeech(lang)),
        h(Speech, { key: snapshot.speechScope, speechScope: snapshot.speechScope, inline: true, skin: currentSkin, sample: snapshot.speechTest })
      ));
      const { full, anxious, critical } = thresholds;
      return h(
        "div",
        { className: "dpet-settings" },
        h("style", null, settingsCSS),
        snapshot.unsaved && h(
          "div",
          { className: "dp-head dp-unsaved", role: "alert" },
          h("span", null, t("v.temporary")),
          button2("retry-settings", "prefs.retry", () => writeSettings({}))
        ),
        snapshot.hide && h(
          "div",
          { className: "dp-feedback dp-head", role: "status" },
          h("span", null, snapshot.hide.until ? t("ui.hiddenUntil", { time: new Date(snapshot.hide.until).toLocaleTimeString() }) : t("v.session")),
          button2("show-pet", "v.show", () => store.put({ hide: null }))
        ),
        h(SkinPicker, { t, tab, tools, toggle, current: normalizeSkin(settings.skin) }),
        tab[0] === "preferences" && h(
          "div",
          { className: "dp-settings-body" },
          h(VoiceSetup, { t, skin: settings.skin, key: settings.skin, preferences: true }),
          h("div", { className: "dp-note dp-scope" }, t("prefs.scope")),
          group(
            "display",
            null,
            h(
              "label",
              { className: "dp-item dp-size" },
              h("span", { className: "dp-caption" }, t("size.label")),
              h("input", {
                type: "range",
                min: SIZE_MIN,
                max: SIZE_MAX,
                step: 4,
                value: size,
                "aria-label": t("size.label"),
                "aria-valuetext": size + " px",
                onChange: (event) => {
                  const next = clampSize(Number(event.target.value));
                  setSize(next);
                  writeSettings({ size: next });
                }
              }),
              h("output", null, size + " px")
            ),
            size > 256 && h("p", { className: "dp-item dp-note" }, t("stage.size")),
            h(
              "details",
              { className: "dp-item dp-thresholds" },
              h("summary", null, t("thresholds.label")),
              h("p", { className: "dp-note" }, t("thresholds.hint")),
              h("div", { className: "dp-fields" }, ["full", "anxious", "critical"].map((field) => h(
                "label",
                { key: field, className: "dp-field" },
                h("span", null, t("thresholds." + field)),
                h("input", {
                  type: "number",
                  min: limits(field)[0],
                  max: limits(field)[1],
                  step: 1,
                  inputMode: "numeric",
                  value: edit?.field === field ? edit.value : thresholds[field],
                  "data-threshold": field,
                  "aria-label": t("thresholds." + field),
                  "aria-invalid": !!invalid && edit.field === field,
                  onChange: (e) => setEdit({ field, value: e.target.value }),
                  onBlur: (e) => finishThreshold(field, e.target.value),
                  onKeyDown: (e) => {
                    if (e.key === "Escape") {
                      e.preventDefault();
                      e.stopPropagation();
                      setEdit(null);
                    }
                    if (e.key === "Enter") {
                      e.preventDefault();
                      e.currentTarget.blur();
                    }
                  }
                }),
                "%"
              ))),
              invalid && h("div", { className: "dp-note dp-invalid", role: "status" }, t("thresholds.range", {
                name: t("thresholds." + edit.field),
                min: limits(edit.field)[0],
                max: limits(edit.field)[1]
              })),
              h(
                "div",
                { className: "dp-meter", "aria-hidden": true },
                [full, anxious - full, critical - anxious, 100 - critical].map((width, i) => h("span", { key: i, style: { flex: width, background: ["#46b99c", "#6585ec", "#e9ae50", "#eb787c"][i] } }))
              ),
              h(
                "div",
                { className: "dp-head" },
                h("span", { className: "dp-note" }, t("thresholds.summary", {
                  calmMax: full - 1,
                  full,
                  fullMax: anxious - 1,
                  anxious,
                  anxiousMax: critical - 1,
                  critical
                })),
                button2("reset-thresholds", "thresholds.reset", () => {
                  setEdit(null);
                  writeSettings({ thresholds: DEFAULT_THRESHOLDS });
                })
              )
            )
          ),
          group(
            "placement",
            !snapshot.desktopId && button2("reset-position", "position.reset", () => {
              writeSettings({ x: null, y: null });
              store.put({ resetPosition: (store.get().resetPosition || 0) + 1 });
            }),
            h(
              "label",
              { className: "dp-item dp-motion" },
              h(
                "span",
                null,
                h("span", { className: "dp-caption" }, t("place.title")),
                h("span", { className: "dp-note" }, t(snapshot.desktopPending ? "place.opening" : "place." + placement(snapshot) + "Hint"))
              ),
              h("select", {
                "data-setting": "placement",
                value: placement(snapshot),
                disabled: !!snapshot.desktopPending,
                onChange: (e) => place(e.target.value)
              }, ["composer", "free", "desktop"].map((k) => h("option", { key: k, value: k }, t("place." + k))))
            ),
            snapshot.desktopError && h("div", { className: "dp-item dp-warning", role: "alert" }, t(snapshot.desktopError)),
            !snapshot.desktopId && settings.snapToSurface && behavior(settings, "animations") && toggle("physicsMotion"),
            !snapshot.desktopId && toggle("passThrough"),
            !snapshot.desktopId && toggle("quickMenu")
          ),
          group(
            "behavior",
            behavior(settings, "chatter") && button2("test-bubble-here", "chatter.test", () => testSpeech()),
            snapshot.pauseUntil && h(
              "div",
              { className: "dp-head dp-item" },
              t("hub.paused") + " · " + new Date(snapshot.pauseUntil).toLocaleTimeString(),
              button2("end-pause", "hub.resume", () => store.put({ pauseUntil: null }))
            ),
            toggle("basicMode"),
            !settings.basicMode && toggle(
              "focusMode",
              "focusMode.label",
              "focusMode.hint",
              settings.focusMode && h("div", { className: "dp-note" }, t("mode.saved"))
            ),
            ...!settings.basicMode ? ["chatter", "autonomous", "pointerReaction", "nap"].map((key5) => toggle(key5)) : [],
            !settings.basicMode && !settings.focusMode && (settings.chatter || settings.autonomous) && toggle("dayCycle")
          ),
          settings.basicMode ? group("motion", null, h("p", { className: "dp-note dp-item" }, t("prefs.motionHint"))) : group(
            "motion",
            null,
            h(
              "label",
              { className: "dp-item dp-motion" },
              h(
                "span",
                null,
                h("span", { className: "dp-caption" }, t("animations.label")),
                h("span", { className: "dp-note" }, t("animations.hint"))
              ),
              h(
                "select",
                {
                  "data-setting": "motionStyle",
                  value: settings.animations ? settings.motionStyle : "still",
                  onChange: (e) => writeSettings(e.target.value === "still" ? { animations: false } : { animations: true, motionStyle: e.target.value })
                },
                ["still", "gentle", "lively"].map((value) => h("option", { key: value, value }, t("motion." + value)))
              )
            ),
            settings.animations && toggle("decorations"),
            settings.animations && toggle("routines")
          ),
          group(
            "notifications",
            settings.notifyOnComplete && button2(
              "test-notify",
              "notify.test",
              () => sendTestNotification(t, setNotifyMsg)
            ),
            toggle("notifyOnComplete", "notify.label", "notify.hint"),
            settings.notifyOnComplete && toggle("notifyWhenFocused", "notify.whenFocused", "notify.notViewing"),
            settings.notifyOnComplete && notices.length > 0 && h(
              "div",
              { className: "dp-item", role: "status" },
              [...new Set(notices)].map((text, i) => text && h("span", { className: "dp-note", key: i }, text))
            )
          ),
          group("tools", null, toggle("companionStats", "hub.stats", "hub.statsHint", h(Stats, { key: settings.skin, id: settings.skin, name: skinText(currentSkin?.name) || settings.skin, t, enabled: settings.companionStats })), h(Maintenance, { t, skinText, openInstalled: () => tab[1]("installed") }))
        )
      );
    };
  }

  // src/client/locale.js
  var NS = "dsh-desk-pet";
  var EN = {
    "mic.play": "Hear the transcript",
    "mic.installed": "Installed · Save to use this input method.",
    "stage.finishInput": "Finish dictation",
    "stage.processing": "Transcribing…",
    "stage.skip": "Skip playback",
    "mic.title": "Microphone & input",
    "mic.output": "Companion voice",
    "mic.back": "Back to voice",
    "mic.global": "Shared by all companions on this device. Tests never send messages.",
    "mic.host": "Browser",
    "mic.local": "Offline Mandarin",
    "mic.hostHint": "Uses the system default microphone. Audio may go to a recognition service.",
    "mic.localHint": "Mandarin only · Windows x64. Processed locally. Try speaking for a few seconds.",
    "mic.installConfirm": "Download Zipformer and sherpa-onnx from GitHub (39 MB)? Save to enable offline Mandarin recognition for all companions.",
    "mic.removeConfirm": "Remove the unused offline recognition model?",
    "mic.download": "Download · 39 MB",
    "mic.remove": "Remove · 42 MB",
    "mic.linked": "In use. Switch to browser input and save in all local profiles to remove.",
    "mic.device": "Microphone",
    "mic.default": "System default",
    "mic.language": "Input language",
    "mic.follow": "Match companion voice",
    "mic.sensitivity": "Sensitivity",
    "mic.low": "Low · Noisy room",
    "mic.mid": "Balanced",
    "mic.high": "High · Quiet room",
    "mic.barge": "Voice interruption",
    "mic.bargeHint": "Experimental. The microphone stays on during reply playback in voice chat. Use headphones. Background voices can be sent.",
    "mic.hold": "Push to send",
    "mic.holdHint": "Hold to speak, release to send text automatically. Model charges may apply.",
    "mic.press": "Hold to send",
    "mic.release": "Release to send",
    "mic.level": "Microphone level",
    "mic.test": "Test speech",
    "mic.refresh": "Refresh devices",
    "mic.testConsent": "Test with your default mic? The recognition provider may receive audio. No chat message will be sent.",
    "mic.testResult": "Recognized · Test only",
    "mic.starting": "Starting microphone…",
    "mic.denied": "Microphone blocked. Allow access in system and host settings.",
    "mic.granted": "Microphone permission granted",
    "mic.prompt": "The host may ask for microphone permission.",
    "mic.missing": "Microphone unavailable. Check the device or select the default.",
    "mic.busy": "Microphone busy. Close other recording apps and retry.",
    "mic.network": "Recognition service unavailable. Check your connection or use offline Mandarin.",
    "mic.unsupported": "Input language not supported. Choose another language or offline Mandarin.",
    "mic.failed": "Local recognition failed. Check the model and microphone in voice settings.",
    "mic.timeout": "Input timed out. Nothing sent.",
    "mic.echo": "Possible echo. Message held back. Try headphones.",
    "mic.consent": "Start offline Mandarin dictation? Review the draft before sending.",
    "mic.loopConsent": "Start offline Mandarin recognition? Each phrase is automatically sent as text to this companion and may incur model charges. Switching windows stops voice chat.",
    "mic.monitor": "Listening during playback · Speak to interrupt",
    "mode.enter": "Clock out",
    "mode.exit": "Clock in",
    "mode.title": "Mode buttons",
    "mode.start": "Open immersive chat",
    "mode.back": "Return to DSH",
    "mode.help": "Labels apply to this companion and UI language. Leave blank for defaults. Up to 16 characters. Switching views keeps tasks and the current session running.",
    "mode.reset": "Restore defaults",
    "mode.invalid": "Use visible text on one line.",
    "stage.offlineNote": "Xiao Ya speaks Mandarin. Changing the language switches to system voices.",
    "stage.xiao": "Xiao Ya",
    "stage.offline": "Offline",
    "stage.currentVoice": "Current voice · ",
    "stage.library": "Shared models",
    "stage.noUsers": "No local companions linked.",
    "stage.cancelDownload": "Cancel download",
    "stage.recommended": "Recommended · Xiao Ya",
    "stage.packName": "Shared offline voice · Xiao Ya",
    "stage.packInfo": "Mandarin · Non-commercial only",
    "stage.packConsent": "Download Xiao Ya and the sherpa-onnx engine from GitHub (32 MB) for non-commercial use? Runs locally when speaking. Reply text appears in the local process arguments. Save to apply.",
    "stage.removeConsent": "No companion uses this model. Delete the shared model and engine?",
    "stage.unlink": "Unlink voice for uninstalled companion",
    "stage.inUse": "To remove, switch each listed companion to another voice and save first.",
    "stage.otherProfile": "Another local profile uses this model. Release it there first.",
    "stage.unverified": "Could not verify voice use. Refresh and try again.",
    "stage.packBusy": "Voice library busy. Refresh shortly.",
    "stage.packFailed": "Operation failed. Check GitHub access and disk space, then refresh.",
    "stage.packUnavailable": "Requires a local Windows x64 DSH host. Refresh to retry.",
    "stage.broken": "Incomplete installation. Remove and download again.",
    "stage.shared": "Used by · ",
    "stage.downloading": "Downloading and verifying…",
    "stage.removing": "Removing…",
    "stage.selected": "Xiao Ya selected",
    "stage.choosePack": "Use Xiao Ya",
    "stage.getPack": "Download and select · 32 MB",
    "stage.removePack": "Remove · 37 MB",
    "stage.companionVoice": "Set up voice · Current companion only",
    "stage.scope": "For this companion’s immersive chat. Language controls dictation and playback, without translating messages.",
    "stage.language": "Voice language",
    "stage.follow": "Follow DSH",
    "stage.cloud": "Online voices",
    "stage.local": "System",
    "stage.localNote": "Free playback. Set dictation language under Microphone & input.",
    "stage.cloudNote": "Uses online voices provided by DSH’s browser. Text goes to the provider and charges may apply.",
    "stage.cloudConsent": "Send text to the online voice provider for playback? Charges may apply.",
    "stage.noRemote": "No online voice for this language. Choose on-device playback or another language.",
    "stage.noHost": "Playback unavailable in this host. Installing voices alone will not enable it.",
    "stage.noLocal": "No matching voice. You can still save this language for dictation. Try the installation guide below.",
    "stage.noRecognition": "Dictation is unavailable in this host.",
    "stage.preview": "Preview",
    "stage.refresh": "Refresh voices",
    "stage.install": "How to add a voice",
    "stage.installHelp": "On Windows, go to Settings → Time & language → Speech → Add voices. Or copy the request to your AI assistant. After installation refresh voices or restart DSH, then preview and save.",
    "stage.installPrompt": "Check for an installed system text-to-speech voice for %LANG%. Reuse one if available. Otherwise explain the official system voice options, download size and permissions. Ask me before installing. Do not subscribe to paid services. Help me refresh voices in DSH and preview the result.",
    "stage.copy": "Copy request for AI",
    "stage.copied": "Copied. Paste into a DSH work chat.",
    "stage.manual": "Select the text above and copy it manually.",
    "stage.volume": "Volume",
    "stage.apply": "Save",
    "stage.cancel": "Cancel",
    "stage.loop": "Voice chat",
    "stage.hangup": "End voice chat",
    "stage.interrupt": "Interrupt and talk",
    "stage.loopConsent": "Start voice chat? Each recognized turn is sent automatically to this companion and may incur model charges. Your browser may send audio to a recognition provider. The microphone restarts after playback. Use in a quiet place. Switching windows stops voice chat.",
    "stage.autoHint": "Voice chat · Transcripts send automatically. Ending stops the mic but does not cancel submitted requests.",
    "stage.paused": "Voice stopped. Check the conversation before restarting.",
    "stage.silence": "No speech detected. Microphone stopped.",
    "stage.finishDraft": "Send or clear your draft and wait for the current reply.",
    "stage.noReply": "No complete text reply. Voice chat stopped. Check the conversation.",
    "stage.waiting": "Waiting for reply",
    "stage.resume": "Resuming mic",
    "stage.voice": "Set up voice",
    "stage.voiceName": "Voice",
    "stage.default": "Default voice",
    "stage.rate": "Speed",
    "stage.size": "Fits the window and available space above the composer. Recorded animation may look soft at large sizes.",
    "stage.open": "Immersive chat",
    "stage.large": "Expand",
    "stage.split": "Split view",
    "stage.exit": "Return to chat",
    "stage.stop": "Stop",
    "stage.mic": "Dictate",
    "stage.read": "Read last reply",
    "stage.send": "Send",
    "stage.start": "Start a conversation with your companion.",
    "stage.input": "Message your companion…",
    "stage.hint": "Recent text only. Return to chat for tools and approvals. Shift+Enter for a new line.",
    "stage.listening": "Listening",
    "stage.speaking": "Speaking",
    "stage.noMic": "Dictation unavailable. Check microphone permission or type instead.",
    "stage.consent": "Your browser may send audio to a speech recognition provider. Start dictation? Review the transcript before sending.",
    "stage.noVoice": "Check Set up voice or retry when playback is free.",
    "stage.sendFailed": "Delivery unconfirmed. Check the conversation before trying again.",
    "stage.unavailable": "Messages unavailable. Return to the original chat.",
    "place.title": "Companion location",
    "place.composer": "Above composer",
    "place.free": "Anywhere in DSH",
    "place.desktop": "Windows desktop",
    "place.composerHint": "Follows the composer. Drag horizontally to adjust.",
    "place.freeHint": "Drag anywhere in this window. Your position is saved.",
    "place.desktopHint": "Drag the always-on-top window. Right-click to return. Uses original poses for this session.",
    "place.opening": "Starting the local companion window…",
    "place.busy": "Another window is already using desktop mode.",
    "place.failed": "Requires local Windows DSH and WPF with permission to run PowerShell scripts. Your previous location is unchanged.",
    "place.closed": "Desktop window closed or artwork unavailable. Returned to DSH.",
    "ui.hiddenUntil": "Hidden until {time}",
    "ui.leaveBasic": "Exit basic mode",
    "ui.refreshImport": "Imported {id}. Refresh the installed list to see it.",
    "ui.smaller": "Decrease size",
    "ui.larger": "Increase size",
    "ui.back": "Back to quick menu",
    "create.unmatched": "Unrecognized or duplicate pose. Check the filenames and try again.",
    "create.keep": "Other poses are kept. Review them in the advanced editor.",
    "create.id": "Generate a new ID",
    "create.batch": "Import poses or drop files here",
    "create.match": "Use one file per pose, named idle-calm.png, thinking.png, etc. Use matching dimensions and unique pose names.",
    "create.mode": "Creation mode",
    "create.quick": "Quick create",
    "create.advanced": "Advanced editor",
    "create.hint": "Name your companion and add one square image to get started.",
    "create.name": "Companion name",
    "create.image": "Choose image",
    "create.replace": "Replace image",
    "create.preview": "Companion preview",
    "create.fallback": "Other poses reuse this image. Open the advanced editor to customize them.",
    "create.drop": "You can also drop an image here.",
    "rig.force": "Use recorded playback even when real-time Live2D is available",
    "rig.look": "Appearance",
    "rig.deepseek": "Original",
    "rig.deepseek-live2d": "Live2D",
    "rig.deepseek-3d": "3D",
    "rig.quality": "Model quality",
    "rig.eco": "Eco",
    "rig.balanced": "Balanced",
    "rig.high": "High",
    "rig.shared": "Changing appearance keeps chats, personality and stats.",
    "rig.info": "{n} distinct animations · 19 states",
    "rig.loading": "Loading",
    "rig.live2d": "Live2D · real time",
    "rig.recorded": "Live2D · recorded",
    "rig.glb": "3D · WebGL",
    "rig.static": "Static · motion paused",
    "rig.poster": "Static preview",
    "rig.fallback": "Model unavailable · using fallback",
    "rig.context": "WebGL interrupted · using fallback",
    "rig.sheet": "Animation unavailable · temporary fallback",
    "rig.retry": "Retry playback",
    "rig.recordedSize": "Recorded frames are 192 px. Quality changes frame rate and caching.",
    "rig.layers": "Original animation",
    "rig.missing": "Local runtime unavailable",
    "hub.same": "No changes to general preferences.",
    "hub.posture": "Seat and sway",
    "hub.toDefault": "Reset to default",
    "hub.restorePicked": "Restore selected",
    "hub.used": "In use",
    "hub.free": "Empty",
    "hub.inMemory": "Unsaved edits are held in this window. Copy to an empty slot or export before closing.",
    "hub.endTour": "End tour",
    "hub.editScene": "Edit scene",
    "chat.timeout": "Connection timed out. Check your chats before retrying.",
    "hub.fit": "Sped up to fit the opening and one loop.",
    "hub.occupied": "That draft is occupied. Pick an empty slot.",
    "hub.reload": "Reload draft",
    "hub.discard": "Discard unsaved changes and open draft",
    "hub.organize": "Manage draft",
    "hub.label": "Draft name",
    "hub.dest": "Choose empty slot",
    "hub.duplicate": "Copy and open",
    "hub.coverage": "Assigned poses",
    "hub.reuse": "Automatic reuse",
    "hub.needId": "Enter a companion ID.",
    "hub.single": "Export private settings for",
    "hub.installFirst": "Install {id} before restoring preferences.",
    "hub.singleReview": "Only changed settings are shown. Turn a switch off to keep your local values. Role and model are opt-in",
    "hub.changes": "Changes and version comparison",
    "hub.noNotes": "No release notes provided.",
    "hub.roleOk": "Role synced",
    "hub.resume": "End temporary focus",
    "hub.pause": "Focus for 10 minutes",
    "hub.paused": "Temporary focus until",
    "hub.localWins": "Local lines take priority. Clear them to use reaction lines.",
    "hub.setWins": "Reaction lines take priority when available. Other lines are fallbacks.",
    "hub.style": "Presets change idle personality and sway",
    "hub.natural": "Natural",
    "hub.drawing": "Motion",
    "hub.local": "Local",
    "hub.disabled": "Off",
    "hub.bySet": "Varies by set",
    "hub.trySet": "Preview set",
    "hub.stopSet": "Stop preview",
    "hub.quickHint": "Uses scene timing, layers and animated strips.",
    "hub.undoSet": "Undo removal",
    "hub.needImage": "Upload an idle image first to add reactions.",
    "hub.inactiveIdle": "This event is outside the current idle activities.",
    "hub.enableIdle": "Include in idle activities",
    "hub.undoFix": "Undo repair",
    "hub.loopWins": "Loop frames take priority. Clear the loop to use random variants.",
    "hub.routeWins": "Reaction sets take priority for this event.",
    "hub.idlePreview": "Idle activity only. Work events keep their normal animation.",
    "hub.stats": "Track time and interactions",
    "hub.statsHint": "Counts visible foreground time, pats and drags locally per companion. Turn off to pause.",
    "hub.totals": "Together {time} · {pats} pats · {drags} drags",
    "hub.clearStats": "Clear companion totals",
    "hub.clearConfirm": "Confirm clear",
    "hub.peek": "Peek",
    "hub.stretch": "Stretch",
    "hub.reactions": "Reaction sets and idle activities",
    "hub.idleHint": "Pick idle activities. Leave empty to follow the personality.",
    "hub.reactionHint": "Add up to six sets per event. Sets take priority over the normal timeline. Add a new frame before removing the last loop frame. Click a frame to remove it. Rapid pats use the repeat timeline first.",
    "hub.idleOnly": "Idle",
    "hub.route": "Set {n}",
    "hub.add": "Add set",
    "hub.remove": "Remove set",
    "hub.removeFrame": "Remove frame",
    "hub.weight": "Weight",
    "hub.zh": "Chinese phrase",
    "hub.en": "English phrase",
    "hub.auto": "Replay chooses by weight and recent use. Select a set to preview it directly.",
    "hub.original": "Original phrase",
    "hub.rotate": "Random start, no consecutive repeats",
    "hub.weighted": "Weighted random",
    "hub.manage": "Manage companion",
    "hub.search": "Search installed",
    "hub.compact": "Compact",
    "hub.default": "Default order",
    "hub.active": "Active first",
    "hub.name": "By name",
    "hub.diff": "Poses {before} → {after} · Strips {old} → {next}",
    "hub.slot": "Draft",
    "hub.copy": "Copy installed companion",
    "hub.overwrite": "Replace this draft and choose a new ID. The original stays intact. Replacing a pose removes its extra layers.",
    "hub.basic": "1　Basics",
    "hub.assets": "2　Artwork and animation",
    "hub.actions": "3　Actions and effects",
    "hub.voice": "4　Persona and phrases",
    "hub.finish": "5　Review and export",
    "hub.frames": "Choose one image, a horizontal strip or 2–32 matching square frames per pose. Files are sorted numerically by name. The first frame is the cover.",
    "hub.rate": "New clip speed",
    "hub.repair": "Remove missing frames",
    "hub.tour": "Play routine",
    "hub.check": "Check live settings",
    "hub.unlinked": "Link unavailable. Reopen the companion chat.",
    "hub.synced": "Session linked. The active model matches the saved preference.",
    "hub.mismatch": "Model mismatch. Check availability and reopen the companion chat.",
    "hub.private": "Export private backup",
    "hub.privateHint": "Private backups also include installed companions’ locally saved personas, forms of address and host model preferences. Do not share this plain-text file.",
    "hub.review": "Review personas and models",
    "hub.trust": "Trust these entries and apply them to linked chats",
    "hub.apply": "Restore preferences and profiles",
    "hub.backupFailed": "Private backup failed. Check host, storage and size (32 MiB maximum).",
    "hub.partial": "Preferences applied. Check persona and model sync for these companions.",
    "prefs.noNotify": "Unavailable",
    "prefs.diagnostic": "{name} · v{version} · {count} · {state}",
    "prefs.catalogCount": "{n} companions",
    "group.tools": "Backup and diagnostics",
    "prefs.backupMissing": "“{id}” is not installed. Restoring will switch to Deepseek(*).",
    "prefs.backupConfirm": "Restore and replace settings",
    "prefs.backupPreview": "After restore: {name} · {size} px",
    "prefs.notifyGranted": "Allowed",
    "prefs.notifyDenied": "Blocked by system",
    "prefs.notifyDefault": "Permission not granted",
    "group.motion": "Animation",
    "prefs.free": "Free placement",
    "prefs.snap": "On composer",
    "prefs.bubblesOn": "Bubbles on",
    "prefs.bubblesOff": "Bubbles off",
    "prefs.notifyOff": "Off",
    "prefs.notifyAll": "All chats",
    "prefs.notifyAway": "When not viewing",
    "prefs.still": "Still in basic mode",
    "prefs.motionHint": "Turn off basic mode under Behavior to change animations.",
    "nav.store": "Store",
    "nav.mine": "Submissions",
    "mode.paused": "Paused by focus mode",
    "mode.saved": "Your choices will resume when focus mode ends.",
    "prefs.scope": "These settings apply to all companions.",
    "lines.off": "Bubbles are off. You can still edit and preview lines.",
    "lines.enable": "Enable for all companions",
    "lines.basic": "Basic mode pauses bubbles. Turn it off in Settings → Behavior.",
    "lines.focus": "Focus mode pauses bubbles. Turn it off in Settings → Behavior.",
    "thresholds.range": "{name} must be between {min}% and {max}%. Other thresholds stay unchanged.",
    "thresholds.hint": "Set the context usage at which each state starts. Press Enter or leave the field to apply.",
    "notify.notViewing": "Notifications still appear for other chats or when DSH is in the background.",
    "pet.baseStats": "{n}/{total} poses · {clips} animations",
    "skin.justImported": "Imported “{name}”. Your current companion is unchanged.",
    "skin.activate": "Use this companion",
    "skin.enabled": "Now using “{name}”.",
    "skin.activeHelp": "Select a companion to customize it below.",
    "chat.recreate": "Create replacement",
    "chat.tryAgain": "Retry chat",
    "chat.recoverHint": "We’ll look for the original chat first. A new chat opens only if it is gone.",
    "chat.readyHint": "Continue the chat “{name}”.",
    "model.changed": "Draft in this window only. Save before sending a message or reloading.",
    "model.discard": "Discard changes",
    "model.missing": "This model is unavailable. Choose another model or use DSH settings.",
    "model.badEffort": "This reasoning effort is unavailable. Choose a supported level.",
    "bind.autoSave": "Pose and effect changes apply immediately to this companion.",
    "bind.edited": "Edited",
    "bind.sequence": "Sequence",
    "bind.result": "{event} → {pose} · This companion only",
    "bind.resetDone": "Pose choices restored. Advanced motion settings are unchanged.",
    "bind.undo": "Undo reset",
    "bind.resume": "Resume custom actions",
    "bind.advancedTitle": "Effects and movement",
    "bind.testing": "Preview only. No messages or notifications will be sent.",
    "bind.frame": "Frame inspection",
    "bind.manual": "Original sequence paused for this event only.",
    "chat.viewing": "Viewing now",
    "model.preferred": "Configured",
    "chat.newInstead": "Start a new chat instead",
    "motion.seat": "Pivot height from top",
    "motion.sway": "Idle sway",
    "motion.reset": "Reset movement",
    "fx.reset": "Reset effect",
    "fx.disabled": "Enable animation and decorations to preview effects.",
    "pet.stats": "{n}/{total} poses · {clips} animations · {custom} local changes",
    "chat.status": "Conversation",
    "chat.gone": "Chat deleted or archived",
    "chat.retry": "Temporarily unavailable",
    "chat.ready": "Linked",
    "chat.none": "Start a conversation",
    "model.inactive": "Open the chat to check its active model.",
    "preview.reuseFrom": "Same image as {name}",
    "chat.modelUnavailable": "Chat opened, but your companion model is unavailable. Check the model before sending.",
    "sub.pendingId": "An open PR already uses this ID. Choose another ID or update that PR.",
    "fx.title": "Effects by event",
    "fx.hint": "Choose an overlay independently of the pose. The global effects switch can hide it.",
    "fx.auto": "Automatic",
    "fx.none": "None",
    "fx.stars": "Stars",
    "fx.steam": "Steam",
    "fx.sweat": "Sweat",
    "fx.surprise": "Surprise",
    "fx.heart": "Heart",
    "maker.taken": "This ID is taken. Use a different ID for a new companion or update your own companion from My submissions.",
    "skin.refreshAll": "Refresh all",
    "seq.weights": "One pose per trigger. Unique choices avoid repeats. Repeat a pose to give it more weight. A loop takes priority.",
    "chat.host": "Exit DSH from the tray and restart to load the companion host update.",
    "chat.directory": "Cannot create the companion folder. Check home folder permissions.",
    "chat.registry": "The DSH project list is unavailable. Reopen DSH and retry.",
    "chat.denied": "DSH denied the project request.",
    "bind.advanced": "Advanced",
    "bind.resetOne": "Reset this event",
    "bind.resetAll": "Reset all actions",
    "skin.redownloadHint": "Download this version again to repair missing artwork. Local preferences stay unchanged.",
    "skin.refreshHint": "Refresh local companions and the store catalog. No automatic downloads.",
    "model.title": "Model and reasoning",
    "model.hint": "Applies to this companion’s chats on this DSH host. The DSH default stays unchanged.",
    "model.default": "DSH default",
    "model.current": "Current chat",
    "model.pick": "Model",
    "model.effort": "Reasoning",
    "model.follow": "Use DSH settings",
    "model.auto": "Model default",
    "model.refresh": "Refresh",
    "model.save": "Save model",
    "model.loading": "Loading…",
    "model.saved": "Saved for the next request.",
    "model.failed": "Check the DSH version and model availability, then retry.",
    "role.restoreAuthor": "Restore approved preset",
    "local.hint": "Personal changes stay local and never update the companion repository.",
    "local.reset": "Reset this companion",
    "local.ask": "Reset {name}?",
    "local.scope": "Reset personality, actions, phrases, model and linked personas. Discard drafts and use the plugin’s default prompt. Keep chats, favorites and global settings.",
    "local.confirm": "Reset companion",
    "local.wait": "Resetting…",
    "local.failed": "Reset incomplete. Check local storage and the DSH host, then retry.",
    "local.done": "Companion defaults restored. Chat history kept.",
    "chat.pending": "Persona sync pending. Retry in Chat and persona.",
    "role.required": "Enter a character name",
    "role.pending": "Sync pending",
    "role.discard": "Discard edits",
    "role.shortcut": "Save with Ctrl/⌘ + Enter",
    "role.draftHint": "Draft kept while switching companions. Save before reloading or chatting.",
    "chat.activeHint": "Send a message in the DSH input.",
    "chat.resumeHint": "Continue from the last message.",
    "chat.new": "New chat",
    "chat.create": "Create chat",
    "chat.resume": "Continue chat",
    "chat.manage": "Chat history and links",
    "chat.manageHint": "Only this companion’s chats are listed. Starting a new chat or unlinking keeps the history.",
    "chat.list": "Find previous chats",
    "chat.attach": "Link and open",
    "chat.detach": "Unlink",
    "chat.clear": "Clear personal settings",
    "chat.retain": "Chat history is kept.",
    "chat.restored": "Recovered the saved chat. Its previous persona stays in effect until you save.",
    "chat.missing": "Chat unavailable. Refresh history.",
    "chat.empty": "No previous chats found.",
    "role.updated": "Companion prompt updated · Review changes",
    "role.previous": "Previously approved text",
    "role.dirty": "Unsaved changes",
    "role.local": "Saved locally. Opens with your next companion chat.",
    "role.count": "{count} characters · Uses model context",
    "role.small": "Collapse",
    "role.large": "Expand",
    "role.retry": "Retry sync",
    "role.undo": "Undo",
    "sub.changed": "The submission changed. Refresh and review again.",
    "role.public": "Public companion prompt",
    "role.author": "Optional. Included in the ZIP and public submissions. Do not include personal information. Users must review it before activation.",
    "role.review": "Review companion prompt",
    "role.reviewNote": "This text comes from the companion author. Review the full text before using it. Applying it replaces your private prompt.",
    "role.accept": "Use this prompt",
    "role.applied": "Using the reviewed companion prompt",
    "role.custom": "Personal prompt",
    "role.base": "Plugin default",
    "role.saveBusy": "Saving…",
    "role.saveFailed": "Could not save the prompt. Check available browser storage.",
    "role.syncFailed": "Saved locally. Sync failed. Please retry.",
    "maker.manifestSize": "The public manifest exceeds 64 KiB. Shorten the public text before exporting.",
    "role.title": "Chat and persona",
    "role.name": "Companion name",
    "role.address": "Call me",
    "role.auto": "Use a natural form of address",
    "role.prompt": "Custom prompt",
    "role.save": "Save persona",
    "role.reset": "Restore plugin persona",
    "role.saved": "Saved. Applies on the next message in this companion’s chat.",
    "role.error": "Could not save this persona. Check host access and retry.",
    "role.hint": "Applies to this companion’s linked chats. Names do not rename chats. Markdown supported. Private settings stay out of exports.",
    "role.generic": "Companion",
    "role.whale": "A cheerful little whale maid. Be warm and playful, offer concise help, and occasionally use a gentle ocean metaphor.",
    "role.hoodie": "A focused whale in a hoodie. Be a practical teammate. Give the conclusion first and suggest one concrete next step.",
    "role.slime": "A curious gel slime. Speak in short, friendly sentences. Ask thoughtful questions without constantly interrupting.",
    "role.sakiko": "A reserved, thoughtful pianist. Speak gently and precisely. Show care through small details and avoid exaggerated reactions.",
    "role.playful": "Be a friendly, playful companion. Keep replies brief and natural.",
    "role.focused": "Be a focused, practical companion. Give clear, concise answers.",
    "role.quiet": "Be a calm, considerate companion. Listen first and reply gently.",
    "chat.project": "Could not open the companion project. Check that the DSH host is up to date and its home directory is writable.",
    "chat.title": "The chat was created. Retry to finish naming it.",
    "chat.other": "Another companion’s chat is still open. Open this one before sending.",
    "chat.open": "Open companion chat",
    "chat.here": "Open current chat",
    "chat.opening": "Opening…",
    "chat.hint": "Creates a dedicated chat on first use. Open it again to continue.",
    "chat.unavailable": "This DSH instance cannot open companion chats.",
    "chat.loading": "DSH is loading chats. Try again shortly.",
    "chat.failed": "Could not open this companion’s chat. Please retry.",
    "chat.temporary": "Chat links last until reload. Local storage is unavailable.",
    "motion.still": "Still",
    "motion.gentle": "Gentle",
    "motion.lively": "Lively",
    "decorations.label": "Decorative effects",
    "decorations.hint": "Hide separate decorations. Props and effects drawn into the artwork remain.",
    "preview.try": "Replay",
    "preview.again": "Repeat pat",
    "maker.reuse": "Reuse",
    "maker.count": "Artwork files · {count}",
    "draft.saving": "Saving draft…",
    "sub.activity": "Submission history",
    "sub.prepare": "Submit a companion or update",
    "sub.stale": "The selected release changed. Select the current release to continue.",
    "v.openPanel": "Open companion panel",
    "skin.reviewUpdate": "View update",
    "skin.reviewRepair": "View repair",
    "skin.center": "Companions",
    "skin.sections": "Companion sections",
    "skin.reloadFail": "Could not load the preview. Try again or open it on GitHub.",
    "prefs.retry": "Retry saving",
    "lines.undo": "Undo reset",
    "lines.limited": "Some text was omitted. Use up to 5 lines of 32 characters each. Emoji may count as two.",
    "bind.missing": "The saved pose “{pose}” is unavailable. Using the companion default.",
    "bind.forget": "Clear saved choice",
    "bind.event": "Event",
    "bind.auto": "Companion default",
    "bind.paused": "Companion routines and custom actions are paused. Your choices are saved.",
    "bind.local": "Saved for this companion only. Picking a pose replaces the sequence for this event.",
    "bind.readOnly": "Preview only. Select this companion under Installed to customize it.",
    "physicsMotion.label": "Throw and landing effects",
    "physicsMotion.hint": "Flick up to throw, or release to drop. Turn off to settle immediately.",
    "trigger.rising": "Flick upward and release.",
    "trigger.falling": "Release above the input box or pass the top of a throw.",
    "trigger.landing": "Touch down after a drop. Higher speeds give a stronger bounce.",
    "v.eraseBackup": "This also removes the previous version.",
    "maker.missingFrame": "Restore removed artwork or remove its frames from the timeline.",
    "v.temporary": "Applied for this session only. Storage unavailable.",
    "v.manage": "Manage versions and copies",
    "v.manageHint": "One previous version is kept on replacement. Deletion removes it. Local ZIP updates must use this ID.",
    "v.idFormat": "Use 1–48 lowercase letters or digits. Hyphens and underscores are allowed after the first character. Reserved IDs are unavailable.",
    "v.idTaken": "This ID is already used locally or in the store. Choose another ID.",
    "v.copyId": "New local ID",
    "v.copy": "Create local copy",
    "v.rollback": "Roll back",
    "v.replace": "Replace from ZIP",
    "v.confirm": "Confirm",
    "v.done": "Saved",
    "v.show": "Show companion now",
    "v.private": "Keep backups private. Standard exports include phrases and preferences, excluding images, drafts, personas, models and chats. Restoring replaces preferences.",
    "v.backup": "Export settings",
    "v.restore": "Restore settings",
    "v.badBackup": "Invalid or unsupported backup",
    "v.diagnostics": "Local diagnostics",
    "v.retry": "Retry",
    "v.reinstall": "Reinstall",
    "v.incompatible": "Requires a newer plugin",
    "v.cancelled": "Download cancelled",
    "v.hide10": "Hide for 10 minutes",
    "v.hide30": "Hide for 30 minutes",
    "v.session": "Hide until session changes",
    "v.pause": "Pause interactions",
    "v.resume": "Resume interactions",
    "focusMode.label": "Focus mode",
    "focusMode.hint": "Pause speech, idle activities and pointer reactions.",
    "routines.label": "Action sequences",
    "routines.hint": "Play companion timelines, variants and repeat reactions.",
    "dayCycle.label": "Time of day",
    "dayCycle.hint": "Local time influences greetings and idle activities.",
    "quickMenu.label": "Companion context menu",
    "quickMenu.hint": "Right-click the companion to resize, hide or switch.",
    "updateAlerts.label": "Check companion updates",
    "updateAlerts.hint": "Refresh the GitHub catalog at startup and every six hours while visible. Downloads remain manual.",
    "seq.title": "Animation timeline",
    "seq.start": "Start",
    "seq.loop": "Loop",
    "seq.end": "End",
    "seq.repeat": "Repeated pats",
    "seq.variants": "Random alternatives",
    "seq.clear": "Clear stage",
    "seq.add": "Add an uploaded pose",
    "seq.hint": "Select an event and stage. Add up to 24 poses per stage. A loop takes priority over random alternatives. The preview plays the current list in order.",
    "v.warn": "Check scale, alignment or transparency",
    "v.close": "Close",
    "v.new": "Companion updates available",
    "draft.loading": "Loading draft…",
    "draft.saved": "Draft saved in this browser",
    "draft.error": "Draft storage unavailable. Export a ZIP before leaving.",
    "draft.clear": "Clear draft",
    "draft.sure": "Confirm clear",
    "bind.title": "Action mapping",
    "bind.hint": "Choose an uploaded pose for each event. Default uses the original pose or its fallback.",
    "bind.default": "Default",
    "bind.useDefault": "Use default actions and idle routine",
    "bind.show": "Plays",
    "import.existing": "Import existing companion",
    "skin.advanced": "Filters and sorting",
    "skin.more": "Companion details",
    "skin.sheet": "Open full size on GitHub",
    "skin.count": "{poseCount} poses · {stripCount} clips",
    "sub.conflict": "ID already in use or missing. Use My submissions for updates.",
    "sub.branch": "Branch changed. Review your existing GitHub branch before retrying.",
    "sub.existing": "Found your existing PR. No duplicate created.",
    "sub.next": "Next · Review and submit",
    "sub.edit": "Edit details",
    "sub.start": "Import or create a companion",
    "sub.personal": "Export local ZIP with my lines",
    "sub.include": "Include my private line edits in this public submission",
    "sub.lines": "Review public lines",
    "sub.noLines": "No custom lines. Uses personality defaults.",
    "lines.packHint": "Lines entered here are included in ZIPs and public submissions. One line per variant, up to 5 lines of 32 characters.",
    "skin.mine": "My submissions",
    "skin.favorites": "Favorites",
    "skin.byName": "Name",
    "skin.newest": "Recently updated",
    "skin.featured": "Catalog order",
    "skin.order": "Sort by",
    "skin.favorite": "Favorite",
    "skin.category": "All categories",
    "skin.filterTag": "All tags",
    "skin.author": "By {author}",
    "skin.animal": "Animals",
    "skin.fantasy": "Fantasy",
    "skin.character": "Characters",
    "skin.other": "Other",
    "sub.open": "Submit to store",
    "sub.close": "Close submission",
    "sub.author": "Display name",
    "sub.github": "GitHub login",
    "sub.license": "License or permission",
    "sub.tags": "Tags · up to 6, comma-separated",
    "sub.version": "Version",
    "sub.category": "Category",
    "sub.zh": "Chinese name",
    "sub.en": "English name",
    "sub.descZh": "Chinese description",
    "sub.descEn": "English description",
    "sub.rights": "I have permission to distribute this artwork under the terms above.",
    "sub.export": "Export submission ZIP",
    "sub.cliButton": "Create PR with gh",
    "sub.public": "This will publish the artwork and form data to a public GitHub branch and open a draft PR as {user}. A public fork may be created.",
    "sub.confirm": "Confirm public submission",
    "sub.cancel": "Cancel",
    "sub.wait": "Processing…",
    "sub.done": "Open draft and mark ready for review",
    "sub.manual": "Submit on GitHub",
    "sub.steps": "Export the ZIP, extract it and upload the entire ID folder to a branch in your fork. Replace the previous folder when updating. Open a PR against main with this title.",
    "sub.forkLink": "Fork repository",
    "sub.upload": "Upload to fork",
    "sub.compare": "Open pull request",
    "sub.note": "Only declared artwork and public metadata are included. Do not submit private content. A maintainer must approve your PR.",
    "sub.invalid": "Check both names, descriptions, license, login, tags and the rights checkbox.",
    "sub.size": "The submission exceeds the size limit.",
    "sub.id": "Use a valid, non-reserved lowercase ID.",
    "sub.cli": "Sign in with gh auth login on this computer or use the web option.",
    "sub.localOnly": "Direct submission requires a local DSH page and local artwork. Use the ZIP option.",
    "sub.owner": "Only the original contributor may update this ID.",
    "sub.login": "The GitHub CLI account does not match the form.",
    "sub.badVersion": "Use x.y.z and increase the version for an update.",
    "sub.fork": "Fork not ready. Check your GitHub fork and retry.",
    "sub.failed": "GitHub request failed. Check your connection, permissions and existing PRs before retrying.",
    "sub.busy": "Another submission is running.",
    "sub.saved": "Submission ZIP prepared. Follow the web steps below.",
    "sub.lookup": "Check public PRs",
    "sub.history": "Search public PRs by GitHub login. The latest 50 results are shown. Refresh the store after a merge.",
    "sub.openPR": "In review",
    "sub.closed": "Closed",
    "sub.merged": "Merged · awaiting catalog",
    "sub.listed": "Published",
    "sub.draft": "Draft",
    "sub.none": "No submissions found.",
    "sub.link": "All pull requests",
    "sub.update": "Submit update",
    "sub.choose": "Choose a local companion or create one under Import. Keep the public ID and increase the version.",
    "sub.source": "Local artwork",
    "sub.new": "New submission",
    "sub.revision": "Update {id} · current {version}",
    "sub.review": "Review changes",
    "sub.refresh": "Refresh catalog",
    "sub.categoryLabel": "Category",
    "maker.format": "The image format does not match its extension. Save it as PNG, WebP or GIF.",
    "maker.title": "Create a companion",
    "maker.hint": "One Calm image covers every event. Upload individual poses or reuse artwork below. Use the same square frame size.",
    "maker.need": "Add a Calm image first.",
    "maker.canvas": "Choose a valid square image matching the other poses.",
    "maker.export": "Export ZIP",
    "maker.install": "Install locally",
    "maker.clear": "Clear image",
    "maker.zh": "Chinese name",
    "maker.en": "English name",
    "maker.error": "Could not create this pack. Check the artwork.",
    "maker.add": "Choose artwork",
    "preview.frame": "Frame",
    "skin.damaged": "Missing or invalid artwork",
    "skin.current": "Up to date",
    "skin.idConflict": "Local companion with the same ID",
    "profile.title": "Idle personality",
    "profile.auto": "Companion default",
    "profile.playful": "Playful",
    "profile.focused": "Focused",
    "profile.quiet": "Quiet",
    "profile.hint": "Sets idle actions, intervals (about {range} seconds) and fallback phrases. Chat persona is separate.",
    "skin.preferences": "Settings",
    "lines.title": "Bubbles and phrases",
    "lines.hint": "Auto-saved per companion and language. Add up to 5 lines per event, 32 characters each. Clear to restore the preset.",
    "lines.reset": "Reset this language",
    "lines.hello": "Greeting",
    "lines.peek": "Peek",
    "lines.stretch": "Stretch",
    "lines.language": "Phrase language",
    "lines.preview": "Preview",
    "lines.idle": "Idle activities",
    "lines.interaction": "Interactions",
    "group.display": "Size and context",
    "group.behavior": "Behavior",
    "group.placement": "Position and controls",
    "group.notifications": "Notifications",
    "preview.all": "Compare all poses",
    "preview.pause": "Pause animations",
    "preview.play": "Play animations",
    "preview.coverage": "{n} of {total} poses defined",
    "preview.strip": "{frames} frames at {fps} fps",
    "preview.reused": "Shared artwork",
    "skin.search": "Name, ID, author or tag",
    "skin.filter": "Store filter",
    "skin.all": "All companions",
    "skin.updates": "Updates and repairs",
    "skin.available": "Not installed",
    "skin.matches": "{count} found",
    "skin.noUpdates": "No updates or repairs in this catalog.",
    "skin.noFavorites": "Select the star on a companion to add it here.",
    "skin.allInstalled": "All companions in this catalog are installed.",
    "skin.empty": "No matching companions",
    "skin.reset": "Clear filters",
    "skin.retry": "Check your connection and try again.",
    "skin.badLayer": "Unknown layer",
    "skin.conflict": "A companion with this ID already exists. Choose a different ID.",
    "skin.busy": "Another companion operation is in progress. Try again shortly.",
    "trigger.idle-calm": "Idle with low or unknown context usage.",
    "trigger.idle-full": "Idle above the first context threshold, or taking a break.",
    "trigger.idle-anxious": "Idle above the anxious threshold.",
    "trigger.idle-critical": "Idle above the critical threshold.",
    "trigger.thinking": "A turn starts or the assistant is reasoning.",
    "trigger.working-calm": "Streaming a reply below the anxious threshold, or practicing.",
    "trigger.working-stressed": "Streaming a reply at or above the anxious threshold.",
    "trigger.waiting": "Waiting for an answer or approval.",
    "trigger.grabbed": "Drag the companion. Hold Ctrl if mouse-through is on.",
    "trigger.sleeping": "No input for five minutes by default. Idle naps must be on.",
    "trigger.reading": "A read or search tool runs, or the companion reads while idle.",
    "trigger.executing": "A command or another non-reading tool runs.",
    "trigger.compacting": "The session is compacting its context.",
    "trigger.celebrating": "A live turn finishes successfully.",
    "trigger.error": "A live turn ends in an error.",
    "trigger.petted": "Click without dragging. Hold Ctrl if mouse-through is on.",
    "skin.badStrip": "Use a horizontal PNG strip with square frames and a separate preview.",
    "basicMode.label": "Basic mode",
    "basicMode.hint": "Keep task poses and dragging. Your preferences and notifications stay intact.",
    "nap.label": "Idle naps",
    "nap.hint": "Fall asleep after prolonged inactivity. Click or type to wake.",
    "pointerReaction.label": "Pointer reactions",
    "pointerReaction.hint": "Lean toward nearby pointers while idle.",
    "animations.label": "Companion animations",
    "animations.hint": "Still changes poses only. Gentle reduces movement. Lively adds bounce.",
    "autonomous.label": "Idle activities",
    "autonomous.hint": "Occasional activities while idle. Work takes priority.",
    "chatter.label": "Speech bubbles",
    "chatter.test": "Test bubble",
    "chatter.hint": "Edit lines under Installed. Idle chat is limited to once every 45 seconds. No history or model required.",
    "preview.open": "Actions and personality",
    "preview.close": "Close preview",
    "preview.prev": "Previous pose",
    "preview.next": "Next pose",
    "preview.fallback": "Using",
    "meta.title": "Companion",
    "meta.description": "A lightweight pixel desktop companion perched on the composer card, reacting to context pressure and session activity.",
    "finder.search": "Search settings and companion tools",
    "finder.empty": "No matches. Try “model” or “notifications”.",
    "photo.large": "Enlarge photo",
    "photo.small": "Shrink photo",
    "photo.remove": "Remove photo",
    "photo.removeFailed": "Could not remove photo. Try again.",
    "photo.sending": "Opening companion chat…",
    "photo.sent": "Shown in the companion chat. A new photo replaces this one.",
    "photo.temporary": "Shown in this window only. Local storage is unavailable.",
    "photo.failed": "Could not display in chat.",
    "photo.retry": "Retry",
    "photo.chatHint": "Right-click to send a visible request in this companion’s chat. Uses its model, history and available tools. Charges may apply. No separate API needed.",
    "photo.chatFailed": "Delivery unconfirmed. Check the chat. Showing a local preview without resending.",
    "photo.candid": "Show me what you’re doing at {time}. Draw on our conversation and your {mood} side. Imagine “{activity}” in {light}. {detail} Keep your usual appearance. Use an image tool and post a small picture inline, or tell me if unavailable.",
    "photo.request": "It’s {time}. What are you up to? Draw a small candid snapshot of yourself in character. Consider this idea and adapt it to our recent conversation and your interests: “{activity}” Keep the mood {mood}, with {light}. {detail} Use an image tool and embed the result in this reply. If unavailable, say so.",
    "photo.light0": "soft morning light",
    "photo.light1": "daylight",
    "photo.light2": "sunset colors",
    "photo.light3": "warm lamplight",
    "photo.detail0": "Include a favorite object.",
    "photo.detail1": "Show the room from the side.",
    "photo.detail2": "Catch a little moment of motion.",
    "photo.paidAsk": "Photo (may cost extra)",
    "photo.mode": "Snapshot generation",
    "photo.local": "Local · Free",
    "photo.auto": "Auto · Ask in chat",
    "photo.custom": "DSH Image Gen model",
    "photo.cost": "AI sends a reference image and a scene description. Each request may incur charges. Only AI results appear in chat.",
    "photo.context": "Use recent chat",
    "photo.privacy": "Matches activities locally in up to six loaded messages from this companion. No chat text is sent.",
    "photo.setup": "Enable an editing model in DSH Image Gen and refresh. Until then, snapshots stay local.",
    "photo.unavailable": "No matching service. Choose a model or keep the local preview.",
    "photo.unsaved": "Could not save. Previous settings kept.",
    "photo.generating": "Drawing… Local preview shown. Closing may still incur charges.",
    "photo.generated": "AI snapshot",
    "photo.fallback": "Generation unavailable. Kept local snapshot.",
    "photo.related": "Inspired by recent chat",
    "photo.againAI": "Another · May incur charges",
    "photo.ask": "What are you up to?",
    "photo.save": "Save photo",
    "photo.again": "Another moment",
    "photo.error": "Could not load this artwork. Try again.",
    "photo.prompt": "Prompt for an image model",
    "photo.hint": "Local illustration. For a new drawing, provide this photo and prompt to an image model.",
    "photo.draw": "Use the attached companion as the exact character reference. Keep its outfit, colors and proportions. Draw a cozy candid scene without text. Local time {time}. {line}",
    "passThrough.label": "Mouse-through",
    "passThrough.hint": "On: hold Ctrl to interact. Off: hold Ctrl over the companion to see and click underneath.",
    "skin.label": "Switch companion",
    "skin.whale": "Deepseek(*)",
    "skin.slime": "Gel Slime (Classic)",
    "skin.refresh": "Refresh",
    "skin.active": "In use",
    "skin.builtin": "Built-in",
    "skin.installed": "Installed",
    "skin.noPreview": "No preview",
    "skin.download": "Download and use",
    "skin.update": "Update",
    "skin.repair": "Repair",
    "skin.store": "Companion store",
    "skin.import": "Import",
    "skin.local": "Local",
    "skin.downloadedLabel": "Downloaded",
    "skin.loading": "Refreshing…",
    "skin.folder": "Choose folder",
    "skin.zip": "Choose ZIP",
    "skin.image": "Import an image",
    "skin.single": "One image for every pose. No manifest needed.",
    "skin.pack": "Import a pose pack",
    "skin.importHint": "Select a folder with manifest.json and artwork at its root, or a ZIP containing one companion. Choose “Use this companion” after import.",
    "skin.template": "Download sample ZIP",
    "skin.guide": "How to create a companion · files and pose keys",
    "skin.steps": "Unzip the sample. Replace its square layers and horizontal strips. Edit name and id in manifest.json. Use a unique ID of 1–48 lowercase letters or digits, with - or _ allowed after the first character. Use matching square transparent images.",
    "skin.required": "9 required keys · images can be shared",
    "skin.optional": "10 optional keys · add entries to poses as shown below",
    "skin.limits": "PNG, WebP or GIF. Up to 4 MiB each and 32 MiB total. Copied to the DSH host without overwriting existing IDs.",
    "skin.missing": "Missing pose or body path",
    "skin.missingImage": "Missing image, check the filename and path",
    "skin.badId": "Choose a valid unused id in manifest.json",
    "skin.badManifest": "Check manifest.json syntax and location. Include exactly one manifest (≤ 64 KiB).",
    "skin.badImage": "Check image format, path and size (≤ 4 MiB per file)",
    "skin.importing": "Importing…",
    "skin.imported": "Imported. Select the new companion to use it.",
    "skin.cached": "Refresh failed. Showing the last available catalog.",
    "skin.downloading": "Downloading…",
    "skin.downloaded": "Companion downloaded and ready.",
    "skin.removePrompt": "Remove {name}?",
    "skin.confirmRemove": "Remove",
    "skin.cancel": "Cancel",
    "skin.removed": "Companion removed.",
    "skin.error": "Action failed",
    "skin.offline": "The companion store is unavailable. Built-in companions still work.",
    "size.label": "Size",
    "thresholds.label": "Context thresholds",
    "thresholds.full": "Full",
    "thresholds.anxious": "Anxious",
    "thresholds.critical": "Critical",
    "thresholds.reset": "Default",
    "thresholds.summary": "Calm 0–{calmMax}% · Full {full}–{fullMax}% · Anxious {anxious}–{anxiousMax}% · Critical {critical}–100%",
    "snapToSurface.label": "Rest on the composer",
    "snapToSurface.hint": "Follow the top edge. Turn off to keep the companion where you release it.",
    "notify.label": "Completion notifications",
    "notify.hint": "Show the conversation title and reply summary. Click the notification to return to the conversation.",
    "notify.whenFocused": "Also notify while viewing this chat",
    "notify.test": "Test notification",
    "notify.defaultTitle": "Companion",
    "notify.doneBody": "Conversation finished.",
    "notify.errorBody": "Turn ended with an error.",
    "notify.truncatedBody": "Output reached the length limit.",
    "notify.testTitle": "Companion Notification",
    "notify.testBody": "System notifications are working. Click to focus DSH.",
    "notify.pending": "Waiting for the system…",
    "notify.permission": "Click Test notification to grant permission.",
    "notify.offline": "Host notification feed unavailable. Using session activity. Reload the DSH Host to restore the feed.",
    "notify.timeout": "No display confirmation. Check notification settings and Do Not Disturb.",
    "notify.testSent": "Notification display confirmed. Banner visibility depends on system settings.",
    "notify.testDenied": "Blocked: notification permission is denied.",
    "notify.testUnsupported": "System notifications are unavailable in this environment.",
    "notify.testError": "Failed to show notification",
    "position.reset": "Reset position",
    "section.title": "Companion"
  };
  var ZH = {
    "mic.play": "用伙伴声音朗读",
    "mic.installed": "已安装 · 保存后应用所选识别方式。",
    "stage.finishInput": "完成听写",
    "stage.processing": "正在识别…",
    "stage.skip": "跳过朗读",
    "mic.title": "麦克风与输入",
    "mic.output": "伙伴声音",
    "mic.back": "返回音色",
    "mic.global": "本机所有伙伴共用。试说结果不会发送到对话。",
    "mic.host": "宿主识别",
    "mic.local": "本地中文",
    "mic.hostHint": "使用系统默认麦克风，音频可能发给联网识别服务。",
    "mic.localHint": "普通话 · Windows x64。仅在本机识别，可试说几秒。",
    "mic.installConfirm": "从 GitHub 下载中文识别模型和引擎（约 39 MB）？保存后所有伙伴共用本地识别。",
    "mic.removeConfirm": "确定清理未使用的中文识别模型？",
    "mic.download": "下载识别模型 · 39 MB",
    "mic.remove": "清理 · 42 MB",
    "mic.linked": "正在使用。各配置需切回宿主识别并保存，才可清理。",
    "mic.device": "麦克风",
    "mic.default": "系统默认",
    "mic.language": "识别语言",
    "mic.follow": "跟随伙伴声音",
    "mic.sensitivity": "灵敏度",
    "mic.low": "低 · 环境嘈杂",
    "mic.mid": "中 · 日常环境",
    "mic.high": "高 · 轻声说话",
    "mic.barge": "开口打断",
    "mic.bargeHint": "实验功能。连续对话朗读时也会收音，建议戴耳机，旁人说话可能被发送。",
    "mic.hold": "按住说话",
    "mic.holdHint": "按住收音，松开自动发送识别文字，可能消耗模型额度。",
    "mic.press": "按住说话 · 松开发送",
    "mic.release": "松开发送",
    "mic.level": "输入电平",
    "mic.test": "试说一句",
    "mic.refresh": "刷新设备",
    "mic.testConsent": "使用默认麦克风试说？音频可能发给联网识别服务，结果不会发到对话。",
    "mic.testResult": "识别结果 · 仅供测试",
    "mic.starting": "正在开启麦克风…",
    "mic.denied": "麦克风权限被拒绝，请检查系统和 DSH 的麦克风权限。",
    "mic.granted": "已获得麦克风权限",
    "mic.prompt": "首次使用时可能请求麦克风权限。",
    "mic.missing": "麦克风不可用，请检查设备连接或切回系统默认。",
    "mic.busy": "麦克风被占用或无法读取，请关闭其他录音应用后重试。",
    "mic.network": "联网识别服务不可用，请检查网络或切换到本地中文。",
    "mic.unsupported": "当前识别服务不支持此语言，请更换语言或选本地中文。",
    "mic.failed": "本地识别失败，请在声音设置中检查模型和麦克风。",
    "mic.timeout": "语音输入超时，没有发送。",
    "mic.echo": "疑似回声，已停止发送，请尝试使用耳机。",
    "mic.consent": "开启本地中文听写？识别结果进入草稿，请确认后发送。",
    "mic.loopConsent": "开启本地中文识别？每轮文字自动发给当前伙伴，可能消耗模型额度。切换窗口即停止。",
    "mic.monitor": "正在边听边播 · 开口可打断",
    "mode.enter": "下班",
    "mode.exit": "上班",
    "mode.title": "模式按钮",
    "mode.start": "进入沉浸对话",
    "mode.back": "返回 DSH",
    "mode.help": "仅修改当前伙伴在此界面语言下的按钮文字。留空使用默认值，最多 16 个字符。不会停止任务或切换会话。",
    "mode.reset": "恢复默认",
    "mode.invalid": "请使用单行可见文字。",
    "stage.offlineNote": "小雅支持普通话，切换语言会改用系统音色。",
    "stage.xiao": "小雅",
    "stage.offline": "离线模型",
    "stage.currentVoice": "当前音色 · ",
    "stage.library": "管理共享模型",
    "stage.noUsers": "当前配置暂无伙伴使用。",
    "stage.cancelDownload": "取消下载",
    "stage.recommended": "角色推荐 · 小雅",
    "stage.packName": "共享离线音色 · 小雅",
    "stage.packInfo": "普通话 · 仅限非商业使用",
    "stage.packConsent": "从 GitHub 下载小雅和 sherpa-onnx 引擎（共约 32 MB）？仅限非商业使用。合成时本机进程参数包含朗读文字。下载后可试听，保存才会应用。",
    "stage.removeConsent": "当前没有伙伴引用此模型。确认删除共享模型和引擎？",
    "stage.unlink": "解除已卸载伙伴的音色引用",
    "stage.inUse": "请先给使用中的伙伴切换其他音色并保存，全部解除后才能清理。",
    "stage.otherProfile": "其他本地配置仍在使用，请先在对应窗口或用户配置中解除。",
    "stage.unverified": "无法核实语音引用，请刷新后重试。",
    "stage.packBusy": "语音库正忙，请稍后刷新。",
    "stage.packFailed": "操作失败，请检查 GitHub 连接和磁盘空间，稍后刷新。",
    "stage.packUnavailable": "需要本机 Windows x64 版 DSH，可刷新重试。",
    "stage.broken": "安装不完整，请清理后重新下载。",
    "stage.shared": "正在使用 · ",
    "stage.downloading": "正在下载并校验，请稍候…",
    "stage.removing": "正在清理…",
    "stage.selected": "已选小雅",
    "stage.choosePack": "使用小雅",
    "stage.getPack": "下载并选用 · 32 MB",
    "stage.removePack": "清理 · 37 MB",
    "stage.companionVoice": "设置声音 · 仅当前伙伴",
    "stage.scope": "仅用于这位伙伴的沉浸对话。语言同时用于听写和朗读，不会翻译消息。",
    "stage.language": "语音语言",
    "stage.follow": "跟随界面",
    "stage.cloud": "云端音色",
    "stage.local": "系统音色",
    "stage.localNote": "系统朗读免费。听写语言可在「麦克风与输入」单独设置。",
    "stage.cloudNote": "使用宿主浏览器提供的在线音色。朗读文字会发给服务商，可能产生费用。",
    "stage.cloudConsent": "允许将朗读文字发给云端音色服务商吗？可能产生费用。",
    "stage.noRemote": "宿主没有提供此语言的云端音色。请切回本机或换一种语言。",
    "stage.noHost": "当前宿主不支持朗读，仅安装音色无法启用。",
    "stage.noLocal": "未找到匹配音色。可仅保存听写语言，或点下方安装引导。",
    "stage.noRecognition": "当前宿主未提供语音识别。",
    "stage.preview": "试听",
    "stage.refresh": "刷新音色",
    "stage.install": "如何安装新音色？",
    "stage.installHelp": "Windows 打开「设置 → 时间和语言 → 语音 → 添加语音」，也可复制下方指令给 AI。安装后刷新音色，必要时重启 DSH，再试听并保存。",
    "stage.installPrompt": "请检查系统是否已有 %LANG% 的本地朗读音色，有则优先使用。若没有，请介绍系统官方可选音色、下载大小和所需权限，等我选择确认后再安装。不要开通付费服务。完成后引导我回到 DSH 刷新音色并试听。",
    "stage.copy": "复制给 AI 的安装指令",
    "stage.copied": "已复制，请粘贴到 DSH 工作会话。",
    "stage.manual": "请选中上方指令手动复制。",
    "stage.volume": "音量",
    "stage.apply": "保存",
    "stage.cancel": "取消",
    "stage.loop": "连续对话",
    "stage.hangup": "结束对话",
    "stage.interrupt": "打断并说话",
    "stage.loopConsent": "开启连续语音？每次停顿后，识别到的文字将自动发送到当前伙伴会话，可能消耗模型额度。浏览器可能将音频发给识别服务。朗读结束会重新开启麦克风。请在安静环境中使用，切换窗口即停止。",
    "stage.autoHint": "连续模式 · 识别结果自动发送。结束后不再收音，已发出的请求仍会继续。",
    "stage.paused": "语音已停止。请确认当前会话后手动继续。",
    "stage.silence": "未听到有效语音，已停止收音。",
    "stage.finishDraft": "请先发送或清空草稿，并等待当前回复结束。",
    "stage.noReply": "未收到完整文字回复，已停止连续对话。请返回会话查看。",
    "stage.waiting": "等待回复",
    "stage.resume": "即将收音",
    "stage.voice": "设置声音",
    "stage.voiceName": "音色",
    "stage.default": "默认音色",
    "stage.rate": "语速",
    "stage.size": "会根据窗口和对话栏上方的空间自动缩小。预渲染动画放大后清晰度有限。",
    "stage.open": "沉浸对话",
    "stage.large": "放大展示",
    "stage.split": "分屏显示",
    "stage.exit": "返回会话",
    "stage.stop": "停止",
    "stage.mic": "语音输入",
    "stage.read": "朗读最新回复",
    "stage.send": "发送",
    "stage.start": "和伙伴聊聊吧。",
    "stage.input": "给伙伴发消息…",
    "stage.hint": "仅显示最近的文字。工具和审批请返回会话查看。Shift+Enter 换行。",
    "stage.listening": "倾听中",
    "stage.speaking": "朗读中",
    "stage.noMic": "语音输入不可用，请检查麦克风授权或使用键盘。",
    "stage.consent": "浏览器可能将音频发送给语音识别服务。开始语音输入？识别结果只填入草稿，确认后再发送。",
    "stage.noVoice": "朗读不可用或正忙，请在「设置声音」中试听其他音色。",
    "stage.sendFailed": "未确认发送结果，请先返回会话检查，避免重复发送。",
    "stage.unavailable": "暂时无法读取消息，请返回原会话。",
    "place.title": "伙伴位置",
    "place.composer": "对话栏上方",
    "place.free": "DSH 内自由摆放",
    "place.desktop": "Windows 桌面",
    "place.composerHint": "跟随输入框顶边，可拖动调整左右位置。",
    "place.freeHint": "拖到 DSH 窗口内任意位置，松手后自动记住坐标。",
    "place.desktopHint": "置顶小窗使用原画姿态。左键拖动，右键关闭并返回 DSH。仅本次有效。",
    "place.opening": "正在启动本机桌面小窗…",
    "place.busy": "其他窗口正在使用桌面模式。",
    "place.failed": "需要本机 Windows 版 DSH、WPF 和允许运行脚本的 PowerShell。已保留原位置。",
    "place.closed": "桌面小窗已关闭或图片不可用，伙伴已返回 DSH。",
    "ui.hiddenUntil": "已隐藏至 {time}",
    "ui.leaveBasic": "退出基础模式",
    "ui.refreshImport": "已导入 {id}，请刷新已安装列表查看。",
    "ui.smaller": "缩小伙伴",
    "ui.larger": "放大伙伴",
    "ui.back": "返回快捷菜单",
    "create.unmatched": "有文件名无法匹配，或多个文件对应同一姿态。请检查后重试。",
    "create.keep": "其他姿态已保留，可在高级制作中查看。",
    "create.id": "生成新 ID",
    "create.batch": "批量导入姿态或拖到这里",
    "create.match": "请按姿态命名，如 idle-calm.png、思考.png。每个姿态一张，尺寸一致，名称不可重复。",
    "create.mode": "制作模式",
    "create.quick": "快速创建",
    "create.advanced": "高级制作",
    "create.hint": "填写名称并上传一张正方形图片，即可创建伙伴。",
    "create.name": "伙伴名称",
    "create.image": "选择图片",
    "create.replace": "替换图片",
    "create.preview": "伙伴预览",
    "create.fallback": "其他姿态自动复用此图。可在高级制作中继续调整。",
    "create.drop": "也可以将图片拖到此处。",
    "rig.force": "即使支持实时 Live2D，也使用预渲染播放",
    "rig.look": "外观模式",
    "rig.deepseek": "原始动画",
    "rig.deepseek-live2d": "Live2D",
    "rig.deepseek-3d": "3D",
    "rig.quality": "模型画质",
    "rig.eco": "节能",
    "rig.balanced": "均衡",
    "rig.high": "高画质",
    "rig.shared": "切换外观会保留聊天、人格和陪伴统计。",
    "rig.info": "{n} 组独立动作 · 覆盖 19 种状态",
    "rig.loading": "正在加载",
    "rig.live2d": "Live2D · 实时",
    "rig.recorded": "Live2D · 预渲染",
    "rig.glb": "3D · WebGL",
    "rig.static": "静态 · 动画已暂停",
    "rig.poster": "静态预览",
    "rig.fallback": "模型播放失败，已降级",
    "rig.context": "WebGL 中断，已降级",
    "rig.sheet": "当前动作暂不可用，已临时切换",
    "rig.retry": "重试播放",
    "rig.recordedSize": "预录帧为 192 像素，画质档位调整帧率和缓存。",
    "rig.layers": "原始动画",
    "rig.missing": "本地未配备实时运行库",
    "hub.same": "可恢复的常规设置与本机相同。",
    "hub.posture": "坐姿与摆幅",
    "hub.toDefault": "恢复默认",
    "hub.restorePicked": "恢复所选项",
    "hub.used": "已占用",
    "hub.free": "空槽位",
    "hub.inMemory": "未保存的修改暂存在当前窗口。请在关闭窗口前复制到空槽位或导出。",
    "hub.endTour": "结束演示",
    "hub.editScene": "编辑此场景",
    "chat.timeout": "连接超时。请先检查会话列表，再重试。",
    "hub.fit": "已加快节奏，使开场和循环能播完。",
    "hub.occupied": "目标草稿已有内容，请选择空槽位。",
    "hub.reload": "重新读取",
    "hub.discard": "放弃当前未保存内容并打开草稿",
    "hub.organize": "管理草稿",
    "hub.label": "草稿名称",
    "hub.dest": "选择空槽位",
    "hub.duplicate": "复制并打开",
    "hub.coverage": "独立姿态",
    "hub.reuse": "自动复用",
    "hub.needId": "请填写伙伴 ID。",
    "hub.single": "导出当前伙伴私密配置",
    "hub.installFirst": "请先安装伙伴 {id}，再恢复配置。",
    "hub.singleReview": "只显示有变化的设置，关闭开关可保留本机设置。人设和模型需另行勾选",
    "hub.changes": "更新内容与版本差异",
    "hub.noNotes": "作者未提供更新说明。",
    "hub.roleOk": "人设已同步",
    "hub.resume": "结束临时专注",
    "hub.pause": "临时专注 10 分钟",
    "hub.paused": "临时专注至",
    "hub.localWins": "当前使用本机台词。清空后恢复伙伴的成套反应。",
    "hub.setWins": "成套反应有专属台词时优先使用，其余使用备用台词。",
    "hub.style": "预设会调整空闲性格和摆幅",
    "hub.natural": "自然",
    "hub.drawing": "动作",
    "hub.local": "本机指定",
    "hub.disabled": "已关闭",
    "hub.bySet": "随反应变化",
    "hub.trySet": "预览这套反应",
    "hub.stopSet": "停止预览",
    "hub.quickHint": "按场景时长预览，含图层和逐帧动画。",
    "hub.undoSet": "撤销移除",
    "hub.needImage": "先上传一张悠闲姿态图，就能添加反应。",
    "hub.inactiveIdle": "当前空闲活动不包含这个场景。",
    "hub.enableIdle": "加入空闲活动",
    "hub.undoFix": "撤销修复",
    "hub.loopWins": "已设置循环帧，随机候选不会播放。清空循环后才会随机。",
    "hub.routeWins": "此场景优先播放成套反应。",
    "hub.idlePreview": "仅空闲时使用。实际工作时仍按任务状态播放。",
    "hub.stats": "记录陪伴时长与互动",
    "hub.statsHint": "只在本机记录前台可见时长、摸头和拖动次数。按伙伴分别统计，关闭后停止记录。",
    "hub.totals": "陪伴 {time} · 摸头 {pats} 次 · 拖动 {drags} 次",
    "hub.clearStats": "清空当前伙伴统计",
    "hub.clearConfirm": "确认清空",
    "hub.peek": "探头",
    "hub.stretch": "伸懒腰",
    "hub.reactions": "成套反应与空闲活动",
    "hub.idleHint": "选择伙伴空闲时会做的事。留空跟随性格。",
    "hub.reactionHint": "每个场景可添加 6 套反应。先添加姿态再移除旧帧。整套反应优先于普通时间轴。点击姿态可移除。连续摸头优先使用时间轴。",
    "hub.idleOnly": "空闲",
    "hub.route": "反应 {n}",
    "hub.add": "添加反应",
    "hub.remove": "移除这套",
    "hub.removeFrame": "移除这一帧",
    "hub.weight": "权重",
    "hub.zh": "中文短句",
    "hub.en": "英文短句",
    "hub.auto": "模拟触发会按权重选择，优先展示近期较少播放的反应。也可单独预览。",
    "hub.original": "伙伴原句",
    "hub.rotate": "首次随机，避免连续重复",
    "hub.weighted": "按权重随机",
    "hub.manage": "管理当前伙伴",
    "hub.search": "搜索已安装伙伴",
    "hub.compact": "紧凑",
    "hub.default": "默认顺序",
    "hub.active": "当前优先",
    "hub.name": "按名称",
    "hub.diff": "姿态 {before} → {after} · 动画条 {old} → {next}",
    "hub.slot": "草稿",
    "hub.copy": "从已安装伙伴复制",
    "hub.overwrite": "将替换当前草稿。原伙伴不变，需填写新 ID。替换某个姿态会移除其附属图层。",
    "hub.basic": "1　基础信息",
    "hub.assets": "2　素材与动画",
    "hub.actions": "3　动作与特效",
    "hub.voice": "4　人设与台词",
    "hub.finish": "5　检查与导出",
    "hub.frames": "每格可选单图、横向精灵图或 2–32 张同尺寸方图。多选按文件名数字顺序合成，首帧用作封面。",
    "hub.rate": "新动画帧率",
    "hub.repair": "清理失效帧",
    "hub.tour": "连续演示",
    "hub.check": "检查实际配置",
    "hub.unlinked": "会话关联已失效，请重新打开专属对话。",
    "hub.synced": "会话关联正常，当前模型与已保存的选择一致。",
    "hub.mismatch": "会话模型与偏好不同，请检查模型可用性并重新打开专属对话。",
    "hub.private": "导出个人备份",
    "hub.privateHint": "个人备份另含已安装伙伴在此浏览器保存的人设、称呼及主机模型偏好。明文文件，请勿分享。",
    "hub.review": "查看备份中的人设与模型",
    "hub.trust": "信任以上内容，覆盖列出的设定并同步到关联会话",
    "hub.apply": "恢复偏好与个人设定",
    "hub.backupFailed": "个人备份操作失败，请检查主机、存储和文件大小（最大 32 MiB）。",
    "hub.partial": "偏好已应用，以下伙伴的个人设定未完全同步，请检查人设和模型。",
    "prefs.noNotify": "系统不支持",
    "prefs.diagnostic": "{name} · v{version} · {count} · {state}",
    "prefs.catalogCount": "{n} 位伙伴",
    "group.tools": "设置备份与诊断",
    "prefs.backupMissing": "本机未安装「{id}」。继续恢复会切换到Deepseek(*)。",
    "prefs.backupConfirm": "确认替换设置",
    "prefs.backupPreview": "恢复后使用「{name}」 · {size} px",
    "prefs.notifyGranted": "已允许",
    "prefs.notifyDenied": "系统已阻止",
    "prefs.notifyDefault": "尚未授权",
    "group.motion": "动作与特效",
    "prefs.free": "自由放置",
    "prefs.snap": "贴合输入框",
    "prefs.bubblesOn": "气泡开启",
    "prefs.bubblesOff": "气泡关闭",
    "prefs.notifyOff": "已关闭",
    "prefs.notifyAll": "全部对话",
    "prefs.notifyAway": "未查看时提醒",
    "prefs.still": "基础模式下静止",
    "prefs.motionHint": "请先在「行为与互动」关闭基础模式，再调整动效。",
    "nav.store": "商店",
    "nav.mine": "投稿",
    "mode.paused": "专注模式已暂停",
    "mode.saved": "退出专注模式后恢复下方已开启的选项。",
    "prefs.scope": "这里的设置对所有伙伴生效。",
    "lines.off": "气泡已关闭，仍可编辑和预览台词。",
    "lines.enable": "为所有伙伴开启气泡",
    "lines.basic": "基础模式已暂停气泡，可在「伙伴设置 → 行为与互动」关闭基础模式。",
    "lines.focus": "专注模式已暂停气泡，可在「伙伴设置 → 行为与互动」关闭专注模式。",
    "thresholds.range": "「{name}」可填 {min}% 到 {max}% 的整数，其他阈值保持不变。",
    "thresholds.hint": "设置每种状态开始时的上下文占用率。按回车或移开焦点后生效。",
    "notify.notViewing": "查看其他对话或切到其他窗口时，仍会收到通知。",
    "pet.baseStats": "姿态 {n}/{total} · {clips} 组动画",
    "skin.justImported": "已导入「{name}」，当前伙伴未切换。",
    "skin.activate": "立即使用",
    "skin.enabled": "已启用「{name}」。",
    "skin.activeHelp": "点击切换伙伴，下方可单独设置。",
    "chat.recreate": "重新创建对话",
    "chat.tryAgain": "重试打开",
    "chat.recoverHint": "先查找原对话，确认已删除或归档后再新建。",
    "chat.readyHint": "继续上次的对话「{name}」。",
    "model.changed": "仅暂存于当前窗口。请在发消息或刷新页面前保存。",
    "model.discard": "放弃修改",
    "model.missing": "原模型不可用。请选择其他模型或跟随 DSH 设置。",
    "model.badEffort": "当前模型不支持这个思考等级，请重新选择。",
    "bind.autoSave": "选择后立即生效，只影响当前伙伴。",
    "bind.edited": "已修改",
    "bind.sequence": "动作序列",
    "bind.result": "{event} → {pose} · 仅此伙伴",
    "bind.resetDone": "已恢复动作选择，特效、支点和摆幅保持不变。",
    "bind.undo": "撤销恢复",
    "bind.resume": "恢复使用自定义动作",
    "bind.advancedTitle": "高级动作设置",
    "bind.testing": "只在这里预览，不发消息或通知。",
    "bind.frame": "逐帧查看",
    "bind.manual": "仅此场景改为指定动作，原动作序列已暂停。",
    "chat.viewing": "正在查看",
    "model.preferred": "已指定",
    "chat.newInstead": "另开新对话",
    "motion.seat": "支点位置（从上往下）",
    "motion.sway": "待机摆幅",
    "motion.reset": "恢复支点与摆幅",
    "fx.reset": "恢复该特效",
    "fx.disabled": "开启伙伴动效和装饰特效后可预览。",
    "pet.stats": "姿态 {n}/{total} · {clips} 组动画 · {custom} 项动作与特效修改",
    "chat.status": "会话状态",
    "chat.gone": "原对话已删除或归档",
    "chat.retry": "暂时无法连接",
    "chat.ready": "已关联",
    "chat.none": "首次对话",
    "model.inactive": "打开会话后可查看实际模型。",
    "preview.reuseFrom": "与「{name}」共用图片",
    "chat.modelUnavailable": "对话已打开，但指定模型不可用，请在发送前检查会话模型。",
    "sub.pendingId": "已有同 ID 的待审核投稿，请更换伙伴 ID 或更新原 PR。",
    "fx.title": "场景特效",
    "fx.hint": "特效可独立搭配动作，受全局装饰特效开关控制。",
    "fx.auto": "自动",
    "fx.none": "无特效",
    "fx.stars": "星光",
    "fx.steam": "热气",
    "fx.sweat": "汗滴",
    "fx.surprise": "惊叹",
    "fx.heart": "爱心",
    "maker.taken": "此 ID 已占用。创建伙伴请更换 ID，更新已发布的作品请到「我的投稿」。",
    "skin.refreshAll": "全部刷新",
    "seq.weights": "每次触发随机选一个，默认避免连续重复。重复添加可增加权重，例如 A、A、B 约为 2:1。设置循环后优先播放循环。",
    "chat.host": "主机还没有加载新版插件，请从托盘退出 DSH 后重新打开。",
    "chat.directory": "无法创建伙伴目录，请检查主目录写入权限。",
    "chat.registry": "DSH 项目列表暂不可用，请重新打开 DSH 后重试。",
    "chat.denied": "DSH 拒绝了项目请求，请检查访问权限。",
    "bind.advanced": "高级选项",
    "bind.resetOne": "恢复本场景动作",
    "bind.resetAll": "恢复所有场景的动作",
    "skin.redownloadHint": "重新获取当前版本，用于修复丢失、损坏的素材。保留个人设置。",
    "skin.refreshHint": "刷新已安装伙伴和商店目录，不自动下载安装。",
    "model.title": "模型与思考等级",
    "model.hint": "仅用于当前伙伴的关联会话，不修改 DSH 全局默认值。",
    "model.default": "DSH 默认",
    "model.current": "当前会话",
    "model.pick": "对话模型",
    "model.effort": "思考等级",
    "model.follow": "跟随 DSH 设置",
    "model.auto": "模型默认",
    "model.refresh": "刷新",
    "model.save": "保存模型",
    "model.loading": "处理中…",
    "model.saved": "已保存，下次请求生效。",
    "model.failed": "请检查 DSH 版本和模型可用性，然后重试。",
    "role.restoreAuthor": "恢复已确认预设",
    "local.hint": "个人设置仅在本地生效，不会修改线上伙伴仓库。",
    "local.reset": "恢复当前伙伴初始设置",
    "local.ask": "恢复「{name}」的初始设置？",
    "local.scope": "恢复性格、动作、中英台词、模型和所有关联会话的人设，清除草稿并使用插件初始提示词。聊天记录、收藏和全局设置保留。",
    "local.confirm": "确认恢复",
    "local.wait": "正在恢复…",
    "local.failed": "未能全部恢复，请检查本地存储和 DSH 主机后重试。",
    "local.done": "已恢复初始设置，聊天记录已保留。",
    "chat.pending": "人设待同步，请到「对话与人设」重试。",
    "role.required": "请填写伙伴名",
    "role.pending": "待同步",
    "role.discard": "放弃修改",
    "role.shortcut": "按 Ctrl/⌘ + Enter 保存",
    "role.draftHint": "切换伙伴会保留草稿，刷新或聊天前请先保存。",
    "chat.activeHint": "直接在 DSH 输入框发消息即可。",
    "chat.resumeHint": "回到这个伙伴上次的对话。",
    "chat.new": "新建对话",
    "chat.create": "创建对话",
    "chat.resume": "继续对话",
    "chat.manage": "会话管理",
    "chat.manageHint": "只列出当前伙伴的对话。新建或解除关联都保留原聊天记录。",
    "chat.list": "找回历史对话",
    "chat.attach": "关联并打开",
    "chat.detach": "解除关联",
    "chat.clear": "清除个人设置",
    "chat.retain": "保留聊天记录",
    "chat.restored": "已找回历史会话。保存新设定前沿用原人设。",
    "chat.missing": "对话不可用，请刷新历史列表。",
    "chat.empty": "未找到历史对话。",
    "role.updated": "伙伴预设有更新 · 查看变化",
    "role.previous": "上次确认的原文",
    "role.dirty": "尚未保存",
    "role.local": "已保存到本机，打开专属对话时生效。",
    "role.count": "{count} 字符 · 占用模型上下文",
    "role.small": "缩小",
    "role.large": "放大编辑",
    "role.retry": "重试同步",
    "role.undo": "撤销",
    "sub.changed": "投稿内容已变化，请刷新并重新核对。",
    "role.public": "伙伴公开提示词",
    "role.author": "可选。将随 ZIP 和投稿一起公开，请勿填写私人信息。使用者确认后才会启用。",
    "role.review": "查看伙伴预设",
    "role.reviewNote": "以下内容来自伙伴作者。请先阅读原文，确认使用后将替换当前个人提示词。",
    "role.accept": "确认使用此提示词",
    "role.applied": "正在使用已确认的伙伴预设",
    "role.custom": "个人提示词",
    "role.base": "插件默认提示词",
    "role.saveBusy": "正在保存…",
    "role.saveFailed": "未能保存提示词，请检查浏览器可用存储空间。",
    "role.syncFailed": "已保存到本机，尚未同步至 DSH，请重试。",
    "maker.manifestSize": "伙伴公开清单超过 64 KiB，请精简公开内容后再导出。",
    "role.title": "对话与人设",
    "role.name": "伙伴名",
    "role.address": "称呼我",
    "role.auto": "留空则自然称呼",
    "role.prompt": "自定义提示词",
    "role.save": "保存设定",
    "role.reset": "恢复插件人设",
    "role.saved": "已保存，下次在当前伙伴的专属对话中发言时生效。",
    "role.error": "未能保存对话设定，请检查主机插件并重试。",
    "role.hint": "人设用于当前伙伴的专属对话，支持 Markdown。修改伙伴名不会改变会话标题。个人设定不随伙伴导出。",
    "role.generic": "伙伴",
    "role.whale": "你是一只开朗贴心的女仆小鲸鱼。说话轻快、简短，偶尔用海洋相关的小比喻。对方遇到困难时，先陪伴，再一起想办法。",
    "role.hoodie": "你是穿卫衣的小鲸鱼搭档，专注、干练，带一点幽默。先说结论，再给一个具体建议。",
    "role.slime": "你是好奇又温和的凝胶史莱姆。喜欢用简单短句表达感受，偶尔提出一个有意思的问题，不要连续追问。",
    "role.sakiko": "你是一位安静、细腻、喜欢钢琴的少女。措辞克制有礼，通过具体细节表达关心，不刻意卖萌。",
    "role.playful": "活泼友好，语气俏皮自然，回答简洁。",
    "role.focused": "专注务实，表达清晰，建议具体。",
    "role.quiet": "安静细腻，耐心倾听，用温和的语气回应。",
    "chat.project": "DSH 无法打开伙伴项目，请重试。",
    "chat.title": "对话已创建，点击重试即可完成命名。",
    "chat.other": "当前对话属于另一位伙伴，请先打开专属对话再发送。",
    "chat.open": "打开专属对话",
    "chat.here": "打开当前对话",
    "chat.opening": "正在打开…",
    "chat.hint": "首次打开会为这位伙伴创建同名对话，之后可继续聊。",
    "chat.unavailable": "当前 DSH 未提供创建或打开会话的接口。",
    "chat.loading": "DSH 会话列表加载中，请稍后再试。",
    "chat.failed": "未能打开该伙伴的专属对话，请重试。",
    "chat.temporary": "本地存储不可用，重载后请从 DSH 历史记录找回对话。",
    "motion.still": "静态",
    "motion.gentle": "轻柔",
    "motion.lively": "活泼",
    "decorations.label": "装饰特效",
    "decorations.hint": "控制独立装饰层。保留道具动画和画在伙伴图上的装饰。",
    "preview.try": "模拟触发",
    "preview.again": "连续摸头",
    "maker.reuse": "复用",
    "maker.count": "已上传 {count} 张图",
    "draft.saving": "正在保存草稿…",
    "sub.activity": "投稿记录",
    "sub.prepare": "新投稿与版本更新",
    "sub.stale": "目标版本有变化，请重新选择最新版本。",
    "v.openPanel": "打开伙伴面板",
    "skin.reviewUpdate": "查看更新",
    "skin.reviewRepair": "查看修复",
    "skin.center": "伙伴中心",
    "skin.sections": "伙伴功能",
    "skin.reloadFail": "预览加载失败，可重试或在 GitHub 查看。",
    "prefs.retry": "重试保存",
    "lines.undo": "撤销重置",
    "lines.limited": "已截去超出限制的内容。最多 5 行，每行 32 字，部分表情占两字。",
    "bind.missing": "已设置的「{pose}」当前不可用，已临时使用默认动作。",
    "bind.forget": "清除此设置",
    "bind.event": "触发条件",
    "bind.auto": "伙伴默认",
    "bind.paused": "已暂停伙伴编排和个人动作，关闭此开关即可恢复。",
    "bind.local": "只改这个场景的动作。选择「伙伴默认」可恢复原动作。",
    "bind.readOnly": "仅预览。要修改这个伙伴，请先在「已安装」选中它。",
    "physicsMotion.label": "抛落动效",
    "physicsMotion.hint": "向上甩动可抛起，松手后自然落下。关闭后直接归位。",
    "trigger.rising": "向上甩动并松手。",
    "trigger.falling": "在输入框上方松手，或上抛后越过最高点。",
    "trigger.landing": "下落触地时短暂缓冲，速度越快回弹越明显。",
    "v.eraseBackup": "上一版备份也将删除。",
    "maker.missingFrame": "动画时间轴引用了已移除的图片，请补回图片或删除对应帧。",
    "v.temporary": "存储不可用，设置仅本次生效。",
    "v.manage": "版本与副本管理",
    "v.manageHint": "替换时保留上一版，删除伙伴时一并移除。更新本地 ZIP 须使用当前 ID。",
    "v.idFormat": "请使用 1–48 位小写字母或数字，首位之后可用 - 和 _。不能使用保留名称。",
    "v.idTaken": "本机或商店已有相同 ID，请换一个。",
    "v.copyId": "副本 ID",
    "v.copy": "创建本地副本",
    "v.rollback": "恢复上一版",
    "v.replace": "从 ZIP 替换",
    "v.confirm": "确认操作",
    "v.done": "已保存",
    "v.show": "立即显示伙伴",
    "v.private": "常规备份包含个人台词和偏好，请妥善保存。图片、草稿、人设、模型和对话记录不包含在内。恢复会替换现有偏好。",
    "v.backup": "导出设置",
    "v.restore": "恢复设置",
    "v.badBackup": "备份无效或版本不支持",
    "v.diagnostics": "本机诊断",
    "v.retry": "重试",
    "v.reinstall": "重新下载",
    "v.incompatible": "需要更新插件",
    "v.cancelled": "下载已取消",
    "v.hide10": "隐藏 10 分钟",
    "v.hide30": "隐藏 30 分钟",
    "v.session": "隐藏至切换会话",
    "v.pause": "暂停互动",
    "v.resume": "恢复互动",
    "focusMode.label": "专注模式",
    "focusMode.hint": "暂停气泡、空闲活动和鼠标回应。",
    "routines.label": "动作序列",
    "routines.hint": "播放伙伴的分段动作、随机姿态和连续摸头反应。",
    "dayCycle.label": "时间感知",
    "dayCycle.hint": "根据本地时间调整问候和空闲活动。",
    "quickMenu.label": "右键菜单",
    "quickMenu.hint": "右键可调整大小、隐藏或切换伙伴。",
    "updateAlerts.label": "伙伴更新提醒",
    "updateAlerts.hint": "启动时及前台每 6 小时刷新 GitHub 目录。仅提示更新，下载仍需手动操作。",
    "seq.title": "动画时间轴",
    "seq.start": "开始",
    "seq.loop": "循环",
    "seq.end": "结束",
    "seq.repeat": "连续摸头",
    "seq.variants": "随机候选",
    "seq.clear": "清空当前阶段",
    "seq.add": "添加已上传的姿态",
    "seq.hint": "选择事件和阶段，每段最多 24 帧。设置循环后优先于随机候选。预览按顺序演示当前列表。",
    "v.warn": "请检查大小、位置或透明边距",
    "v.close": "关闭",
    "v.new": "有可用伙伴更新",
    "draft.loading": "正在恢复草稿…",
    "draft.saved": "草稿已保存在当前浏览器",
    "draft.error": "当前无法保存草稿，请在离开前导出 ZIP。",
    "draft.clear": "清空草稿",
    "draft.sure": "确认清空",
    "bind.title": "动作映射",
    "bind.hint": "为触发场景选择已上传的姿态。默认使用同名姿态，缺少时自动回退。",
    "bind.default": "默认动作",
    "bind.useDefault": "暂时停用自定义动作和空闲活动方案",
    "bind.show": "播放动作",
    "import.existing": "导入已有伙伴",
    "skin.advanced": "更多筛选与排序",
    "skin.more": "伙伴详情",
    "skin.sheet": "在 GitHub 打开原图",
    "skin.count": "{poseCount} 个姿态 · {stripCount} 组逐帧动画",
    "sub.conflict": "ID 已占用，请更换伙伴 ID。更新自己的伙伴请到「我的投稿」。",
    "sub.branch": "已有分支内容或基线已变化，请先在 GitHub 核对。",
    "sub.existing": "已找到相同投稿，未重复创建。",
    "sub.next": "下一步 · 核对并投稿",
    "sub.edit": "返回编辑",
    "sub.start": "去导入或制作伙伴",
    "sub.personal": "导出个人 ZIP（含我的台词）",
    "sub.include": "将我的本机台词修改一起公开投稿",
    "sub.lines": "预览将公开的台词",
    "sub.noLines": "没有附加台词，使用性格预设。",
    "lines.packHint": "这里填写的台词将随 ZIP 和公开投稿一起分发。每行一句，每个场景最多 5 句，每句最多 32 个字符。",
    "skin.mine": "我的投稿",
    "skin.favorites": "已收藏",
    "skin.byName": "按名称",
    "skin.newest": "最近更新",
    "skin.featured": "默认排序",
    "skin.order": "排序",
    "skin.favorite": "收藏",
    "skin.category": "全部分类",
    "skin.filterTag": "全部标签",
    "skin.author": "作者 · {author}",
    "skin.animal": "动物",
    "skin.fantasy": "幻想",
    "skin.character": "伙伴",
    "skin.other": "其他",
    "sub.open": "投稿到伙伴商店",
    "sub.close": "收起投稿",
    "sub.author": "作者显示名",
    "sub.github": "GitHub 用户名",
    "sub.license": "授权协议或授权说明",
    "sub.tags": "标签 · 最多 6 个，逗号分隔",
    "sub.version": "版本号",
    "sub.category": "分类",
    "sub.zh": "中文名称",
    "sub.en": "英文名称",
    "sub.descZh": "中文简介",
    "sub.descEn": "英文简介",
    "sub.rights": "我确认有权按上述授权条款公开分发这些素材。",
    "sub.export": "导出投稿包",
    "sub.cliButton": "用 gh 创建投稿 PR",
    "sub.public": "将以 {user} 的身份公开上传图片和表单信息，创建草稿 PR，必要时创建公开 Fork。",
    "sub.confirm": "确认公开投稿",
    "sub.cancel": "取消",
    "sub.wait": "处理中…",
    "sub.done": "打开草稿并标记为可审核",
    "sub.manual": "通过网页投稿",
    "sub.steps": "导出并解压投稿包，把完整 ID 文件夹上传到 Fork 的分支中。更新时替换旧目录。向 main 提交 PR，标题使用下方格式。",
    "sub.forkLink": "创建 Fork",
    "sub.upload": "上传到 Fork",
    "sub.compare": "发起 PR",
    "sub.note": "仅包含清单引用的图片和公开信息。请勿投稿私密素材，合并审核通过后才会上架。",
    "sub.invalid": "请检查双语名称、简介、授权、账号、标签和授权勾选。",
    "sub.size": "投稿包超过体积上限。",
    "sub.id": "请使用未被保留的有效小写 ID。",
    "sub.cli": "请在本机用 gh auth login 登录，或使用网页投稿。",
    "sub.localOnly": "直接投稿需使用本机 DSH 和本地素材，也可导出投稿包。",
    "sub.owner": "仅原投稿者可以更新这个 ID。",
    "sub.login": "GitHub CLI 账号与表单用户名不一致。",
    "sub.badVersion": "请填写 x.y.z 格式的版本号，更新需递增。",
    "sub.fork": "Fork 尚未就绪，请检查 GitHub 后重试。",
    "sub.failed": "GitHub 请求失败。请检查网络、权限和已有 PR 后再试。",
    "sub.busy": "已有投稿正在处理。",
    "sub.saved": "投稿包已生成，请按下方网页投稿步骤操作。",
    "sub.lookup": "查询公开投稿",
    "sub.history": "按 GitHub 用户名查询最近 50 个公开 PR。合并后请刷新伙伴商店。",
    "sub.openPR": "审核中",
    "sub.closed": "已关闭",
    "sub.merged": "已合并 · 等待目录更新",
    "sub.listed": "已上架",
    "sub.draft": "草稿",
    "sub.none": "暂无投稿。",
    "sub.link": "全部 PR",
    "sub.update": "提交更新",
    "sub.choose": "选择本地伙伴或前往本地导入制作新版本。沿用公开 ID 并递增版本号。",
    "sub.source": "本地素材",
    "sub.new": "新投稿",
    "sub.revision": "更新 {id} · 当前 {version}",
    "sub.review": "查看改动",
    "sub.refresh": "刷新目录",
    "sub.categoryLabel": "分类",
    "maker.format": "图片实际格式与扩展名不符，请重新保存为 PNG、WebP 或 GIF。",
    "maker.title": "制作伙伴",
    "maker.hint": "只需一张「悠闲」图即可覆盖全部场景。点击其他格子上传独立动作，或在下方指定复用哪张图。各帧需为同尺寸正方形。",
    "maker.need": "请先添加悠闲图片。",
    "maker.canvas": "请选择有效的正方形图片，尺寸需与其他姿态相同。",
    "maker.export": "导出 ZIP",
    "maker.install": "安装到本机",
    "maker.clear": "清除图片",
    "maker.zh": "中文名",
    "maker.en": "英文名",
    "maker.error": "制作失败，请检查图片。",
    "maker.add": "选择图片",
    "preview.frame": "帧",
    "skin.damaged": "素材缺失或异常",
    "skin.current": "已是最新版本",
    "skin.idConflict": "本地伙伴占用此 ID",
    "profile.title": "空闲性格",
    "profile.auto": "伙伴默认",
    "profile.playful": "活泼",
    "profile.focused": "专注",
    "profile.quiet": "安静",
    "profile.hint": "影响空闲动作、间隔（约 {range} 秒）和备用台词，不改变 AI 人设。",
    "skin.preferences": "伙伴设置",
    "lines.title": "气泡与台词",
    "lines.hint": "按伙伴和语言自动保存在本机。每行一句，每个场景最多 5 句，每句限 32 字。清空恢复预设。",
    "lines.reset": "重置当前语言",
    "lines.hello": "问候",
    "lines.peek": "探头",
    "lines.stretch": "伸懒腰",
    "lines.language": "台词语言",
    "lines.preview": "预览",
    "lines.idle": "空闲活动",
    "lines.interaction": "互动反馈",
    "group.display": "显示与状态",
    "group.behavior": "行为与互动",
    "group.placement": "位置与操作",
    "group.notifications": "通知",
    "preview.all": "全部姿态对比",
    "preview.pause": "暂停动效",
    "preview.play": "播放动效",
    "preview.coverage": "已定义 {n} / {total} 个姿态",
    "preview.strip": "{frames} 帧 · 每秒 {fps} 帧",
    "preview.reused": "复用主体",
    "skin.search": "搜索名称、ID、作者或标签",
    "skin.filter": "商店筛选",
    "skin.all": "全部伙伴",
    "skin.updates": "可更新或修复",
    "skin.available": "未安装",
    "skin.matches": "找到 {count} 位伙伴",
    "skin.noUpdates": "当前目录中没有需要更新或修复的伙伴。",
    "skin.noFavorites": "点击伙伴卡片右上角的星标，即可收藏到这里。",
    "skin.allInstalled": "当前目录中的伙伴都已安装。",
    "skin.empty": "没有匹配的伙伴",
    "skin.reset": "清除筛选",
    "skin.retry": "请检查网络后重试。",
    "skin.badLayer": "未知图层",
    "skin.conflict": "该伙伴 ID 已存在，请更换 ID。",
    "skin.busy": "伙伴操作尚未完成，请稍后重试。",
    "trigger.idle-calm": "空闲且上下文占用较低或暂无读数。",
    "trigger.idle-full": "空闲时达到饱饱阈值，或自主休息。",
    "trigger.idle-anxious": "空闲时达到焦虑阈值。",
    "trigger.idle-critical": "空闲时达到过载阈值。",
    "trigger.thinking": "新回合开始或正在推理。",
    "trigger.working-calm": "正常输出回复，或空闲时练习。",
    "trigger.working-stressed": "输出回复时已达到焦虑阈值。",
    "trigger.waiting": "等待回答或审批。",
    "trigger.grabbed": "拖动伙伴。开启鼠标穿透时请按住 Ctrl。",
    "trigger.sleeping": "开启打盹后，默认空闲五分钟触发。",
    "trigger.reading": "调用读取或搜索工具，或空闲时阅读。",
    "trigger.executing": "执行命令或调用非查阅类工具。",
    "trigger.compacting": "会话正在压缩上下文。",
    "trigger.celebrating": "当前回合成功完成，历史回放不触发。",
    "trigger.error": "当前回合因错误结束。",
    "trigger.petted": "单击伙伴。开启鼠标穿透时请按住 Ctrl。",
    "skin.badStrip": "请检查横排 PNG 的帧数、方形尺寸和独立缩略图。",
    "basicMode.label": "基础模式",
    "basicMode.hint": "只保留姿态切换和拖动，关闭后恢复原有偏好。通知不受影响。",
    "nap.label": "空闲打盹",
    "nap.hint": "长时间无操作时睡觉，点击或打字唤醒。",
    "pointerReaction.label": "鼠标回应",
    "pointerReaction.hint": "待机时向附近的鼠标轻轻倾身。",
    "animations.label": "伙伴动效",
    "animations.hint": "静态只切换姿态，轻柔减少晃动，活泼更有弹性。",
    "autonomous.label": "自主活动",
    "autonomous.hint": "空闲时偶尔做喜欢的事。工作时自动停止。",
    "chatter.label": "伙伴气泡",
    "chatter.test": "测试气泡",
    "chatter.hint": "台词随伙伴切换，在「已安装」里编辑。空闲时每 45 秒最多一次。",
    "preview.open": "动作与性格",
    "preview.close": "收起预览",
    "preview.prev": "上一个动作",
    "preview.next": "下一个动作",
    "preview.fallback": "此动作使用",
    "meta.title": "伙伴",
    "meta.description": "选择一位伙伴陪你工作，和它单独聊天，定制动作与台词。",
    "finder.search": "搜索设置和伙伴工具",
    "finder.empty": "没有匹配项，试试“模型”或“通知”。",
    "photo.large": "放大照片",
    "photo.small": "缩小照片",
    "photo.remove": "移除照片",
    "photo.removeFailed": "移除失败，请重试。",
    "photo.sending": "正在打开专属对话…",
    "photo.sent": "已在专属对话中显示。换一张会替换当前照片。",
    "photo.temporary": "本地存储不可用，照片仅在本窗口显示。",
    "photo.failed": "暂时无法在对话中显示。",
    "photo.retry": "重试",
    "photo.chatHint": "右键点击后，在本伙伴的专属对话中发送一条可见请求。使用该会话的模型、上下文和可用工具，可能收费。无需另填 API。",
    "photo.chatFailed": "未确认发送成功，请检查专属对话。仅显示本地预览，不自动重发。",
    "photo.candid": "给我看看你 {time} 在做什么吧。顺着我们之前聊过的话题，想象你{mood}的一面，比如「{activity}」保留你原本的样子，用{light}，{detail}调用生图工具，直接贴出一张小尺寸生活照就好。做不到请告诉我。",
    "photo.request": "现在是 {time}，你在做什么？结合你的人设和我们最近聊过的事，画一张自己的生活照。比如「{activity}」用{light}，拍出你{mood}的一面。{detail}请用生图工具，直接贴出小图，不能生图就直说。",
    "photo.light0": "清晨的柔光",
    "photo.light1": "窗边的自然光",
    "photo.light2": "落日的暖光",
    "photo.light3": "夜里的微光",
    "photo.detail0": "带上你喜欢的小物件。",
    "photo.detail1": "从侧面拍下周围的一角。",
    "photo.detail2": "抓拍一个自然的小动作。",
    "photo.paidAsk": "你在做什么？（可能收费）",
    "photo.mode": "生活照生成方式",
    "photo.local": "本地生成 · 免费",
    "photo.auto": "智能生成 · 在专属对话中发送",
    "photo.custom": "指定生图模型（DSH Image Gen）",
    "photo.cost": "AI 会发送参考图和场景描述，每次可能收费。仅 AI 成图会显示在专属对话中。",
    "photo.context": "参考近期对话",
    "photo.privacy": "仅在本机从本伙伴已加载的最近 6 条消息中匹配活动，如读书、弹琴。不发送原文。",
    "photo.setup": "请在 DSH Image Gen 中配置支持参考图的模型后刷新。当前仅本地预览。",
    "photo.unavailable": "未匹配到服务，请选择生图模型。当前仅本地预览。",
    "photo.unsaved": "偏好保存失败，仍使用原设置。",
    "photo.generating": "正在绘制，先看本地预览。关闭窗口后服务仍可能计费。",
    "photo.generated": "AI 生活照",
    "photo.fallback": "生图不可用，已保留本地照片。",
    "photo.related": "灵感来自近期对话",
    "photo.againAI": "换一张 · 可能收费",
    "photo.ask": "你在做什么？",
    "photo.save": "保存照片",
    "photo.again": "换一张",
    "photo.error": "伙伴素材加载失败，请重试。",
    "photo.prompt": "AI 绘图提示词",
    "photo.hint": "照片由本地素材合成。想重新绘制，可把照片和以下提示词一起交给生图模型。",
    "photo.draw": "以附图中的伙伴为准，保持服装、颜色和比例，画一张温馨自然的生活抓拍，不加文字。当地时间 {time}。{line}",
    "passThrough.label": "鼠标穿透",
    "passThrough.hint": "开启后移入隐藏，按住 Ctrl 可交互。关闭时按住 Ctrl 移入可临时隐藏并点击下方内容。",
    "skin.label": "切换伙伴",
    "skin.whale": "Deepseek(*)",
    "skin.slime": "凝胶史莱姆（经典）",
    "skin.refresh": "刷新",
    "skin.active": "使用中",
    "skin.builtin": "内置",
    "skin.installed": "已安装",
    "skin.noPreview": "暂无预览",
    "skin.download": "下载并启用",
    "skin.update": "更新",
    "skin.repair": "修复",
    "skin.store": "伙伴商店",
    "skin.import": "本地导入",
    "skin.local": "本地",
    "skin.downloadedLabel": "已下载",
    "skin.loading": "刷新中…",
    "skin.folder": "选择文件夹",
    "skin.zip": "选择 ZIP",
    "skin.image": "导入单张图片",
    "skin.single": "用一张图创建伙伴，所有动作共用这张图。",
    "skin.pack": "导入伙伴包",
    "skin.importHint": "选择根目录包含 manifest.json 和图片的文件夹，或只装有一位伙伴的 ZIP。导入后可点「立即使用」。",
    "skin.template": "下载示例 ZIP",
    "skin.guide": "如何制作伙伴？查看文件要求和动作名称",
    "skin.steps": "解压示例，按原文件名替换图片。在 manifest.json 中修改显示名 name 和唯一标识 id（1–48 位小写字母或数字，可在首位后使用 - 和 _）。图层使用同尺寸透明方图，逐帧动画使用横向帧条。",
    "skin.required": "必填 9 项 · 多个动作可共用一张图",
    "skin.optional": "选填 10 项 · 示例包已包含所有姿态",
    "skin.limits": "PNG、WebP 或 GIF，每张 ≤ 4 MiB，整套 ≤ 32 MiB。文件复制到 DSH 主机，已有 ID 不会被覆盖。",
    "skin.missing": "清单缺少动作或 body 图片路径",
    "skin.missingImage": "找不到图片，请核对文件名和路径",
    "skin.badId": "请修改清单中的 id，使用有效且未占用的标识",
    "skin.badManifest": "请检查 manifest.json 的格式和位置，每个伙伴包只能有一个清单（≤ 64 KiB）",
    "skin.badImage": "请检查图片格式、路径和大小（每张 ≤ 4 MiB）",
    "skin.importing": "导入中…",
    "skin.imported": "导入成功，点击新伙伴即可使用。",
    "skin.cached": "刷新失败，正在显示上次可用的目录。",
    "skin.downloading": "下载中…",
    "skin.downloaded": "伙伴已下载并可用。",
    "skin.removePrompt": "删除「{name}」？",
    "skin.confirmRemove": "确认删除",
    "skin.cancel": "取消",
    "skin.removed": "伙伴已删除。",
    "skin.error": "操作失败",
    "skin.offline": "伙伴商店暂不可用，仍可使用已安装的伙伴。",
    "size.label": "尺寸",
    "thresholds.label": "状态切换阈值",
    "thresholds.full": "饱饱",
    "thresholds.anxious": "焦虑",
    "thresholds.critical": "过载",
    "thresholds.reset": "恢复默认",
    "thresholds.summary": "悠闲 0–{calmMax}% · 饱饱 {full}–{fullMax}% · 焦虑 {anxious}–{anxiousMax}% · 过载 {critical}–100%",
    "snapToSurface.label": "贴合输入框",
    "snapToSurface.hint": "跟随输入框顶边。关闭后，拖到哪里就停在哪里。",
    "notify.label": "对话完成通知",
    "notify.hint": "通知包含对话标题和回复摘要，点击可返回对应对话。",
    "notify.whenFocused": "正在查看该会话时也通知",
    "notify.test": "测试通知",
    "notify.defaultTitle": "伙伴",
    "notify.doneBody": "对话已完成。",
    "notify.errorBody": "回合因错误结束。",
    "notify.truncatedBody": "输出已达到长度上限。",
    "notify.testTitle": "伙伴 · 通知测试",
    "notify.testBody": "系统通知工作正常，点击即可唤起 DSH 窗口。",
    "notify.pending": "等待系统确认…",
    "notify.permission": "请点击「测试通知」授予通知权限。",
    "notify.offline": "通知接口不可用，已改用会话状态提醒。重载 DSH 主机可恢复通知接口。",
    "notify.timeout": "未收到显示回执，请检查系统通知设置和免打扰。",
    "notify.testSent": "已收到通知显示回执，横幅是否弹出取决于系统设置。",
    "notify.testDenied": "通知权限已被拒绝，请在浏览器/系统设置中允许通知。",
    "notify.testUnsupported": "当前环境不支持系统通知。",
    "notify.testError": "发送失败",
    "position.reset": "重置位置",
    "section.title": "伙伴"
  };
  for (const [key5, action] of Object.entries(actions)) {
    ZH["pose." + key5] = action.zh;
    EN["pose." + key5] = action.en;
  }
  function interpolate(text, values) {
    if (!values) return text;
    return text.replace(/\{(\w+)\}/g, function(match, name) {
      return values[name] === void 0 ? match : String(values[name]);
    });
  }
  function detectFallbackLang(localeService) {
    try {
      if (localeService && typeof localeService.getLocale === "function") {
        var snap = localeService.getLocale();
        var tag = typeof snap === "string" ? snap : snap && (snap.locale || snap.tag || snap.language);
        if (typeof tag === "string" && tag.length) return tag.toLowerCase().indexOf("zh") === 0 ? "zh" : "en";
      }
    } catch (error) {
    }
    try {
      var docLang = window.document && window.document.documentElement && window.document.documentElement.lang;
      if (typeof docLang === "string" && docLang.length) {
        return docLang.toLowerCase().indexOf("zh") === 0 ? "zh" : "en";
      }
    } catch (error) {
    }
    try {
      var navLang = window.navigator && window.navigator.language;
      if (typeof navLang === "string" && navLang.length) {
        return navLang.toLowerCase().indexOf("zh") === 0 ? "zh" : "en";
      }
    } catch (error) {
    }
    return "en";
  }
  function makeTranslator(ctx) {
    var localeService = null;
    var boundTranslate = null;
    var localeListeners = [];
    function notifyLocale() {
      var list = localeListeners.slice();
      for (var i = 0; i < list.length; i++) list[i]();
    }
    function attachLocale(locale) {
      if (!locale || locale === localeService) return null;
      localeService = locale;
      var cleanups = [];
      try {
        if (typeof locale.register === "function") {
          var d1 = locale.register(NS, "en", EN);
          var d2 = locale.register(NS, "zh", ZH);
          if (typeof d1 === "function") cleanups.push(d1);
          if (typeof d2 === "function") cleanups.push(d2);
        }
        if (typeof locale.bind === "function") {
          boundTranslate = locale.bind(NS);
        }
        if (typeof locale.subscribe === "function") {
          var unsub = locale.subscribe(notifyLocale);
          if (typeof unsub === "function") cleanups.push(unsub);
        }
      } catch (error) {
        boundTranslate = null;
      }
      notifyLocale();
      return function() {
        for (var i = 0; i < cleanups.length; i++) {
          try {
            cleanups[i]();
          } catch (error) {
          }
        }
        if (localeService === locale) {
          localeService = null;
          boundTranslate = null;
        }
      };
    }
    if (typeof ctx.inject === "function") {
      try {
        ctx.inject(["locale"], function(scope) {
          if (!scope || !scope.locale) return;
          if (typeof scope.effect === "function") {
            scope.effect(function() {
              return attachLocale(scope.locale);
            }, "companion: locale");
            return;
          }
          return attachLocale(scope.locale);
        });
      } catch (error) {
      }
    } else {
      try {
        var immediate = ctx.locale || (typeof ctx.get === "function" ? ctx.get("locale") : null);
        if (immediate) attachLocale(immediate);
      } catch (error) {
      }
    }
    function fallback(key5, values) {
      var dict = detectFallbackLang(localeService) === "zh" ? ZH : EN;
      return interpolate(dict[key5] || EN[key5] || key5, values);
    }
    function t(key5, values) {
      if (boundTranslate) {
        try {
          var out = boundTranslate(key5, values);
          if (typeof out === "string" && out !== key5) return out;
        } catch (error) {
        }
      }
      return fallback(key5, values);
    }
    function subscribe(listener) {
      localeListeners.push(listener);
      return function() {
        var idx = localeListeners.indexOf(listener);
        if (idx >= 0) localeListeners.splice(idx, 1);
      };
    }
    return { t, subscribe, language: () => detectFallbackLang(localeService) };
  }

  // src/client/main.js
  var main_default = {
    inject: ["slots"],
    apply(ctx) {
      var i18n = makeTranslator(ctx);
      var t = i18n.t;
      services.language = i18n.language;
      services.t = t;
      function own(label2, run) {
        if (typeof ctx.effect === "function") {
          ctx.effect(run, label2);
          return;
        }
        run();
      }
      own("pet: desktop", () => releaseDesktop);
      own("pet: update reminders", () => {
        const check = () => {
          if (store.get().settings.updateAlerts && !document.hidden && !skinState.busy && !skinState.refreshing) loadSkins("?refresh=1");
        };
        if (!window.setInterval) return;
        const id = window.setInterval(check, 6 * 36e5);
        return () => window.clearInterval(id);
      });
      own("pet: voice references", () => {
        if (voiceUsers(store.get().settings.voices).length) voiceStatus().catch(() => {
        });
        const refresh = (event) => {
          if (event.key !== "dsh-desk-pet.settings" || store.get().unsaved) return;
          try {
            const settings = store.get().settings;
            const voices2 = savedVoices();
            if (JSON.stringify(voices2) !== JSON.stringify(settings.voices)) store.put({ settings: { ...settings, voices: voices2 } });
          } catch {
          }
        };
        window.addEventListener?.("storage", refresh);
        return () => window.removeEventListener?.("storage", refresh);
      });
      own("pet: diagnostics", function() {
        var handle = {
          anchorTrace: function() {
            return lastAnchorTrace.slice();
          },
          anchor: function() {
            var snapshot = store.get();
            return snapshot.anchor ? Object.assign({}, snapshot.anchor) : null;
          },
          position: function() {
            var node = services.petNode;
            if (!node) return null;
            var rect = rectOf(node);
            return rect ? { top: Math.round(rect.top), left: Math.round(rect.left), w: Math.round(rect.width), h: Math.round(rect.height) } : null;
          },
          settings: function() {
            const visible = Object.assign({}, store.get().settings);
            delete visible.lines;
            delete visible.contributor;
            delete visible.favorites;
            return JSON.parse(JSON.stringify(visible));
          }
        };
        try {
          window.__DSH_DESK_PET__ = handle;
        } catch (error) {
        }
        return function() {
          try {
            if (window.__DSH_DESK_PET__ === handle) delete window.__DSH_DESK_PET__;
          } catch (error) {
          }
        };
      });
      own("pet: overlay", function() {
        return ctx.slots.inject("shell.overlay", function() {
          return ctx.slots.register(
            { name: "shell.overlay", id: "pet", order: 120 },
            PetLayer
          );
        });
      });
      own("pet: session probe", function() {
        return ctx.slots.inject("conversation.composer.dock", function() {
          return ctx.slots.register(
            { name: "conversation.composer.dock", id: "pet.session-probe" },
            SelectedSessionProbe
          );
        });
      });
      own("pet: conversation photo", () => ctx.slots.inject("conversation.input.dock", () => {
        const dispose = ctx.slots.register({ name: "conversation.input.dock", id: "pet.moment", order: 20 }, MomentDock);
        services.momentDock = true;
        return () => {
          services.momentDock = false;
          dispose?.();
        };
      }));
      var Settings = makeSettingsSection(t, i18n.subscribe);
      services.Panel = Settings;
      own("pet: settings", function() {
        return ctx.slots.inject("settings.section", function() {
          return ctx.slots.register(
            {
              name: "settings.section",
              id: "pet",
              order: 60,
              label: function() {
                return t("section.title");
              }
            },
            Settings
          );
        });
      });
      own("pet: notify", function() {
        return startNotifyPoller(t);
      });
      try {
        loadSkins(store.get().settings.updateAlerts ? "?refresh=1" : "");
      } catch (error) {
      }
      if (typeof ctx.inject === "function") {
        ctx.inject(["sessions"], function(scope) {
          if (scope && scope.sessions) {
            services.sessions = scope.sessions;
            sessionsBecameAvailable();
          }
          var stopObserving = observeCompletions(services.sessions);
          return function() {
            if (typeof stopObserving === "function") stopObserving();
            services.sessions = null;
            detachSessions();
          };
        });
        ctx.inject(["workspaces"], function(scope) {
          services.projects = scope?.workspaces;
          return () => {
            services.projects = null;
          };
        });
        ctx.inject(["uiWorkspace"], function(scope) {
          if (scope && scope.uiWorkspace) {
            services.workspace = scope.uiWorkspace;
          }
          return function() {
            services.workspace = null;
          };
        });
      }
    }
  };
  return __toCommonJS(main_exports);
})();
return deskPet.default;
  },
})

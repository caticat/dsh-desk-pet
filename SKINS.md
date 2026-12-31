# DSH Companion · 伙伴制作规范 / Companion authoring guide

## 在本机制作 / Create locally

默认使用「快速创建」填写名称并上传一张正方形图片。ID 自动生成，其他姿态复用图片。切换「高级制作」可修改 ID、双语名称、性格、姿态和台词。两个模式共用草稿，安装后可在提示中启用。

Start with **Quick create** for a name and one square image. The ID is generated and other poses reuse the image. Switch to **Advanced editor** to edit the ID, bilingual names, personality, poses and phrases. Both modes share the draft. Enable the companion from the installation notice.

**批量导入**　在高级制作中选择多张同尺寸图片，或直接拖入快速创建区。按姿态键或当前语言的姿态名命名，如 `idle-calm.png`、`thinking.png`、`查阅.png`。先核对映射再确认。替换会移除该姿态原有图层。若要把多张图合成一个动作，请在单个姿态格中多选。

**管理草稿**　浏览器支持 IndexedDB 时可保存 5 份草稿。展开管理区查看缩略图和保存时间。存储不可用时请在退出前导出 ZIP。已安装的 ID 仍可导出备份，生成新 ID 会创建另一位伙伴。

**Batch import** accepts one matching-size image per pose. Use pose keys or localized labels as filenames. Review the mappings before confirming. Replacing a pose removes its previous layers. To animate one pose, select several frames inside its individual tile.

**Manage drafts** shows up to five local drafts with thumbnails and save times. Export a ZIP if browser storage is unavailable. An installed ID can still be exported. Generate a new ID to install a separate companion.

## 伙伴公开提示词 / Public companion prompt

可在「本地导入 → 制作伙伴 → 伙伴公开提示词」填写一段可选的多行文本，或在 manifest.json 顶层填写 `persona`。例如：

```json
{
  "persona": "## 性格\n温柔、耐心，喜欢钢琴。\n\n## 说话方式\n回答简短，不频繁使用感叹号。"
}
```

这段文字随 ZIP 和投稿公开。不要在这里填写私人称呼或个人信息。公开清单整体限制为 64 KiB。用户在「已安装 → 对话与人设」确认后才会使用。私人的自定义提示词独立存储，不受清单大小限制。

The optional top-level `persona` string is public author text. The complete manifest must fit in 64 KiB. Users must opt in after reviewing the text. Private overrides never enter a public pack.

## 文件约定 / Pack format

| 项目 / Item | 要求 / Requirements |
|---|---|
| manifest.json | UTF-8, ≤ 64 KiB, one per ZIP. Use the folder root for directory imports. |
| id | 1–48 lowercase ASCII letters, digits, hyphen or underscore. Start with a letter or digit. Avoid reserved Windows names and built-in IDs. |
| name | Provide zh and en. Set version to a semantic version such as 1.0.0. |
| PNG / WebP / GIF | ≤ 4 MiB each. Keep the whole ZIP and its extracted contents within 32 MiB and 256 entries. |
| Artwork | Use matching square transparent canvases, preferably 256 or 512 px. The visual maker requires equal dimensions. Keep all layers aligned. |
| Layers | tail, ahoge, body, earL, earR, blink, fxL, fxR. Each defined pose needs body. Use relative paths. |
| Animation | One strip per pose on body, tail, fxL or fxR. Horizontal PNG, 2–32 square frames, 1–24 fps. Use a separate static preview for an animated idle-calm body. |

### 姿态 / Poses

制作器只需上传「悠闲」图。其余格子会标明复用来源。「动作映射」可让多个场景引用同一张已上传的图片，上传独立图片后该格恢复独立显示。制作器不会把同一映射目标重复写入 ZIP。手写清单仍需提供必需的姿态键，可让多个键引用同一个文件。

可选的 `motion.tempo` 为轻柔模式的呼吸、等待和工作动作设置速度倍率，范围 0.75–1.25，默认 1。动画条帧率、任务时长和抛落物理独立计算。完成姿态的 fxL 或 fxR 动画条按装饰特效处理，轻柔模式播放一次。需要始终保留的画面请放在主体层。

- 必需 / Required — idle-calm, idle-full, idle-anxious, idle-critical, thinking, working-calm, working-stressed, waiting, grabbed.
- 可选 / Optional — sleeping, reading, executing, compacting, celebrating, error, petted, rising, falling, landing.

2.1.0 起，上升和下落默认复用 grabbed，着陆复用 idle-calm。可提供同画布、同缩放的独立图层。运行时根据速度控制倾斜、拉伸和回弹，动作持续时间由物理模拟决定。

From 2.1.0, rising and falling fall back to grabbed. Landing falls back to idle-calm. Keep custom layers aligned and at the same scale. Velocity controls lean and compression. Physics determines the duration of each phase.

制作器输出单层主体包。高级分层或帧动画请解压后编辑清单。以下片段合并到完整示例内，保留其他必需姿态。

The maker exports body artwork. For layers or animation, unpack the ZIP and merge this fragment into the full manifest. Keep the other required poses.

```json
{
  "poses": { "reading": { "body": "reading.png", "fxL": "pages.png" } },
  "motion": {
    "personality": "quiet",
    "pastimes": ["peek", "reading"],
    "strips": { "reading": { "layer": "fxL", "frames": 16, "fps": 8 } }
  }
}
```

### 校验 / Validation

```sh
node scripts/inspect-skin.mjs assets/my-pet.zip
node scripts/inspect-skin.mjs ./my-pet
```

检查器不安装伙伴。它检查文件、图层、帧数和 PNG 画布，无法判断人物是否一致。发布前请确认素材授权，保留原稿。

The inspector does not install anything. File and dimension checks cannot verify character identity. Review all poses visually, keep the originals and verify artwork permissions before distribution.

## 模式按钮 / Mode buttons

皮肤可在 `manifest.json` 顶层提供按钮文案。两个方向和两种语言都可单独省略。每项最多 16 个字符，建议中文 2–6 字。文案只控制显示，不改变按钮行为。

```json
{
  "modeLabels": {
    "zh": { "enter": "去散步", "exit": "回工位" },
    "en": { "enter": "Take a break", "exit": "Back to work" }
  }
}
```

`enter` opens immersive chat. `exit` returns to DSH. Personal overrides take priority, followed by the skin and finally the built-in labels for the current UI language.

## 推荐音色 / Recommended voice

在 `manifest.json` 顶层添加可选字段 `"recommendedVoice": "xiao-ya-int8"`。当前仅识别此 ID，对应普通话小雅（非商业使用，Windows x64）。未知 ID 会忽略。请勿在皮肤中附带模型、下载地址、安装脚本、密钥或个人录音。插件自行维护安装包来源、版本、校验值和共享目录。用户在「设置声音」确认后才下载并自行决定是否保存。

An optional top-level `recommendedVoice` selects a suggestion from the plugin catalog. Only `xiao-ya-int8` is currently supported. Never include binaries, credentials or install commands in a skin. Installation and activation require user action.

## Optional bilingual speech · 可选双语台词

```json
{
  "speech": {
    "zh": { "hello": ["我来啦！", "你好呀！"], "petted": "再摸一下～" },
    "en": { "hello": ["Here I am!", "Hello!"], "petted": "One more pat!" }
  }
}
```

Events in order are hello, petted, waiting, celebrating, error, idle-full, reading, working-calm, peek and stretch. Use a single string or a list of 1–5 distinct strings of up to 32 UTF-16 units per language and event. Omit unused entries. Local edits override companion lines. Missing entries use personality defaults. The master speech switch controls display. See [community submission](COMMUNITY.md).

依次对应问候、摸头、等待确认、完成、出错、饱饱、空闲阅读、轻松输出、探头和伸懒腰。每种语言和场景可用单句或 1–5 句纯文本数组，可留缺。清空本机修改后回到伙伴台词或性格预设。

## 伙伴动作映射 / Action mapping

```json
{
  "motion": {
    "bindings": { "compacting": "reading" },
    "pastimes": ["reading", "idle-full", "working-calm"]
  }
}
```

映射只改变画面，保留原事件优先级和触发逻辑。按顺序选择映射目标、同名姿态、内置回退键和悠闲姿态，始终使用同一伙伴。只映射一次，不递归。空闲活动可选 peek、stretch、idle-full、reading 和 working-calm。开启默认动作后忽略映射和自定义空闲列表，保留该伙伴的图层、动画条和性格。

Map an event to a pose in the same companion. The player resolves one mapping, then tries the event’s own pose, its fallback and Calm. Default mode ignores bindings and custom pastimes. The event itself and its priority stay unchanged. An example with all 19 poses is in [my-pet.zip](assets/my-pet.zip).

### 个人设置与伙伴默认值 / Personal overrides

在「已安装 → 动作与性格」为场景指定姿态后，该场景直接播放选中的姿态，暂停该场景原有的动作序列。选择「伙伴默认」即可恢复。若伙伴更新后缺少选中的姿态，插件临时使用伙伴默认行为。点击「清除此设置」可移除失效选择。开启「使用默认动作和空闲活动」会暂时跳过所有个人动作、伙伴序列、映射及自定义空闲列表。

An explicit pose under **Installed → Actions and personality** takes priority over that event’s sequence and mapping. **Companion default** clears the override. If a companion update removes a selected pose, the companion default runs until the pose returns or the user clears the choice. The default actions switch suspends overrides, sequences, mappings and custom pastimes.

## 2.0 动画时间轴 / Timelines

```json
{
  "minPluginVersion": "2.0.0",
  "motion": {
    "sequences": {
      "reading": { "fps": 5, "start": ["thinking"], "loop": ["reading"], "end": ["thinking"] },
      "compacting": { "variants": ["reading", "compacting"] },
      "petted": { "fps": 3, "loop": ["petted"], "repeat": ["petted", "celebrating"] }
    }
  }
}
```

- 每个阶段最多 24 个已定义的姿态键，可重复，fps 为 1–12，默认 4。循环存在时优先使用循环，未设循环时从 variants 随机选一项。上次摸头反应结束前再次摸头会使用 repeat。
- 返回空闲时播放收尾，最多 800 毫秒。新任务、审批、拖拽和切换会话会打断播放。基础模式、关闭伙伴动效、关闭动作序列或使用默认动作会停用自定义序列。旧伙伴仍可使用。
- 制作器对比透明边距、中心和底线，偏移超过约 10% 画布或高度相差超过 20% 提示复查。姿态不同造成的变化需人工判断。GIF 轮播用于快速检查 19 种姿态，独立动画条与时间轴需在插件中检查。
- Each phase references up to 24 existing pose keys at 1–12 fps. Repeat overrides the loop for rapid pats. Variants are used without a loop. End frames play only on return to idle, capped at 800 ms. A higher-priority event interrupts immediately. Review warnings are advisory.

## 特效与随机候选 / Effects and alternatives

按场景设置 motion.effects，可选 stars、heart、steam、sweat、surprise、none，省略则自动选择。motion.decorations 指定每个姿态的装饰层，关闭装饰时隐藏这些层，主体图内的效果无法单独隐藏。无 loop 时从 variants 抽取，同一动作出现两次即拥有两份权重。候选均不重复时尽量避免连续播放同一动作。

Set effects per event and mark decorative layers per pose. Omit effects for automatic selection. Built-in artwork remains visible. Without a loop, each entry in variants counts as one vote. Here reading has twice the weight of idle-calm.

    { "motion": {
      "effects": { "celebrating": "stars" },
      "decorations": { "celebrating": ["fxL", "fxR"] },
      "sequences": { "celebrating": { "variants": ["reading", "reading", "idle-calm"] } }
    } }

可选的 motion.seat 指定从顶部算起的支点百分比（50–100，默认 76）。motion.sway 控制待机摆幅（0–2，默认 1）。本机调整优先于伙伴默认值。

Optional motion.seat sets the pivot percentage from the top (50–100, default 76). motion.sway multiplies idle rotation (0–2, default 1). Local overrides take priority.

## 2.6.0 · 成套反应 / Reaction sets

在 manifest.json 中设置下列字段。开场和收尾可省略，循环必须引用当前伙伴有图的姿态。每阶段最多 24 帧，fps 范围 1–12，权重 1–10，中英文短句各最多 32 个 UTF-16 单元。恢复空闲时播放收尾，更高优先级任务可直接打断。

Each event accepts up to six sets. Use petted, waiting, celebrating or error for direct events. The reading, working-calm and idle-full sets are used only during idle activities. Explicit personal pose choices bypass sets. Rapid pats prefer the repeat timeline. A valid loop is required. Start and end are optional. Use 1–12 fps, weights 1–10 and up to 24 frames per phase.

~~~json
{
  "minPluginVersion": "2.6.0",
  "motion": {
    "pastimes": ["peek", "reading"],
    "reactions": {
      "petted": [
        {"fps": 3, "weight": 2, "start": ["idle-calm"], "loop": ["petted"], "effect": "heart", "zh": "再摸一下！", "en": "One more pat!"},
        {"fps": 4, "weight": 1, "loop": ["celebrating", "petted"], "end": ["idle-calm"], "effect": "stars", "zh": "闪闪发光！", "en": "Sparkles!"}
      ]
    }
  }
}
~~~

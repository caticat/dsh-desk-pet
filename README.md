# 大肥鱼桌宠 (dsh-desk-pet)

[English guide and checks](./README.en.md) · [中文验收清单](./CHECKLIST.md)

![像素大肥鱼随上下文占用变化的四种表情](assets/preview.png)

适用于 **DeepSeek Harness (DSH)** Web GUI 的轻量像素桌宠插件。它趴在输入框卡片顶边，实时联动当前会话的**上下文占用率**与**工作状态**，支持拖拽抛起与物理弹跳，默认可直接点击和拖动。

## 动作与状态示例

### 1. 发呆状态（随当前会话上下文占用率切换）

默认切换阈值为 **15% / 60% / 85%**，可在设置面板中自由调整。

| 悠闲 (`idle-calm`) | 饱饱 (`idle-full`) | 焦虑 (`idle-anxious`) | 过载 (`idle-critical`) |
| :---: | :---: | :---: | :---: |
| <img src="assets/whale/idle-calm.png" width="96" alt="idle-calm" /> | <img src="assets/whale/idle-full.png" width="96" alt="idle-full" /> | <img src="assets/whale/idle-anxious.png" width="96" alt="idle-anxious" /> | <img src="assets/whale/idle-critical.png" width="96" alt="idle-critical" /> |
| 默认 `0–14%`（或空会话）<br>悠闲 `:3` 微笑、自然眨眼 | 默认 `15–59%`<br>抱大碗米饭眯眼大笑 | 默认 `60–84%`<br>挤眼 `>﹏<` 冒汗微抖 | 默认 `85–100%`<br>蚊香眼 `@_@` 吐舌冒蒸汽 |

### 2. 工作与交互状态（实时跟随会话活动与手势）

| 思考中 (`thinking`) | 干活 · 轻松 (`working-calm`) | 干活 · 吃力 (`working-stressed`) | 等你确认 (`waiting`) | 拖拽拎起 (`grabbed`) |
| :---: | :---: | :---: | :---: | :---: |
| <img src="assets/whale/thinking.png" width="96" alt="thinking" /> | <img src="assets/whale/working-calm.png" width="96" alt="working-calm" /> | <img src="assets/whale/working-stressed.png" width="96" alt="working-stressed" /> | <img src="assets/whale/waiting.png" width="96" alt="waiting" /> | <img src="assets/whale/grabbed.png" width="96" alt="grabbed" /> |
| 刚发消息 / 推理阶段<br>歪头托腮 `?` 气泡 | 运行中 & 上下文 `< 60%`<br>开心敲光条 + 金/蓝闪星 | 运行中 & 上下文 `≥ 60%`<br>慌张猛敲 + 汗滴/过热蒸汽 | 存在待答提问或审批<br>双手并拢张望 `!` 提示 | 拖拽悬空<br>`O△O` 蹬腿 + 摆锤摇晃 |

### 3. 扩展动作（0.4.0 起）

| 动作 | 触发条件 |
| --- | --- |
| 查阅 `reading`、执行 `executing` | 根据工具名识别读文件、搜索和运行命令。调用时立即显示，持续至工具结束且至少显示 1.5 秒。同类调用重新计时，另一种工具、等待确认、压缩、完成或失败可提前切换。 |
| 整理记忆 `compacting` | 当前会话压缩上下文，结束时轻轻舒展。 |
| 打盹 `sleeping` | 空闲时偶尔张望，连续 5 分钟没有按键或按下鼠标后打盹。 |
| 完成 `celebrating`、出错 `error` | 当前轮次完成展示 3 秒，出错展示 5 秒。切换历史会话不会重播。 |
| 摸头 `petted` | 直接轻点桌宠，展示 1.5 秒。开启鼠标穿透时按住 Ctrl。拖拽松手后落地会轻弹。 |

这 7 个姿态均可选。旧分层皮肤会复用相近的基础姿态。已安装小祥的用户可在皮肤商店点击「刷新」→「更新」获取 1.1.0。

## 核心特性

- **三套内置形象**：默认「像素大肥鱼」（`whale`），也可切换到「卫衣大肥鱼」（`whale-hoodie`）或「凝胶史莱姆」（`slime`）。
- **分层微动**：两套大肥鱼和史莱姆均有 16 种姿态。大肥鱼的基础动作支持呆毛、眨眼和装饰星等动画，遵循系统 `prefers-reduced-motion`。
- **完成通知**：点击系统通知可唤起本机 DSH 并跳转到对应会话。首次使用可在设置中点击「测试通知」并允许通知权限。
- **通知排查**：测试按钮等待系统显示回执，超过 6 秒未确认会给出提示。若已收到回执但没有横幅，可查看系统通知中心和免打扰设置。Host 接口不可用时，会根据客户端观察到的会话运行状态变化提醒。此时无法保证获取后台会话的摘要及结束原因。更新插件后请重载 DSH 主机和界面。
- **立体趴边与自动镜像**：脚尖自然垂过输入框卡片顶边（`[data-composer-card]`），随输入框增高/变矮自动升降，新建对话页与会话页均可稳定锚定；移到输入框左半区时自动水平镜像。
- **物理拖拽与抛掷**：松手后带初速度沿输入框抛物线弹跳回落，并记住落点水平列。
- **可选鼠标穿透**：
  - 开启时：鼠标移到宠物上方会淡出隐藏且完全穿透点击；按住 `Ctrl` 即可显形、点击与拖动，松开 `Ctrl` 或窗口失焦自动恢复穿透。
  - 关闭时（默认）：无需 `Ctrl` 即可直接交互。
- **中英文自适应**：自动跟随 DSH 界面语言切换中英文设置面板。

## 设置项

在 **设置 → 大肥鱼桌宠** 中切换皮肤、浏览商店或导入。尺寸、行为、位置与通知集中在 **桌宠设置** 页签。

| 设置项 | 默认值 | 说明 |
|---|---|---|
| 宠物形象 | 像素大肥鱼 | 可切换至卫衣大肥鱼或凝胶史莱姆 |
| 基础模式 | 关闭 | 暂停所有增强行为，保留原有开关偏好 |
| 自主活动、空闲打盹、鼠标回应、角色动效 | 开启 | 可分别关闭 |
| 角色气泡 | 关闭 | 开启后可直接测试，台词随 DSH 语言切换 |
| 对话完成通知 | 开启 | 显示会话标题和回复摘要 |
| 窗口在前台聚焦时也提醒 | 开启 | 关闭后，正在查看的当前会话不弹通知 |
| 尺寸 | `128 px` | `32–256 px` 滑块调节 |
| 状态切换阈值 | `15% / 60% / 85%` | 自定义饱饱 / 焦虑 / 过载百分比，实时生效并支持一键恢复默认 |
| 鼠标穿透 | 关闭 | 鼠标经过时隐藏，按住 `Ctrl` 可显示和拖动 |
| 贴合输入框 | 开启 | 自动站在输入框卡片顶边；关闭后可自由摆放到任意位置并记住坐标 |
| 重置位置 | — | 清除手动摆放坐标，恢复默认贴边位置 |

## 安装

在 DeepSeek Harness **插件（Plugins）** 页面选择添加本地目录或通过 `plugin_manager` 安装本包，启用 **大肥鱼桌宠（dsh-desk-pet）** 即可。

要求 DSH `^0.3.0-rc.2`，Node.js `>=20`。

## 可选皮肤 · 丰川祥子（小祥）

<img src="assets/skins/catalog-previews/sakiko.png" width="128" alt="校服小祥坐姿" />

在 **设置 → 大肥鱼桌宠 → 皮肤商店** 找到「丰川祥子（小祥）」，点击 **下载并启用**。默认形象仍是像素大肥鱼。安装包只附小祥的缩略图和备用目录，[小祥 16 态](https://github.com/caticat/dsh-desk-pet-skins/blob/main/previews/sakiko-16.png)（约 1.82 MB）按需下载。小祥为非官方同人皮肤。

## 皮肤管理

| 面板 | 使用方法 |
|---|---|
| 已安装 | 点击卡片切换。仅选中的下载或导入皮肤左上角显示垃圾桶，核对名称后确认删除，自动恢复像素大肥鱼。 |
| 皮肤商店 | 首次打开读取 GitHub 目录和缩略图，之后使用本地缓存。点击「刷新」查找新品和更新。只有「下载并启用」或「更新」按钮会获取完整素材。 |
| 本地导入 | 选择单张图片、文件夹或单套皮肤的 ZIP。导入后回到已安装面板，点击卡片使用。相同 ID 的皮肤不会被覆盖。 |

商店离线时保留上次可用的目录，首次离线时显示插件自带的备用目录。更新皮肤时先校验新文件，失败保留旧版。下载与导入写入 DSH Host 的 `~/.dsh/desk-pet-skins/<id>/`，不修改 Git 仓库。删除皮肤会移除该目录，请保留原稿。

商店可用中英文名或 ID 搜索，按未安装或待更新筛选。可更新时显示版本变化。浏览、搜索和刷新不会自动安装皮肤。

### 本地导入

- **单张图片**　点击「导入单张图片」，插件自动生成独立 ID 和清单，所有姿态共用这张图。导入后点击「已安装」中的新卡片启用。
- **多动作皮肤**　点击「下载示例 ZIP」或使用[示例包](assets/my-pet.zip)。解压后按原文件名替换图片，修改 `manifest.json` 中的 `name` 和 `id`。ID 使用 1–48 位小写字母或数字，首位之后可含 `-` 和 `_`。建议所有图片使用相同尺寸的透明方形画布。
- **增加动作**　例如把 `reading.png` 放在清单旁，在 `poses` 中增加 `"reading": { "body": "reading.png" }`。动作名称见上表，9 个基础动作可共用图片。

- 从源码运行前执行 `npm ci`，确保已安装 ZIP 读取依赖。升级旧版插件后重新加载 DSH Host 和界面。
- 文件夹根目录应有 `manifest.json`。ZIP 支持外层包装目录，最多 256 个条目、一个清单。请使用 PNG、WebP 或 GIF，单图不超过 4 MiB，总计不超过 32 MiB。导入不执行脚本。
- 也可以手动复制到 `%USERPROFILE%\.dsh\desk-pet-skins\my-pet\`，清单 ID 需为 `my-pet`。在「已安装」点击「刷新」。请使用独立 ID，避免与内置、商店皮肤和 `catalog-previews` 重名。

### 发布可选皮肤

从 0.3.0 起，只需维护 [独立皮肤仓库](https://github.com/caticat/dsh-desk-pet-skins)。先提交姿态素材和清单，再准备 `previews/<id>.png`，运行 `node build-catalog.mjs`，提交并推送目录。用户在商店刷新即可发现新皮肤，无需发布新版插件。更新已有皮肤时请递增清单版本。

### 开发内置皮肤

1. 建目录 `assets/skins/<id>/`（`id` 只允许小写字母、数字、`-`、`_`）。
2. 放入 16 态素材与 `manifest.json`。
3. `npm run check:skins` 校验完整性。

动作、阈值、物理、镜像全部复用，**只需替换美术**。

### 皮肤清单格式

```json
{
  "id": "whale-hoodie",
  "name": { "zh": "卫衣大肥鱼", "en": "Hoodie Whale" },
  "description": { "zh": "…", "en": "…" },
  "renderer": "layers",
  "overhang": 0.18,
  "preview": "preview.png",
  "poses": {
    "idle-calm": { "body": "idle-calm/body.png", "ahoge": "idle-calm/ahoge.png" }
  }
}
```

- `renderer`：`layers`（分层精灵，9 个基础动作和 7 个扩展动作）或 `slime`（矢量）。
- `overhang`：脚尖垂入输入框顶边的比例（`0.18` = 18%），决定站立高度。
- `poses`：**必须包含全部 9 态且每态有 `body`**，图层从后到前为 `tail`、`ahoge`、`body`、`earL`、`earR`、`blink`、`fxL`、`fxR`。除主体外均可省略。
- `preview`：设置页缩略图，缺省回落到 `idle-calm` 的 `body`。

9 个必需姿态：`idle-calm`、`idle-full`、`idle-anxious`、`idle-critical`、`thinking`、`working-calm`、`working-stressed`、`waiting`、`grabbed`。

### 自主活动与分层动画（0.6.0 起）

**基础模式**一键暂停自主活动、空闲打盹、鼠标回应、角色动效和气泡。保留任务姿态、拖动和原有通知设置。退出后恢复之前的偏好。上述五项也能单独控制，默认仅关闭气泡。关闭角色动效会停止插件动画，外部皮肤中自带动画的 GIF 或 WebP 仍由浏览器播放。

平静待机时，像素大肥鱼偶尔探头、伸懒腰或吃东西，卫衣大肥鱼会阅读或练习打字。小祥默认使用安静节奏。输入、点击或进入任务会打断活动。按默认阈值，平静指上下文占用低于 15% 或暂无读数。

**桌宠设置 → 行为与互动 → 查看和编辑台词** 可以按角色、语言和触发场景修改气泡，关闭气泡也能单独预览。每句最多 32 个字符，自动保存在本机，清空单句恢复默认。「恢复预设」只重置当前角色的所选语言。

**角色气泡**默认使用内置短句，无需保存聊天记录或调用模型。开启或点击「测试气泡」后，设置页和已显示的桌宠会问候约 3.4 秒。摸头、等待确认、完成和出错独立触发，只有空闲闲聊受 45 秒冷却限制。开启鼠标穿透时，按住 Ctrl 单击桌宠，将鼠标移开再松开 Ctrl。

[0.6.0 手动验收清单](./CHECKLIST.md)

皮肤可以在 manifest.json 中选配以下字段。示例只展示相关片段，需保留其他姿态和原有图层。

```json
{
  "poses": { "reading": { "body": "reading.png", "fxL": "page-strip.png" } },
  "motion": {
    "personality": "focused",
    "pastimes": ["stretch", "reading"],
    "strips": { "reading": { "layer": "fxL", "frames": 16, "fps": 7 } }
  }
}
```

- personality 可选 playful、focused、quiet。pastimes 可从 peek、stretch、idle-full、reading、working-calm 中选择，省略时使用性格预设。
- 每个姿态可指定一个动画层（body、fxL、fxR 或 tail）。使用横排等大正方形 PNG 帧，宽度等于高度乘以帧数。支持 2–32 帧，每秒 1–24 帧。若 idle-calm 的 body 使用帧图，需另设静态 preview。
- 建议保留角色主体和脸部图层，仅让道具或特效逐帧变化。系统开启减少动态效果时显示首帧。

### 动作预览与时长（0.5.0 起）

打开「已安装 → 动作预览」，选择皮肤和动作，或用左右箭头切换。预览只使用已安装素材，不切换当前桌宠，不下载文件，也不触发会话或通知。缺少扩展姿态时会显示实际复用的基础姿态。

皮肤作者可以在 `manifest.json` 顶层增加可选的 `motion` 字段。

```json
{
  "motion": {
    "sleepAfterMs": 180000,
    "durations": {
      "reading": 1500,
      "executing": 1500,
      "celebrating": 3000,
      "error": 5000,
      "petted": 1800
    }
  }
}
```

- `sleepAfterMs` 为打盹前的空闲时间，默认 300000 毫秒，允许 10000–3600000。
- `durations` 只支持示例中的五个动作，每项允许 500–10000 毫秒。查阅与执行取最短展示时间，工具还在运行时会继续显示。等待确认、拖拽和回合结束等事件可以打断展示。
- 参数必须是整数，遗漏、越界和未知字段会被忽略。原九姿态皮肤仍可用。

商店皮肤缺少素材或图片文件头损坏时，打开「皮肤商店」点击「修复」。旧目录不能把已经安装的高版本降回低版本。发布时使用递增的语义化版本号。图片无法显示时，插件会尝试复用悠闲动作，再回退到矢量史莱姆，保留原选择。

点击「全部姿态对比」查看 16 个姿态的静态图、触发条件及复用情况。选择一张图查看动画，点击「暂停动效」检查当前帧。对比时检查脸型、服装色、尺寸与落脚点。

作者可在插件目录运行 `node scripts/inspect-skin.mjs assets/my-pet.zip`，也可传入自己的 ZIP 或皮肤文件夹路径。工具只读取本地文件，复用导入校验规则，报告缺失姿态、主体文件数、动画条数量和 PNG 画布差异。返回非零退出码代表校验失败。警告不阻止导入，视觉一致性仍需人工确认。

### 制作提示（重要）

**只切「真正独立运动」的部位。** 尾巴、耳鳍这类与头发共用轮廓的部分，一旦切成独立图层再旋转，切口必然露缝（早期版本表现为「尾巴带一撮头发一起动，中间断开」）。

正确做法：
- 尾巴、耳鳍 → 留在 `body` 内，靠整体呼吸/摇摆表现。
- 呆毛 → 可独立（根部向下延伸的重叠带必须**裁在轮廓内**，否则会在头侧凸出色块）。
- 眨眼 → 纯覆盖层，画在睁眼之上。
- **静态星星不要画进素材**，交由代码动画渲染（`WorkingFx` 按等级/姿态自动配色）。

## 开发与验证

前端源码位于 `src/client/`，通过 esbuild 生成 DSH 加载的单个 `client.js`，请提交源码和构建结果。安装包直接使用已生成的文件，不需要运行构建工具。

| 文件 | 职责 |
|---|---|
| `actions.js` | 前后端共用动作、图层、默认时长、优先级和回退定义 |
| `sessions.js`、`policy.js`、`motion.js` | 订阅会话、判定动作、处理时长和打断 |
| `anchor.js`、`physics.js`、`overlay.js` | 定位输入框、计算运动、响应手势 |
| `artwork.js`、`styles.js`、`preview.js` | 绘制姿态、动画和独立预览 |
| `skins.js`、`settings.js`、`state.js`、`locale.js` | 皮肤请求、设置面板、状态、翻译 |
| `notifications.js`、`runtime.js`、`main.js` | 通知、DSH 服务与生命周期 |

添加扩展动作时，先在 `actions.js` 指定回退姿态，然后接入触发条件、内置素材、矢量绘制和测试。导入校验、预览列表和中英文动作名称由同一份定义生成。

```sh
npm ci
npm run build        # 生成 client.js
npm run check:source # 检查构建结果与源码是否一致
npm run check        # 语法检查 client.js / index.js
npm test             # 无头冒烟测试（smoke.mjs）
npm run check:skins  # 校验每个内置皮肤目录的 16 态素材是否完整
node scripts/rebuild-ahoge.mjs  # 重建呆毛/主体分层（幂等）
```

页面控制台提供只读诊断句柄 `__DSH_DESK_PET__`（`anchor()`、`anchorTrace()`、`position()`、`settings()`），插件卸载时自动清理。

Host 路由：`POST /dsh-desk-pet/skins/import` 导入、`GET /dsh-desk-pet/skins` 列表、`POST /dsh-desk-pet/skins/download` 下载、`DELETE /dsh-desk-pet/skins/<id>` 删除已下载皮肤。所有参数都做 id 白名单与目录逃逸校验，拒绝删除内置皮肤与非 `raw.githubusercontent.com` 下载源。

## 隐私说明

- 桌宠读取当前会话的上下文占用和活动状态，不调用模型。皮肤列表和素材由 DSH Host 提供，首次打开商店、刷新目录、下载及更新时访问 GitHub。本地导入只把文件传给当前 DSH Host。
- Host 在内存中暂存非子代理会话的最近 20 条完成事件，每条最多包含 4000 个字符的回复文本。关闭通知会停止此客户端的轮询和弹窗，Host 仍会暂存事件，卸载插件时清空。
- 通知默认开启，客户端每 1.5 秒轮询 Host。会话标题和摘要可能出现在系统通知中心或锁屏上，处理敏感内容时可关闭通知。
- 所有偏好设置仅保存在本地 `localStorage`（`dsh-desk-pet.settings`）。

## 开源协议

MIT，详见 [LICENSE](LICENSE)。

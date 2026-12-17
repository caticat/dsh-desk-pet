# 大肥鱼桌宠 (dsh-desk-pet)

<p align="left">
  <img src="icon.png" width="64" alt="大肥鱼桌宠图标" />
</p>

适用于 **DeepSeek Harness (DSH)** Web GUI 的轻量像素桌宠插件。它趴在输入框卡片顶边，实时联动当前会话的**上下文占用率**与**工作状态**，支持拖拽抛起与物理弹跳，默认鼠标穿透不挡操作。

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
| 刚发消息 / 推理阶段<br>歪头托腮 `?` 气泡 | 运行中 & 上下文 `< 60%`<br>开心敲光条 + 金/蓝闪星 | 运行中 & 上下文 `≥ 60%`<br>慌张猛敲 + 汗滴/过热蒸汽 | 存在待答提问或审批<br>双手并拢张望 `!` 提示 | 按住 `Ctrl` 拖拽悬空<br>`O△O` 蹬腿 + 摆锤摇晃 |## 核心特性

- **双形象随时切换**：默认 **像素大肥鱼（`whale`）**，同时保留经典矢量 **凝胶史莱姆（`slime`）**。
- **分层局部微动**：大肥鱼 9 套姿态均拆分为独立图层（呆毛、左右鲸鳍耳、位于长发后方的单条鲸尾、眨眼层、左右装饰星），以不同节奏自然微动，遵循系统 `prefers-reduced-motion`。
- **立体趴边与自动镜像**：脚尖自然垂过输入框卡片顶边（`[data-composer-card]`），随输入框增高/变矮自动升降，新建对话页与会话页均可稳定锚定；移到输入框左半区时自动水平镜像。
- **物理拖拽与抛掷**：松手后带初速度沿输入框抛物线弹跳回落，并记住落点水平列。
- **默认鼠标穿透**：
  - 开启时（默认）：鼠标移到宠物上方会淡出隐藏且完全穿透点击；按住 `Ctrl` 即可显形、点击与拖动，松开 `Ctrl` 或窗口失焦自动恢复穿透。
  - 关闭时：无需 `Ctrl` 即可直接交互。
- **中英文自适应**：自动跟随 DSH 界面语言切换中英文设置面板。

## 设置项

进入 **设置 → 大肥鱼桌宠**（**Settings → Desk Pet**）：

| 设置项 | 默认值 | 说明 |
|---|---|---|
| 宠物形象 | 像素大肥鱼 | 在「像素大肥鱼」与「凝胶史莱姆（经典）」间切换 |
| 尺寸 | `128 px` | `32–256 px` 滑块调节（`256×256` 原图内联，放大清晰不糊） |
| 状态切换阈值 | `15% / 60% / 85%` | 自定义饱饱 / 焦虑 / 过载百分比，实时生效并支持一键恢复默认 |
| 鼠标穿透 | 开启 | 鼠标经过时隐藏，按住 `Ctrl` 可显示和拖动 |
| 贴合输入框 | 开启 | 自动站在输入框卡片顶边；关闭后可自由摆放到任意位置并记住坐标 |
| 重置位置 | — | 清除手动摆放坐标，恢复默认贴边位置 |

## 安装

在 DeepSeek Harness **插件（Plugins）** 页面选择添加本地目录或通过 `plugin_manager` 安装本包，启用 **大肥鱼桌宠（dsh-desk-pet）** 即可。

要求 DSH `>=0.2.0`。

## 皮肤系统

皮肤是**数据**，不是代码：新增一套皮肤不需要改 `client.js`。

| 来源 | 位置 | 说明 |
|---|---|---|
| 内置 | `assets/whale-layers/` + 矢量化石 | **像素大肥鱼**、**凝胶史莱姆**，开箱即用、离线可用 |
| 已下载 | `~/.dsh/desk-pet-skins/<id>/` | 从皮肤商店安装，升级插件不会覆盖 |
| 商店 | `assets/skins/catalog.json` | 缩略图 + 名称 + 下载按钮，点击由 **Host 端**拉取 GitHub 原始文件并校验落盘 |

设置页的皮肤区是一组卡片：点击即为切换，非内置皮肤提供「删除」，商店条目提供「下载 / 重新下载」。

### 皮肤清单格式

每个皮肤目录只需一个 `manifest.json`：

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

- `renderer`：`layers`（分层精灵，复用全部 9 态动作与镜像/物理逻辑）或 `slime`（矢量）。
- `overhang`：脚尖垂入输入框顶边的比例（`0.18` = 18%），决定站立高度。
- `poses`：每态可用的图层键为 `body` / `ahoge` / `fxL` / `fxR` / `blink`，缺省的层直接跳过。
- `preview`：设置页缩略图，缺省回落到 `idle-calm` 的 `body`。

### 制作提示（重要）

**不要把与头发共用轮廓的部位切成独立图层。** 尾巴、耳鳍这类边缘与头发相互咬合的部分一旦被切出来单独旋转，切口必然在转动时露出接缝——这在早期版本里表现为「尾巴带着一撮头发一起动，并在中间断开」。

正确做法：这类部位**留在 `body` 里不动**，靠整体精灵的呼吸/摇摆动画表现；只有真正独立悬垂的部件（呆毛，根部有藏入后方的重叠）和纯覆盖层（`blink`）才单独切片。

## 开发与验证

```sh
npm run check                 # 语法检查 client.js / index.js
npm test                      # 无头冒烟测试（smoke.mjs）
node scripts/pack-sprites.mjs # 将 assets/whale-layers/* 内联打包进 client.js
```

页面控制台提供只读诊断句柄 `__DSH_DESK_PET__`（`anchor()`、`anchorTrace()`、`position()`、`settings()`），插件卸载时自动清理。

Host 路由 `GET /dsh-desk-pet/skins` 返回内置 + 已下载皮肤与商店清单；`POST /dsh-desk-pet/skins/download` 按需下载；`DELETE /dsh-desk-pet/skins/<id>` 移除已下载皮肤。所有路径参数都做 id 白名单与目录逃逸校验，拒绝内置皮肤删除与非 `raw.githubusercontent.com` 下载源。

## 隐私说明

- 仅读取当前选中会话已有的 `contextPressure`、`userQuestions` 投影与运行事件流，不发起任何额外模型请求、工具调用或网络请求。
- 所有偏好设置仅保存在本地 `localStorage`（`dsh-desk-pet.settings`）。

## 开源协议

MIT，详见 [LICENSE](LICENSE)。

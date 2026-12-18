# 大肥鱼桌宠 (dsh-desk-pet)

![像素大肥鱼随上下文占用变化的四种表情](assets/preview.png)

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
| 刚发消息 / 推理阶段<br>歪头托腮 `?` 气泡 | 运行中 & 上下文 `< 60%`<br>开心敲光条 + 金/蓝闪星 | 运行中 & 上下文 `≥ 60%`<br>慌张猛敲 + 汗滴/过热蒸汽 | 存在待答提问或审批<br>双手并拢张望 `!` 提示 | 按住 `Ctrl` 拖拽悬空<br>`O△O` 蹬腿 + 摆锤摇晃 |

## 核心特性

- **三套内置形象**：默认「像素大肥鱼」（`whale`），也可切换到「卫衣大肥鱼」（`whale-hoodie`）或「凝胶史莱姆」（`slime`）。
- **分层微动**：大肥鱼的 9 套姿态支持呆毛、眨眼和装饰星等动画，遵循系统 `prefers-reduced-motion`。
- **完成通知**：点击系统通知可唤起本机 DSH 并跳转到对应会话。首次使用可在设置中点击「测试通知」并允许通知权限。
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
| 宠物形象 | 像素大肥鱼 | 可切换至卫衣大肥鱼或凝胶史莱姆 |
| 对话完成通知 | 开启 | 显示会话标题和回复摘要 |
| 窗口在前台聚焦时也提醒 | 开启 | 关闭后，正在查看的当前会话不弹通知 |
| 尺寸 | `128 px` | `32–256 px` 滑块调节 |
| 状态切换阈值 | `15% / 60% / 85%` | 自定义饱饱 / 焦虑 / 过载百分比，实时生效并支持一键恢复默认 |
| 鼠标穿透 | 开启 | 鼠标经过时隐藏，按住 `Ctrl` 可显示和拖动 |
| 贴合输入框 | 开启 | 自动站在输入框卡片顶边；关闭后可自由摆放到任意位置并记住坐标 |
| 重置位置 | — | 清除手动摆放坐标，恢复默认贴边位置 |

## 安装

在 DeepSeek Harness **插件（Plugins）** 页面选择添加本地目录或通过 `plugin_manager` 安装本包，启用 **大肥鱼桌宠（dsh-desk-pet）** 即可。

要求 DSH `^0.3.0-rc.2`，Node.js `>=20`。

## 可选皮肤 · 丰川祥子（小祥）

<img src="assets/catalog/sakiko.png" width="128" alt="校服小祥坐姿" />

在 **设置 → 大肥鱼桌宠 → 更多皮肤** 中勾选 **下载并启用**。插件默认使用像素大肥鱼，安装包只附小祥的缩略图。勾选后才会从 [GitHub 皮肤仓库](https://github.com/caticat/dsh-desk-pet-skins) 下载九种姿态（约 1.76 MB），包括喝茶、思考和弹琴。

下载完成后自动切换，后续可离线使用。下载失败时保留原皮肤。删除正在使用的小祥后恢复像素大肥鱼。小祥为非官方同人皮肤。

## 皮肤系统

皮肤是**数据**，不是代码。`client.js` 不含任何图片：姿态和缩略图分别由 Host 的 `/dsh-desk-pet/skins/` 和 `/dsh-desk-pet/catalog/` 路由提供。

| 来源 | 位置 | 说明 |
|---|---|---|
| 内置 | `assets/skins/<id>/` | **自动扫描**：丢一个目录进去就成为新皮肤，无需改代码 |
| 已下载 | `~/.dsh/desk-pet-skins/<id>/` | 优先级高于同名内置皮肤，升级插件不会覆盖 |
| 代码绘制 | — | 仅「凝胶史莱姆」为矢量实现，无素材目录 |
| 商店 | `assets/skins/catalog.json` | 可选皮肤的本地缩略图与下载地址 |

设置页的皮肤区是一组卡片：点击即切换，已下载皮肤可删除，商店条目可下载 / 重新下载。

### 新增一套皮肤（换装即可）

1. 建目录 `assets/skins/<id>/`（`id` 只允许小写字母、数字、`-`、`_`）。
2. 放入 9 态素材与 `manifest.json`。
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

- `renderer`：`layers`（分层精灵，复用全部 9 态动作）或 `slime`（矢量）。
- `overhang`：脚尖垂入输入框顶边的比例（`0.18` = 18%），决定站立高度。
- `poses`：**必须包含全部 9 态且每态有 `body`**，键为 `body` / `ahoge` / `blink`，缺省的层直接跳过。
- `preview`：设置页缩略图，缺省回落到 `idle-calm` 的 `body`。

9 个必需姿态：`idle-calm`、`idle-full`、`idle-anxious`、`idle-critical`、`thinking`、`working-calm`、`working-stressed`、`waiting`、`grabbed`。

### 制作提示（重要）

**只切「真正独立运动」的部位。** 尾巴、耳鳍这类与头发共用轮廓的部分，一旦切成独立图层再旋转，切口必然露缝（早期版本表现为「尾巴带一撮头发一起动，中间断开」）。

正确做法：
- 尾巴、耳鳍 → 留在 `body` 内，靠整体呼吸/摇摆表现。
- 呆毛 → 可独立（根部向下延伸的重叠带必须**裁在轮廓内**，否则会在头侧凸出色块）。
- 眨眼 → 纯覆盖层，画在睁眼之上。
- **静态星星不要画进素材**，交由代码动画渲染（`WorkingFx` 按等级/姿态自动配色）。

## 开发与验证

```sh
npm run check        # 语法检查 client.js / index.js
npm test             # 无头冒烟测试（smoke.mjs）
npm run check:skins  # 校验每个皮肤目录的 9 态素材是否完整
node scripts/rebuild-ahoge.mjs  # 重建呆毛/主体分层（幂等）
```

页面控制台提供只读诊断句柄 `__DSH_DESK_PET__`（`anchor()`、`anchorTrace()`、`position()`、`settings()`），插件卸载时自动清理。

Host 路由：`GET /dsh-desk-pet/skins` 列表、`POST /dsh-desk-pet/skins/download` 下载、`DELETE /dsh-desk-pet/skins/<id>` 删除已下载皮肤。所有参数都做 id 白名单与目录逃逸校验，拒绝删除内置皮肤与非 `raw.githubusercontent.com` 下载源。

## 隐私说明

- 桌宠读取当前会话的上下文占用和活动状态，不调用模型。皮肤列表和素材由 DSH Host 提供，手动下载皮肤时才会访问 GitHub。
- Host 在内存中暂存非子代理会话的最近 20 条完成事件，每条最多包含 4000 个字符的回复文本。关闭通知会停止此客户端的轮询和弹窗，Host 仍会暂存事件，卸载插件时清空。
- 通知默认开启，客户端每 1.5 秒轮询 Host。会话标题和摘要可能出现在系统通知中心或锁屏上，处理敏感内容时可关闭通知。
- 所有偏好设置仅保存在本地 `localStorage`（`dsh-desk-pet.settings`）。

## 开源协议

MIT，详见 [LICENSE](LICENSE)。

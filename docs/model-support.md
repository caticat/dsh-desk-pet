# 伙伴模型支持方案

v2.13.0 内置 DeepSeek · 3D，Live2D 保留为开发选项。已使用临时用户目录、插件的实际导入和资源接口、无界面 Edge WebGL 测试 GLB 与 Live2D。以下设计中，实时生活照、完整 19 动作、商店审核与性能验收仍在规划阶段。

## 已实现的试验接口

- 保留图片图层和凝胶角色。新增 `renderer: "glb"` 和 `renderer: "live2d"`。角色 ZIP 根目录包含 manifest.json、静态 PNG 和模型文件。模型清单必须列出所有输入，参考下方示例。使用插件现有的文件夹或 ZIP 导入入口。商店发布版 v2.12.0 本身不能加载这些新包。
- 角色选择列表和生活照使用静态图。主伙伴和 128 px 动作预览按需加载模型。禁用动画、系统减少动态效果、缺少运行库或 WebGL 初始化失败时显示预览图。六个试点动作以外的状态可共享片段，未映射动作使用待机。
- 当前限制为单文件 4 MiB、总包 32 MiB。GLB 限单场景、自包含、无扩展，纹理仅支持内嵌 PNG。Live2D 仅处理列出的 moc3、JSON、PNG，不支持音频和外部引用。动作标识写成组名加索引，例如 `"Idle:0"`。模型目录不得提供可执行脚本。仅导入可信来源的模型。
- `npm run build` 构建普通客户端与 Three.js 模块。Live2D 是独立的开发选项。npm 发布文件清单不包含 Core、Live2D 渲染器或示例模型。使用前须核实 [SDK 条款](https://www.live2d.com/en/sdk/license/) 和 [样例条款](https://www.live2d.com/en/learn/sample/)。

### DeepSeek 3D 试点

- 用导出的 `Companion.extras.dshStyle = "whale-v1"` 选择插件内的 `src/renderers/whale.js`。它使用固定的正交视窗、分层描边和手腕与道具的过渡修正。普通 GLB 保留通用材质和取景。预览图由插件画布生成，角色 ZIP 不含脚本。
- 在已安装 DSH 的隔离 web 配置中导入 `whale-3d.zip`，测试 128 px 六个动作、连续打断、减少动态效果和恢复。动作由测试状态触发，未发起模型请求。桌面端另用隔离副本测试。
- v2.13.0 内置 deepseek-3d。用于早期测试的 whale-3d 导入包使用不同 ID，不覆盖用户已有角色。

### 桌面端离屏验证

使用本机 DSH 0.3.0-rc.4 的隔离副本，Electron 44.11.5，独立用户目录。隐藏原生窗口并禁用焦点请求，测试页模拟 focus，离屏刷新设为 60 Hz。WebGL2 返回 NVIDIA GeForce RTX 4060 Ti / ANGLE D3D11。角色显示 128 px，画布 512 px，DPR 1。这里只统计页面回调与插件提交绘制的时间，不代表显示器呈现时间或 GPU 耗时。

每种状态约 2.4 秒。连续切换时每 155 ms 改变动作，平均绘制由 25 提升到 60.3 FPS，最长间隔从 67 降至 19 ms。七段共 1015 次页面刷新回调未发现画布位移或回退。单独抓取六组过渡共 48 张画面检查手部、头发和道具。未覆盖前台窗口合成、其他显卡、长时间运行或多种缩放。

### 本地验证步骤

1. 在仓库根目录使用 Blender 4.5.3 的 bpy 运行 `scripts/whale-study.py`，生成 `.preview/models/whale-3d/whale.blend` 和 `whale.glb`。工程内的六个动画以 NLA 轨道导出。旧版草模 `scripts/whale-rig.py` 写入相同目录，重建精修版时只运行 `scripts/whale-study.py`。
2. 将官方 [CubismWebSamples](https://github.com/Live2D/CubismWebSamples/tree/b1de66b0b1f1cb881d95fb6158622aeb6a2827bd/Samples/Resources/Mark) 检出到 `.preview/cubism-samples`，保留 Mark 原始目录结构。将匹配的官方 Cubism 5 Core 放到 `.preview/rig-test/live2dcubismcore.min.js`。构建脚本会验证文件哈希。此目录及所有模型均不进版本库。
3. 运行 `npm install --prefix .preview/rig-test --ignore-scripts live2d-renderer@0.5.9 path-browserify@1.0.1 playwright-core@1.66.1`，再运行 `npm run build` 和 `node scripts/build-rigs.mjs --live2d`。
   - 重新构建适配器后，已配置本地 QA 依赖的机器可运行 `node scripts/test-appearance.mjs --leak --retire`。测试在无界面 Edge 中切换十次实时外观，卸载后等待缓存到期并强制回收，检查缓冲区、DOM 节点与事件监听器，再验证短时隐藏和长时卸载。强制回收只用于测试。
   - 0.5.9 的共享着色器表会持有已卸载画布。适配器按 WebGL 上下文移除对应项，并通过用户模型的释放方法回收模型及 moc。升级依赖时需核对内部字段 `_shaderMap` 和释放接口，不能同时调用 `destroy()` 和 `release()`。现有本地安装需重建可选运行时才会应用修复。
4. 安装 Edge 的机器上运行 `node scripts/test-rigs.mjs`。测试走临时宿主导入、列表、文件服务和画布，输出两套开发样包及截图到 `.preview/models`。Mark 仅按顺序映射六段官方动作，不表示它真的在打字或阅读。用 `node scripts/inspect-skin.mjs .preview/models/whale-3d.zip .preview/models/mark-demo.zip` 复查。

## 选择路线

| 路线 | 交付给用户的内容 | 适用场景 | 主要代价 |
| --- | --- | --- | --- |
| Blender 离线渲染 | 现有 PNG 序列帧包 | 只想改善手臂、道具和转身动作 | 沿用现有商店，运行时无法自由转头或混合骨骼动作 |
| Blender 实时骨骼 | 单个自包含 GLB、动作映射和预览 | 抬手、转身、拿道具、动作融合、视线跟随 | 新增 WebGL 渲染和模型审核，需要测试遮挡、材质和性能 |
| Live2D Cubism Web | model3.json、moc3、贴图、动作、表情和可选物理数据 | 保留手绘风格，侧重眨眼、口型、头发和微表情 | 需要分层补图、网格变形与参数绑定，公开发行前需核实 SDK 许可 |

已有九个角色可以继续使用原来的商店包。现有 PNG 固化了手、袖口和脸部细节，不能直接转换成高质量可动模型。先用一个角色测试美术成本，避免一次重做九套。

## 一、制作规范

- Blender 只用于制作。导出 GLB 时保留蒙皮、骨骼、表情形态键和命名动作，把 IK、约束、驱动器和模拟结果烘焙成可播放的关键帧。首版使用固定正交相机、透明背景和简化材质。玩家无需安装 Blender，插件不打开 .blend 或执行 Python。
- Live2D 使用导出的运行时模型。把动作组、表情、眼球、呼吸和发饰参数映射到统一动作。缺少物理参数时只播放已提供动作。禁止模型指定外部脚本或服务地址。
- 按角色固定一次坐姿支点、头宽参考标记和缩放。头饰、角和尾巴计入安全边距，不参与逐帧缩放。模型根节点负责坐姿，拖拽和落下位移由现有宿主逻辑处理，避免重复叠加。
- 先制作待机、思考、轻松输出、高压输出、阅读、睡觉六组动作。思考时视线抬起，手仍放膝前。打字时手腕与键盘对齐，压力变化只改变节奏、肩部和表情。阅读先拿书再翻页，入睡先放下道具再收手闭眼。不可把拿书与敲键盘直接插值到一起。

## 二、插件改动

| 位置 | 需要做的改动 |
| --- | --- |
| actions.js | 复用现有 19 个状态、优先级和回退。接入模型动作表，不复制对话、通知或拖拽逻辑 |
| src/client/artwork.js、skins.js | 保留现有图层与史莱姆渲染，新增模型画布。提供加载、切动作、调整尺寸、暂停、抓图和销毁接口 |
| src/client/moment.js | 本地生活照从模型画布取透明帧，失败用预览图。继续沿用宿主生图，不新增密钥接口 |
| skin-files.js、index.js、community.js | 按渲染类型校验、下载、安装和回滚。覆盖导入、导出、备份和投稿，保留旧包行为 |
| 角色仓库 catalog.py 及审核流程 | 增加模型类型、最低插件版本和资源预算校验。生成或核对预览图与动作对照，保持单角色投稿 |

首版只对当前伙伴创建实时画布。商店列表、选择器和未激活伙伴使用静态预览。运行库由插件固定版本并随包分发，按需初始化，不通过 CDN 下载。先验证 DSH 对资源路径、模块加载、WebGL 和透明画布的支持。切换角色时中止旧加载，释放纹理、几何体和动画。页面隐藏时暂停；关闭动画时显示静态姿态；无 WebGL、上下文丢失或加载失败时回退预览。

动作切换建议先试 150–250 毫秒混合。可中断动作从当前姿态过渡，互斥道具通过收起和拿取动作衔接。拖拽优先，释放后按上升、下落、着陆恢复当前工作状态。关闭模型模式下重复的整身 CSS 摆动，发饰和尾巴只由一套物理逻辑驱动。

## 三、商店与安全

以下是开发版 GLB 清单的最小示例。动作名称需与实际导出的片段一致。

```json
{
  "id": "whale-3d",
  "version": "0.1.0",
  "name": {"zh": "蓝鲸 · 3D", "en": "Blue Whale 3D"},
  "renderer": "glb",
  "preview": "preview.png",
  "model": {
    "entry": "whale.glb",
    "files": ["whale.glb"],
    "clips": {
      "idle-calm": "Idle",
      "thinking": "Think",
      "working-calm": "Type",
      "working-stressed": "Rush",
      "reading": "Read",
      "sleeping": "Sleep"
    }
  }
}
```

- 原有 4 MiB 单图、32 MiB 整包、256 文件限制继续适用于旧包。模型另设预算，首轮试验 GLB ≤ 8 MiB、总包 ≤ 16 MiB、三角面 ≤ 3 万、骨骼 ≤ 100、贴图总像素 ≤ 400 万。按实测调整，同时限制解码内存、动画关键帧和节点数。
- 首版 GLB 只接受内嵌缓冲区和贴图，拒绝外部 URI、脚本和未支持扩展。Live2D 逐级解析引用，只允许包内经过校验的相对路径。主机和仓库双重校验，模型仅作为数据加载。联网只走现有商店下载和宿主已有功能。
- 为原型使用独立角色 ID，保留原有九个角色。模型目录与旧目录分开，旧客户端仍取得图层版本。新版本通过最低插件版本校验后下载，支持原子安装、回滚和断网使用。开发测试使用隔离目录，正式使用只从角色仓库商店安装。
- Live2D 的开放模型商店很可能属于 Expandable Application。发行前向 Live2D 确认分类、许可和 Core 分发条件。未落实前不把 SDK 或模型包并入正式版。渲染引擎许可与角色、模型、动作本身的分发许可分别核对。

## 四、验收和发布顺序

1. **宿主验证**。用一个有明确授权的模型在 DSH 桌面端和网页端验证透明、缩放、点击穿透、拖放、休眠和重新加载。先不改正式商店。
2. **六动作验证**。用同一模型比较实时 GLB 与离线序列帧。以 128 px 显示为例，静止坐姿支点偏移目标 ≤ 1 px，正脸参考宽度差 ≤ 3%。测试 64、128、192、256 px 和不同系统缩放，快速切换动作 100 次。检查首尾帧、手指与道具接触、尾巴和头饰裁切、聊天框遮挡。主动低头和转身单独评估。
3. **性能门槛**。首轮目标待机 15 FPS、活动 30 FPS，隐藏时停止渲染。记录实际帧耗时、显存、内存和输入延迟。连续切换模型 30 次后资源不持续增长。离屏帧率见上文。长时间资源占用仍待评估。
4. **发布验证**。补齐 19 个状态的映射与明确回退，覆盖商店预览、安装、更新、回滚、生活照和离线降级。测试畸形模型与超限资源，扫描最终安装包。先发布兼容插件，再上架一个试点角色。若性能或视觉收益不足，保留离线渲染方案。

## 官方资料

- [Blender glTF 2.0 导出](https://docs.blender.org/manual/en/latest/addons/scene_gltf2.html)
- [Three.js 动画混合与骨骼动画](https://threejs.org/manual/pages/animation-system.html)
- [Live2D Cubism Web 模型加载](https://docs.live2d.com/en/cubism-sdk-manual/model-web/)
- [Live2D 可扩展应用许可](https://www.live2d.com/en/sdk/license/expandable/)

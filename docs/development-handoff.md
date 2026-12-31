# 伙伴开发交接 · 2026-12-31

当前开发线为 [master](https://github.com/caticat/dsh-desk-pet/tree/master)，版本 `2.20.0-beta.8`。**换机后先做真实麦克风验收，再做伙伴专注窗口。** 上一正式版是 [v2.19.0](https://github.com/caticat/dsh-desk-pet/releases/tag/v2.19.0)，基线 `7a87b15`。交接时 [旧版市场 PR #28606](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/pull/28606) 仍为 OPEN。Beta 8 是源码交接，未发新版 Release 或更新市场。

## 新机器启动

旧机验证环境为 Windows x64、Node 24.19.0、npm 11.17.0、Edge 和 DSH 0.4.0-rc.2。建议用 Node 24。直接从 Git 获取源码，使用仓库根目录的锁文件。

```powershell
git clone --branch master https://github.com/caticat/dsh-desk-pet.git
Set-Location dsh-desk-pet
npm ci
npm run check:handoff
npm run test:ui
```

- `check:handoff` 包含语法、源码与构建一致性、完整离线验证和 DeepSeek 姿态测试。修改 `src/client/` 后运行 `node scripts/build-client.mjs` 并提交生成的 `client.js`。重建客户端与 GLB 用 `npm run build`。
- `test:ui` 需要安装 Edge，覆盖模拟会话、语音设置、角色切换和预渲染缩放。快速创建另测 `node scripts/test-quick-create.mjs`。
- 普通开发不需要实时 Cubism Core。实时跟随与口型调试按[模型说明](./model-support.md)准备有权使用的 Core 和依赖，执行 `node scripts/build-rigs.mjs --live2d`、`node scripts/test-stage.mjs --live --shots`。运行库不在 Git 或发行包中。不要把预渲染通过当作实时验证。
- 本地打包用 `npm pack --pack-destination .preview`，先确保该目录存在。新机器无需旧机打包文件。

## 语音回归

Windows x64 上可用 GitHub CLI 准备离线测试缓存。仅供本地测试，小雅的训练数据注明非商业用途。首次下载约 53 MB，模型与引擎不进 Git。测试入口校验原始包和文件的 SHA-256。

```powershell
New-Item -ItemType Directory -Force .preview/tts | Out-Null
gh release download v1.12.29 -R k2-fsa/sherpa-onnx -p sherpa-onnx-v1.12.29-win-x64-shared-MD-Release.tar.bz2 -D .preview/tts --skip-existing
gh release download tts-models -R k2-fsa/sherpa-onnx -p vits-piper-zh_CN-xiao_ya-medium-int8.tar.bz2 -D .preview/tts --skip-existing
gh release download asr-models -R k2-fsa/sherpa-onnx -p sherpa-onnx-streaming-zipformer-small-ctc-zh-int8-2025-04-01.tar.bz2 -D .preview/tts --skip-existing
npm run test:voice
```

`test:voice` 使用合成语音、临时模型目录和模拟会话，检查音频往返、按住发送、连续接话、开口打断、清理和跨配置引用保护。独立联网验证安装流程可运行 `node scripts/test-voice-library.mjs --online`，该命令不保留上述缓存。

## 进度与代码入口

| 版本 | 完成内容 | 入口 |
| --- | --- | --- |
| 2.19 | 输入栏、DSH 内和 Windows 桌面三种位置 | `desktop.js`、`runtime/desktop.ps1` |
| Beta 1–2 | 专属会话沉浸对话、最大 512 px、实时跟随、口型、按轮语音 | `src/client/stage.js`、`stage-voice.js`、`src/renderers/deepseek-pose.js` |
| Beta 3–6 | 每位伙伴保存音色、推荐模型、试听、共享与防误删 | `src/client/voice-setup.js`、`voice-links.js`、根目录 `voice-library.js`、`voice-unpack.js` |
| Beta 7 | 下班进入，上班返回。按角色和界面语言覆盖文案 | `src/client/mode-switch.js`、[皮肤规范](../SKINS.md) |
| Beta 8 | 全局输入、普通话离线识别、试说、按住发送、分句播放、实验性开口打断 | `src/client/input-settings.js`、`voice-input.js`、`stage-voice.js` |

输入设置保存在本机浏览器 `dsh-desk-pet.input.v1`，输出配置跟随伙伴。模型仅用户主动安装，皮肤只能声明白名单 ID。删除前必须核实所有引用已解除。桌面端 `dsh-app://app` 经回环代理转发，与普通同源 HTTP 校验分开。修改路由时两条路径都要复测。

## 本次交接验证

从 Git 暂存区导出独立工作目录，未复制旧机的依赖目录和可选 Live2D 运行库。执行 `npm ci`、`npm run check:handoff`、`npm run test:ui` 和 `node scripts/test-quick-create.mjs` 均通过。放入上述三个官方压缩包后，`npm run test:voice` 通过，合成语音识别为「你好很高兴见到你」。这次测试使用模拟音轨，真实设备验收仍在下方计划中。

## 新机优先级

1. **P0 语音实机验收**。旧机在隔离 DSH 通过合成音频验证了插件路由、中文识别及音轨释放。Edge 模拟会话验证了连续发送和打断。真实麦克风、真实模型会话、蓝牙、外放回声、撤销授权、长句及方言仍需验证。按[验收清单](../CHECKLIST.md)逐项记录结果。开口打断保持默认关闭，仅支持本机普通话识别，在回复生成完成后监听。宿主识别可能联网，旧机宿主内置离线中文不可用。
2. **P1 伙伴专注窗口**。先做原窗口铺满与一键返回，再确认原生窗口互斥和崩溃恢复能力。当前上班和下班只切换沉浸视图。[设计及验收条件](./companion-window.md)。
3. **待评估**。多伙伴群聊、独立付费语音接口、用户录音及授权音色复刻。当前云端仅使用宿主列出的在线音色。实时口型为近似联动。
4. **正式发布前**。复核上版市场 PR、模型许可、打包清单和版本号。正式版发版与市场更新单独处理。

## 换机数据边界

源码与用户数据分开迁移。旧机 `.preview/`、依赖目录、登录凭据、用户对话、私人设置、临时 WAV 和下载的模型均未提交。若需要保留个人资料，使用插件的个人备份，另行保管自制皮肤 ZIP，按 DSH 自身流程迁移会话。偏好备份不含专属会话关联，换机后可从历史记录重新绑定。新机在声音设置重新下载模型、选择麦克风并授权。不要复制旧设备的引用标记或麦克风设备 ID。

# 伙伴投稿与更新 · Community companions

## 创作者

投稿确认时，插件会核对公开提示词、已安装伙伴版本和待提交文件。确认后若内容发生变化，提交会停止。请刷新伙伴并重新核对。

1. 在「本地导入 → 制作伙伴」添加同画布的正方形素材，展开「气泡与台词」填写可选的中英文内容。制作器在本机保存一份草稿，可另行导出 ZIP。投稿表单独立填写。也可在「已安装」选中本地导入的伙伴。
2. 选择「投稿到伙伴商店」。填写英文小写 ID、三段版本号、双语名称与简介、GitHub 用户名、作者显示名、分类、最多六个标签和授权说明。核对素材来源和授权，检查图片内嵌信息、文件内容和「预览将公开的台词」。图片按原字节提交。
3. **直接投稿**。在运行 DSH 的电脑上安装 GitHub CLI 并用 gh auth login 登录。从 localhost 或 127.0.0.1 打开 DSH。授权勾选并二次确认后，插件通过 gh 创建或使用公开 Fork、创建独立分支与草稿 PR。插件不保存令牌。打开 PR 检查差异，标记为 Ready for review。相同内容重试时会检查已有 PR 和分支，避免重复创建。原分支或基线变化时请先在 GitHub 核对。
4. **网页投稿**。导出投稿包，解压到自己的 Fork 新分支，提交整个 ID 目录。更新时清理该目录内的旧文件。向 caticat/dsh-desk-pet-skins 的 main 提 PR，标题用 `companion: my-pet v1.0.0`。每个 PR 仅含一个伙伴。
5. 在「我的投稿」按用户名手动查询最近 50 个公开 PR。按标准标题识别上架状态。更新时选本地素材和原作者名下的目标 ID，递增版本。可用不同的本地 ID 避免与已安装的商店版本冲突。收藏与查询用户名保存在本机。
6. 维护者核对授权、台词、动作与自动检查后合并。发布任务更新目录后刷新商店。下载安装或更新均需手动操作。已有支持该格式的插件无需重新发布。

## 气泡

「伙伴设置」控制气泡是否出现。「伙伴中心 → 我的投稿」集中显示投稿记录与版本更新入口。「已安装」按当前伙伴编辑、预览或恢复台词。优先使用本机同伙伴同语言的修改，其次使用伙伴的 speech，最后使用性格和通用预设。旧伙伴可继续使用。本地伙伴的个人 ZIP 包含本机台词。投稿默认排除个人台词，明确勾选后才会附带。修改个人台词后请重新核对并勾选。个人性格和动作设置只随设置备份保存，不随个人 ZIP 或投稿分发。制作器里的台词属于伙伴原稿，始终随包分发。详见 [格式规范](SKINS.md)。

制作器中的「伙伴公开提示词」随投稿公开，提交前请核对预览里的原文。个人对话与人设、称呼和聊天记录不参与打包。更新公开提示词后，已安装用户需要重新确认才会应用新内容。

## English

The public companion prompt is included in submissions. Review its text before publishing. Private chat prompts, forms of address and session history are excluded. A changed preset requires new approval.

Create a companion under Import or select an imported companion under Installed. The maker stores one draft in this browser. Export a backup before clearing it. Add optional bilingual lines in the maker. Installed edits are private per companion and language, override pack lines and fall back to personality defaults. Personal ZIPs include phrase edits. Public submissions exclude personal phrases unless you opt in. Editing the phrases clears that choice. Recheck the public preview before including the new text. Personality and action overrides stay in the settings backup. To publish different defaults, change the companion itself. Inspect public lines and image metadata before sharing.

Enter the ID, version, bilingual names and descriptions, GitHub login, author, category, tags and license. Confirm redistribution rights. With GitHub CLI signed in on the local DSH host, confirm publication to create a public branch and draft PR. Check the diff and mark it ready for review. Otherwise extract the submission ZIP into your fork, replace the ID folder and open a PR against main titled `companion: my-pet v1.0.0`. Include one companion only.

My submissions queries the latest 50 public PRs for the specified login. Updates require the original account and a higher version. After review, merge and catalog publication, refresh the store. Downloads and updates are manual.

The plugin checks the public prompt, installed revision and file contents before submission. If they change after confirmation, refresh the companion and review it again.

## ID 冲突 / Duplicate IDs

新伙伴请使用未占用的 ID。投稿前会检查目录与同 ID 的待审投稿。更新已有作品应保留作者身份并提高版本。伙伴仓库 main 已要求分支同步最新版本并通过 review 检查。自动目录提交也会核对变更范围和重新生成结果。

Choose a unique ID. Updates must retain ownership and increase the version. The companion repository requires an up-to-date branch and a passing review check. Catalog publication verifies paths and reproducible output.

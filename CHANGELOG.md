# Changelog

Cealum Tint（云岫着色）—— 为 DeepSeek Harness 的用户气泡换色：五款预设或任意十六进制颜色，并按 WCAG 对比度自动选择文字颜色。

版本采用 npm 预发布语义；1.0.0 前接口可能调整。
All versions are npm pre-releases; expect API changes before 1.0.0.

## [0.1.0-rc.5] — 2026-12-07

选色体验与安装文档。Colour picking, and install docs that match what ships.

- **输入区预设色板**：输入区「自定义」下新增与气泡卡相同的五个可点选色块，不再只能填十六进制；自带「用气泡的颜色」一键取色作为微调起点。
  Clickable composer presets: Composer ▸ Custom now offers the same five swatches as the bubble card, so a colour no longer has to be typed as hex; "Use the bubble colour" seeds a tweak from the current bubble colour.
- **色块显示真实结果**：输入区块用宿主 `--dsw-specific-input-major` 底色叠同组洗色 alpha（亮 0.14 / 暗 0.28）绘制，而不是画原始色值——否则会许诺一个输入区根本不会出现的颜色。
  Chips show what the composer really paints: each one composites the host input fill with the same wash alphas the tint uses (0.14 light / 0.28 dark) instead of the raw hex, which would promise a colour the composer never renders.
- **选中态与重名修复**：选中色块显示按亮度自动取黑/白的勾；气泡卡的十六进制框收进「其它…」之后，「自定义」与「自定义颜色」不再同时出现在一屏。
  Selection and naming: the current pick carries a tick coloured from the chip's own luminance, and the bubble card's hex field now hides behind "Other…", so "Custom" and "Custom colour" no longer appear together.
- **安装/更新文档按载体拆分**：Desktop 只走应用内「插件」页并附 CLI 被拒原文；Web 另有可用的 `dsh plugin` CLI。`.tgz` 直链由「尚未验证」改为支持；「更新」改按依赖形态判断（注册表 spec 走「版本」区块、固定提交的 git spec 走「发现」、`link:` 与本地目录只能重装），并说明 GUI 只管理当前 profile、预发布需开「显示预发布版本」。
  Install/update docs split by carrier: the Desktop app installs in-app only (with the CLI refusal quoted), while a Web profile also accepts the `dsh plugin` CLI. A `.tgz` URL is now documented as supported instead of "not verified", and Update is described by how the dependency was saved — registry spec in the Versions block, commit-pinned git spec in Discover, `link:` and local directories by reinstalling — plus the profile scope and the pre-release toggle.
- **中文 README 功能补齐**：中文功能列表此前缺整条「输入区着色」，已补；中英「功能」节同步色板说明。
  README.zh.md gains the composer-tint feature bullet it was missing; both feature lists now document the swatches.

验证 / Verified: 97/97 tests · `tsc --noEmit` strict · prettier clean · `npm pack` 清单断言通过。

## [0.1.0-rc.4] — 2026-12-07

输入区着色与设置页可用性。Composer tinting, and a settings page you can actually use.

- **输入区独立配色**：新增 volatile 字段 `inputMode`（`off` / `follow` / `custom`）与 `inputColor`，输入框与已发送气泡彻底解耦；默认 `follow` 让既有配置行为不变。
  The composer gets its own colour: new volatile fields `inputMode` (off / follow / custom) and `inputColor`; the default `follow` keeps existing configs behaving exactly as before.
- **按主题强度洗色**：浅色 14%、深色 28%（描边 30% / 45%）。同一 alpha 叠在近黑输入底上亮度差不足 1%，等于没有效果。
  Per-theme wash strength (14% light / 28% dark; stroke 30% / 45%) — one alpha over a near-black input fill moves it by under one percent of luminance.
- **修复：光标恢复系统色**。此前光标取用户色，在深色输入底上仅 1.88:1（低于非文本 3:1 底线），打字难以跟随。
  Fixed: the text caret is back on the system colour — the user hue fell to 1.88:1 on the dark input surface, below the 3:1 non-text floor.
- **设置页首屏可调性**：预览同时展示气泡与输入框（输入框样本复用 `data-composer-card` 标记，与真实输入区永不分叉）；预览吸顶；按「消息气泡 / 输入框」分组；顶部一行状态摘要，恢复默认移入状态行。
  Settings page: the preview now shows both the bubble and the composer (the sample reuses the `data-composer-card` marker, so it can never drift from the real input card), sticks while scrolling, groups controls into Bubbles / Composer, and puts a one-line summary plus Restore-defaults at the top.
- **CI**：GitHub Actions 质量门禁（node 22/24 双矩阵：build + `tsc` + 92 用例 + prettier + `npm pack` 清单断言），`prepublishOnly` 串联同一套。
  CI: a GitHub Actions gate on node 22/24 (build, `tsc`, 92 tests, prettier, package-manifest assertions), mirrored by `prepublishOnly`.

验证 / Verified: 92/92 tests · `tsc --noEmit` strict · prettier clean · `npm pack` 清单断言通过。

## [0.1.0-rc.3] — 2026-11-27

分发工程修复版。Distribution-engineering fix.

- AI 确认流程（ask_user_question）提交的回答气泡与手动消息使用同一自定义背景——只染真实气泡本体，不染外层横条；由 `data-reply-outcome="answered"` 守卫。
  Answers submitted to AI confirmation question cards (ask_user_question flows) now take the custom background like manual messages — the real bubble only, never the enclosing row; guarded by `data-reply-outcome="answered"`.
- 包工程：新增 `prepare` 生命周期，git 安装时自动构建 `index.js` / `client.js`；`prepublishOnly` 在任何发布前跑完整 verify 链。
  Packaging: `prepare` lifecycle builds `index.js` / `client.js` on git installs; `prepublishOnly` runs the full verify chain before any publish.
- 依赖治理：`npm audit` 0 漏洞（vitest 5、esbuild 0.28）。Dependency hygiene: `npm audit` reports 0 findings.
- 修复：rc.2 已含配色功能，但该 tag 的源码树无法从 git 直接构建——rc.3 修正分发链。
  Fixed: rc.2 shipped the colouring but its tag tree could not be built from a git checkout — rc.3 repairs distribution.

验证 / Verified: 69/69 tests · `tsc --noEmit` strict · 安装 → 启用状态 → 卸载闭环（安装包、本地目录与公开 git+https 三渠道）。

## [0.1.0-rc.2] — 2026-11-26

已含配色功能；该 tag 源码树无法从 git checkout 构建（分发缺陷，由 rc.3 修复）。
Colouring shipped; the tag tree could not be built from a git checkout (distribution defect, fixed in rc.3).

## [0.1.0-rc.1] — 2026-11-26

首个预发布。Initial pre-release.

# Changelog

Cealum Tint（云岫着色）—— 为 DeepSeek Harness 的用户气泡换色：五款预设或任意十六进制颜色，并按 WCAG 对比度自动选择文字颜色。

版本采用 npm 预发布语义；1.0.0 前接口可能调整。
All versions are npm pre-releases; expect API changes before 1.0.0.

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

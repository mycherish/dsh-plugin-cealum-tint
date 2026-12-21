# Cealum Tint（云岫着色）

[English](README.md) | **简体中文**

在 DeepSeek Harness 中为你**自己发送**的消息气泡着色——默认深绿，
也可以选任何颜色。输入区可单独着色（关闭 / 跟随气泡色 / 自定义），
光标始终保持系统色以保证清晰；已发送的气泡不受输入区设置影响。
AI 回复、工具卡片与思考保持原生不变。

**源码仓库**：<https://github.com/mycherish/dsh-plugin-cealum-tint> ·
问题反馈：<https://github.com/mycherish/dsh-plugin-cealum-tint/issues>

## 获取

**环境要求**——DeepSeek Harness Desktop（在 0.2.2-rc.5 实测）或 DeepSeek Harness
Web；Node.js ≥ 22。推荐方式不需要本地构建，也不需要 pnpm。

Desktop 与 Web 只差一件事：从哪里装。

| 载体 | 安装入口 | CLI |
|---|---|---|
| Desktop 应用 | 侧栏「插件」▸「添加插件」 | 被拒绝——该 profile 由应用独占 |
| Web（`dsh web`） | 浏览器里同一个「插件」页面，或 `dsh plugin` CLI | 可用 |

### Desktop：在应用内安装

**侧栏「插件」▸「添加插件」**，输入框填下面任意一种：

| 填什么 | 例子 | 说明 |
|---|---|---|
| npm 包名 | `dsh-plugin-cealum-tint` | 装最新 rc；`dsh-plugin-cealum-tint@0.1.0-rc.5` 可固定版本 |
| Release 包地址 | `https://github.com/mycherish/dsh-plugin-cealum-tint/releases/download/v0.1.0-rc.5/…` | 直连下载，不经过安装源 |
| Git 仓库地址 | `https://github.com/mycherish/dsh-plugin-cealum-tint` | 会在本机构建，见下文 |
| 本地目录 | `/path/to/dsh-plugin-cealum-tint` | 改源码时用 |

之所以不写 `dsh plugin --profile desktop ...`，是因为 **DSH 不接受**：desktop
profile 由 Electron 应用独占管理，CLI 会直接报错——

```text
error: profile "desktop" is managed exclusively by the Electron application
```

这条限制来自 DSH 自身（源码里的 `rejectElectronProfile`，对所有 CLI 调用无条件
生效，与「应用是否正在运行」无关）：只有应用自己的载体能改动 desktop profile 的
插件，因此安装、更新、卸载都在应用内的「插件」页面完成。这条限制只属于
`desktop` 这一个 profile，其他 profile 可以正常使用 CLI。

### Web：同一个页面，外加可用的 CLI

先 `dsh web`，然后在浏览器里一样走**侧栏「插件」▸「添加插件」**，四种填法同上。
web profile 也接受 CLI：

```sh
dsh plugin --profile web add dsh-plugin-cealum-tint
```

两条路写进 profile 的是同一种依赖，所以更新方式也相同，见下文「更新」。

### 安装 —— npm（推荐）

两种载体都一样：**侧栏「插件」▸「添加插件」**，填 `dsh-plugin-cealum-tint`；要固定
版本就填 `dsh-plugin-cealum-tint@0.1.0-rc.5`。包内自带构建产物，装完即用。

npm 包当前为预发布状态；1.0 前 `latest` 跟随最新 rc。

### 安装 —— 从 git（进阶，会在本机构建）

**侧栏「插件」▸「添加插件」**，填仓库地址：

```text
https://github.com/mycherish/dsh-plugin-cealum-tint
```

本仓库源码树要在 `prepare` 步骤构建 `index.js` / `client.js`，而 pnpm 10 会拦截
依赖构建脚本。首次安装通常会失败并打印 `ERR_PNPM_GIT_DEP_PREPARE_NOT_ALLOWED`，
同时给出需要放行的包名。放行一次后重新安装：

```sh
# 1. 改你所装 profile 的 pnpm-workspace.yaml
#    （desktop：~/.dsh/profiles/desktop/；web：~/.dsh/profiles/web/）
#    pnpm 10 的键名是 onlyBuiltDependencies；更新的 pnpm 会打印 allowBuilds
onlyBuiltDependencies:
  - "dsh-plugin-cealum-tint"

# 2. 回到 插件 ▸ 添加插件，重新填同一个地址
```

不想碰构建就用 npm 渠道——包内已带 `index.js` / `client.js`。

### 安装 —— Release 安装包 / 离线

从 [Releases](https://github.com/mycherish/dsh-plugin-cealum-tint/releases) 下载
`dsh-plugin-cealum-tint-0.1.0-rc.5.tgz`（页面附 sha256 校验值）。

这个渠道主要用于离线或 CI 场景。把包的完整地址粘进**侧栏「插件」▸「添加插件」**
是可以的：`.tgz` 直链不经过安装源，所以本机必须能直接访问那个主机（或走代理）；
访问不到时，解压后改用「本地目录」安装。非 desktop profile 也可以用 CLI：

```sh
# 仅适用于非 desktop profile（例如 web 或自建 profile）
dsh plugin --profile web add \
  https://github.com/mycherish/dsh-plugin-cealum-tint/releases/download/v0.1.0-rc.5/dsh-plugin-cealum-tint-0.1.0-rc.5.tgz
```

### 安装后

打开 **设置 ▸ 云岫着色**，选预设或填任意十六进制颜色；手动消息与 AI 确认流程的
回答会一起变色，即时生效、自动保存。

### 更新

有没有更新按钮，取决于这个插件**在 profile 里存成了什么依赖**，而不是你从哪个
入口装的：

| 存成 | 怎么更新 |
|---|---|
| 注册表 spec，例如 `"dsh-plugin-cealum-tint": "^0.1.0-rc.5"` | **侧栏「插件」▸「已安装」▸ 打开该插件 ▸「版本」区块 ▸「更新」** |
| 固定到完整 40 位提交的 git spec | 「发现」标签页 |
| `link:`、本地目录、`.tgz` 文件、git 分支或标签 | 没有更新按钮——卸载后重装 |

在 GUI 里填包名，与在 CLI 里传同一个包名，写进 profile 的都是注册表 spec，因此两
者都能在应用内更新。应用只能管理自己所在的 profile：Desktop 应用管
`~/.dsh/profiles/desktop/`，`dsh web` 管 `~/.dsh/profiles/web/`。

本项目发布的每个版本都是预发布，所以要在「版本」区块里打开**显示预发布版本**；
否则摘要只考虑最新的非预发布版本，会显示「已是最新」。CLI 也能把这个 profile 往
前推：

```sh
dsh plugin --profile web add dsh-plugin-cealum-tint@0.1.0-rc.5
```

更新是先删掉已安装的副本再装目标版本；删掉之后安装失败，插件会处于未安装状态。
如果你装的是本地目录、用来改源码，那就没有「更新」这回事：profile 指向的就是你的
检出目录。

### 卸载

**侧栏「插件」▸「已安装」▸ 卸载**。卸载同时按清理契约移除注入的样式表与颜色变量，
气泡回到原生根色。

### 让 DSH Agent 帮你安装

把下面这段粘贴给任意 DeepSeek Harness 会话：

```text
请把 DeepSeek Harness 插件 "Cealum Tint"（云岫着色）安装到当前 Profile。
优先用插件管理工具安装 npm 包 dsh-plugin-cealum-tint；若工具不可用，请引导我
在 侧栏「插件」▸「添加插件」里填写包名。不要使用 dsh plugin --profile desktop，
该命令会被 DSH 拒绝。完成后启用，并确认插件注册表出现 "cealum-tint" 条目。
设置页位于 设置 ▸ 云岫着色。
```

### 从源码

```sh
git clone https://github.com/mycherish/dsh-plugin-cealum-tint.git
cd dsh-plugin-cealum-tint
npm install && npm run verify
```

然后把检出目录装入 Profile：**侧栏「插件」▸「添加插件」** → 填该目录路径
（desktop profile 不能用 CLI，见上文说明）。

## 项目文档

- 实施日志（E0–E9）：[docs/IMPLEMENTATION-LOG.md](docs/IMPLEMENTATION-LOG.md)
- 交付与验收报告：[docs/DELIVERY-REPORT.md](docs/DELIVERY-REPORT.md)
- 开发计划（含 §17 命名规范）：[docs/DEVELOPMENT-PLAN.md](docs/DEVELOPMENT-PLAN.md)

## 命名沿革

项目定名 **Cealum Tint（云岫着色）**——拼写就是 "Cealum"，属有意为之。
设计过程中弃用过的候选名：*Cealum Hue / Chroma / Bubble / Glow / Palette /
Prism / Canvas*、错拼变体 *Caelum Tint*、以及 *User Message Color*；这些
名字均已弃用，代码中不出现。旧预置 ID `chatgpt-green` 仅作为迁移别名保留，
用于把旧存档配置映射到 `deep-green`。

## 功能

- **五款预设**——深绿 `#2C6732`、海洋蓝 `#245B82`、紫罗兰 `#604B83`、
  琥珀 `#805B26`、石墨灰 `#414141`。
- **任意十六进制颜色**——接受 `#RGB` 与 `#RRGGBB`，统一保存为大写
  `#RRGGBB`；非法值不会进入 CSS。
- **文字颜色**——按 WCAG 对比度自动选择黑或白，或手动指定，并提供
  AA/AAA 实时读数。
- **确认回复**——对 AI 确认问题（询问卡片）提交的回答与手动消息使用
  完全相同的自定义气泡颜色；未回答的卡片、AI 回复、审批卡片一律原样。
- **`/goal` 命令回显**——对话里回显的 `/goal …` 气泡与手动消息使用同一
  自定义气泡色；目标状态条与轮次触发通知保持原生样式。
- **输入区着色**——你打字的卡片会叠加一层半透明色与配套描边，画在宿主
  自己的输入框底色之上，两套主题都保留原有质感。可跟随气泡颜色，也可
  单独指定；暗色主题使用更强的混合比例（同样的 alpha 叠在近黑底色上等于
  没有效果）；关闭后完全还原宿主的令牌。光标刻意不染色：自选色在深色
  输入底上只有 1.88:1，打字难以跟随。选**自定义**时提供与气泡卡相同的
  五个色块——每个色块画的是输入区真正渲染出的洗色结果，而不是原始十六
  进制——外加「用气泡的颜色」一键取色；确切的色值仍在十六进制框里输入。
- **实时预览**——预览使用的正是聊天气泡同一个
  `div[data-message-bubble]` 接缝，预览即所得。
- **随时关闭**——一键回到原生气泡；样式表回退值指向宿主自己的设计令牌。

## 设置入口

设置 → **云岫着色**。修改即时生效并自动保存（写入 Profile 用户配置层，
重启后保持）。

## 工作原理

插件分两半：

- **Host** 侧只拥有一件事：`cealum-tint` 配置命名空间（五个 `.volatile()`
  字段：`enabled`、`preset`、`bubbleColor`、`textMode`、`textColor`）；
- **Client** 侧注入气泡着色样式表——

  ```css
  /* 手动用户消息 */
  div[data-message-bubble]{
    background-color:var(--cealum-tint-user-bg, var(--dsw-specific-bubble));
    color:var(--cealum-tint-user-fg, var(--dsw-alias-label-primary));
  }

  /* 确认流程已回答的回复 */
  div[data-reply-outcome="answered"] > div:first-child > :first-child{
    background-color:var(--cealum-tint-user-bg, var(--dsw-specific-bubble));
    color:var(--cealum-tint-user-fg, var(--dsw-alias-label-primary));
  }

  /* /goal 命令回显气泡 */
  [data-command-input] > div > div{
    background-color:var(--cealum-tint-user-bg, var(--dsw-specific-bubble));
    color:var(--cealum-tint-user-fg, var(--dsw-alias-label-primary));
  }
  ```

  外加两个挂在文档元素上的自定义属性。不做主题覆盖、不接管聊天节点、
  不改写历史：本插件只样式化三个气泡选择器（手动气泡、已回答的确认回复
  气泡与 `/goal` 命令回显气泡，声明逐字节一致），只触碰这两个以自己命名
  的自定义属性。目标状态卡片（`[data-goal-bar]`、`[data-turn-trigger]`）
  不是消息气泡，保持原生样式。

## 兼容性自检

与当前 DSH 版本的兼容性采用**事件驱动**验证：MutationObserver 等到第一条
真实用户气泡出现才算数。未观察到消息时设置页显示「等待中」；若某个版本
不再带用户气泡标识，设置页会如实说明（此时配色保持未激活）。自检永不
阻塞或拦截注入本身。

## 构建与测试

```sh
npm install
npm run verify   # 构建 + 类型检查 + 测试
```

产物：`index.js`（Host）、`client.js`（浏览器，ModuleLoader 封装）。

## 边界与承诺

- 仅用于 Desktop Profile；以 bundle 形式安装（`cordis.patch.yml` 插入一行
  id 为 `cealum-tint` 的记录）。
- 不读取、不修改聊天历史，不碰其他插件与 DSH 核心。
- 卸载时清除样式表（标记 `data-plugin="cealum-tint"`）、自定义属性与已
  保存的配置字段。

## 参与贡献

欢迎在 <https://github.com/mycherish/dsh-plugin-cealum-tint> 提 Issue 与
Pull Request。提交前请运行 `npm run verify`，并尽量让改动被现有测试覆盖。

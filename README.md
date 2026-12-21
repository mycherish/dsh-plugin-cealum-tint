# Cealum Tint

**English** | [简体中文](README.zh.md)

Colour the bubbles of the messages **you** send in DeepSeek Harness — deep
green by default, anything you like after that. The composer can be tinted on
its own (off / follow the bubble / a colour of its own) while the caret keeps
the system colour, and the composer never affects bubbles you already sent.
Replies, tool cards and thinking stay exactly as the app shipped them.

**Source**: <https://github.com/mycherish/dsh-plugin-cealum-tint> ·
Issues: <https://github.com/mycherish/dsh-plugin-cealum-tint/issues>

## Get it

**Requirements** — DeepSeek Harness Desktop (verified on 0.2.2-rc.5) or
DeepSeek Harness Web; Node.js ≥ 22. The recommended routes need neither a local
build nor pnpm.

Desktop and Web differ in one thing only — where you install from:

| Carrier | Install from | CLI |
|---|---|---|
| Desktop app | sidebar **Plugins ▸ Add plugin** | refused — the app owns that profile |
| Web (`dsh web`) | the same **Plugins** page in the browser, or the `dsh plugin` CLI | works |

### Desktop: install inside the app

Open **Plugins ▸ Add plugin** and enter any one of:

| Entry | Example | Notes |
|---|---|---|
| npm package name | `dsh-plugin-cealum-tint` | newest rc; pin with `@0.1.0-rc.5` |
| release tarball URL | `https://github.com/mycherish/dsh-plugin-cealum-tint/releases/download/v0.1.0-rc.5/…` | fetched directly, the registry is not asked |
| Git repository URL | `https://github.com/mycherish/dsh-plugin-cealum-tint` | builds locally, see below |
| Local directory | `/path/to/dsh-plugin-cealum-tint` | for working on the source |

Why not `dsh plugin --profile desktop ...`? Because **DSH refuses it**: the
desktop profile is managed exclusively by the Electron app, and the CLI errors
out —

```text
error: profile "desktop" is managed exclusively by the Electron application
```

The guard comes from DSH itself (`rejectElectronProfile`; it applies to every CLI
call, whether or not the app is running): only the app's own carrier may change a
desktop profile's plugins, so install, update and remove all happen on the in-app
**Plugins** page. That restriction belongs to the `desktop` profile alone — other
profiles accept the CLI.

### Web: the same page, plus a working CLI

Run `dsh web`, then use the same **Plugins ▸ Add plugin** page with the four entry
forms above. A web profile also accepts the CLI:

```sh
dsh plugin --profile web add dsh-plugin-cealum-tint
```

Both routes write the same dependency into the profile, so either one gives you
the same update path — see [Update](#update).

### Install — npm (recommended)

On either carrier: **Plugins ▸ Add plugin** → `dsh-plugin-cealum-tint`; pin a
version with `dsh-plugin-cealum-tint@0.1.0-rc.5`. The package ships prebuilt
files, so it is usable immediately.

The package is a pre-release; `latest` tracks the newest rc until 1.0.

### Install — from git (advanced, builds on your machine)

**Plugins ▸ Add plugin** → the repository URL:

```text
https://github.com/mycherish/dsh-plugin-cealum-tint
```

This tree builds `index.js` / `client.js` in a `prepare` step, and pnpm 10
blocks dependency build scripts. The first run usually fails with
`ERR_PNPM_GIT_DEP_PREPARE_NOT_ALLOWED` and prints the entry to allow. Approve it
once, then install again:

```sh
# 1. in the installed-to profile's pnpm-workspace.yaml add
#    (desktop: ~/.dsh/profiles/desktop/, web: ~/.dsh/profiles/web/)
#    pnpm 10 names the key onlyBuiltDependencies; newer pnpm prints allowBuilds
onlyBuiltDependencies:
  - "dsh-plugin-cealum-tint"

# 2. back in Plugins ▸ Add plugin, enter the same URL again
```

Do not want to deal with builds? Use the npm route — it carries prebuilt files.

### Install — release tarball / offline

Download `dsh-plugin-cealum-tint-0.1.0-rc.5.tgz` from
[Releases](https://github.com/mycherish/dsh-plugin-cealum-tint/releases) (the
page lists its sha256).

Pasting the tarball's own URL into **Plugins ▸ Add plugin** works: a tarball URL
bypasses the install source, so the machine has to reach that host itself (or go
through a proxy). When it cannot, extract the archive and install from the local
directory instead. Non-desktop profiles can also use the CLI:

```sh
# only for a non-desktop profile (e.g. web or a profile you created)
dsh plugin --profile web add \
  https://github.com/mycherish/dsh-plugin-cealum-tint/releases/download/v0.1.0-rc.5/dsh-plugin-cealum-tint-0.1.0-rc.5.tgz
```

### After install

Open **Settings ▸ 云岫着色 (Cealum Tint)**, pick a preset or any hex colour, and
both your manual messages and your answers to AI confirmation questions take the
colour. Changes save and apply live.

### Update

Whether the app offers an update button depends on how the plugin was **saved
into the profile**, not on which entry point installed it:

| Saved as | How to update |
|---|---|
| registry spec, e.g. `"dsh-plugin-cealum-tint": "^0.1.0-rc.5"` | **Plugins ▸ Installed ▸ open the plugin ▸ Versions ▸ Update** |
| git spec pinned to a full 40-character commit | the **Discover** tab |
| `link:`, local directory, `.tgz` file, git branch or tag | no update button — uninstall and reinstall |

A package name entered in the GUI and the same name passed to `dsh plugin` both
save a registry spec, so both are updatable in the app. Only the profile the app
runs on can be managed from it: the Desktop app owns
`~/.dsh/profiles/desktop/`, `dsh web` owns `~/.dsh/profiles/web/`.

Every published version is a pre-release, so switch on **Show pre-release
versions** in the Versions block; without it the summary only considers the newest
non-pre-release version and reads "up to date". The CLI can move that profile
forward too:

```sh
dsh plugin --profile web add dsh-plugin-cealum-tint@0.1.0-rc.5
```

An update removes the installed copy and then installs the target; if the install
fails after the removal, the plugin stays uninstalled. Installed from a local
directory to work on the source? There is nothing to update — the profile points
at your checkout.

### Uninstall

**Plugins ▸ Installed ▸ Uninstall**. Removal also clears the injected
stylesheets and colour variables (the plugin's cleanup contract), returning
bubbles to their native colours.

### Ask your DSH agent to install it

Paste this to any agent in DeepSeek Harness:

```text
Please install the DeepSeek Harness plugin "Cealum Tint" (云岫着色) into this
profile. Prefer the plugin management tooling with the npm package
dsh-plugin-cealum-tint; if the tooling is unavailable, guide me to enter the
package name in the sidebar Plugins ▸ Add plugin. Do not use
`dsh plugin --profile desktop` — DSH rejects it. Then enable it and confirm the
"cealum-tint" entry appears in the plugin registry. Setup page lives in
Settings ▸ 云岫着色.
```

### From source

```sh
git clone https://github.com/mycherish/dsh-plugin-cealum-tint.git
cd dsh-plugin-cealum-tint
npm install && npm run verify
```

then install the checkout directory into a profile: **Plugins ▸ Add plugin**
and enter the directory path (the CLI cannot target the desktop profile — see
above).

## Project docs

- Development log (E0–E9):
  [docs/IMPLEMENTATION-LOG.md](docs/IMPLEMENTATION-LOG.md)
- Delivery & acceptance report:
  [docs/DELIVERY-REPORT.md](docs/DELIVERY-REPORT.md)
- Development plan incl. the naming spec (§17):
  [docs/DEVELOPMENT-PLAN.md](docs/DEVELOPMENT-PLAN.md)

## Naming history

The final name is **Cealum Tint** (云岫着色) — spelling is intentionally
"Cealum". Earlier working names dropped during design: *Cealum Hue / Chroma /
Bubble / Glow / Palette / Prism / Canvas*, the typo variant *Caelum Tint*, and
*User Message Color*. They are deprecated and appear nowhere in code. The old
preset id `chatgpt-green` survives only as a migration alias that maps old
saved settings to `deep-green`.

## Features

- **Five presets** — Deep Green `#2C6732`, Ocean Blue `#245B82`, Purple
  `#604B83`, Amber `#805B26`, Graphite `#414141`.
- **Any hex colour** — `#RGB` and `#RRGGBB` are accepted and stored as
  upper-case `#RRGGBB`; an invalid value never reaches the CSS.
- **Text colour** — automatic WCAG-contrast pick (black or white) or an
  explicit colour, with a live AA/AAA read-out.
- **Confirmation answers** — replies you submit to AI confirmation questions
  (the ask/answer cards) get the very same custom bubble colour as your
  manual messages; unanswered cards, AI replies and approval cards stay
  untouched.
- **`/goal` command echo** — the `/goal …` bubble echoed in the conversation
  takes the same custom bubble colour as a manual message. Goal status bars and
  turn-trigger notices keep their native styling.
- **Composer tint** — the card you type in takes a translucent wash plus a
  matching stroke, painted over the host's own input fill so both themes keep
  their surface. It follows the bubble colour or uses a colour of its own, the
  dark theme gets a stronger mix (the same alpha over a near-black fill is
  invisible), and turning it off restores the host's tokens exactly. The text
  caret is deliberately left alone: a custom hue there fell to 1.88:1 on the
  dark input and made typing hard to follow. Choosing **Custom** offers the same
  five swatches as the bubble card — each chip drawn as the wash the composer
  really renders, not the raw hex — plus a one-click copy of the bubble colour;
  the hex field stays there for exact values.
- **Live preview** rendered with the same `div[data-message-bubble]` seam the
  chat uses, so what you see is what the conversation gets.
- **Switch off** at any time to restore native bubbles — the stylesheet's
  fallbacks point back at the host's own design tokens.

## Where the setting lives

Settings → **Cealum Tint** (云岫着色). Changes save automatically and survive
restarts (they persist in the profile's user configuration layer).

## How it works

The bundle has two halves:

- a **Host** entry that owns the `cealum-tint` configuration namespace
  (five `.volatile()` fields: `enabled`, `preset`, `bubbleColor`, `textMode`,
  `textColor`);
- a **Client** half that injects the bubble-colouring stylesheets —

  ```css
  /* manual user messages */
  div[data-message-bubble]{
    background-color:var(--cealum-tint-user-bg, var(--dsw-specific-bubble));
    color:var(--cealum-tint-user-fg, var(--dsw-alias-label-primary));
  }

  /* answered confirmation-flow replies */
  div[data-reply-outcome="answered"] > div:first-child > :first-child{
    background-color:var(--cealum-tint-user-bg, var(--dsw-specific-bubble));
    color:var(--cealum-tint-user-fg, var(--dsw-alias-label-primary));
  }

  /* /goal command echo bubble */
  [data-command-input] > div > div{
    background-color:var(--cealum-tint-user-bg, var(--dsw-specific-bubble));
    color:var(--cealum-tint-user-fg, var(--dsw-alias-label-primary));
  }
  ```

  — plus two custom properties on the document element. No theme overrides,
  no chat-node takeover, no history rewriting: the plugin styles exactly three
  bubble selectors (manual bubbles, answered question replies, and the `/goal`
  command echo, sharing the same declarations byte for byte) and touches
  exactly two custom properties it names after itself. Goal status cards
  (`[data-goal-bar]`, `[data-turn-trigger]`) are not bubbles and stay native.

## Compatibility self-check

Compatibility with this DSH build is verified **event-driven**: a
MutationObserver watches for the first real user bubble. Until one is seen the
settings page shows *waiting*; if the build stops marking user bubbles, the
page tells you so while colours simply stay inactive. The check never blocks
or gates the injection itself.

## Build & test

```sh
npm install
npm run verify   # build + typecheck + tests
```

Artifacts: `index.js` (Host), `client.js` (Browser, ModuleLoader envelope).

## Scope & guarantees

- Desktop profile only; installs as a bundle (`cordis.patch.yml` inserts one
  row with id `cealum-tint`).
- Does not read or modify chat history, other plugins, or DSH core.
- Removal clears the stylesheet (marked `data-plugin="cealum-tint"`), the
  custom properties, and the saved configuration fields.

## Contributing

Issues and pull requests are welcome at
<https://github.com/mycherish/dsh-plugin-cealum-tint>. Please run
`npm run verify` before submitting and keep changes covered by the existing
tests where practical.

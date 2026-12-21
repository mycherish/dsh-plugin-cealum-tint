/**
 * Contract shared by both halves: identifiers, the config field names, the CSS
 * the plugin owns, and the selector the stylesheet hooks into.
 *
 * Everything here is derived from the audit recorded in
 * `docs/DEVELOPMENT-PLAN.md` §4 — in particular the three chat seams the
 * stylesheets hook into: {@link BUBBLE_SELECTOR}, the semantic marker the
 * shipped chat UI puts on a manual user message bubble
 * (`dsh-client-ui-chat/src/client/chat/UserContent.tsx`),
 * {@link QUESTION_REPLY_SELECTOR}, the answered confirmation-flow bubble
 * (`dsh-client-ui-user-questions/src/.../QuestionReplyView.tsx`), and
 * {@link GOAL_COMMAND_BUBBLE_SELECTOR}, the `/goal` command echo bubble
 * (`dsh-client-ui-goal/src/client/GoalCommandInputView.tsx`).
 */

/** npm package name. */
export const PACKAGE_NAME = 'dsh-plugin-cealum-tint'

/**
 * Bundle identity: the `cordis.patch.yml` row id *and* the settings namespace.
 * DSH derives the namespace from the Loader entry id, so these must stay equal.
 */
export const PLUGIN_ID = 'cealum-tint'

/** Prefix for every CSS class, custom property and style-tag id this plugin owns. */
export const CSS_PREFIX = 'cealum-tint-'

/** Custom property carrying the bubble background. */
export const VAR_BUBBLE_BG = '--cealum-tint-user-bg'
/** Custom property carrying the bubble text colour. */
export const VAR_BUBBLE_FG = '--cealum-tint-user-fg'

/**
 * Custom property carrying the composer wash, as a complete `background-image`
 * value (a two-stop gradient of one translucent colour). Absent → the rule
 * falls back to `none`, i.e. exactly the host's own input fill.
 */
export const VAR_INPUT_WASH = '--cealum-tint-input-wash'
/** Custom property carrying the composer wash for the dark theme. */
export const VAR_INPUT_WASH_DARK = '--cealum-tint-input-wash-dark'
/** Custom property carrying the composer stroke colour. */
export const VAR_INPUT_STROKE = '--cealum-tint-input-stroke'
/** Custom property carrying the composer stroke colour for the dark theme. */
export const VAR_INPUT_STROKE_DARK = '--cealum-tint-input-stroke-dark'

/**
 * The composer card: the element that paints the input surface. DSH renders it
 * as a `div` with the literal attribute `data-composer-card`
 * (`dsh-client-ui-conversation/src/client/skeleton/InputBar.tsx`); its own
 * declaration is `background: var(--dsw-specific-input-major)` plus
 * `--dsw-elevation-stroke-color: var(--dsw-alias-border-l2)`.
 *
 * The `div` is deliberate: since DSH 0.3, `DocumentStyles` mounts the host's
 * CSS-module rule after the plugin's `<style>` tags, so a bare attribute
 * selector tied with the host `.card` class (0,1,0) and lost on source order.
 * Type + attribute gives the rule (0,1,1), like the bubble sheet.
 */
export const COMPOSER_CARD_SELECTOR = 'div[data-composer-card]'

/** The composer's editable root (carries `role="textbox"` and `data-composer-input`). */
export const COMPOSER_INPUT_SELECTOR = '[data-composer-input]'

/**
 * Opacity of the composer wash: quiet by design, it must never out-shout a
 * bubble. The dark value is higher on purpose — the same alpha composited over
 * a near-black input fill moves the surface by well under one percent of
 * luminance, which reads as "nothing happened".
 */
export const INPUT_TINT_WASH_ALPHA = 0.14
/** Opacity of the composer wash in the dark theme. */
export const INPUT_TINT_WASH_ALPHA_DARK = 0.28
/** Opacity of the composer stroke accent. */
export const INPUT_TINT_STROKE_ALPHA = 0.3
/** Opacity of the composer stroke accent in the dark theme. */
export const INPUT_TINT_STROKE_ALPHA_DARK = 0.45

/** How the composer is coloured. */
export const INPUT_MODES = ['off', 'follow', 'custom'] as const
/** Union of the accepted composer colour modes. */
export type InputMode = (typeof INPUT_MODES)[number]
/** Default composer mode: follow the bubble colour, as before. */
export const DEFAULT_INPUT_MODE: InputMode = 'follow'

/** The only manual-message selector the plugin styles. */
export const BUBBLE_SELECTOR = 'div[data-message-bubble]'

/**
 * Selector for an *answered* question-reply bubble (confirmation-flow answers,
 * rendered by `dsh-client-ui-user-questions` → `QuestionReplyView.tsx`).
 *
 * Structure verified in DSH 0.2.2-rc.5 (first-party TSX, children order fixed
 * by the renderer):
 *
 * ```
 * div.row[data-question-reply][data-reply-outcome]   ← full-width row; also
 *   │                                                   holds .actions (time + copy)
 *   └─ div.bubbleWidth                               ← width limiter (no radius/padding):
 *      └─ UserMessageBubble root                     ← ★ the real painted bubble
 * ```
 *
 * Only the innermost element may be painted: the row spans the full width and
 * carries the actions row, and the width limiter has no rounding/padding, so
 * either would visibly repaint non-bubble chrome. The real bubble carries no
 * stable marker of its own (the caller omits `data-message-bubble`), so the
 * selector anchors on the outer semantic `data-reply-outcome="answered"`
 * marker plus the static two-step hierarchy (row's first `div` child → its
 * first child)². The `answered` guard means pending / dismissed question cards
 * can never match.
 *
 * Failure mode is colour loss, never mis-paint: if the host adds a sibling
 * inside the row or wraps the bubble, the descendant chain stops matching and
 * the element simply keeps its host styling.
 */
export const QUESTION_REPLY_SELECTOR =
  'div[data-reply-outcome="answered"] > div:first-child > :first-child'

/** Config field names, exactly as declared in the Host schema. */
export const FIELD = {
  enabled: 'enabled',
  preset: 'preset',
  bubbleColor: 'bubbleColor',
  textMode: 'textMode',
  textColor: 'textColor',
  inputMode: 'inputMode',
  inputColor: 'inputColor',
} as const

/** Text colour modes. */
export const TEXT_MODES = ['auto', 'custom'] as const
/** Union of the accepted text colour modes. */
export type TextMode = (typeof TEXT_MODES)[number]

/** Default bubble background (deep green). */
export const DEFAULT_BUBBLE_COLOR = '#2C6732'
/** Default colour for the explicit composer mode. */
export const DEFAULT_INPUT_COLOR = DEFAULT_BUBBLE_COLOR
/** Default explicit text colour. */
export const DEFAULT_TEXT_COLOR = '#FFFFFF'
/** Default preset id. */
export const DEFAULT_PRESET = 'deep-green'
/** Default text mode. */
export const DEFAULT_TEXT_MODE: TextMode = 'auto'

/**
 * The stylesheet the plugin owns.
 *
 * Both declarations carry a two-level fallback: if the plugin's custom property
 * is absent (feature switched off, or the style tag outliving its binder), the
 * bubble keeps the host's own token. Long-hand `background-color` is used on
 * purpose so a future host `background-image` layer survives.
 */
export const BUBBLE_CSS = `${BUBBLE_SELECTOR}{background-color:var(${VAR_BUBBLE_BG}, var(--dsw-specific-bubble));color:var(${VAR_BUBBLE_FG}, var(--dsw-alias-label-primary))}`

/**
 * The answered question-reply rule, byte-for-byte the same declaration block
 * and fallback tokens as {@link BUBBLE_CSS}, so both surfaces share the exact
 * custom-property contract written by `color-binding.ts` (custom background,
 * auto/legacy/explicit text colour, same `--dsw-*` theme fallbacks).
 *
 * Kept as a separate stylesheet — not appended to {@link BUBBLE_CSS} — so the
 * reviewed manual-message rule locked verbatim by
 * `tests/config-schema.test.ts` ("locks the reviewed stylesheet text") is
 * never re-spelled, and so a future host change under
 * {@link QUESTION_REPLY_SELECTOR} can be retired independently. Installed by
 * `installStyleSheets()` as its own `cealum-tint/question-reply.css` tag and
 * removed by the same disposer (see `style-tag.ts`).
 */
export const QUESTION_REPLY_CSS = `${QUESTION_REPLY_SELECTOR}{background-color:var(${VAR_BUBBLE_BG}, var(--dsw-specific-bubble));color:var(${VAR_BUBBLE_FG}, var(--dsw-alias-label-primary))}`

/**
 * Selector for the `/goal` command echo bubble. DSH renders `/goal …` as a
 * `command-input` chat node through `dsh-client-ui-goal`'s
 * `GoalCommandInputView`, not through `UserMessageBubble`.
 *
 * Structure verified in DSH 0.3.0-rc.4 (first-party TSX, children order fixed
 * by the renderer):
 *
 * ```
 * div[data-command-input]                    ← right-aligned group, no paint
 *   └─ div.stack                             ← width limiter, no paint
 *      └─ div.bubble                         ← ★ the real painted bubble
 * ```
 *
 * The bubble reads the same `--dsw-specific-bubble` /
 * `--dsw-alias-label-primary` tokens as a manual message, but the renderer
 * never adds `data-message-bubble` to it. The selector therefore anchors on
 * the literal `data-command-input` marker plus the static two-step hierarchy,
 * never on a CSS-module hash class. Its specificity (0,1,2) out-weighs the
 * host's single-class `.bubble` rule (0,1,0), so it wins regardless of
 * stylesheet order. If the host inserts a wrapper the chain stops matching and
 * the echo simply keeps its native colour.
 *
 * Installed as its own `cealum-tint/goal-command.css` tag, so a future host
 * DOM change can retire this rule without touching {@link BUBBLE_CSS} or
 * {@link QUESTION_REPLY_CSS}.
 */
export const GOAL_COMMAND_BUBBLE_SELECTOR = '[data-command-input] > div > div'

/**
 * The `/goal` command echo rule: byte-for-byte the same declaration block and
 * fallbacks as {@link BUBBLE_CSS}, so the echo bubble follows the same custom
 * background, auto/explicit text colour, and light/dark theme fallbacks.
 */
export const GOAL_COMMAND_BUBBLE_CSS = `${GOAL_COMMAND_BUBBLE_SELECTOR}{background-color:var(${VAR_BUBBLE_BG}, var(--dsw-specific-bubble));color:var(${VAR_BUBBLE_FG}, var(--dsw-alias-label-primary))}`

/**
 * The composer-tint stylesheet: the *typing area* takes a quiet wash of its
 * own colour. It never touches sent bubbles — those are styled by
 * {@link BUBBLE_CSS}.
 *
 * Design constraints (same discipline as the bubble sheet):
 *
 * - **Only literal host markers.** Both selectors anchor on `data-*` attributes
 *   DSH writes verbatim, never on CSS-module hash classes.
 * - **Independent of stylesheet order.** The `div` in
 *   {@link COMPOSER_CARD_SELECTOR} lifts the light rule to (0,1,1), above the
 *   host's single-class `.card` rule; the dark rule is higher still. DSH 0.3's
 *   `DocumentStyles` installs host CSS after the plugin, so an equal-specificity
 *   selector would lose the wash.
 * - **Wash, not repaint.** `background-image` paints a translucent overlay
 *   *above* the host's own fill, so the host surface still shows through.
 *   Geometry (radius, padding, shadow) is untouched — Deference: the composer
 *   is a tool, the bubble is the content.
 * - **Per-theme strength.** DSH flips its tokens on `body[data-ds-dark-theme]`,
 *   so the dark branch reads a second pair of properties: the same alpha over a
 *   near-black fill is invisible, and pulling it up in the light branch would
 *   turn the light theme muddy.
 * - **No caret colour.** The text caret stays on the system value: colouring it
 *   with a user-chosen hue dropped it to 1.88:1 on the dark input surface and
 *   made typing hard to follow. Legibility outranks decoration.
 * - **Inert when off.** Every declaration falls back to the host's own value:
 *   `none` for the image and `--dsw-alias-border-l2` for the stroke (the exact
 *   colour the host sets on that element).
 * - **No `!important`**: if a future host raises specificity, colour loss is
 *   the failure mode — never mis-paint.
 */
export const INPUT_TINT_CSS =
  `${COMPOSER_CARD_SELECTOR}{` +
  `background-image:var(${VAR_INPUT_WASH}, none);` +
  `--dsw-elevation-stroke-color:var(${VAR_INPUT_STROKE}, var(--dsw-alias-border-l2))}` +
  `body[data-ds-dark-theme] ${COMPOSER_CARD_SELECTOR}{` +
  `background-image:var(${VAR_INPUT_WASH_DARK}, none);` +
  `--dsw-elevation-stroke-color:var(${VAR_INPUT_STROKE_DARK}, var(--dsw-alias-border-l2))}`

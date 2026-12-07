/**
 * The colour binder: the one place that writes the plugin's custom properties,
 * on `document.documentElement` so every `div[data-message-bubble]` in the
 * document inherits them.
 *
 * The values captured at creation time are restored exactly on dispose —
 * inline styles that existed before the plugin ran stay untouched, and inline
 * styles the plugin introduced are removed — so deactivating the plugin (or
 * flipping the config off, which removes both properties) restores the host's
 * own `var(--dsw-specific-bubble)` fallback through the stylesheet.
 */
import { rgbaFromHex } from '../shared/hex.ts'
import {
  INPUT_TINT_STROKE_ALPHA,
  INPUT_TINT_STROKE_ALPHA_DARK,
  INPUT_TINT_WASH_ALPHA,
  INPUT_TINT_WASH_ALPHA_DARK,
  VAR_BUBBLE_BG,
  VAR_BUBBLE_FG,
  VAR_INPUT_STROKE,
  VAR_INPUT_STROKE_DARK,
  VAR_INPUT_WASH,
  VAR_INPUT_WASH_DARK,
} from '../shared/protocol.ts'
import { effectiveInputColor, effectiveTextColor, type SettingsView } from './store.ts'

/** The binding's write face. It never reads back mid-flight. */
export interface ColorBinding {
  /** Push the current view into the document's inline custom properties. */
  apply(view: SettingsView): void
  /** Restore the captured pre-plugin inline state and stop. */
  dispose(): void
}

/** Property name to original inline value (`null` when there was none). */
type Originals = Map<string, string | null>

/**
 * Create the binder over `document.documentElement`.
 * @returns the binder.
 */
export function createColorBinding(): ColorBinding {
  const surface = document.documentElement
  const originals: Originals = new Map([
    [VAR_BUBBLE_BG, surface.style.getPropertyValue(VAR_BUBBLE_BG)],
    [VAR_BUBBLE_FG, surface.style.getPropertyValue(VAR_BUBBLE_FG)],
    [VAR_INPUT_WASH, surface.style.getPropertyValue(VAR_INPUT_WASH)],
    [VAR_INPUT_WASH_DARK, surface.style.getPropertyValue(VAR_INPUT_WASH_DARK)],
    [VAR_INPUT_STROKE, surface.style.getPropertyValue(VAR_INPUT_STROKE)],
    [VAR_INPUT_STROKE_DARK, surface.style.getPropertyValue(VAR_INPUT_STROKE_DARK)],
  ])
  const clearInputTint = (): void => {
    surface.style.removeProperty(VAR_INPUT_WASH)
    surface.style.removeProperty(VAR_INPUT_WASH_DARK)
    surface.style.removeProperty(VAR_INPUT_STROKE)
    surface.style.removeProperty(VAR_INPUT_STROKE_DARK)
  }

  return {
    apply(view) {
      if (!view.enabled) {
        // Feature off → no properties at all: the stylesheet's own fallbacks
        // (`var(--dsw-specific-bubble)` / `var(--dsw-alias-label-primary)`)
        // repaint every bubble with the host's native colours.
        surface.style.removeProperty(VAR_BUBBLE_BG)
        surface.style.removeProperty(VAR_BUBBLE_FG)
        clearInputTint()
        return
      }
      surface.style.setProperty(VAR_BUBBLE_BG, view.bubbleColor)
      surface.style.setProperty(VAR_BUBBLE_FG, effectiveTextColor(view))

      // Composer tint: a translucent wash layered over the host's own input
      // fill. Written as complete `background-image` values so the muted alphas
      // live in `protocol.ts` and the CSS stays a pure fallback. The dark pair
      // is written too: DSH switches themes with an attribute, not an event,
      // so both branches must be ready before the user toggles.
      if (view.inputMode === 'off') {
        clearInputTint()
        return
      }
      const source = effectiveInputColor(view)
      const wash = rgbaFromHex(source, INPUT_TINT_WASH_ALPHA)
      const washDark = rgbaFromHex(source, INPUT_TINT_WASH_ALPHA_DARK)
      const stroke = rgbaFromHex(source, INPUT_TINT_STROKE_ALPHA)
      const strokeDark = rgbaFromHex(source, INPUT_TINT_STROKE_ALPHA_DARK)
      if (wash === null || washDark === null || stroke === null || strokeDark === null) {
        clearInputTint()
        return
      }
      surface.style.setProperty(VAR_INPUT_WASH, `linear-gradient(${wash}, ${wash})`)
      surface.style.setProperty(VAR_INPUT_WASH_DARK, `linear-gradient(${washDark}, ${washDark})`)
      surface.style.setProperty(VAR_INPUT_STROKE, stroke)
      surface.style.setProperty(VAR_INPUT_STROKE_DARK, strokeDark)
    },
    dispose() {
      for (const [name, value] of originals) {
        if (value === null || value === '') surface.style.removeProperty(name)
        else surface.style.setProperty(name, value)
      }
      originals.clear()
    },
  }
}

/**
 * The composer tint: the stylesheet contract, the binder that writes it, and
 * the store helpers that pick its colour.
 *
 * The surfaces under test are the *typing area* (`data-composer-card`) — never
 * the sent bubbles — and the caret is deliberately left on the system colour.
 */
import { afterEach, describe, expect, it } from 'vitest'
import { rgbaFromHex } from '../src/shared/hex.ts'
import {
  COMPOSER_CARD_SELECTOR,
  COMPOSER_INPUT_SELECTOR,
  INPUT_TINT_CSS,
  INPUT_TINT_STROKE_ALPHA,
  INPUT_TINT_STROKE_ALPHA_DARK,
  INPUT_TINT_WASH_ALPHA,
  INPUT_TINT_WASH_ALPHA_DARK,
  VAR_INPUT_STROKE,
  VAR_INPUT_STROKE_DARK,
  VAR_INPUT_WASH,
  VAR_INPUT_WASH_DARK,
} from '../src/shared/protocol.ts'
import { createColorBinding } from '../src/client/color-binding.ts'
import { decodeInputMode, effectiveInputColor, type SettingsView } from '../src/client/store.ts'

type Specificity = readonly [number, number, number]

/** Specificity of the simple type/attribute selectors this sheet is allowed to use. */
function specificityOf(selector: string): Specificity {
  const attributes = selector.match(/\[[^\]]+\]/g) ?? []
  const types = selector.replace(/\[[^\]]+\]/g, ' ').match(/\b[a-z][\w-]*\b/gi) ?? []
  return [0, attributes.length, types.length]
}

function compareSpecificity(a: Specificity, b: Specificity): number {
  for (let index = 0; index < 3; index += 1) {
    const left = a[index] ?? 0
    const right = b[index] ?? 0
    if (left !== right) return left - right
  }
  return 0
}

describe('composer tint stylesheet', () => {
  it('anchors on the literal host markers, never on hash classes', () => {
    expect(COMPOSER_CARD_SELECTOR).toBe('div[data-composer-card]')
    expect(COMPOSER_INPUT_SELECTOR).toBe('[data-composer-input]')
    expect(INPUT_TINT_CSS).toContain(`${COMPOSER_CARD_SELECTOR}{`)
    // A CSS-module hash (`_card_1sgyj_1`) would never survive a rebuild.
    expect(INPUT_TINT_CSS).not.toMatch(/\.[_a-zA-Z]+\d+_[a-z0-9]+/)
  })

  it('out-weighs the host card class by specificity, not source order', () => {
    // Since DSH 0.3, DocumentStyles installs the host CSS-module `<style>`
    // after this plugin's tags. The host `.card` selector (0,1,0) therefore
    // wins any specificity tie, so each composer rule must beat a bare class.
    const selectors = [...INPUT_TINT_CSS.matchAll(/([^{}]+)\{/g)].map((match) =>
      (match[1] ?? '').trim(),
    )
    expect(selectors).toHaveLength(2)
    for (const selector of selectors) {
      expect(
        compareSpecificity(specificityOf(selector), [0, 1, 0]),
        `${selector} must out-weigh the host's single-class card rule`,
      ).toBeGreaterThan(0)
    }
  })

  it('never styles the composer input element or its caret', () => {
    // The caret went back to the system colour: colouring it dropped the
    // caret to 1.88:1 on the dark input surface, which made typing hard to
    // follow. The input marker must therefore not appear in the sheet.
    expect(INPUT_TINT_CSS).not.toContain(`${COMPOSER_INPUT_SELECTOR}{`)
    expect(INPUT_TINT_CSS).not.toContain('caret-color')
    expect(COMPOSER_INPUT_SELECTOR).toBe('[data-composer-input]')
  })

  it('paints an image layer instead of replacing the host fill', () => {
    // `background-color` would replace `--dsw-specific-input-major`; the wash
    // is an overlay so the host surface (and both themes) still show through.
    expect(INPUT_TINT_CSS).toContain('background-image:')
    expect(INPUT_TINT_CSS).not.toContain('background-color:')
    expect(INPUT_TINT_CSS).not.toContain('border-radius')
  })

  it('strengthens the wash through the dark-theme attribute', () => {
    // DSH flips its tokens on `body[data-ds-dark-theme]`, so the dark branch is
    // a second identical rule reading a second pair of properties.
    expect(INPUT_TINT_CSS).toContain(`body[data-ds-dark-theme] ${COMPOSER_CARD_SELECTOR}{`)
    expect(INPUT_TINT_WASH_ALPHA_DARK).toBeGreaterThan(INPUT_TINT_WASH_ALPHA)
    expect(INPUT_TINT_STROKE_ALPHA_DARK).toBeGreaterThan(INPUT_TINT_STROKE_ALPHA)
  })

  it('stays inert when the plugin writes nothing', () => {
    expect(INPUT_TINT_CSS).toContain(`var(${VAR_INPUT_WASH}, none)`)
    expect(INPUT_TINT_CSS).toContain(`var(${VAR_INPUT_WASH_DARK}, none)`)
    expect(INPUT_TINT_CSS).toContain(`var(${VAR_INPUT_STROKE}, var(--dsw-alias-border-l2))`)
    expect(INPUT_TINT_CSS).toContain(`var(${VAR_INPUT_STROKE_DARK}, var(--dsw-alias-border-l2))`)
    expect(INPUT_TINT_CSS).not.toContain('!important')
  })
})

describe('rgbaFromHex', () => {
  it('expands short hex and applies the alpha', () => {
    expect(rgbaFromHex('#Fa0', 0.5)).toBe('rgba(255, 170, 0, 0.5)')
    expect(rgbaFromHex('#2c6732', 0.14)).toBe('rgba(44, 103, 50, 0.14)')
  })

  it('clamps out-of-range alpha and rejects invalid input', () => {
    expect(rgbaFromHex('#000000', 2)).toBe('rgba(0, 0, 0, 1)')
    expect(rgbaFromHex('#000000', -1)).toBe('rgba(0, 0, 0, 0)')
    expect(rgbaFromHex('green', 0.5)).toBeNull()
    expect(rgbaFromHex(undefined, 0.5)).toBeNull()
  })
})

/** Minimal `documentElement.style` recorder (node has no DOM). */
interface FakeSurface {
  style: {
    getPropertyValue(name: string): string
    setProperty(name: string, value: string): void
    removeProperty(name: string): void
  }
}

function withFakeSurface(initial: Record<string, string> = {}): {
  surface: FakeSurface
  properties: Map<string, string>
} {
  const properties = new Map(Object.entries(initial))
  const surface: FakeSurface = {
    style: {
      getPropertyValue: (name) => properties.get(name) ?? '',
      setProperty: (name, value) => {
        properties.set(name, value)
      },
      removeProperty: (name) => {
        properties.delete(name)
      },
    },
  }
  ;(globalThis as { document?: unknown }).document = {
    documentElement: surface,
  } as unknown as Document
  return { surface, properties }
}

function withoutFakeDocument(): void {
  delete (globalThis as { document?: unknown }).document
}

const baseView: SettingsView = {
  enabled: true,
  preset: 'deep-green',
  bubbleColor: '#2C6732',
  textMode: 'auto',
  textColor: '#FFFFFF',
  inputMode: 'follow',
  inputColor: '#805B26',
}

describe('composer tint colour source', () => {
  it('follows the bubble colour in follow mode', () => {
    expect(effectiveInputColor({ ...baseView, inputMode: 'follow' })).toBe('#2C6732')
  })

  it('uses its own colour in custom mode', () => {
    expect(effectiveInputColor({ ...baseView, inputMode: 'custom' })).toBe('#805B26')
  })

  it('decodes an unusable mode back to follow', () => {
    expect(decodeInputMode(undefined)).toBe('follow')
    expect(decodeInputMode('nope')).toBe('follow')
    expect(decodeInputMode('off')).toBe('off')
    expect(decodeInputMode('custom')).toBe('custom')
  })
})

describe('composer tint binding', () => {
  afterEach(withoutFakeDocument)

  it('writes both theme variants from the followed bubble colour', () => {
    const { properties } = withFakeSurface()
    createColorBinding().apply(baseView)

    const light = rgbaFromHex('#2C6732', INPUT_TINT_WASH_ALPHA)
    const dark = rgbaFromHex('#2C6732', INPUT_TINT_WASH_ALPHA_DARK)
    expect(properties.get(VAR_INPUT_WASH)).toBe(`linear-gradient(${light}, ${light})`)
    expect(properties.get(VAR_INPUT_WASH_DARK)).toBe(`linear-gradient(${dark}, ${dark})`)
    expect(properties.get(VAR_INPUT_STROKE)).toBe(rgbaFromHex('#2C6732', INPUT_TINT_STROKE_ALPHA))
    expect(properties.get(VAR_INPUT_STROKE_DARK)).toBe(
      rgbaFromHex('#2C6732', INPUT_TINT_STROKE_ALPHA_DARK),
    )
    // The caret stays the system's own business.
    expect([...properties.keys()].some((key) => key.includes('caret'))).toBe(false)
  })

  it('switches to its own colour in custom mode', () => {
    const { properties } = withFakeSurface()
    createColorBinding().apply({ ...baseView, inputMode: 'custom' })

    const light = rgbaFromHex('#805B26', INPUT_TINT_WASH_ALPHA)
    expect(properties.get(VAR_INPUT_WASH)).toBe(`linear-gradient(${light}, ${light})`)
    // The bubble contract is independent and keeps the bubble colour.
    expect(properties.get('--cealum-tint-user-bg')).toBe('#2C6732')
  })

  it('removes every tint property when the mode is off', () => {
    const { properties } = withFakeSurface()
    const binding = createColorBinding()

    binding.apply(baseView)
    expect(properties.size).toBeGreaterThan(4)

    binding.apply({ ...baseView, inputMode: 'off' })
    expect(properties.has(VAR_INPUT_WASH)).toBe(false)
    expect(properties.has(VAR_INPUT_WASH_DARK)).toBe(false)
    expect(properties.has(VAR_INPUT_STROKE)).toBe(false)
    expect(properties.has(VAR_INPUT_STROKE_DARK)).toBe(false)
    expect(properties.get('--cealum-tint-user-bg')).toBe('#2C6732')
  })

  it('clears the tint when the whole feature is disabled', () => {
    const { properties } = withFakeSurface()
    const binding = createColorBinding()

    binding.apply(baseView)
    binding.apply({ ...baseView, enabled: false })
    expect(properties.size).toBe(0)
  })

  it('restores pre-plugin inline values on dispose', () => {
    const { properties } = withFakeSurface({ [VAR_INPUT_WASH]: 'inherit-previous' })
    const binding = createColorBinding()

    binding.apply(baseView)
    expect(properties.get(VAR_INPUT_WASH)).not.toBe('inherit-previous')

    binding.dispose()
    expect(properties.get(VAR_INPUT_WASH)).toBe('inherit-previous')
    expect(properties.has(VAR_INPUT_WASH_DARK)).toBe(false)
  })
})

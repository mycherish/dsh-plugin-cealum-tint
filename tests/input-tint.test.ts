/**
 * The composer tint: the contract locked in `protocol.ts` plus the binder that
 * writes it. Everything here runs in the plain node environment, so the binder
 * is exercised against a minimal fake `documentElement` — same approach as the
 * stylesheet lifecycle test.
 */
import { afterEach, describe, expect, it } from 'vitest'
import { rgbaFromHex } from '../src/shared/hex.ts'
import {
  COMPOSER_CARD_SELECTOR,
  COMPOSER_INPUT_SELECTOR,
  INPUT_TINT_CSS,
  INPUT_TINT_STROKE_ALPHA,
  INPUT_TINT_WASH_ALPHA,
  VAR_INPUT_SOURCE,
  VAR_INPUT_STROKE,
  VAR_INPUT_WASH,
} from '../src/shared/protocol.ts'
import { createColorBinding } from '../src/client/color-binding.ts'
import type { SettingsView } from '../src/client/store.ts'

describe('composer tint stylesheet', () => {
  it('anchors on the two literal host markers, never on hash classes', () => {
    expect(COMPOSER_CARD_SELECTOR).toBe('[data-composer-card]')
    expect(COMPOSER_INPUT_SELECTOR).toBe('[data-composer-input]')
    expect(INPUT_TINT_CSS).toContain(`${COMPOSER_CARD_SELECTOR}{`)
    expect(INPUT_TINT_CSS).toContain(`${COMPOSER_INPUT_SELECTOR}{`)
    // A CSS-module hash (`_card_1sgyj_1`) would never survive a rebuild.
    expect(INPUT_TINT_CSS).not.toMatch(/\.[_a-zA-Z]+\d+_[a-z0-9]+/)
  })

  it('stays inert when the plugin writes nothing', () => {
    // Every declaration must name a host-native fallback, so switching the
    // feature off restores the host pixel-for-pixel.
    expect(INPUT_TINT_CSS).toContain(`var(${VAR_INPUT_WASH}, none)`)
    expect(INPUT_TINT_CSS).toContain(`var(${VAR_INPUT_STROKE}, var(--dsw-alias-border-l2))`)
    expect(INPUT_TINT_CSS).toContain(`caret-color:var(${VAR_INPUT_SOURCE}, auto)`)
    expect(INPUT_TINT_CSS).not.toContain('!important')
  })

  it('paints an image layer instead of replacing the host fill', () => {
    // `background-color` would replace `--dsw-specific-input-major`; the wash
    // is an overlay so the host surface (and both themes) still show through.
    expect(INPUT_TINT_CSS).toContain('background-image:')
    expect(INPUT_TINT_CSS).not.toContain('background-color:')
    expect(INPUT_TINT_CSS).not.toContain('border-radius')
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
  inputTint: true,
}

describe('composer tint binding', () => {
  afterEach(withoutFakeDocument)

  it('writes the wash, stroke and caret from the bubble colour', () => {
    const { properties } = withFakeSurface()
    const binding = createColorBinding()
    binding.apply(baseView)

    const wash = rgbaFromHex('#2C6732', INPUT_TINT_WASH_ALPHA)
    expect(properties.get(VAR_INPUT_WASH)).toBe(`linear-gradient(${wash}, ${wash})`)
    expect(properties.get(VAR_INPUT_STROKE)).toBe(rgbaFromHex('#2C6732', INPUT_TINT_STROKE_ALPHA))
    expect(properties.get(VAR_INPUT_SOURCE)).toBe('#2C6732')
  })

  it('removes every tint property when the switch is off', () => {
    const { properties } = withFakeSurface()
    const binding = createColorBinding()

    binding.apply(baseView)
    expect(properties.size).toBeGreaterThan(3)

    binding.apply({ ...baseView, inputTint: false })
    expect(properties.has(VAR_INPUT_WASH)).toBe(false)
    expect(properties.has(VAR_INPUT_STROKE)).toBe(false)
    expect(properties.has(VAR_INPUT_SOURCE)).toBe(false)
    // The bubble contract is untouched by the composer switch.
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
    expect(properties.has(VAR_INPUT_SOURCE)).toBe(false)
  })
})

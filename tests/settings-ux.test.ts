/**
 * First-run usability contracts for the settings page.
 *
 * These lock the *reasons* batch 1 exists rather than pixel details:
 * the preview must follow you while you scroll, it must show the composer
 * surface truthfully (host input token, not a hand-picked colour), and the
 * sample composer must ride the same `data-composer-card` seam the real input
 * card uses — otherwise the preview would be a lie.
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { SECTION_CSS } from '../src/client/style-tag.ts'

/** One declaration block of the section sheet, by exact selector. */
function rule(selector: string): string {
  const start = SECTION_CSS.indexOf(`${selector}{`)
  expect(start, `missing rule for ${selector}`).toBeGreaterThanOrEqual(0)
  const end = SECTION_CSS.indexOf('}', start)
  return SECTION_CSS.slice(start, end)
}

describe('settings page preview', () => {
  it('keeps the preview visible while scrolling', () => {
    const stage = rule('.cealum-tint-preview-stage')
    expect(stage).toContain('position:sticky')
    expect(stage).toContain('top:')
    // A sticky block without its own fill would let cards scroll through it.
    expect(stage).toContain('background:var(--dsw-alias-bg-layer-2)')
  })

  it('paints the composer sample with the host input surface', () => {
    const composer = rule('.cealum-tint-preview-composer')
    // The wash is an overlay: the sample must start from the same token the
    // real composer card uses, or the preview shows a colour that never ships.
    expect(composer).toContain('background-color:var(--dsw-specific-input-major)')
    expect(composer).toContain('border-radius:var(--dsw-radius-panel)')
  })

  it('rides the real composer marker instead of duplicating its styling', () => {
    const source = readFileSync(join(__dirname, '../src/client/preview.tsx'), 'utf8')
    // `ComposerPreview` opts into the plugin's own composer stylesheet, so the
    // sample and the real input card can never drift apart.
    expect(source).toContain('data-composer-card')
    expect(source).toContain('cealum-tint-preview-composer')
  })

  it('no longer reserves a reset block at the bottom', () => {
    // The restore action moved up into the status row, where a first-time user
    // meets it before scrolling.
    expect(SECTION_CSS).not.toContain('.cealum-tint-reset')
    expect(SECTION_CSS).toContain('.cealum-tint-statusrow')
    expect(SECTION_CSS).toContain('.cealum-tint-summary')
  })

  it('labels the two groups a newcomer has to tell apart', () => {
    const source = readFileSync(join(__dirname, '../src/client/settings-page.tsx'), 'utf8')
    expect(source).toContain("t('group.bubble')")
    expect(source).toContain("t('group.input')")
    // Both samples live in one stage, bubble first.
    const stage = source.indexOf('cealum-tint-preview-stage')
    expect(source.indexOf('<MessagePreview', stage)).toBeGreaterThan(stage)
    expect(source.indexOf('<ComposerPreview', stage)).toBeGreaterThan(stage)
  })
})

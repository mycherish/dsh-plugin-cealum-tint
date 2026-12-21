/**
 * `/goal` command echo tint: the command echo bubble is a user-side bubble too
 * and must receive the same custom background as a manual message.
 *
 * DOM facts asserted here were read from the shipped DSH 0.3.0-rc.4 source
 * (`dsh-client-ui-goal` → `GoalCommandInputView.tsx` / `.module.css`):
 *
 * ```
 * div[data-command-input]          right-aligned group, no paint
 *   └─ div.stack                   width limiter, no paint
 *      └─ div.bubble               the only painted bubble
 * ```
 *
 * The bubble consumes `--dsw-specific-bubble` and
 * `--dsw-alias-label-primary`, but carries no `data-message-bubble` marker.
 * The selector anchors on the literal `data-command-input` marker plus the
 * static two-step hierarchy, and beats the host's single-class `.bubble` rule
 * by specificity rather than stylesheet order.
 *
 * The parts that need real pixels (computed colours, light/dark switching)
 * were checked in the desktop GUI against DSH 0.3.0-rc.4; they are not
 * approximated here.
 */
import { describe, expect, it } from 'vitest'
import {
  BUBBLE_CSS,
  BUBBLE_SELECTOR,
  CSS_PREFIX,
  GOAL_COMMAND_BUBBLE_CSS,
  GOAL_COMMAND_BUBBLE_SELECTOR,
  QUESTION_REPLY_SELECTOR,
  VAR_BUBBLE_BG,
  VAR_BUBBLE_FG,
} from '../src/shared/protocol.ts'

/** Declarations of a one-rule sheet, selector stripped. */
const declarationsOf = (css: string): string => {
  const open = css.indexOf('{')
  expect(open, `sheet must have one rule: ${css}`).toBeGreaterThan(0)
  expect(css.endsWith('}'), `sheet must end with its rule: ${css}`).toBe(true)
  expect(css.indexOf('{'), 'sheet must contain exactly one rule').toBe(css.lastIndexOf('{'))
  return css.slice(open + 1, -1)
}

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

describe('goal command bubble selector', () => {
  it('anchors on the literal host marker and the two-step bubble hierarchy', () => {
    expect(GOAL_COMMAND_BUBBLE_SELECTOR).toBe('[data-command-input] > div > div')
    expect(GOAL_COMMAND_BUBBLE_SELECTOR.split('>')).toHaveLength(3)
    // A CSS-module hash (`_bubble_abc123`) would never survive a rebuild.
    expect(GOAL_COMMAND_BUBBLE_SELECTOR).not.toMatch(/\./)
  })

  it('out-weighs the host single-class bubble rule, not source order', () => {
    // DSH 0.3 mounts the host CSS-module rule after the plugin's style tags.
    // The host `.bubble` class is (0,1,0); the attribute plus two element
    // selectors is (0,1,2), so the tint wins regardless of tag order.
    expect(specificityOf(GOAL_COMMAND_BUBBLE_SELECTOR)).toEqual([0, 1, 2])
    expect(
      compareSpecificity(specificityOf(GOAL_COMMAND_BUBBLE_SELECTOR), [0, 1, 0]),
    ).toBeGreaterThan(0)
  })

  it('stays distinct from the manual-message and question-reply markers', () => {
    expect(BUBBLE_SELECTOR).toBe('div[data-message-bubble]')
    expect(GOAL_COMMAND_BUBBLE_SELECTOR).not.toBe(BUBBLE_SELECTOR)
    expect(GOAL_COMMAND_BUBBLE_SELECTOR).not.toBe(QUESTION_REPLY_SELECTOR)
    expect(GOAL_COMMAND_BUBBLE_SELECTOR).not.toContain('data-message-bubble')
    expect(GOAL_COMMAND_BUBBLE_SELECTOR).not.toContain('data-reply-outcome')
  })

  it('never targets goal status cards or turn-trigger notices', () => {
    for (const foreign of ['data-goal-bar', 'data-turn-trigger', 'data-composer-card']) {
      expect(GOAL_COMMAND_BUBBLE_SELECTOR, `must not style ${foreign}`).not.toContain(foreign)
    }
  })
})

describe('goal command bubble stylesheet', () => {
  it('locks the command echo rule text verbatim', () => {
    expect(GOAL_COMMAND_BUBBLE_CSS).toBe(
      '[data-command-input] > div > div{' +
        'background-color:var(--cealum-tint-user-bg, var(--dsw-specific-bubble));' +
        'color:var(--cealum-tint-user-fg, var(--dsw-alias-label-primary))}',
    )
  })

  it('shares the manual rule’s declaration block byte for byte', () => {
    // Same vars = same custom colour, same text-colour mode, same fallbacks.
    expect(declarationsOf(GOAL_COMMAND_BUBBLE_CSS)).toBe(declarationsOf(BUBBLE_CSS))
    expect(GOAL_COMMAND_BUBBLE_CSS).toContain(`var(${VAR_BUBBLE_BG}, `)
    expect(GOAL_COMMAND_BUBBLE_CSS).toContain(`var(${VAR_BUBBLE_FG}, `)
  })

  it('inherits the two theme tokens so dark and light both degrade safely', () => {
    expect(GOAL_COMMAND_BUBBLE_CSS).toContain('var(--dsw-specific-bubble)')
    expect(GOAL_COMMAND_BUBBLE_CSS).toContain('var(--dsw-alias-label-primary)')
    expect(GOAL_COMMAND_BUBBLE_CSS).not.toMatch(/#[0-9a-fA-F]{3,8}\b/)
    expect(GOAL_COMMAND_BUBBLE_CSS).not.toContain('!important')
  })

  it('keeps every other chat surface untouched', () => {
    for (const foreign of [
      'assistant',
      'markdown',
      'approval',
      'tool',
      '[data-goal-bar]',
      '[data-turn-trigger]',
      '[data-composer-card]',
    ]) {
      expect(GOAL_COMMAND_BUBBLE_CSS, `must not style ${foreign}`).not.toContain(foreign)
    }
    // The sheet carries the plugin namespace in its vars and nothing else.
    expect(GOAL_COMMAND_BUBBLE_CSS).toContain(`var(--${CSS_PREFIX}user-bg`)
    expect(GOAL_COMMAND_BUBBLE_CSS).toContain(`var(--${CSS_PREFIX}user-fg`)
  })
})

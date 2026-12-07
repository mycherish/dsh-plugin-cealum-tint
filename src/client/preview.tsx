/**
 * Live preview of a user bubble.
 *
 * The preview is the *real* seam: a `div[data-message-bubble]` (rendered by
 * the host primitive when available, otherwise a plain `div` with the same
 * marker), so whatever the plugin stylesheet does to the chat is exactly what
 * the preview does — including falling back to the native bubble when the
 * feature is off. Per DEVELOPMENT-PLAN §16.4 the text goes through
 * `{children}`; no `UserTextRun`, whose props are unverified.
 */
import type * as React from 'react'
import { loadPrimitives } from './primitives.ts'

/** Preview props. */
export interface PreviewProps {
  /** The localised sample message text. */
  text: string
}

/** Composer preview props. */
export interface ComposerPreviewProps {
  /** Placeholder-like sample text for the input card. */
  text: string
}

/**
 * Render one truthful sample bubble.
 * @param props - the preview text.
 * @returns the preview element.
 */
export function MessagePreview({ text }: PreviewProps): React.ReactElement {
  const primitive = loadPrimitives()
  const Bubble = primitive?.UserMessageBubble
  if (Bubble !== undefined) {
    return <Bubble data-message-bubble="">{text}</Bubble>
  }
  // Degraded path: same marker, native class inferred from the plugin rule.
  return (
    <div
      data-message-bubble=""
      style={{ padding: '10px 16px', borderRadius: 'var(--dsw-radius-lg)' }}
    >
      {text}
    </div>
  )
}

/**
 * Live preview of the composer card — the surface the user types in.
 *
 * It carries the host marker `data-composer-card` on purpose: the plugin's own
 * composer stylesheet matches that attribute, so this box shows exactly the
 * wash the real input card gets (and falls back to the host surface when the
 * tint is off), without duplicating a single declaration.
 * @param props - the sample placeholder text.
 * @returns the preview element.
 */
export function ComposerPreview({ text }: ComposerPreviewProps): React.ReactElement {
  return (
    <div className="cealum-tint-preview-composer" data-composer-card="">
      {text}
    </div>
  )
}

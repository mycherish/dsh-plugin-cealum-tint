/**
 * The plugin's settings page (`settings.section` for id `cealum-tint`).
 *
 * Every control writes through the optimistic store; the bubble (and this
 * preview, which is a real `div[data-message-bubble]`) repaint on the same
 * click. Chrome uses only DSH token custom properties verified in the shipped
 * theme (`--dsw-alias-*`, `--dsw-radius-*`), never hard-coded greys, so the
 * page follows light/dark switches for free. Interactions ride the verified
 * primitives (`Switch`, `SegmentedControl`, `Input`, `UserMessageBubble`) with
 * plain-element fallbacks when the module table omits one.
 */
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import type * as React from 'react'
import { autoTextColor, contrastGrade, contrastRatio } from '../shared/contrast.ts'
import { CUSTOM_PRESET_ID, PRESETS } from '../shared/presets.ts'
import { parseHex } from '../shared/hex.ts'
import type { InputMode } from '../shared/protocol.ts'
import { effectiveTextColor, type SettingsStore, type SettingsView } from './store.ts'
import type { CealumTintKey } from './locales.ts'
import type { CompatSnapshot, CompatStatus, CompatMonitor } from './compat.ts'
import { ComposerPreview, MessagePreview } from './preview.tsx'
import { loadPrimitives } from './primitives.ts'

/** Localised translator bound to this plugin's namespace. */
export type Translate = (key: CealumTintKey, params?: Record<string, unknown>) => string

/** Props the shell plus the registration's `inject()` supply. */
export interface SectionProps {
  /** The settings store (registration inject). */
  store: SettingsStore
  /** The translator (registration inject). */
  t: Translate
  /** The compatibility monitor (registration inject). */
  compat: CompatMonitor
}

/** `{placeholder}` substitution over a dictionary string (idempotent with the host's). */
function fill(template: string, params: Record<string, unknown> | undefined): string {
  if (params === undefined) return template
  return template.replace(/\{(\w+)\}/g, (whole, name: string) =>
    Object.prototype.hasOwnProperty.call(params, name) ? String(params[name]) : whole,
  )
}

/** Hex draft field: commits only valid values, reports invalid drafts. */
interface HexDraft {
  /** Display value (draft while typing). */
  value: string
  /** Whether the current draft is a paid-for save or a free-typing draft. */
  editing: boolean
}

const HEX_RE = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/

/**
 * Colour input row: text field plus a native picker affordance. Valid drafts
 * commit immediately; invalid drafts stay local and show the invalid hint.
 * @param props - binding plus the localised invalid hint.
 * @returns the row.
 */
function ColorField(props: {
  value: string
  label: string
  pickerLabel: string
  invalidText: string
  onCommit: (hex: string) => void
}): React.ReactElement {
  const { value, label, pickerLabel, invalidText, onCommit } = props
  const primitives = loadPrimitives()
  const Input = primitives?.Input
  const [draft, setDraft] = useState<HexDraft>({ value, editing: false })
  const shown = draft.editing ? draft.value : value
  const invalid = draft.editing && !HEX_RE.test(draft.value)
  const textProps = {
    className: 'cealum-tint-hexinput',
    'aria-label': label,
    value: shown,
    spellCheck: false,
    onChange: (event: { target: { value: string } }) => {
      const next = event.target.value
      setDraft({ value: next, editing: true })
      if (HEX_RE.test(next)) onCommit(next.toUpperCase())
    },
    onBlur: () => setDraft((current) => ({ value: current.value, editing: false })),
  } as const
  return (
    <div className="cealum-tint-hexrow">
      <input
        className="cealum-tint-colorwell"
        type="color"
        aria-label={pickerLabel}
        value={/^#[0-9a-fA-F]{6}$/.test(shown) ? shown.toLowerCase() : '#000000'}
        onChange={(event) => {
          setDraft({ value: event.target.value.toUpperCase(), editing: false })
          onCommit(event.target.value.toUpperCase())
        }}
      />
      {Input !== undefined ? <Input {...textProps} /> : <input {...textProps} />}
      {invalid && <span className="cealum-tint-invalid">{invalidText}</span>}
    </div>
  )
}

const HEX_CLASS_STYLES = { width: '100%' } as const

/**
 * One colour chip in a choice grid, with a tick on the current pick.
 *
 * A `solid` chip *is* the colour it offers — that is what a bubble renders. A
 * `wash` chip composites the composer's translucent overlay over the host input
 * fill instead, so clicking it cannot promise a colour the composer never
 * paints; the theme's own strength is applied by the stylesheet, not here.
 * @param props - chip kind, colour, localised name, and selection state.
 * @returns the swatch button.
 */
function Swatch(props: {
  kind: 'solid' | 'wash'
  hex: string
  name: string
  pressed: boolean
  onPick: () => void
}): React.ReactElement {
  const { kind, hex, name, pressed, onPick } = props
  const channels = kind === 'wash' ? parseHex(hex) : null
  const chipStyle =
    channels === null
      ? { backgroundColor: hex, color: autoTextColor(hex) }
      : ({
          '--cealum-tint-swatch-rgb': `${channels.r}, ${channels.g}, ${channels.b}`,
        } as React.CSSProperties)
  return (
    <button type="button" className="cealum-tint-swatch" aria-pressed={pressed} onClick={onPick}>
      <span
        className={
          channels === null
            ? 'cealum-tint-swatchchip'
            : 'cealum-tint-swatchchip cealum-tint-washchip'
        }
        style={chipStyle}
        aria-hidden="true"
      >
        {pressed ? '✓' : ''}
      </span>
      <span className="cealum-tint-swatchname">{name}</span>
    </button>
  )
}

/**
 * The settings page body.
 * @param props - injected stores and translator.
 * @returns the page.
 */
export function SettingsSection(props: SectionProps): React.ReactElement {
  const { store, t, compat } = props
  const view: SettingsView = useSyncExternalStore(store.subscribe, store.getSnapshot)
  const compatSnapshot: CompatSnapshot = useSyncExternalStore(compat.subscribe, compat.getSnapshot)
  const primitives = loadPrimitives()
  const Switch = primitives?.Switch
  const SegmentedControl = primitives?.SegmentedControl

  const fg = effectiveTextColor(view)
  const ratio = contrastRatio(fg, view.bubbleColor)
  const parse = parseHex(fg)
  const ratioText =
    ratio === null ? t('contrast.unknown') : fill(t('contrast.value'), { ratio: ratio.toFixed(2) })
  const grade = contrastGrade(ratio)

  // Only a genuine bubble colour keeps the chip honest.
  const bubbleChannels = parseHex(view.bubbleColor)
  const chipStyle =
    bubbleChannels === null ? undefined : { backgroundColor: view.bubbleColor, color: fg }

  const patch = useCallback(
    (next: Partial<SettingsView>): void => {
      void store.update(next)
    },
    [store],
  )

  // One-line "what is in effect right now" — the first thing a newcomer needs.
  const presetLabel =
    view.preset === CUSTOM_PRESET_ID
      ? t('summary.other')
      : t(`preset.${view.preset}` as CealumTintKey)
  const summary = [
    fill(t('summary.bubble'), { value: presetLabel }),
    fill(t('summary.input'), { value: t(`inputTint.${view.inputMode}` as CealumTintKey) }),
    fill(t('summary.text'), {
      value: view.textMode === 'custom' ? t('text.custom') : t('text.auto'),
    }),
  ].join(' · ')

  const compatText: Record<CompatStatus, CealumTintKey> = {
    pending: 'compat.pending',
    ok: 'compat.ok',
    missing: 'compat.missing',
  }

  return (
    <div className="cealum-tint-section">
      <div className="cealum-tint-statusrow">
        <div className="cealum-tint-status">
          <span className="cealum-tint-status-main">
            {view.enabled ? fill(t('status.on'), { color: view.bubbleColor }) : t('status.off')}
          </span>
          <span className="cealum-tint-status-sub">{t(compatText[compatSnapshot.status])}</span>
          <span className="cealum-tint-summary">{summary}</span>
        </div>
        <ResetButton store={store} t={t} />
      </div>

      <div className="cealum-tint-preview-stage">
        <div className="cealum-tint-preview-bubble">
          <MessagePreview text={t('preview.text')} />
        </div>
        <ComposerPreview text={t('preview.inputText')} />
      </div>

      <span className="cealum-tint-grouptitle">{t('group.bubble')}</span>

      <div className="cealum-tint-card">
        <div className="cealum-tint-row">
          <div className="cealum-tint-rowlabel">
            <span className="cealum-tint-rowtitle">{t('toggle.label')}</span>
            <span className="cealum-tint-rowhint">{t('toggle.hint')}</span>
          </div>
          {Switch !== undefined ? (
            <Switch checked={view.enabled} onChange={(next) => patch({ enabled: next })} />
          ) : (
            <input
              type="checkbox"
              checked={view.enabled}
              onChange={(event) => patch({ enabled: event.target.checked })}
            />
          )}
        </div>
      </div>

      <div className="cealum-tint-card">
        <span className="cealum-tint-rowtitle">{t('presets.label')}</span>
        <div className="cealum-tint-presets" role="group" aria-label={t('presets.label')}>
          {PRESETS.map((preset) => (
            <Swatch
              key={preset.id}
              kind="solid"
              hex={preset.hex}
              name={t(`preset.${preset.id}` as CealumTintKey)}
              pressed={view.preset === preset.id}
              onPick={() => patch({ preset: preset.id })}
            />
          ))}
          <Swatch
            kind="solid"
            hex={view.bubbleColor}
            name={t('color.other')}
            pressed={view.preset === CUSTOM_PRESET_ID}
            onPick={() => patch({ preset: CUSTOM_PRESET_ID })}
          />
        </div>

        {view.preset === CUSTOM_PRESET_ID && (
          <>
            <div className="cealum-tint-rowlabel">
              <span className="cealum-tint-rowtitle">{t('custom.label')}</span>
              <span className="cealum-tint-rowhint">{t('custom.hint')}</span>
            </div>
            <ColorField
              value={view.bubbleColor}
              label={t('custom.label')}
              pickerLabel={t('custom.picker')}
              invalidText={t('custom.invalid')}
              onCommit={(hex) => patch({ bubbleColor: hex })}
            />
          </>
        )}
      </div>

      <div className="cealum-tint-card">
        <div className="cealum-tint-rowlabel">
          <span className="cealum-tint-rowtitle">{t('text.label')}</span>
          <span className="cealum-tint-rowhint">{t('text.hint')}</span>
        </div>
        {SegmentedControl !== undefined ? (
          <SegmentedControl
            value={view.textMode}
            options={[
              { value: 'auto', label: t('text.auto') },
              { value: 'custom', label: t('text.custom') },
            ]}
            onChange={(next) => patch({ textMode: next === 'custom' ? 'custom' : 'auto' })}
          />
        ) : (
          <div className="cealum-tint-hexrow" role="radiogroup" aria-label={t('text.label')}>
            {(['auto', 'custom'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                className="cealum-tint-swatch"
                style={HEX_CLASS_STYLES}
                aria-pressed={view.textMode === mode}
                onClick={() => patch({ textMode: mode })}
              >
                <span className="cealum-tint-swatchname">
                  {mode === 'auto' ? t('text.auto') : t('text.custom')}
                </span>
              </button>
            ))}
          </div>
        )}
        {view.textMode === 'custom' && (
          <ColorField
            value={view.textColor}
            label={t('text.label')}
            pickerLabel={t('custom.picker')}
            invalidText={t('text.invalid')}
            onCommit={(hex) => patch({ textColor: hex })}
          />
        )}
        <div className="cealum-tint-contrast">
          <span>{t('contrast.label')}</span>
          <span className="cealum-tint-swatchchip" style={{ width: 56, ...chipStyle }}>
            Aa
          </span>
          <span>{ratioText}</span>
          <span className="cealum-tint-gradepill">{t(`contrast.${grade}` as CealumTintKey)}</span>
        </div>
      </div>

      <span className="cealum-tint-grouptitle">{t('group.input')}</span>

      <div className="cealum-tint-card">
        <div className="cealum-tint-rowlabel">
          <span className="cealum-tint-rowtitle">{t('inputTint.label')}</span>
          <span className="cealum-tint-rowhint">{t('inputTint.hint')}</span>
        </div>
        {SegmentedControl !== undefined ? (
          <SegmentedControl
            value={view.inputMode}
            options={[
              { value: 'off', label: t('inputTint.off') },
              { value: 'follow', label: t('inputTint.follow') },
              { value: 'custom', label: t('inputTint.custom') },
            ]}
            onChange={(next) => patch({ inputMode: next as InputMode })}
          />
        ) : (
          <div className="cealum-tint-hexrow" role="radiogroup" aria-label={t('inputTint.label')}>
            {(['off', 'follow', 'custom'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                className="cealum-tint-swatch"
                style={HEX_CLASS_STYLES}
                aria-pressed={view.inputMode === mode}
                onClick={() => patch({ inputMode: mode })}
              >
                <span className="cealum-tint-swatchname">
                  {t(`inputTint.${mode}` as CealumTintKey)}
                </span>
              </button>
            ))}
          </div>
        )}
        {view.inputMode === 'custom' && (
          <>
            <div className="cealum-tint-presets" role="group" aria-label={t('inputTint.presets')}>
              {PRESETS.map((preset) => (
                <Swatch
                  key={preset.id}
                  kind="wash"
                  hex={preset.hex}
                  name={t(`preset.${preset.id}` as CealumTintKey)}
                  pressed={view.inputColor === preset.hex}
                  onPick={() => patch({ inputColor: preset.hex })}
                />
              ))}
            </div>
            <button
              type="button"
              className="cealum-tint-quicklink"
              onClick={() => patch({ inputColor: view.bubbleColor })}
            >
              {t('inputTint.useBubble')}
            </button>
            <div className="cealum-tint-rowlabel">
              <span className="cealum-tint-rowtitle">{t('custom.label')}</span>
              <span className="cealum-tint-rowhint">{t('custom.hint')}</span>
            </div>
            <ColorField
              value={view.inputColor}
              label={t('inputTint.custom')}
              pickerLabel={t('custom.picker')}
              invalidText={t('custom.invalid')}
              onCommit={(hex) => patch({ inputColor: hex })}
            />
          </>
        )}
      </div>
    </div>
  )
}

/** Reset row: uses the host `Button` primitive where present. */
function ResetButton(props: { store: SettingsStore; t: Translate }): React.ReactElement {
  const { store, t } = props
  const [failed, setFailed] = useState(false)
  const timer = useRef<number | undefined>(undefined)
  const primitives = loadPrimitives()
  const Button = primitives?.Button

  useEffect(
    () => () => {
      window.clearTimeout(timer.current)
    },
    [],
  )

  const run = (): void => {
    store.reset().then(
      () => setFailed(false),
      () => {
        setFailed(true)
        window.clearTimeout(timer.current)
        timer.current = window.setTimeout(() => setFailed(false), 4000)
      },
    )
  }

  const label = failed ? t('error.save') : t('reset.label')
  if (Button !== undefined) {
    return <Button onClick={run}>{label}</Button>
  }
  return (
    <button type="button" className="cealum-tint-swatch" onClick={run} style={HEX_CLASS_STYLES}>
      <span className="cealum-tint-swatchname">{label}</span>
    </button>
  )
}

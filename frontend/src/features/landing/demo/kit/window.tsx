import type { HTMLAttributes } from 'react'
import { useLook } from './looks'
import './window.css'

const INK = ['var(--ss-ink-1)', 'var(--ss-ink-2)', 'var(--ss-ink-3)', 'var(--ss-ink-4)', 'var(--ss-ink-5)']

export interface BarProps extends HTMLAttributes<HTMLSpanElement> {
  w: number | string
  h?: number
  /** 1 (faintest) to 5 */
  tone?: 1 | 2 | 3 | 4 | 5
  r?: number
  /** Let it narrow in a row too tight for it, never past its container. On
   * by default for a line (a numeric `w` over three times `h`); an icon slot,
   * a dot or a percentage width keeps its size. */
  shrink?: boolean
}

/** A placeholder: a line of text, a value, an icon slot or a pill. A line
 * gives way in a narrow row as text would; where it fits, it is exactly `w`. */
export function Bar({ w, h = 6, tone = 3, r = 2, shrink, className, style, ...rest }: BarProps) {
  const gives = shrink ?? (typeof w === 'number' && w > h * 3)
  return <span {...rest} className={`ss-bar${className ? ` ${className}` : ''}`} data-shrink={gives || undefined} style={{ width: w, height: h, borderRadius: r, background: INK[tone - 1], ...style }} />
}

export interface TextProps extends HTMLAttributes<HTMLSpanElement> {
  children: string
  /** Filler: the words show only at `realistic` fidelity; at `standard` and `minimal` the line is a bar of about the same width. Write the real copy once and let the stage's fidelity decide. */
  filler?: boolean
  /** Bar width in minimal fidelity. Defaults to an estimate from the text. */
  w?: number
  h?: number
  tone?: BarProps['tone']
  /** Let it wrap. Text is one line by default, so a label never breaks by accident. */
  wrap?: boolean
}

/**
 * Text that knows the stage's fidelity: real words normally, a bar of about
 * the same width in minimal. Write real copy once and every look follows.
 */
export function Text({ children, w, h = 6, tone = 3, wrap, filler, className, style, ...rest }: TextProps) {
  const { fidelity } = useLook()
  if (fidelity === 'minimal' || (filler && fidelity !== 'realistic')) {
    const size = typeof style?.fontSize === 'number' ? style.fontSize : 11
    return <Bar {...rest} w={w ?? Math.round(children.length * size * 0.52)} h={h} tone={tone} className={className} />
  }
  return (
    <span {...rest} className={`ss-text${className ? ` ${className}` : ''}`} data-wrap={wrap || undefined} style={style}>
      {children}
    </span>
  )
}

const COLORS = {
  WHITE: '#f0f4f8',
  AMBER: '#ffaa00',
  GREEN: '#00ff41',
  BLUE: '#00e5ff',
  RED: '#ff2a2a',
} as const

export type AnnunciatorColor = keyof typeof COLORS

export interface AnnunciatorProps {
  text: string
  lit: boolean
  color?: AnnunciatorColor
  width?: number
  testId?: string
}

/** Non-interactive legend light (e.g. ADIRS ALIGN / ON BAT). */
export function Annunciator({ text, lit, color = 'WHITE', width = 44, testId }: AnnunciatorProps) {
  const hex = COLORS[color]
  return (
    <div
      data-testid={testId}
      data-lit={lit ? 'true' : 'false'}
      style={{
        width,
        height: 16,
        backgroundColor: '#080b0f',
        border: '1px solid #2b3440',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: 8.5,
        fontWeight: 700,
        letterSpacing: '0.04em',
        color: lit ? hex : '#232a32',
      }}
    >
      {text}
    </div>
  )
}

export interface SegmentReadoutProps {
  value: string
  powered: boolean
  width?: number
  testId?: string
}

/** Amber 7-segment style numeric window (BAT voltage, FCU windows). */
export function SegmentReadout({ value, powered, width = 46, testId }: SegmentReadoutProps) {
  return (
    <div
      data-testid={testId}
      style={{
        width,
        height: 18,
        backgroundColor: '#05070a',
        border: '1px solid #11151a',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: 11,
        fontWeight: 700,
        letterSpacing: '0.08em',
        color: powered ? '#ffaa00' : '#05070a',
      }}
    >
      {value}
    </div>
  )
}

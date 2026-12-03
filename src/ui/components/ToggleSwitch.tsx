export interface ToggleOption<T extends string> {
  value: T
  label: string
}

export interface ToggleSwitchProps<T extends string> {
  label?: string
  /** Positions listed top -> bottom (2 or 3). */
  options: ToggleOption<T>[]
  value: T
  onChange: (next: T) => void
  testId?: string
}

/**
 * Airbus overhead lever toggle (2 or 3 positions, top -> bottom).
 * Click cycles downward; right-click cycles upward; position labels are clickable.
 */
export function ToggleSwitch<T extends string>({
  label,
  options,
  value,
  onChange,
  testId,
}: ToggleSwitchProps<T>) {
  const count = options.length
  const idx = Math.max(
    0,
    options.findIndex((o) => o.value === value),
  )
  const height = count === 3 ? 54 : 40
  const slotTop = 6
  const slotBottom = height - 6
  const leverY = count === 1 ? height / 2 : slotTop + (idx / (count - 1)) * (slotBottom - slotTop)

  const next = () => onChange(options[(idx + 1) % count].value)
  const prev = (e: React.MouseEvent) => {
    e.preventDefault()
    onChange(options[(idx - 1 + count) % count].value)
  }

  return (
    <div className="ovh-ctl">
      {label && <span className="ovh-ctl-label">{label}</span>}
      <div style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
        <button
          type="button"
          data-testid={testId}
          aria-label={label ?? 'Toggle switch'}
          onClick={next}
          onContextMenu={prev}
          style={{ width: 22, height, padding: 0 }}
        >
          <svg width="22" height={height} viewBox={`0 0 22 ${height}`} aria-hidden="true">
            <rect x="5" y="2" width="12" height={height - 4} fill="#11151a" stroke="#2b3440" />
            <line x1="11" y1={height / 2} x2="11" y2={leverY} stroke="#9aa8b6" strokeWidth="3" />
            <circle cx="11" cy={height / 2} r="3.5" fill="#262e36" stroke="#11151a" />
            <rect
              x="4"
              y={leverY - 4}
              width="14"
              height="8"
              fill="#dce4ec"
              stroke="#11151a"
              strokeWidth="1"
            />
          </svg>
        </button>
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            height,
          }}
        >
          {options.map((o) => (
            <button
              key={o.value}
              type="button"
              className="ovh-pos-label"
              onClick={() => onChange(o.value)}
              style={{ color: o.value === value ? '#00e5ff' : undefined }}
            >
              {o.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

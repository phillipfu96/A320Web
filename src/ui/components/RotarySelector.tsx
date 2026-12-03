export interface RotaryOption<T extends string> {
  value: T
  label: string
}

export interface RotarySelectorProps<T extends string> {
  label?: string
  options: RotaryOption<T>[]
  value: T
  onChange: (next: T) => void
  size?: number
  testId?: string
}

export function RotarySelector<T extends string>({
  label,
  options,
  value,
  onChange,
  size = 64,
  testId,
}: RotarySelectorProps<T>) {
  const idx = Math.max(
    0,
    options.findIndex((o) => o.value === value),
  )

  const count = options.length
  // Angles in degrees: 2-pos = [-42, +42]; 3-pos = [-50, 0, +50]
  const angleForIndex = (i: number): number => {
    if (count === 2) return i === 0 ? -42 : 42
    if (count === 3) return (i - 1) * 50
    const span = 120
    return -span / 2 + (i / Math.max(1, count - 1)) * span
  }

  const pointerAngle = angleForIndex(idx)

  const handleKnobLeftClick = () => {
    const nextIdx = (idx + 1) % count
    onChange(options[nextIdx].value)
  }

  const handleKnobRightClick = (e: React.MouseEvent) => {
    e.preventDefault()
    const prevIdx = (idx - 1 + count) % count
    onChange(options[prevIdx].value)
  }

  return (
    <div
      style={{
        display: 'inline-flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 2,
      }}
    >
      {label && (
        <span
          style={{
            fontSize: 9.5,
            fontWeight: 700,
            letterSpacing: '0.06em',
            color: '#f0f4f8',
            textTransform: 'uppercase',
          }}
        >
          {label}
        </span>
      )}

      {/* Position labels clickable directly */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 5,
          marginBottom: -2,
        }}
      >
        {options.map((opt) => {
          const selected = opt.value === value
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => onChange(opt.value)}
              style={{
                fontSize: 8.5,
                fontWeight: 700,
                letterSpacing: '0.04em',
                padding: '1px 2px',
                color: selected ? '#00e5ff' : '#d6dfe8',
                borderBottom: selected ? '1px solid #00e5ff' : '1px solid transparent',
              }}
            >
              {opt.label}
            </button>
          )
        })}
      </div>

      <button
        type="button"
        data-testid={testId}
        aria-label={label ?? 'Rotary selector'}
        onClick={handleKnobLeftClick}
        onContextMenu={handleKnobRightClick}
        title="Left-click / Right-click to rotate"
        style={{ width: size, height: size - 14, padding: 0 }}
      >
        <svg width={size} height={size - 14} viewBox="0 0 64 50" aria-hidden="true">
          {/* Tick marks */}
          {options.map((opt, i) => {
            const aRad = ((angleForIndex(i) - 90) * Math.PI) / 180
            const x1 = 32 + Math.cos(aRad) * 18
            const y1 = 29 + Math.sin(aRad) * 18
            const x2 = 32 + Math.cos(aRad) * 23
            const y2 = 29 + Math.sin(aRad) * 23
            return (
              <line
                key={opt.value}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={i === idx ? '#00e5ff' : '#f0f4f8'}
                strokeWidth="1.6"
              />
            )
          })}

          {/* Outer knurled base */}
          <circle
            cx="32"
            cy="29"
            r="16"
            fill="#1b222a"
            stroke="#11151a"
            strokeWidth="2"
          />
          <circle
            cx="32"
            cy="29"
            r="12.5"
            fill="#2c3642"
            stroke="#596878"
            strokeWidth="1"
          />

          {/* Airbus teardrop pointer bar */}
          <g transform={`rotate(${pointerAngle} 32 29)`}>
            <polygon
              points="29,39 35,39 33.5,14 30.5,14"
              fill="#dce4ec"
              stroke="#11151a"
              strokeWidth="1"
            />
            <line x1="32" y1="15" x2="32" y2="26" stroke="#11151a" strokeWidth="1.6" />
          </g>
        </svg>
      </button>
    </div>
  )
}

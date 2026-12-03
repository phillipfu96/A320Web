import { useState } from 'react'

export type KorryBottomColor = 'WHITE' | 'BLUE' | 'GREEN' | 'AMBER'
export type KorryTopColor = 'AMBER' | 'WHITE' | 'RED' | 'GREEN' | 'BLUE'

export interface KorryButtonProps {
  label?: string
  topText?: string
  topActive?: boolean
  topColor?: KorryTopColor
  bottomText?: string
  bottomActive?: boolean
  bottomColor?: KorryBottomColor
  powered?: boolean
  guarded?: boolean
  pressed?: boolean
  size?: number
  onClick: () => void
  testId?: string
}

const TOP_COLOR_MAP: Record<KorryTopColor, string> = {
  AMBER: '#ffaa00',
  WHITE: '#f0f4f8',
  RED: '#ff2a2a',
  GREEN: '#00ff41',
  BLUE: '#00e5ff',
}

const BOTTOM_COLOR_MAP: Record<KorryBottomColor, string> = {
  WHITE: '#f0f4f8',
  BLUE: '#00e5ff',
  GREEN: '#00ff41',
  AMBER: '#ffaa00',
}

export function KorryButton({
  label,
  topText = 'FAULT',
  topActive = false,
  topColor = 'AMBER',
  bottomText = 'OFF',
  bottomActive = false,
  bottomColor = 'WHITE',
  powered = true,
  guarded = false,
  pressed = false,
  size = 44,
  onClick,
  testId,
}: KorryButtonProps) {
  const [guardOpen, setGuardOpen] = useState(false)

  const handleMainClick = () => {
    if (guarded && !guardOpen) {
      setGuardOpen(true)
      return
    }
    onClick()
  }

  const handleContextMenu = (e: React.MouseEvent) => {
    if (guarded) {
      e.preventDefault()
      setGuardOpen((prev) => !prev)
    }
  }

  const litTop = powered && topActive
  const litBottom = powered && bottomActive
  const activeTopHex = TOP_COLOR_MAP[topColor]
  const activeBottomHex = BOTTOM_COLOR_MAP[bottomColor]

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
            lineHeight: 1.1,
            textAlign: 'center',
            whiteSpace: 'nowrap',
          }}
        >
          {label}
        </span>
      )}

      <div style={{ position: 'relative', width: size, height: size }}>
        {guarded && guardOpen && (
          <button
            type="button"
            title="Close guard"
            aria-label={`${label ?? 'Korry'} guard open — click to close`}
            onClick={() => setGuardOpen(false)}
            style={{
              position: 'absolute',
              top: -9,
              left: 2,
              width: size - 4,
              height: 9,
              backgroundColor: '#a61c1c',
              border: '1px solid #ff4d4d',
              fontSize: 7,
              fontWeight: 700,
              color: '#f0f4f8',
              lineHeight: '7px',
              zIndex: 3,
            }}
          >
            GUARD
          </button>
        )}

        <button
          type="button"
          data-testid={testId}
          aria-label={label ?? `${topText} ${bottomText}`}
          aria-pressed={pressed}
          onClick={handleMainClick}
          onContextMenu={handleContextMenu}
          style={{
            width: size,
            height: size,
            padding: 0,
            display: 'block',
            position: 'relative',
          }}
        >
          <svg
            width={size}
            height={size}
            viewBox="0 0 44 44"
            aria-hidden="true"
            style={{ display: 'block' }}
          >
            {/* Outer chassis bezel */}
            <rect
              x="0.5"
              y="0.5"
              width="43"
              height="43"
              fill="#11151a"
              stroke="#2b3440"
              strokeWidth="1"
            />
            {/* Inner recessed cap */}
            <rect
              x={pressed ? '4' : '3'}
              y={pressed ? '4' : '3'}
              width={pressed ? '36' : '38'}
              height={pressed ? '36' : '38'}
              fill="#080b0f"
              stroke={pressed ? '#2d3742' : '#3d4956'}
              strokeWidth="1.2"
            />
            {/* Center split divider */}
            <line x1="5" y1="22" x2="39" y2="22" stroke="#181f27" strokeWidth="1" />

            {/* Top legend */}
            {topText !== '' && (
              <g>
                {litTop && (
                  <rect
                    x="5.5"
                    y="5.5"
                    width="33"
                    height="14.5"
                    fill={activeTopHex}
                    fillOpacity="0.14"
                  />
                )}
                <text
                  x="22"
                  y="15.5"
                  textAnchor="middle"
                  fontFamily="JetBrains Mono, Consolas, monospace"
                  fontSize="8.5"
                  fontWeight="700"
                  letterSpacing="0.4"
                  fill={litTop ? activeTopHex : '#232a32'}
                >
                  {topText}
                </text>
              </g>
            )}

            {/* Bottom legend */}
            {bottomText !== '' && (
              <g>
                {litBottom && (
                  <rect
                    x="5.5"
                    y="24"
                    width="33"
                    height="14.5"
                    fill={activeBottomHex}
                    fillOpacity="0.14"
                    stroke={
                      bottomColor === 'BLUE' || bottomColor === 'WHITE'
                        ? activeBottomHex
                        : 'none'
                    }
                    strokeWidth="0.9"
                  />
                )}
                <text
                  x="22"
                  y="34"
                  textAnchor="middle"
                  fontFamily="JetBrains Mono, Consolas, monospace"
                  fontSize="8.5"
                  fontWeight="700"
                  letterSpacing="0.4"
                  fill={litBottom ? activeBottomHex : '#232a32'}
                >
                  {bottomText}
                </text>
              </g>
            )}

            {/* Closed safety guard overlay */}
            {guarded && !guardOpen && (
              <g>
                <rect
                  x="2"
                  y="2"
                  width="40"
                  height="40"
                  fill="rgba(220, 45, 45, 0.14)"
                  stroke="#c93636"
                  strokeWidth="1.6"
                />
                <line
                  x1="2"
                  y1="8"
                  x2="42"
                  y2="8"
                  stroke="#c93636"
                  strokeWidth="2"
                />
                <line
                  x1="7"
                  y1="39"
                  x2="39"
                  y2="11"
                  stroke="rgba(255, 255, 255, 0.18)"
                  strokeWidth="1.2"
                />
              </g>
            )}
          </svg>
        </button>
      </div>
    </div>
  )
}

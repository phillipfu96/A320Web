import { useState } from 'react'
import { KorryButton } from './KorryButton'

export interface FireHandleProps {
  title: string
  fireActive: boolean
  pulled: boolean
  powered: boolean
  onPullToggle: () => void
  agent1Disch: boolean
  onAgent1Click: () => void
  agent2Disch?: boolean
  onAgent2Click?: () => void
  testIdPrefix: string
}

export function FireHandle({
  title,
  fireActive,
  pulled,
  powered,
  onPullToggle,
  agent1Disch,
  onAgent1Click,
  agent2Disch,
  onAgent2Click,
  testIdPrefix,
}: FireHandleProps) {
  const [guardOpen, setGuardOpen] = useState(false)

  const handleFireClick = () => {
    if (!guardOpen && !pulled) {
      setGuardOpen(true)
      return
    }
    onPullToggle()
  }

  const litFire = powered && (fireActive || pulled)

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 5,
        padding: '4px 6px',
        backgroundColor: '#3c4854',
        border: '1px solid #232b33',
      }}
    >
      <div style={{ position: 'relative', width: 68, paddingTop: guardOpen ? 10 : 0 }}>
        {guardOpen && (
          <button
            type="button"
            onClick={() => setGuardOpen(false)}
            data-testid={`${testIdPrefix}-guard-close`}
            style={{
              position: 'absolute',
              top: 0,
              left: 4,
              width: 60,
              height: 10,
              backgroundColor: 'rgba(200, 225, 245, 0.25)',
              border: '1px solid #b8c8d8',
              fontSize: 7,
              fontWeight: 700,
              color: '#f0f4f8',
            }}
          >
            CLR GUARD
          </button>
        )}

        <button
          type="button"
          data-testid={`${testIdPrefix}-pb`}
          onClick={handleFireClick}
          onContextMenu={(e) => {
            e.preventDefault()
            setGuardOpen((g) => !g)
          }}
          style={{ width: 68, height: 38, padding: 0, display: 'block' }}
        >
          <svg width="68" height="38" viewBox="0 0 68 38" aria-hidden="true">
            <rect
              x="1"
              y="1"
              width="66"
              height="36"
              fill={litFire ? '#a81212' : '#421215'}
              stroke={pulled ? '#ffaa00' : '#11151a'}
              strokeWidth={pulled ? '2.2' : '1.5'}
            />
            {litFire && (
              <rect
                x="4"
                y="4"
                width="60"
                height="30"
                fill="#ff2a2a"
                fillOpacity={fireActive ? '0.65' : '0.3'}
              />
            )}
            <text
              x="34"
              y="15"
              textAnchor="middle"
              fontFamily="JetBrains Mono, Consolas, monospace"
              fontSize="9"
              fontWeight="700"
              fill="#f0f4f8"
            >
              {title}
            </text>
            <text
              x="34"
              y="28"
              textAnchor="middle"
              fontFamily="JetBrains Mono, Consolas, monospace"
              fontSize="9.5"
              fontWeight="700"
              fill={litFire ? '#ffffff' : '#9c6e6e'}
            >
              {pulled ? 'PULLED' : 'FIRE'}
            </text>

            {/* Clear plastic guard when closed */}
            {!guardOpen && !pulled && (
              <g>
                <rect
                  x="2"
                  y="2"
                  width="64"
                  height="34"
                  fill="rgba(210, 230, 250, 0.12)"
                  stroke="#c8d6e4"
                  strokeWidth="1.2"
                  strokeDasharray="4 2"
                />
                <line
                  x1="6"
                  y1="33"
                  x2="62"
                  y2="6"
                  stroke="rgba(255,255,255,0.22)"
                  strokeWidth="1.2"
                />
              </g>
            )}
          </svg>
        </button>
      </div>

      {/* AGENT 1 & optional AGENT 2 Korry buttons */}
      <div style={{ display: 'flex', gap: 6 }}>
        <KorryButton
          label="AGENT 1"
          topText="SQUIB"
          topColor="WHITE"
          topActive={pulled && !agent1Disch}
          bottomText="DISCH"
          bottomColor="AMBER"
          bottomActive={agent1Disch}
          powered={powered}
          size={40}
          onClick={onAgent1Click}
          testId={`${testIdPrefix}-agent1`}
        />
        {onAgent2Click !== undefined && agent2Disch !== undefined && (
          <KorryButton
            label="AGENT 2"
            topText="SQUIB"
            topColor="WHITE"
            topActive={pulled && !agent2Disch}
            bottomText="DISCH"
            bottomColor="AMBER"
            bottomActive={agent2Disch}
            powered={powered}
            size={40}
            onClick={onAgent2Click}
            testId={`${testIdPrefix}-agent2`}
          />
        )}
      </div>
    </div>
  )
}

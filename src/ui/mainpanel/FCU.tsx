import type { NdMode, NdRange } from '../../sim/types'
import { useSimStore } from '../useSimStore'

const ND_MODES: NdMode[] = ['ARC', 'NAV', 'PLAN']
const ND_RANGES: NdRange[] = [10, 20, 40, 80, 160, 320]

interface FcuKnobChannelProps {
  title: string
  subLabel?: string
  display: string
  managedDot: boolean
  powered: boolean
  onDec: () => void
  onInc: () => void
  onPush: () => void
  onPull: () => void
  width?: number
  testIdPrefix: string
}

function FcuKnobChannel({
  title,
  subLabel,
  display,
  managedDot,
  powered,
  onDec,
  onInc,
  onPush,
  onPull,
  width = 122,
  testIdPrefix,
}: FcuKnobChannelProps) {
  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault()
    if (e.deltaY < 0) onInc()
    else if (e.deltaY > 0) onDec()
  }

  return (
    <div
      className="fcu-channel"
      style={{ width }}
      onWheel={handleWheel}
      data-testid={`${testIdPrefix}-channel`}
    >
      <div className="fcu-chan-header">
        <span>{title}</span>
        {subLabel && <span className="fcu-chan-sub">{subLabel}</span>}
      </div>

      {/* Amber 7-segment LCD window */}
      <div className="fcu-lcd" data-testid={`${testIdPrefix}-lcd`}>
        <span style={{ color: powered ? '#ffaa00' : '#05070a' }}>{display}</span>
        <span
          className="fcu-managed-dot"
          data-testid={`${testIdPrefix}-dot`}
          data-lit={powered && managedDot ? 'true' : 'false'}
          style={{
            backgroundColor: powered && managedDot ? '#ffaa00' : '#161b20',
          }}
        />
      </div>

      {/* Rotary + Push/Pull controls */}
      <div className="fcu-knob-row">
        <button
          type="button"
          className="fcu-step-btn"
          onClick={onDec}
          data-testid={`${testIdPrefix}-dec`}
          aria-label={`Decrease ${title}`}
        >
          −
        </button>

        <div className="fcu-knob-svg-wrap" title="Scroll wheel to adjust">
          <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true">
            <circle cx="16" cy="16" r="14" fill="#171d24" stroke="#0d1116" strokeWidth="1.5" />
            <circle
              cx="16"
              cy="16"
              r="11"
              fill="#2c3642"
              stroke="#68788a"
              strokeWidth="1"
              strokeDasharray="2 2"
            />
            <circle cx="16" cy="16" r="6" fill="#dce4ec" stroke="#171d24" strokeWidth="1" />
          </svg>
        </div>

        <button
          type="button"
          className="fcu-step-btn"
          onClick={onInc}
          data-testid={`${testIdPrefix}-inc`}
          aria-label={`Increase ${title}`}
        >
          +
        </button>
      </div>

      <div className="fcu-pushpull-row">
        <button
          type="button"
          className="fcu-pp-btn"
          onClick={onPush}
          data-testid={`${testIdPrefix}-push`}
          title={`Push ${title} knob (Managed)`}
        >
          PSH•
        </button>
        <button
          type="button"
          className="fcu-pp-btn"
          onClick={onPull}
          data-testid={`${testIdPrefix}-pull`}
          title={`Pull ${title} knob (Selected)`}
        >
          PUL
        </button>
      </div>
    </div>
  )
}

function FcuGreenButton({
  label,
  active,
  powered,
  onClick,
  testId,
  wide = false,
}: {
  label: string
  active: boolean
  powered: boolean
  onClick: () => void
  testId: string
  wide?: boolean
}) {
  const lit = powered && active
  return (
    <button
      type="button"
      className={`fcu-pb ${wide ? 'fcu-pb-wide' : ''}`}
      onClick={onClick}
      data-testid={testId}
      data-active={lit ? 'true' : 'false'}
    >
      <span
        className="fcu-pb-bars"
        style={{ backgroundColor: lit ? '#00ff41' : '#1a222a' }}
      />
      <span className="fcu-pb-label">{label}</span>
    </button>
  )
}

export function FCU() {
  const fcu = useSimStore((s) => s.fcu)
  const powered = useSimStore((s) => s.elec.dcEss || s.elec.acEss || s.elec.duPowered)
  const alerts = useSimStore((s) => s.ecam.alerts)

  const toggleSwitch = useSimStore((s) => s.toggleSwitch)
  const adjustFcuSpd = useSimStore((s) => s.adjustFcuSpd)
  const setFcuSpdManaged = useSimStore((s) => s.setFcuSpdManaged)
  const adjustFcuHdg = useSimStore((s) => s.adjustFcuHdg)
  const setFcuHdgManaged = useSimStore((s) => s.setFcuHdgManaged)
  const adjustFcuAlt = useSimStore((s) => s.adjustFcuAlt)
  const toggleFcuAltStep = useSimStore((s) => s.toggleFcuAltStep)
  const setFcuAltManaged = useSimStore((s) => s.setFcuAltManaged)
  const adjustFcuVs = useSimStore((s) => s.adjustFcuVs)
  const setFcuVsManaged = useSimStore((s) => s.setFcuVsManaged)
  const setNdMode = useSimStore((s) => s.setNdMode)
  const setNdRange = useSimStore((s) => s.setNdRange)
  const adjustBaroQnh = useSimStore((s) => s.adjustBaroQnh)
  const pressEcpClr = useSimStore((s) => s.pressEcpClr)

  const hasRed = powered && alerts.some((a) => a.severity === 'RED')
  const hasAmber = powered && alerts.some((a) => a.severity === 'AMBER')

  const spdText = fcu.spdManaged ? '---' : String(Math.round(fcu.spd)).padStart(3, '0')
  const hdgText = fcu.hdgManaged ? '---' : String(Math.round(fcu.hdg) % 360).padStart(3, '0')
  const altText = String(Math.round(fcu.alt)).padStart(5, '0')
  const vsFormatted = (() => {
    if (fcu.vsManaged) return '-----'
    const hundreds = Math.round(fcu.vs / 100)
    const sign = hundreds >= 0 ? '+' : '-'
    return `${sign}${String(Math.abs(hundreds)).padStart(2, '0')}oo`
  })()

  const baroText = fcu.baroStd ? 'STD' : String(fcu.baroQnh)

  return (
    <section className="glareshield-bar" data-testid="fcu-efis-bar">
      {/* Master Warning / Master Caution Block */}
      <div className="glareshield-warn-box">
        <button
          type="button"
          className="master-lamp master-warn"
          data-testid="master-warn"
          data-lit={hasRed ? 'true' : 'false'}
          style={{
            backgroundColor: hasRed ? '#a81212' : '#241214',
            borderColor: hasRed ? '#ff2a2a' : '#3a2224',
            color: hasRed ? '#ffffff' : '#583438',
          }}
          onClick={pressEcpClr}
        >
          <span>MASTER</span>
          <span>WARN</span>
        </button>
        <button
          type="button"
          className="master-lamp master-caut"
          data-testid="master-caut"
          data-lit={hasAmber ? 'true' : 'false'}
          style={{
            backgroundColor: hasAmber ? '#8c5800' : '#241e12',
            borderColor: hasAmber ? '#ffaa00' : '#3a301e',
            color: hasAmber ? '#ffffff' : '#5c4b2c',
          }}
          onClick={pressEcpClr}
        >
          <span>MASTER</span>
          <span>CAUT</span>
        </button>
      </div>

      {/* EFIS Control Subpanel */}
      <div className="efis-panel" data-testid="efis-panel">
        <div className="efis-baro-col">
          <span className="fcu-small-lbl">QNH</span>
          <div className="fcu-lcd efis-qnh-lcd" data-testid="efis-baro-lcd">
            <span style={{ color: powered ? '#ffaa00' : '#05070a' }}>{baroText}</span>
          </div>
          <div className="efis-baro-btns">
            <button
              type="button"
              className="fcu-step-btn"
              onClick={() => adjustBaroQnh(-1)}
              data-testid="baro-dec"
            >
              −
            </button>
            <button
              type="button"
              className="fcu-pp-btn"
              onClick={() => toggleSwitch('fcu.baroStd')}
              data-testid="baro-std"
            >
              STD
            </button>
            <button
              type="button"
              className="fcu-step-btn"
              onClick={() => adjustBaroQnh(1)}
              data-testid="baro-inc"
            >
              +
            </button>
          </div>
          <div className="efis-fd-row">
            <FcuGreenButton
              label="FD"
              active={fcu.fd}
              powered={powered}
              onClick={() => toggleSwitch('fcu.fd')}
              testId="efis-fd"
            />
            <FcuGreenButton
              label="LS"
              active={fcu.ls}
              powered={powered}
              onClick={() => toggleSwitch('fcu.ls')}
              testId="efis-ls"
            />
          </div>
        </div>

        <div className="efis-filters-col">
          <div className="efis-filter-strip">
            <FcuGreenButton
              label="CSTR"
              active={fcu.efisCstr}
              powered={powered}
              onClick={() => toggleSwitch('fcu.efisCstr')}
              testId="efis-cstr"
            />
            <FcuGreenButton
              label="WPT"
              active={fcu.efisWpt}
              powered={powered}
              onClick={() => toggleSwitch('fcu.efisWpt')}
              testId="efis-wpt"
            />
            <FcuGreenButton
              label="ARPT"
              active={fcu.efisArpt}
              powered={powered}
              onClick={() => toggleSwitch('fcu.efisArpt')}
              testId="efis-arpt"
            />
          </div>

          <div className="efis-selectors-row">
            <div className="efis-sel-group">
              <span className="fcu-small-lbl">MODE</span>
              <div className="efis-pill-strip">
                {ND_MODES.map((m) => (
                  <button
                    key={m}
                    type="button"
                    className={`efis-sel-btn ${fcu.ndMode === m ? 'selected' : ''}`}
                    onClick={() => setNdMode(m)}
                    data-testid={`nd-mode-${m}`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            <div className="efis-sel-group">
              <span className="fcu-small-lbl">RANGE</span>
              <div className="efis-pill-strip">
                {ND_RANGES.map((r) => (
                  <button
                    key={r}
                    type="button"
                    className={`efis-sel-btn ${fcu.ndRange === r ? 'selected' : ''}`}
                    onClick={() => setNdRange(r)}
                    data-testid={`nd-range-${r}`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main FCU Guidance Panel */}
      <div className="fcu-panel" data-testid="fcu-panel">
        <FcuKnobChannel
          title="SPD"
          subLabel="MACH"
          display={spdText}
          managedDot={fcu.spdManaged}
          powered={powered}
          onDec={() => {
            setFcuSpdManaged(false)
            adjustFcuSpd(-5)
          }}
          onInc={() => {
            setFcuSpdManaged(false)
            adjustFcuSpd(5)
          }}
          onPush={() => setFcuSpdManaged(true)}
          onPull={() => setFcuSpdManaged(false)}
          width={112}
          testIdPrefix="fcu-spd"
        />

        <FcuKnobChannel
          title="HDG"
          subLabel="LAT"
          display={hdgText}
          managedDot={fcu.hdgManaged}
          powered={powered}
          onDec={() => {
            setFcuHdgManaged(false)
            adjustFcuHdg(-5)
          }}
          onInc={() => {
            setFcuHdgManaged(false)
            adjustFcuHdg(5)
          }}
          onPush={() => setFcuHdgManaged(true)}
          onPull={() => setFcuHdgManaged(false)}
          width={112}
          testIdPrefix="fcu-hdg"
        />

        {/* Center AP / A/THR / LOC cluster */}
        <div className="fcu-ap-cluster">
          <FcuGreenButton
            label="LOC"
            active={fcu.loc}
            powered={powered}
            onClick={() => toggleSwitch('fcu.loc')}
            testId="fcu-loc"
          />
          <div className="fcu-ap-pair">
            <FcuGreenButton
              label="AP 1"
              active={fcu.ap1}
              powered={powered}
              onClick={() => toggleSwitch('fcu.ap1')}
              testId="fcu-ap1"
            />
            <FcuGreenButton
              label="AP 2"
              active={fcu.ap2}
              powered={powered}
              onClick={() => toggleSwitch('fcu.ap2')}
              testId="fcu-ap2"
            />
          </div>
          <FcuGreenButton
            label="A/THR"
            active={fcu.athr}
            powered={powered}
            onClick={() => toggleSwitch('fcu.athr')}
            testId="fcu-athr"
            wide
          />
        </div>

        {/* ALT channel with 100/1000 step toggle */}
        <div className="fcu-alt-wrap">
          <FcuKnobChannel
            title="ALT"
            subLabel={`STEP ${fcu.altStep}`}
            display={altText}
            managedDot={fcu.altManaged}
            powered={powered}
            onDec={() => adjustFcuAlt(-1)}
            onInc={() => adjustFcuAlt(1)}
            onPush={() => setFcuAltManaged(true)}
            onPull={() => setFcuAltManaged(false)}
            width={130}
            testIdPrefix="fcu-alt"
          />
          <button
            type="button"
            className="fcu-alt-step-toggle"
            onClick={toggleFcuAltStep}
            data-testid="fcu-alt-step"
            title="Toggle 100 / 1000 ft step"
          >
            100/1000
          </button>
        </div>

        {/* EXPED & APPR vertical column */}
        <div className="fcu-ap-cluster">
          <FcuGreenButton
            label="EXPED"
            active={fcu.exped}
            powered={powered}
            onClick={() => toggleSwitch('fcu.exped')}
            testId="fcu-exped"
            wide
          />
          <FcuGreenButton
            label="APPR"
            active={fcu.appr}
            powered={powered}
            onClick={() => toggleSwitch('fcu.appr')}
            testId="fcu-appr"
            wide
          />
        </div>

        <FcuKnobChannel
          title="V/S"
          subLabel="FPA"
          display={vsFormatted}
          managedDot={false}
          powered={powered}
          onDec={() => adjustFcuVs(-100)}
          onInc={() => adjustFcuVs(100)}
          onPush={() => setFcuVsManaged(true)}
          onPull={() => setFcuVsManaged(false)}
          width={120}
          testIdPrefix="fcu-vs"
        />
      </div>
    </section>
  )
}

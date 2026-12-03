import type { AircraftState, FlightState, FmaState, Waypoint } from '../types'

const DEG_TO_RAD = Math.PI / 180
const RAD_TO_DEG = 180 / Math.PI

export function distanceNm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const dLat = (lat2 - lat1) * 60
  const meanLatRad = ((lat1 + lat2) * 0.5) * DEG_TO_RAD
  const dLon = (lon2 - lon1) * 60 * Math.cos(meanLatRad)
  return Math.hypot(dLat, dLon)
}

export function bearingDeg(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const dLat = lat2 - lat1
  const meanLatRad = ((lat1 + lat2) * 0.5) * DEG_TO_RAD
  const dLon = (lon2 - lon1) * Math.cos(meanLatRad)
  const angle = Math.atan2(dLon, dLat) * RAD_TO_DEG
  return ((angle % 360) + 360) % 360
}

function normalizeHeading(hdg: number): number {
  return ((hdg % 360) + 360) % 360
}

function shortestAngleDiff(fromDeg: number, toDeg: number): number {
  let diff = ((toDeg - fromDeg + 540) % 360) - 180
  if (diff === -180) diff = 180
  return diff
}

export function stepFlight(
  state: AircraftState,
  dt: number,
): { flight: FlightState; nextActiveWptIndex: number } {
  const prev = state.flight
  const fcu = state.fcu
  const eng1 = state.engines.eng1
  const eng2 = state.engines.eng2

  // Effective forward/reverse thrust normalized roughly to [ -0.4 .. +1.0 ]
  const e1Running = eng1.n2 >= 48
  const e2Running = eng2.n2 >= 48

  const e1Thrust = !e1Running
    ? 0
    : eng1.reverser
      ? -0.35 * (eng1.n1 / 50)
      : Math.max(0, (eng1.n1 - 16) / 81.5)
  const e2Thrust = !e2Running
    ? 0
    : eng2.reverser
      ? -0.35 * (eng2.n1 / 50)
      : Math.max(0, (eng2.n1 - 16) / 81.5)

  const totalThrust = (e1Thrust + e2Thrust) * 0.5

  // Managed target airspeed
  const waypoints: Waypoint[] = state.mcdu.waypoints
  let activeWptIndex = state.mcdu.activeWptIndex
  if (activeWptIndex >= waypoints.length) {
    activeWptIndex = Math.max(0, waypoints.length - 1)
  }
  const activeWpt = waypoints[activeWptIndex]

  let targetSpd = fcu.spd
  if (fcu.spdManaged) {
    if (prev.flaps >= 3) targetSpd = 148
    else if (prev.flaps === 2) targetSpd = 165
    else if (prev.flaps === 1) targetSpd = 195
    else if (prev.alt < 10000) targetSpd = activeWpt?.spdCstr ?? 250
    else targetSpd = 290
  }

  // A/THR N1 command controller
  let athrCmdN1 = prev.athrCmdN1
  if (fcu.athr && !prev.onGround) {
    const spdErr = targetSpd - prev.ias
    const climbComp = Math.max(-10, Math.min(20, prev.vs / 220))
    const desiredN1 = 52 + climbComp + spdErr * 1.45
    athrCmdN1 = Math.max(19.5, Math.min(88.5, desiredN1))
  } else {
    athrCmdN1 = 55.0
  }

  let { ias, alt, vs, pitch, roll, hdg, lat, lon, onGround } = prev

  // Speedbrake & flap drag
  const flapDrag = prev.flaps * 0.025
  const sbDrag = prev.speedbrake * 0.14

  if (onGround) {
    alt = 0
    vs = 0
    roll = 0

    if (prev.parkBrk) {
      // Parking brake holds aircraft on ground
      ias = Math.max(0, ias - 8.0 * dt)
    } else {
      // Ground roll acceleration
      const rollingDrag = 0.025 + (ias / 220) * (ias / 220) * 0.18 + sbDrag
      const accelKtPerSec = totalThrust * 7.2 - (ias > 0.5 ? rollingDrag * 4.5 : 0)
      ias = Math.max(0, ias + accelKtPerSec * dt)
    }

    // Rotate and lift off once IAS >= VR with positive forward thrust
    const vr = Math.max(115, state.mcdu.vr)
    if (ias >= vr && totalThrust > 0.35 && !prev.parkBrk) {
      const targetPitch = 12.5
      pitch += Math.sign(targetPitch - pitch) * Math.min(Math.abs(targetPitch - pitch), 4.5 * dt)
      if (pitch >= 8.0) {
        onGround = false
        vs = 1600
        alt = 5
      }
    } else {
      pitch += Math.sign(0 - pitch) * Math.min(Math.abs(0 - pitch), 4.0 * dt)
    }
  } else {
    // Airborne 2D flight kinematics
    const apEngaged = fcu.ap1 || fcu.ap2
    const altErr = fcu.alt - alt

    let targetVs = 0
    if (apEngaged) {
      if (Math.abs(altErr) < 25) {
        targetVs = altErr * 4
      } else if (fcu.exped) {
        targetVs = altErr > 0 ? 3200 : -3400
      } else if (!fcu.vsManaged) {
        // Selected V/S towards or away, capped near target altitude capture
        if (Math.abs(altErr) < 350 && Math.sign(fcu.vs) === Math.sign(altErr)) {
          targetVs = Math.sign(altErr) * Math.min(Math.abs(fcu.vs), Math.max(200, Math.abs(altErr) * 5))
        } else {
          targetVs = fcu.vs
        }
      } else {
        // Managed CLB / DES or OP CLB / OP DES
        const maxRate = altErr > 0 ? 2200 : -1800
        if (Math.abs(altErr) < 450) {
          targetVs = Math.sign(altErr) * Math.max(250, Math.abs(altErr) * 4.8)
        } else {
          targetVs = maxRate
        }
      }
    } else {
      // Manual / SRS flight after liftoff: climb proportional to excess thrust, or gentle settle
      if (totalThrust > 0.55) {
        targetVs = 1900 * totalThrust
      } else if (totalThrust < 0.15) {
        targetVs = -1200
      } else {
        targetVs = (totalThrust - 0.38) * 2800
      }
    }

    // If neither engine is running airborne, force descent!
    if (!e1Running && !e2Running) {
      targetVs = Math.min(targetVs, -1500)
    }

    const vsDiff = targetVs - vs
    vs += Math.sign(vsDiff) * Math.min(Math.abs(vsDiff), 650 * dt)
    alt += (vs / 60) * dt

    if (alt <= 0 && vs < 0) {
      alt = 0
      vs = 0
      onGround = true
    }

    // Pitch follows VS + speed roughly
    const targetPitch = Math.max(-10, Math.min(18, 2.2 + vs / 260))
    const pDiff = targetPitch - pitch
    pitch += Math.sign(pDiff) * Math.min(Math.abs(pDiff), 3.8 * dt)

    // Airspeed physics airborne
    const dragNorm = 0.14 + (ias / 280) * (ias / 280) * 0.38 + flapDrag + sbDrag
    const climbPenalty = (vs / 2000) * 0.22
    const netAccel = (totalThrust - dragNorm - climbPenalty) * 9.5
    ias = Math.max(115, Math.min(355, ias + netAccel * dt))

    // Lateral guidance (AP engaged)
    let targetRoll = 0
    if (apEngaged) {
      let desiredTrack = fcu.hdg
      if (fcu.hdgManaged && activeWpt) {
        const dist = distanceNm(lat, lon, activeWpt.lat, activeWpt.lon)
        if (dist < 1.5 && activeWptIndex < waypoints.length - 1) {
          activeWptIndex += 1
        }
        const wp = waypoints[activeWptIndex] ?? activeWpt
        desiredTrack = bearingDeg(lat, lon, wp.lat, wp.lon)
      }
      const hdgErr = shortestAngleDiff(hdg, desiredTrack)
      targetRoll = Math.max(-25, Math.min(25, hdgErr * 1.4))
    }

    const rDiff = targetRoll - roll
    roll += Math.sign(rDiff) * Math.min(Math.abs(rDiff), 8.0 * dt)

    // Standard turn rate from bank angle: omega (deg/s) = 1091 * tan(roll) / TAS
    const tasEst = Math.max(130, ias * (1 + alt / 55000))
    const turnRateDegSec = (1091 * Math.tan(roll * DEG_TO_RAD)) / tasEst
    hdg = normalizeHeading(hdg + turnRateDegSec * dt)
  }

  // TAS, Mach, GS, and Lat/Lon integration
  const tas = ias > 1 ? ias * (1 + alt * 0.000017) : 0
  const mach = tas / Math.max(575, 661 - alt * 0.0022)
  const windRad = ((prev.windDir + 180 - hdg) % 360) * DEG_TO_RAD
  const headwindComp = prev.windSpd * Math.cos(windRad)
  const gs = ias > 1 ? Math.max(0, tas + headwindComp) : 0

  if (gs > 0.2) {
    const distNmStep = (gs / 3600) * dt
    const hdgRad = hdg * DEG_TO_RAD
    const dLat = (distNmStep * Math.cos(hdgRad)) / 60
    const cosLat = Math.max(0.2, Math.cos(lat * DEG_TO_RAD))
    const dLon = (distNmStep * Math.sin(hdgRad)) / (60 * cosLat)
    lat += dLat
    lon += dLon
  }

  const fma = computeFma(state, onGround, alt, vs)

  return {
    flight: {
      ...prev,
      ias: Number(ias.toFixed(2)),
      tas: Number(tas.toFixed(1)),
      gs: Number(gs.toFixed(1)),
      mach: Number(mach.toFixed(3)),
      alt: Number(alt.toFixed(2)),
      vs: Number(vs.toFixed(1)),
      pitch: Number(pitch.toFixed(2)),
      roll: Number(roll.toFixed(2)),
      hdg: Number(hdg.toFixed(2)),
      lat: Number(lat.toFixed(7)),
      lon: Number(lon.toFixed(7)),
      onGround,
      athrCmdN1: Number(athrCmdN1.toFixed(2)),
      fma,
    },
    nextActiveWptIndex: activeWptIndex,
  }
}

function computeFma(
  state: AircraftState,
  onGround: boolean,
  alt: number,
  vs: number,
): FmaState {
  const fcu = state.fcu
  const l1 = state.engines.eng1.thrustLever
  const l2 = state.engines.eng2.thrustLever

  // Column 1: Thrust
  let col1Thr = ''
  if (l1 === 'TOGA' || l2 === 'TOGA') {
    col1Thr = 'MAN TOGA'
  } else if (l1 === 'FLX' || l2 === 'FLX') {
    col1Thr = `MAN FLX +${state.mcdu.flexTemp}`
  } else if (!onGround && fcu.athr) {
    const altErr = fcu.alt - alt
    if (Math.abs(altErr) < 60 || !fcu.vsManaged) {
      col1Thr = 'SPEED'
    } else {
      col1Thr = altErr > 0 ? 'THR CLB' : 'THR IDLE'
    }
  } else if (l1 === 'REV' || l2 === 'REV') {
    col1Thr = 'REV'
  }

  // Column 2: Vertical
  let col2Vert = ''
  if (onGround) {
    if (l1 === 'TOGA' || l1 === 'FLX' || l2 === 'TOGA' || l2 === 'FLX') {
      col2Vert = 'SRS'
    }
  } else {
    const altErr = Math.abs(fcu.alt - alt)
    if (altErr < 40) {
      col2Vert = fcu.altManaged ? 'ALT CRZ' : 'ALT'
    } else if (altErr < 350) {
      col2Vert = 'ALT*'
    } else if (fcu.appr) {
      col2Vert = 'G/S'
    } else if (fcu.exped) {
      col2Vert = fcu.alt > alt ? 'EXP CLB' : 'EXP DES'
    } else if (!fcu.vsManaged) {
      const sign = vs >= 0 ? '+' : ''
      col2Vert = `V/S ${sign}${Math.round(fcu.vs)}`
    } else if (fcu.altManaged) {
      col2Vert = fcu.alt > alt ? 'CLB' : 'DES'
    } else {
      col2Vert = fcu.alt > alt ? 'OP CLB' : 'OP DES'
    }
  }

  // Column 3: Lateral
  let col3Lat = ''
  if (onGround) {
    if (l1 === 'TOGA' || l1 === 'FLX' || l2 === 'TOGA' || l2 === 'FLX') {
      col3Lat = 'RWY'
    }
  } else if (fcu.loc || fcu.appr) {
    col3Lat = 'LOC'
  } else {
    col3Lat = fcu.hdgManaged ? 'NAV' : 'HDG'
  }

  // Column 4: Approach capability
  const col4Appr = fcu.appr ? (fcu.ap1 && fcu.ap2 ? 'CAT 3 DUAL' : 'CAT 3 SINGLE') : ''

  // Column 5: Engagement status
  const col5Ap = fcu.ap1 && fcu.ap2 ? 'AP1+2' : fcu.ap1 ? 'AP1' : fcu.ap2 ? 'AP2' : ''
  const col5Fd = fcu.fd ? '1FD2' : ''
  const col5Athr = fcu.athr ? 'A/THR' : ''

  return {
    col1Thr,
    col2Vert,
    col3Lat,
    col4Appr,
    col5Ap,
    col5Fd,
    col5Athr,
  }
}

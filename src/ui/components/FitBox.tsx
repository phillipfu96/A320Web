import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'

export interface FitBoxProps {
  /** Natural design width of the content in px. */
  width: number
  /** Natural design height of the content in px. */
  height: number
  children: ReactNode
}

/**
 * Scales a fixed-size cockpit panel uniformly so it fills the available
 * area without scrolling (letterboxed on the chassis colour).
 */
export function FitBox({ width, height, children }: FitBoxProps) {
  const hostRef = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(1)

  useLayoutEffect(() => {
    const host = hostRef.current
    if (!host) return
    const update = () => {
      const w = host.clientWidth
      const h = host.clientHeight
      if (w > 0 && h > 0) setScale(Math.min(w / width, h / height))
    }
    update()
    if (typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(update)
    ro.observe(host)
    return () => ro.disconnect()
  }, [width, height])

  return (
    <div
      ref={hostRef}
      style={{
        width: '100%',
        height: '100%',
        overflow: 'hidden',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <div style={{ width: width * scale, height: height * scale, flex: 'none' }}>
        <div
          style={{
            width,
            height,
            transform: `scale(${scale})`,
            transformOrigin: 'top left',
          }}
        >
          {children}
        </div>
      </div>
    </div>
  )
}

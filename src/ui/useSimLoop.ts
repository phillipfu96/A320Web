import { useEffect } from 'react'
import { simStore } from '../sim/store'

/** Drives the deterministic sim at 10 Hz (dt = 0.1 s). Pausing is handled in the store. */
export function useSimLoop() {
  useEffect(() => {
    const id = window.setInterval(() => simStore.getState().tick(0.1), 100)
    return () => window.clearInterval(id)
  }, [])
}

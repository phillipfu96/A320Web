import { useStore } from 'zustand'
import { simStore, type SimStore } from '../sim/store'

export function useSimStore<T>(selector: (state: SimStore) => T): T {
  return useStore(simStore, selector)
}

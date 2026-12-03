import type { ToggleOption } from './ToggleSwitch'

export const ON_OFF: ToggleOption<'ON' | 'OFF'>[] = [
  { value: 'ON', label: 'ON' },
  { value: 'OFF', label: 'OFF' },
]

export const onOff = (b: boolean): 'ON' | 'OFF' => (b ? 'ON' : 'OFF')

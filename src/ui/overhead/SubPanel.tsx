import type { ReactNode } from 'react'

export function SubPanel({
  title,
  children,
  dark = false,
  testId,
}: {
  title: string
  children: ReactNode
  dark?: boolean
  testId?: string
}) {
  return (
    <section
      className={`a320-subpanel ${dark ? 'a320-subpanel-dark' : ''}`}
      data-testid={testId}
    >
      <div className="a320-panel-title">{title}</div>
      {children}
    </section>
  )
}

/** Row of controls joined by a white flow line (Airbus overhead synoptic). */
export function FlowRow({ children, line = true }: { children: ReactNode; line?: boolean }) {
  return <div className={`ovh-row ${line ? 'ovh-flow' : ''}`}>{children}</div>
}

import type { Grade } from '../types'
import { GRADE_INFO } from '../lib/grades'

export default function GradeBadge({ grade, long = false }: { grade: Grade; long?: boolean }) {
  const g = GRADE_INFO[grade]
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${g.cls}`}
      title={g.blurb}
    >
      <span className="font-mono font-semibold">{grade}</span>
      {long ? `Grade ${grade} · ${g.label}` : g.label}
    </span>
  )
}

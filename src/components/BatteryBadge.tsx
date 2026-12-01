/** Green at 85% or higher (our minimum for sale), amber below. */
export default function BatteryBadge({ health }: { health: number }) {
  const good = health >= 85
  const color = good ? 'text-leaf-300 ring-leaf-400/30 bg-leaf-400/10' : 'text-amber-300 ring-amber-400/30 bg-amber-400/10'
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${color}`}
      title={`Battery health ${health}% of original capacity`}
    >
      <svg viewBox="0 0 24 12" className="h-2.5 w-5" aria-hidden>
        <rect x="0.75" y="0.75" width="20" height="10.5" rx="2.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <rect x="22" y="3.5" width="1.6" height="5" rx="0.8" fill="currentColor" />
        <rect x="2.5" y="2.5" width={(16.5 * health) / 100} height="7" rx="1.2" fill="currentColor" />
      </svg>
      <span className="font-mono">{health}%</span>
    </span>
  )
}

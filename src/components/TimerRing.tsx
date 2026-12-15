export function TimerRing({
  leftMs,
  totalMs,
  danger,
}: {
  leftMs: number
  totalMs: number
  danger: boolean
}) {
  const radius = 28
  const circumference = 2 * Math.PI * radius
  const ratio = totalMs <= 0 ? 0 : Math.max(0, Math.min(1, leftMs / totalMs))
  const label = Math.max(0, Math.ceil(leftMs / 1000))
  return (
    <div className={danger ? 'timer-ring is-danger' : 'timer-ring'} aria-label={`${label} másodperc van hátra`}>
      <svg viewBox="0 0 72 72" aria-hidden="true">
        <circle className="timer-track" cx="36" cy="36" r={radius} />
        <circle
          className="timer-value"
          cx="36"
          cy="36"
          r={radius}
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - ratio)}
        />
      </svg>
      <strong>{label}</strong>
    </div>
  )
}

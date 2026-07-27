import { useEffect, useRef, useState } from 'react'
import { formatCountdown, formatExactMoonrise } from '../lib/time'
import type { NextMoonrise } from '../types'

interface MoonriseDisplayProps {
  data: NextMoonrise
  onExpire: () => void
}

export function MoonriseDisplay({ data, onExpire }: MoonriseDisplayProps) {
  const [now, setNow] = useState(() => Date.now())
  const expiredForRef = useRef<number | null>(null)

  useEffect(() => {
    expiredForRef.current = null
    const id = window.setInterval(() => {
      setNow(Date.now())
    }, 1000)
    return () => window.clearInterval(id)
  }, [data.target])

  const remaining = data.target.getTime() - now
  const targetMs = data.target.getTime()

  useEffect(() => {
    if (remaining > 0) {
      return
    }
    if (expiredForRef.current === targetMs) {
      return
    }
    expiredForRef.current = targetMs
    onExpire()
  }, [remaining, targetMs, onExpire])

  const { clock, friendly } = formatCountdown(remaining)
  const labelPrefix = data.isTomorrow
    ? "Tomorrow's moonrise in"
    : 'Moonrise in'

  return (
    <section className="moonrise-display" aria-live="polite">
      <p className="friendly-label">
        <span className="moon-glyph" aria-hidden="true">
          ≡ƒîò
        </span>{' '}
        {labelPrefix} {friendly}
      </p>

      <p className="countdown" aria-label={`Countdown ${clock}`}>
        {clock}
      </p>

      <p className="exact-time">
        {formatExactMoonrise(data.moonriseLabel, data.date)}
      </p>

      <p className="meta">
        {data.timezone}
        {data.moonPhase ? ` ┬╖ ${data.moonPhase}` : ''}
        {data.moonIllumination != null
          ? ` ┬╖ ${Math.round(data.moonIllumination)}% lit`
          : ''}
      </p>
    </section>
  )
}

/**
 * Convert a local wall-clock moonrise into an absolute Date.
 * utcOffset is minutes east of UTC (e.g. EDT = -240).
 */
export function toAbsoluteDate(
  date: string,
  time12h: string,
  utcOffsetMinutes: number,
): Date | null {
  const dateMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date)
  const timeMatch =
    /^(\d{1,2}):(\d{2})(?::(\d{2}))?\s*(AM|PM)$/i.exec(time12h.trim())

  if (!dateMatch || !timeMatch) {
    return null
  }

  const year = Number(dateMatch[1])
  const month = Number(dateMatch[2])
  const day = Number(dateMatch[3])

  let hour = Number(timeMatch[1])
  const minute = Number(timeMatch[2])
  const second = Number(timeMatch[3] ?? '0')
  const meridiem = timeMatch[4].toUpperCase()

  if (meridiem === 'PM' && hour !== 12) {
    hour += 12
  }
  if (meridiem === 'AM' && hour === 12) {
    hour = 0
  }

  const asUtcMs = Date.UTC(year, month - 1, day, hour, minute, second)
  return new Date(asUtcMs - utcOffsetMinutes * 60_000)
}

export function formatCountdown(remainingMs: number): {
  clock: string
  friendly: string
} {
  const totalSeconds = Math.max(0, Math.floor(remainingMs / 1000))
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60

  const clock = [
    String(hours).padStart(2, '0'),
    String(minutes).padStart(2, '0'),
    String(seconds).padStart(2, '0'),
  ].join(':')

  const friendly = `${hours} h ${String(minutes).padStart(2, '0')} m ${String(seconds).padStart(2, '0')} s`

  return { clock, friendly }
}

export function formatExactMoonrise(time12h: string, date: string): string {
  const cleaned = time12h.replace(/^0(?=\d)/, '')
  return `${cleaned} local · ${date}`
}

import { z } from 'zod'
import type { MoonriseResult, NextMoonrise } from '../types'
import { toAbsoluteDate } from './time'

const MoonriseApiSchema = z.object({
  status: z.string(),
  results: z.object({
    date: z.string(),
    moonrise: z.string().nullable().optional(),
    timezone: z.string(),
    utc_offset: z.number(),
    moon_phase: z.string().nullable().optional(),
    moon_illumination: z.number().nullable().optional(),
  }),
})

function normalizeMoonrise(value: string | null | undefined): string | null {
  if (value == null) {
    return null
  }
  const trimmed = value.trim()
  if (
    trimmed === '' ||
    trimmed.toLowerCase() === 'null' ||
    trimmed.toLowerCase() === 'none'
  ) {
    return null
  }
  return trimmed
}

export async function fetchMoonrise(
  lat: number,
  lng: number,
  date: 'today' | 'tomorrow',
  signal?: AbortSignal,
): Promise<MoonriseResult> {
  const url = new URL('https://api.sunrisesunset.io/json')
  url.searchParams.set('lat', String(lat))
  url.searchParams.set('lng', String(lng))
  url.searchParams.set('date', date)

  const response = await fetch(url, { signal })
  if (!response.ok) {
    throw new Error('Moonrise lookup failed. Check your connection and retry.')
  }

  const json: unknown = await response.json()
  const parsed = MoonriseApiSchema.parse(json)

  if (parsed.status !== 'OK') {
    throw new Error(`Moonrise API returned ${parsed.status}.`)
  }

  return {
    date: parsed.results.date,
    moonrise: normalizeMoonrise(parsed.results.moonrise),
    timezone: parsed.results.timezone,
    utcOffset: parsed.results.utc_offset,
    moonPhase: parsed.results.moon_phase ?? null,
    moonIllumination: parsed.results.moon_illumination ?? null,
  }
}

function tryBuild(
  result: MoonriseResult,
  isTomorrow: boolean,
): NextMoonrise | null {
  if (!result.moonrise) {
    return null
  }

  const target = toAbsoluteDate(
    result.date,
    result.moonrise,
    result.utcOffset,
  )
  if (!target) {
    return null
  }

  return {
    date: result.date,
    moonriseLabel: result.moonrise,
    timezone: result.timezone,
    utcOffset: result.utcOffset,
    moonPhase: result.moonPhase,
    moonIllumination: result.moonIllumination,
    target,
    isTomorrow,
  }
}

export async function resolveNextMoonrise(
  lat: number,
  lng: number,
  signal?: AbortSignal,
): Promise<
  | { kind: 'ready'; data: NextMoonrise }
  | { kind: 'empty'; message: string; isTomorrow: boolean }
> {
  const today = await fetchMoonrise(lat, lng, 'today', signal)
  const todayNext = tryBuild(today, false)

  if (todayNext && todayNext.target.getTime() > Date.now()) {
    return { kind: 'ready', data: todayNext }
  }

  const tomorrow = await fetchMoonrise(lat, lng, 'tomorrow', signal)
  const tomorrowNext = tryBuild(tomorrow, true)

  if (tomorrowNext && tomorrowNext.target.getTime() > Date.now()) {
    return { kind: 'ready', data: tomorrowNext }
  }

  return {
    kind: 'empty',
    isTomorrow: true,
    message:
      'No moonrise is listed for tonight or tomorrow at this location. Polar nights and rare lunar days can skip a rise.',
  }
}

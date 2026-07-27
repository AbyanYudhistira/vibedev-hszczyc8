import { z } from 'zod'
import type { Location } from '../types'

export const PRESETS: Location[] = [
  { name: 'New York', lat: 40.7128, lng: -74.006, country: 'United States' },
  { name: 'London', lat: 51.5074, lng: -0.1278, country: 'United Kingdom' },
  { name: 'Tokyo', lat: 35.6762, lng: 139.6503, country: 'Japan' },
  { name: 'Sydney', lat: -33.8688, lng: 151.2093, country: 'Australia' },
]

const GeocodeResultSchema = z.object({
  id: z.number(),
  name: z.string(),
  latitude: z.number(),
  longitude: z.number(),
  country: z.string().optional(),
  admin1: z.string().optional(),
})

const GeocodeResponseSchema = z.object({
  results: z.array(GeocodeResultSchema).optional(),
})

function toLocation(result: z.infer<typeof GeocodeResultSchema>): Location {
  const parts = [result.name, result.admin1, result.country].filter(
    (part): part is string => Boolean(part),
  )
  return {
    name: parts.join(', '),
    lat: result.latitude,
    lng: result.longitude,
    country: result.country,
  }
}

export async function searchCities(
  query: string,
  signal?: AbortSignal,
): Promise<Location[]> {
  const trimmed = query.trim()
  if (trimmed.length < 2) {
    return []
  }

  const url = new URL('https://geocoding-api.open-meteo.com/v1/search')
  url.searchParams.set('name', trimmed)
  url.searchParams.set('count', '6')
  url.searchParams.set('language', 'en')
  url.searchParams.set('format', 'json')

  const response = await fetch(url, { signal })
  if (!response.ok) {
    throw new Error('City search failed. Try again in a moment.')
  }

  const json: unknown = await response.json()
  const parsed = GeocodeResponseSchema.parse(json)
  return (parsed.results ?? []).map(toLocation)
}

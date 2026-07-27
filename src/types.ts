export interface Location {
  name: string
  lat: number
  lng: number
  country?: string
}

export interface MoonriseResult {
  date: string
  moonrise: string | null
  timezone: string
  utcOffset: number
  moonPhase: string | null
  moonIllumination: number | null
}

export interface NextMoonrise {
  date: string
  moonriseLabel: string
  timezone: string
  utcOffset: number
  moonPhase: string | null
  moonIllumination: number | null
  target: Date
  isTomorrow: boolean
}

export type LoadState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'ready'; data: NextMoonrise }
  | { status: 'empty'; message: string; isTomorrow: boolean }
  | { status: 'error'; message: string }

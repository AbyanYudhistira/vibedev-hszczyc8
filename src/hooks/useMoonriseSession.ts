import { useCallback, useEffect, useRef, useState } from 'react'
import { PRESETS } from '../lib/geocode'
import { resolveNextMoonrise } from '../lib/moonrise'
import type { LoadState, Location } from '../types'
import { ZodError } from 'zod'

function errorMessage(error: unknown): string {
  if (error instanceof ZodError) {
    return 'Moonrise data looked unexpected. Try another city.'
  }
  if (error instanceof Error) {
    return error.message
  }
  return 'Something went wrong. Please try again.'
}

export function useMoonriseSession() {
  const [location, setLocation] = useState<Location | null>(PRESETS[0] ?? null)
  const [load, setLoad] = useState<LoadState>({ status: 'idle' })
  const abortRef = useRef<AbortController | null>(null)
  const requestIdRef = useRef(0)

  const loadMoonrise = useCallback(async (place: Location) => {
    abortRef.current?.abort()
    const controller = new AbortController()
    abortRef.current = controller
    const requestId = ++requestIdRef.current

    setLoad({ status: 'loading' })

    try {
      const result = await resolveNextMoonrise(
        place.lat,
        place.lng,
        controller.signal,
      )

      if (controller.signal.aborted || requestId !== requestIdRef.current) {
        return
      }

      if (result.kind === 'ready') {
        setLoad({ status: 'ready', data: result.data })
      } else {
        setLoad({
          status: 'empty',
          message: result.message,
          isTomorrow: result.isTomorrow,
        })
      }
    } catch (error: unknown) {
      if (controller.signal.aborted || requestId !== requestIdRef.current) {
        return
      }
      setLoad({ status: 'error', message: errorMessage(error) })
    }
  }, [])

  const handleExpire = useCallback(() => {
    if (location) {
      void loadMoonrise(location)
    }
  }, [location, loadMoonrise])

  useEffect(() => {
    if (!location) {
      setLoad({ status: 'idle' })
      return
    }
    void loadMoonrise(location)
    return () => {
      abortRef.current?.abort()
    }
  }, [location, loadMoonrise])

  const retry = useCallback(() => {
    if (location) {
      void loadMoonrise(location)
    }
  }, [location, loadMoonrise])

  return {
    location,
    setLocation,
    load,
    handleExpire,
    retry,
  }
}

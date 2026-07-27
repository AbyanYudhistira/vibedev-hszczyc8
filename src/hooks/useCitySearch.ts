import { useEffect, useRef, useState } from 'react'
import { searchCities } from '../lib/geocode'
import type { Location } from '../types'

export function useCitySearch(query: string) {
  const [results, setResults] = useState<Location[]>([])
  const [searching, setSearching] = useState(false)
  const [searchError, setSearchError] = useState<string | null>(null)
  const abortRef = useRef<AbortController | null>(null)

  useEffect(() => {
    const trimmed = query.trim()
    if (trimmed.length < 2) {
      setResults([])
      setSearching(false)
      setSearchError(null)
      return
    }

    const timer = window.setTimeout(() => {
      abortRef.current?.abort()
      const controller = new AbortController()
      abortRef.current = controller
      setSearching(true)
      setSearchError(null)

      searchCities(trimmed, controller.signal)
        .then((cities) => {
          if (!controller.signal.aborted) {
            setResults(cities)
            setSearching(false)
          }
        })
        .catch((error: unknown) => {
          if (controller.signal.aborted) {
            return
          }
          setResults([])
          setSearching(false)
          setSearchError(
            error instanceof Error
              ? error.message
              : 'Could not search cities.',
          )
        })
    }, 300)

    return () => {
      window.clearTimeout(timer)
      abortRef.current?.abort()
    }
  }, [query])

  function clearSearch() {
    setResults([])
    setSearchError(null)
  }

  return { results, searching, searchError, clearSearch }
}

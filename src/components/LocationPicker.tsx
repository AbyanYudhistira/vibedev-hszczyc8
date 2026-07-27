import { useId, useState, type CSSProperties } from 'react'
import { useCitySearch } from '../hooks/useCitySearch'
import { PRESETS } from '../lib/geocode'
import type { Location } from '../types'

interface LocationPickerProps {
  selected: Location | null
  onSelect: (location: Location) => void
  disabled?: boolean
}

export function LocationPicker({
  selected,
  onSelect,
  disabled = false,
}: LocationPickerProps) {
  const inputId = useId()
  const listId = useId()
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const { results, searching, searchError, clearSearch } = useCitySearch(query)

  function choose(location: Location) {
    onSelect(location)
    setQuery('')
    clearSearch()
    setOpen(false)
  }

  return (
    <div className="location-picker">
      <label className="location-label" htmlFor={inputId}>
        Location
      </label>

      <div className="location-search">
        <input
          id={inputId}
          type="search"
          role="combobox"
          aria-autocomplete="list"
          aria-controls={listId}
          aria-expanded={open && results.length > 0}
          aria-haspopup="listbox"
          placeholder="Type any city name"
          value={query}
          disabled={disabled}
          autoComplete="off"
          onChange={(event) => {
            setQuery(event.target.value)
            setOpen(true)
          }}
          onFocus={() => {
            if (results.length > 0) {
              setOpen(true)
            }
          }}
          onBlur={() => {
            window.setTimeout(() => setOpen(false), 150)
          }}
        />

        {searching ? (
          <span className="search-status" aria-live="polite">
            Searching…
          </span>
        ) : null}

        {open && results.length > 0 ? (
          <ul id={listId} className="suggestions" role="listbox">
            {results.map((city) => (
              <li key={`${city.name}-${city.lat}-${city.lng}`} role="option">
                <button
                  type="button"
                  className="suggestion"
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => choose(city)}
                >
                  {city.name}
                </button>
              </li>
            ))}
          </ul>
        ) : null}
      </div>

      {searchError ? (
        <p className="field-error" role="alert">
          {searchError}
        </p>
      ) : null}

      {query.trim().length >= 2 &&
      !searching &&
      !searchError &&
      results.length === 0 ? (
        <p className="field-hint" role="status">
          No cities matched. Try another spelling.
        </p>
      ) : null}

      <div className="presets" role="group" aria-label="Quick cities">
        {PRESETS.map((city, index) => {
          const isActive =
            selected?.lat === city.lat && selected?.lng === city.lng
          return (
            <button
              key={city.name}
              type="button"
              className={isActive ? 'preset is-active' : 'preset'}
              style={{ '--i': index } as CSSProperties}
              disabled={disabled}
              aria-pressed={isActive}
              onClick={() => choose(city)}
            >
              {city.name}
            </button>
          )
        })}
      </div>

      {selected ? (
        <p className="selected-place" aria-live="polite">
          Watching {selected.name}
        </p>
      ) : (
        <p className="selected-place muted">
          Pick a preset or search for a city to begin.
        </p>
      )}
    </div>
  )
}

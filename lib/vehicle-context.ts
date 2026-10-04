'use client'
import { useCallback, useEffect, useState } from 'react'

export type VehicleSelection = { year: number | null; make: string | null; model: string | null }

const STORAGE_KEY = 'salah-vehicle'

function readStored(): VehicleSelection {
  if (typeof window === 'undefined') return { year: null, make: null, model: null }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return { year: null, make: null, model: null }
    const parsed = JSON.parse(raw)
    return {
      year: typeof parsed.year === 'number' ? parsed.year : null,
      make: typeof parsed.make === 'string' ? parsed.make : null,
      model: typeof parsed.model === 'string' ? parsed.model : null,
    }
  } catch {
    return { year: null, make: null, model: null }
  }
}

export function useVehicleSelection() {
  const [vehicle, setVehicle] = useState<VehicleSelection>({ year: null, make: null, model: null })
  const [hydrated, setHydrated] = useState(false)

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setVehicle(readStored())
    setHydrated(true)
  }, [])

  const update = useCallback((partial: Partial<VehicleSelection>) => {
    setVehicle((prev) => {
      const next: VehicleSelection = { ...prev, ...partial }
      // clearing a level clears all lower levels
      if (partial.year !== undefined && partial.year !== prev.year) {
        next.make = null
        next.model = null
      }
      if (partial.make !== undefined && partial.make !== prev.make) {
        next.model = null
      }
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
      return next
    })
  }, [])

  const clear = useCallback(() => {
    update({ year: null, make: null, model: null })
  }, [update])

  const isComplete = vehicle.year != null && vehicle.make != null && vehicle.model != null

  return { vehicle, update, clear, hydrated, isComplete }
}

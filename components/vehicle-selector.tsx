'use client'
/* eslint-disable react-hooks/set-state-in-effect */
import { useEffect, useState } from 'react'
import { Car, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useVehicleSelection } from '@/lib/vehicle-context'

async function fetchDistinctYears(): Promise<number[]> {
  const res = await fetch('/api/vehicle-years')
  if (!res.ok) return []
  return res.json()
}

async function fetchDistinctMakes(year: number): Promise<string[]> {
  const res = await fetch(`/api/vehicle-makes?year=${year}`)
  if (!res.ok) return []
  return res.json()
}

async function fetchDistinctModels(year: number, make: string): Promise<string[]> {
  const res = await fetch(`/api/vehicle-models?year=${year}&make=${encodeURIComponent(make)}`)
  if (!res.ok) return []
  return res.json()
}

export function VehicleSelector() {
  const { vehicle, update, clear, hydrated } = useVehicleSelection()
  const [years, setYears] = useState<number[]>([])
  const [makes, setMakes] = useState<string[]>([])
  const [models, setModels] = useState<string[]>([])

  useEffect(() => {
    fetchDistinctYears().then(setYears)
  }, [])

  useEffect(() => {
    if (vehicle.year == null) {
      setMakes([])
      setModels([])
      return
    }
    setMakes([])
    setModels([])
    fetchDistinctMakes(vehicle.year).then(setMakes)
  }, [vehicle.year])

  useEffect(() => {
    if (vehicle.year == null || !vehicle.make) {
      setModels([])
      return
    }
    fetchDistinctModels(vehicle.year, vehicle.make).then(setModels)
  }, [vehicle.year, vehicle.make])

  if (!hydrated) {
    return <div className="h-9 w-40 rounded-lg bg-muted animate-pulse" aria-hidden />
  }

  return (
    <div className="flex items-center gap-2">
      <div className="hidden sm:flex items-center gap-2">
        <Select
          value={vehicle.year != null ? String(vehicle.year) : 'none'}
          onValueChange={(v) => update({ year: v === 'none' ? null : Number(v) })}
        >
          <SelectTrigger className="h-9 w-[110px]" aria-label="Vehicle year">
            <SelectValue placeholder="Year" />
          </SelectTrigger>
          <SelectContent>
            {years.map((y) => (
              <SelectItem key={y} value={String(y)}>
                {y}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={vehicle.make ?? 'none'}
          onValueChange={(v) => update({ make: v === 'none' ? null : v })}
          disabled={vehicle.year == null}
        >
          <SelectTrigger className="h-9 w-[120px]" aria-label="Vehicle make">
            <SelectValue placeholder="Make" />
          </SelectTrigger>
          <SelectContent>
            {makes.map((m) => (
              <SelectItem key={m} value={m}>
                {m}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={vehicle.model ?? 'none'}
          onValueChange={(v) => update({ model: v === 'none' ? null : v })}
          disabled={vehicle.year == null || !vehicle.make}
        >
          <SelectTrigger className="h-9 w-[140px]" aria-label="Vehicle model">
            <SelectValue placeholder="Model" />
          </SelectTrigger>
          <SelectContent>
            {models.map((m) => (
              <SelectItem key={m} value={m}>
                {m}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Button
          variant="ghost"
          size="icon"
          className="h-9 w-9"
          onClick={clear}
          aria-label="Clear vehicle selection"
          disabled={vehicle.year == null && !vehicle.make && !vehicle.model}
        >
          <X className="h-4 w-4" />
        </Button>
      </div>

      {/* Mobile: compact chip summarizing selection, full selects hidden */}
      <div className="sm:hidden flex items-center gap-1">
        <Car className="h-4 w-4 text-muted-foreground" aria-hidden />
        {vehicle.year != null && vehicle.make && vehicle.model ? (
          <>
            <span className="text-sm">
              {vehicle.year} {vehicle.make} {vehicle.model}
            </span>
            <Button variant="ghost" size="sm" onClick={clear}>
              change
            </Button>
          </>
        ) : (
          <span className="text-sm text-muted-foreground">Select your car</span>
        )}
      </div>
    </div>
  )
}

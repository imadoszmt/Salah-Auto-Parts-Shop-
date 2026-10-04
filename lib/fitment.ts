import 'server-only'
import { createClient } from '@/lib/supabase/server'
import type { FitStatus } from '@/lib/types'

export type VehicleForFit = { year: number; make: string; model: string }

/**
 * Returns 'universal' immediately if the product is universal; otherwise checks
 * whether any fitment row links the product to a vehicle matching the given
 * year/make/model. Only called when a full vehicle is selected.
 */
export async function getFitStatus(
  productId: string,
  isUniversal: boolean,
  vehicle: VehicleForFit | null
): Promise<FitStatus> {
  if (!vehicle) return 'unknown'
  if (isUniversal) return 'universal'

  const supabase = await createClient()

  const { data: vehicles, error: vehicleError } = await supabase
    .from('vehicles')
    .select('id')
    .eq('year', vehicle.year)
    .eq('make', vehicle.make)
    .eq('model', vehicle.model)

  if (vehicleError || !vehicles || vehicles.length === 0) return 'unknown'

  const vehicleIds = vehicles.map((v) => v.id)

  const { data: fitments, error: fitmentError } = await supabase
    .from('product_fitments')
    .select('id')
    .eq('product_id', productId)
    .in('vehicle_id', vehicleIds)

  if (fitmentError) return 'unknown'
  return fitments && fitments.length > 0 ? 'fits' : 'does-not-fit'
}

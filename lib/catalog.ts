import 'server-only'
import { createClient } from '@/lib/supabase/server'
import type { Category, ProductListItem } from '@/lib/types'

export type ListProductsParams = {
  search?: string
  categorySlug?: string
  sort?: 'featured' | 'price-asc' | 'price-desc' | 'name-asc'
  page?: number
  pageSize?: number
  vehicle?: { year: number; make: string; model: string } | null
}

const normalizeSku = (s: string) => s.toLowerCase().replace(/[\s-]/g, '')

function buildSearchOrFilter(q: string, skuNormalizedMatchIds: string[]) {
  const parts = [
    `name.ilike.%${q}%`,
    `brand.ilike.%${q}%`,
    `sku.ilike.%${q}%`,
  ]
  if (skuNormalizedMatchIds.length > 0) {
    parts.push(`id.in.(${skuNormalizedMatchIds.join(',')})`)
  }
  return parts.join(',')
}

export async function listCategories(): Promise<Category[]> {
  const supabase = createClient()
  const { data, error } = await supabase.from('categories').select('*').order('name')
  if (error) throw error
  return data ?? []
}

export async function listProducts(params: ListProductsParams = {}) {
  const { search, categorySlug, sort = 'featured', page = 1, pageSize = 24, vehicle } = params

  const supabase = createClient()

  let query = supabase
    .from('products')
    .select('id, sku, slug, name, price, stock_quantity, brand, images, is_universal, is_active, category')
    .eq('is_active', true)

  if (categorySlug) {
    const { data: cat } = await supabase
      .from('categories')
      .select('id')
      .eq('slug', categorySlug)
      .maybeSingle()
    if (!cat) {
      return { items: [] as ProductListItem[], total: 0, page, pageSize }
    }
    query = query.eq('category_id', cat.id)
  }

  if (search && search.trim()) {
    const q = search.trim().toLowerCase()
    // Name/brand: substring match. SKU: exact-or-normalized match via RPC.
    const { data: skuHits } = await supabase.rpc('search_products_by_sku', { q })
    const skuIds = ((skuHits ?? []) as { id: string }[]).map((r) => r.id)

    query = query.or(buildSearchOrFilter(q, skuIds))
  }

  if (vehicle) {
    const { data: vehicles } = await supabase
      .from('vehicles')
      .select('id')
      .eq('year', vehicle.year)
      .eq('make', vehicle.make)
      .eq('model', vehicle.model)

    if (vehicles && vehicles.length > 0) {
      const vehicleIds = vehicles.map((v) => v.id)
      const { data: fitProductIds } = await supabase
        .from('product_fitments')
        .select('product_id')
        .in('vehicle_id', vehicleIds)

      const fitIdSet = new Set((fitProductIds ?? []).map((f) => f.product_id))
      // Universal products always count as a match when a vehicle is selected.
      // We can't easily express "is_universal OR id in (fit ids)" in one PostgREST
      // query without two queries; do it in two and union client-side is wasteful.
      // Simplest: two queries, union ids.
      const { data: universalProducts } = await supabase
        .from('products')
        .select('id')
        .eq('is_universal', true)

      const ids = new Set<string>([
        ...fitIdSet,
        ...((universalProducts ?? []).map((p) => p.id)),
      ])
      if (ids.size > 0) {
        const idList = [...ids]
        // PostgREST .in() has no hard practical limit for hundreds of ids; fine for demo scale.
        query = query.in('id', idList)
      } else {
        // No matching products at all; short-circuit.
        return { items: [] as ProductListItem[], total: 0, page, pageSize }
      }
    } else {
      // Vehicle selected but not in DB -> show only universal products.
      query = query.eq('is_universal', true)
    }
  }

  if (sort === 'price-asc') query = query.order('price', { ascending: true })
  else if (sort === 'price-desc') query = query.order('price', { ascending: false })
  else if (sort === 'name-asc') query = query.order('name', { ascending: true })
  else query = query.order('created_at', { ascending: false })

  const from = (page - 1) * pageSize
  const to = from + pageSize - 1

  const { data, error, count } = await query.range(from, to).count('exact')

  if (error) throw error

  const items = (data ?? []) as ProductListItem[] & { category?: Category | null }[]
  return { items, total: count ?? items.length, page, pageSize }
}

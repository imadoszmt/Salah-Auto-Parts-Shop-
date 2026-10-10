import { createClient } from '@/lib/supabase/server'
import { ProductCard } from '@/components/product-card'

export default async function Products({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>
}) {
  const { q } = await searchParams
  const supabase = await createClient()

  let query = supabase
    .from('products')
    .select('id, sku, slug, name, price, stock_quantity, brand, images, is_universal')
    .eq('is_active', true)
    .order('name')

  const term = (q ?? '').replace(/[%,()]/g, ' ').trim()
  if (term) {
    query = query.or(
      `name.ilike.%${term}%,sku.ilike.%${term}%,brand.ilike.%${term}%`
    )
  }

  const { data: products, error } = await query

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 rounded-3xl bg-slate-950 px-6 py-10 text-white sm:px-10">
        <h1 className="text-3xl font-black tracking-tight sm:text-4xl">
        {term ? `Results for "${term}"` : 'All parts'}
        </h1>
        <p className="mt-3 max-w-xl text-slate-300">Browse quality parts and find what your vehicle needs. Need help with fitment? We’re here to help.</p>
      </div>

      {error && (
        <p className="text-red-600">
          Could not load products. Check your Supabase settings.
        </p>
      )}

      {!error && !products?.length && <p className="rounded-2xl border border-dashed p-10 text-center text-slate-500">No parts found.</p>}

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {products?.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            fitStatus={product.is_universal ? 'universal' : 'unknown'}
          />
        ))}
      </div>
    </main>
  )
}

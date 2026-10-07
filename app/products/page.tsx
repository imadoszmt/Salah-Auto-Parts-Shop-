import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { formatPrice } from '@/lib/constants'
import { primaryImagePath, storageImageUrl } from '@/lib/image-url'

export default async function Products({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>
}) {
  const { q } = await searchParams
  const supabase = await createClient()

  let query = supabase
    .from('products')
    .select('id, slug, name, price, brand, sku, images')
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
        <p className="text-sm font-bold uppercase tracking-[0.16em] text-amber-300">Salah Auto Parts catalog</p>
        <h1 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">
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
        {products?.map((p) => (
          <Link
            key={p.id}
            href={`/products/${p.slug}`}
            className="group overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:border-amber-300 hover:shadow-xl"
          >
            <div className="flex aspect-square items-center justify-center overflow-hidden bg-slate-100">
              {primaryImagePath(p.images) ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={storageImageUrl(primaryImagePath(p.images)!)}
                  alt={p.name}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
              ) : (
                <span className="text-sm text-muted-foreground">No image</span>
              )}
            </div>
            <div className="p-5">
              <h2 className="font-bold text-slate-900">{p.name}</h2>
              <p className="mt-1 text-xs font-medium uppercase tracking-wide text-slate-400">
                {p.brand} · {p.sku}
              </p>
              <p className="mt-3 text-lg font-black text-slate-800">{formatPrice(Number(p.price))}</p>
            </div>
          </Link>
        ))}
      </div>
    </main>
  )
}

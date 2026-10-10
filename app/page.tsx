import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { ArrowRight } from 'lucide-react'
import { ProductCard } from '@/components/product-card'
import { primaryImagePath, storageImageUrl } from '@/lib/image-url'

export default async function Home() {
  const supabase = await createClient()
  const { data: products } = await supabase
    .from('products')
    .select('id, sku, slug, name, price, stock_quantity, brand, images, is_universal')
    .eq('is_active', true)
    .order('name')
    .limit(8)
  const featuredProduct = products?.[0]
  const featuredImagePath = featuredProduct
    ? primaryImagePath(featuredProduct.images)
    : null
  const featuredImage = featuredImagePath
    ? storageImageUrl(featuredImagePath)
    : null

  return (
    <main>
      <section className="relative overflow-hidden border-b border-stone-200 bg-[#f4f2eb]">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16 lg:px-8 lg:py-16">
          <div className="motion-hero-copy relative">
            <h1 className="max-w-xl text-balance text-4xl font-black tracking-[-0.04em] text-slate-950 sm:text-6xl">Practical parts.<br /><span className="text-slate-600">Reliable service.</span></h1>
            <p className="mt-6 max-w-lg text-lg leading-8 text-slate-600">Find the right part, check fitment, and order with a clear confirmation from our team.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/products" className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-5 py-3.5 font-bold text-slate-950 shadow-sm transition hover:bg-amber-300">Browse parts <ArrowRight className="h-4 w-4" /></Link>
              <Link href="/about" className="rounded-xl border border-slate-300 bg-white/60 px-5 py-3.5 font-bold text-slate-800 transition hover:bg-white">Why choose us?</Link>
            </div>
          </div>
          <div className="motion-workshop-panel relative">
          <div className="relative overflow-hidden rounded-3xl border border-stone-300 bg-white shadow-[0_18px_45px_oklch(0.22_0.025_250_/_0.12)]">
            <div className="aspect-[4/3] bg-slate-100">
              {featuredImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={featuredImage}
                  alt={featuredProduct?.name ?? 'Automotive part'}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center px-8 text-center text-sm text-slate-500">
                  Browse the catalog to find the right part for your vehicle.
                </div>
              )}
            </div>
            <div className="flex items-center justify-between gap-4 border-t border-stone-200 px-5 py-4">
              <div>
                <p className="text-sm font-medium text-slate-500">Featured part</p>
                <p className="mt-1 font-semibold text-slate-950">
                  {featuredProduct?.name ?? 'Fitment guidance when you need it'}
                </p>
              </div>
            </div>
          </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="mb-7 flex items-end justify-between"><h2 className="text-3xl font-black tracking-tight text-slate-950">Shop our parts</h2><Link href="/products" className="hidden items-center gap-1 text-sm font-bold text-slate-700 sm:flex">View all <ArrowRight className="h-4 w-4" /></Link></div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {products?.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            fitStatus={product.is_universal ? 'universal' : 'unknown'}
          />
        ))}
        </div>
      </section>
    </main>
  )
}

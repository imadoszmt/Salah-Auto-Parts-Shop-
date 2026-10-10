import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { ArrowRight, CheckCircle2 } from 'lucide-react'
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
      <section className="relative overflow-hidden bg-slate-950">
        <div className="absolute -right-24 -top-32 h-96 w-96 rounded-full bg-amber-500/10 blur-3xl" />
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="motion-hero-copy relative">
            <h1 className="max-w-2xl text-balance text-4xl font-black tracking-tight text-white sm:text-6xl">Practical parts.<br /><span className="text-amber-300">Reliable service.</span></h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-slate-300">Find dependable parts for your car, get fitment guidance, and order with a straightforward confirmation from our team.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/products" className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-5 py-3.5 font-bold text-slate-950 shadow-lg shadow-amber-950/15 transition hover:bg-amber-300">Browse all parts <ArrowRight className="h-4 w-4" /></Link>
              <Link href="/about" className="rounded-xl border border-white/15 px-5 py-3.5 font-bold text-white transition hover:bg-white/10">Why choose us?</Link>
            </div>
          </div>
          <div className="motion-workshop-panel relative hidden lg:block">
          <div className="relative overflow-hidden rounded-3xl border border-slate-700 bg-slate-900 shadow-2xl">
            <div className="aspect-[4/3] bg-slate-800">
              {featuredImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={featuredImage}
                  alt={featuredProduct?.name ?? 'Automotive part'}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center px-8 text-center text-sm text-slate-400">
                  Browse the catalog to find the right part for your vehicle.
                </div>
              )}
            </div>
            <div className="flex items-center justify-between gap-4 border-t border-slate-700 px-5 py-4">
              <div>
                <p className="text-xs font-medium uppercase tracking-[0.14em] text-slate-500">
                  Workshop-ready parts
                </p>
                <p className="mt-1 font-semibold text-white">
                  {featuredProduct?.name ?? 'Fitment guidance when you need it'}
                </p>
              </div>
              <CheckCircle2 className="h-5 w-5 shrink-0 text-amber-300" aria-hidden />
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

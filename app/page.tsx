import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { formatPrice } from '@/lib/constants'
import { primaryImagePath, storageImageUrl } from '@/lib/image-url'
import { ArrowRight, CheckCircle2 } from 'lucide-react'

export default async function Home() {
  const supabase = await createClient()
  const { data: products } = await supabase
    .from('products')
    .select('id, slug, name, price, brand, images')
    .eq('is_active', true)
    .order('name')
    .limit(8)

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
            <div className="mt-10 flex flex-wrap gap-x-6 gap-y-3 text-sm text-slate-300"><span className="inline-flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-amber-300" /> Fitment guidance</span><span className="inline-flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-amber-300" /> Reliable delivery</span></div>
          </div>
          <div className="motion-workshop-panel relative hidden lg:block">
          <div className="relative overflow-hidden rounded-3xl border border-slate-700 bg-slate-900/80 p-8 shadow-2xl">
            <div className="mb-8 flex items-center justify-between"><span className="rounded-full bg-slate-800 px-3 py-1 text-xs font-semibold text-amber-300">WORKSHOP ESSENTIALS</span><span className="text-sm text-slate-500">Salah Auto Parts</span></div>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-slate-700 bg-slate-800/70 p-5"><p className="text-3xl font-black text-amber-300">01</p><p className="mt-2 text-sm font-semibold text-white">Choose your part</p><p className="mt-1 text-xs leading-5 text-slate-400">Browse a focused catalog.</p></div>
              <div className="rounded-2xl border border-slate-700 bg-slate-800/70 p-5"><p className="text-3xl font-black text-amber-300">02</p><p className="mt-2 text-sm font-semibold text-white">Check the fit</p><p className="mt-1 text-xs leading-5 text-slate-400">Get practical guidance.</p></div>
            </div>
            <div className="mt-3 rounded-2xl border border-slate-700 bg-slate-800/70 p-5"><p className="text-sm text-slate-400">Straightforward from selection to delivery</p><p className="mt-1 text-xl font-bold text-white">No guesswork. No surprises.</p></div>
          </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="mb-7 flex items-end justify-between"><h2 className="text-3xl font-black tracking-tight text-slate-950">Shop our parts</h2><Link href="/products" className="hidden items-center gap-1 text-sm font-bold text-slate-700 sm:flex">View all <ArrowRight className="h-4 w-4" /></Link></div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {products?.map((p) => (
          <Link
            key={p.id}
            href={`/products/${p.slug}`}
            className="motion-card group overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-500"
          >
            <div className="relative flex aspect-square items-center justify-center overflow-hidden bg-slate-100">
              {primaryImagePath(p.images) ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={storageImageUrl(primaryImagePath(p.images)!)}
                  alt={p.name}
                  className="motion-card-image h-full w-full object-cover"
                />
              ) : (
                <span className="text-sm text-muted-foreground">No image</span>
              )}
            </div>
            <div className="p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">{p.brand || 'Auto parts'}</p>
              <h2 className="mt-1 line-clamp-2 min-h-12 font-bold text-slate-900">{p.name}</h2>
              <p className="mt-3 text-lg font-black text-slate-800">{formatPrice(Number(p.price))}</p>
            </div>
          </Link>
        ))}
        </div>
      </section>
    </main>
  )
}

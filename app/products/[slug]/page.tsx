import { notFound } from 'next/navigation'
import { AddToCartButton } from '@/components/add-to-cart-button'
import { formatPrice, SHOP_PHONE } from '@/lib/constants'
import { primaryImagePath, storageImageUrl } from '@/lib/image-url'
import { createClient } from '@/lib/supabase/server'
import { CheckCircle2, MessageCircle, ShieldCheck } from 'lucide-react'

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const supabase = await createClient()
  const { data: product, error } = await supabase
    .from('products')
    .select('id, slug, name, description, price, stock_quantity, brand, sku, images, is_universal')
    .eq('slug', slug)
    .eq('is_active', true)
    .maybeSingle()

  if (error) throw error
  if (!product) notFound()
  const imagePath = primaryImagePath(product.images)
  const image = imagePath ? storageImageUrl(imagePath) : null

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 lg:py-14">
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.08fr)_minmax(22rem,0.92fr)] lg:items-start lg:gap-14">
      <div className="relative flex aspect-square items-center justify-center overflow-hidden rounded-3xl border border-stone-200 bg-slate-100 shadow-sm">
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={image} alt={product.name} className="h-full w-full object-cover" />
        ) : <span className="text-muted-foreground">No image</span>}
        <div className="absolute bottom-4 left-4 inline-flex items-center gap-2 rounded-full border border-white/70 bg-white/90 px-3 py-2 text-xs font-semibold text-slate-700 shadow-sm backdrop-blur">
          <ShieldCheck className="h-4 w-4 text-amber-600" aria-hidden />
          Quality checked
        </div>
      </div>
      <div className="lg:pt-2">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-slate-500">{product.brand ?? 'Auto part'} <span className="px-1 text-slate-300">/</span> {product.sku}</p>
        <h1 className="mt-4 text-balance text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">{product.name}</h1>
        <div className="mt-6 flex items-end justify-between gap-4 border-b border-stone-200 pb-6">
          <p className="text-3xl font-black tracking-tight text-slate-950">{formatPrice(Number(product.price))}</p>
          <p className={`text-sm font-semibold ${product.stock_quantity > 0 ? 'text-emerald-700' : 'text-red-700'}`}>
            {product.stock_quantity > 0 ? `${product.stock_quantity} in stock` : 'Currently out of stock'}
          </p>
        </div>
        <p className="mt-6 max-w-prose whitespace-pre-wrap leading-7 text-slate-600">{product.description || 'Reliable replacement part from Salah Auto Parts.'}</p>
        <div className="mt-7 rounded-2xl border border-amber-200/80 bg-amber-50 p-4">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" aria-hidden />
            <div>
              <p className="font-semibold text-slate-900">{product.is_universal ? 'Universal fit' : 'Check the fit before ordering'}</p>
              <p className="mt-1 text-sm leading-6 text-slate-600">
                {product.is_universal
                  ? 'We still confirm availability and delivery details with you.'
                  : 'Share your vehicle details with our team and we will help confirm the match.'}
              </p>
            </div>
          </div>
        </div>
        <div className="mt-6">
          <AddToCartButton productId={product.id} name={product.name} slug={product.slug} price={Number(product.price)} image={image} disabled={product.stock_quantity < 1} className="h-12 w-full text-base" />
        </div>
        <div className="mt-5 flex items-start gap-3 border-t border-stone-200 pt-5 text-sm text-slate-600">
          <MessageCircle className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" aria-hidden />
          <p>
            Need help choosing?{' '}
            {SHOP_PHONE ? (
              <a className="font-semibold text-slate-900 underline decoration-amber-500 underline-offset-4" href={`tel:${SHOP_PHONE}`}>Talk to the shop</a>
            ) : 'Contact the shop for fitment guidance.'}
          </p>
        </div>
      </div>
      </div>
    </main>
  )
}

import { notFound } from 'next/navigation'
import { AddToCartButton } from '@/components/add-to-cart-button'
import { formatPrice } from '@/lib/constants'
import { primaryImagePath, storageImageUrl } from '@/lib/image-url'
import { createClient } from '@/lib/supabase/server'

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
    <main className="mx-auto grid max-w-5xl gap-8 p-4 py-10 md:grid-cols-2">
      <div className="flex aspect-square items-center justify-center rounded-xl bg-muted">
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={image} alt={product.name} className="h-full w-full rounded-xl object-cover" />
        ) : <span className="text-muted-foreground">No image</span>}
      </div>
      <div>
        <p className="text-sm text-muted-foreground">{product.brand ?? 'Auto part'} · {product.sku}</p>
        <h1 className="mt-2 text-3xl font-bold">{product.name}</h1>
        <p className="mt-4 text-2xl font-semibold">{formatPrice(Number(product.price))}</p>
        <p className="mt-6 whitespace-pre-wrap text-muted-foreground">{product.description || 'Reliable replacement part from Salah Auto Parts.'}</p>
        <p className="mt-6 text-sm">{product.stock_quantity > 0 ? `${product.stock_quantity} in stock` : 'Currently out of stock'}</p>
        <div className="mt-4">
          <AddToCartButton productId={product.id} name={product.name} slug={product.slug} price={Number(product.price)} image={image} disabled={product.stock_quantity < 1} />
        </div>
      </div>
    </main>
  )
}

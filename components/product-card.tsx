import Link from 'next/link'
import type { ProductListItem } from '@/lib/types'
import type { FitStatus } from '@/lib/types'
import { FitBadge } from '@/components/fit-badge'
import { primaryImagePath, storageImageUrl } from '@/lib/image-url'
import { formatPrice } from '@/lib/constants'
import { AddToCartButton } from '@/components/add-to-cart-button'

export function ProductCard({
  product,
  fitStatus,
}: {
  product: ProductListItem
  fitStatus: FitStatus
}) {
  const imagePath = primaryImagePath(product.images)
  const image = imagePath ? storageImageUrl(imagePath) : ''
  const inStock = product.stock_quantity > 0

  return (
    <article className="motion-card flex flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">
      <Link
        href={`/products/${product.slug}`}
        className="relative aspect-square overflow-hidden bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-amber-500"
      >
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={image}
            alt={product.name}
            className="motion-card-image h-full w-full object-cover"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-muted-foreground">
            No image
          </div>
        )}
      </Link>

      <div className="flex flex-1 flex-col gap-2.5 p-4">
        <div className="flex min-h-5 items-center justify-between gap-2">
          <FitBadge status={fitStatus} />
          {product.stock_quantity > 0 ? (
            <span className="text-xs font-semibold text-emerald-700">
              In stock
            </span>
          ) : (
            <span className="text-xs font-semibold text-slate-500">
              Currently unavailable
            </span>
          )}
        </div>
        <Link
          href={`/products/${product.slug}`}
          className="line-clamp-2 min-h-12 font-bold leading-6 text-slate-950 underline-offset-4 hover:underline"
        >
          {product.name}
        </Link>
        {product.brand && (
          <span className="text-xs font-medium uppercase tracking-[0.12em] text-slate-400">
            {product.brand}
          </span>
        )}
        <div className="mt-auto flex items-center justify-between gap-3 border-t border-stone-200 pt-3">
          <span className="text-lg font-black tracking-tight text-slate-900">
            {formatPrice(product.price)}
          </span>
          <AddToCartButton
            productId={product.id}
            name={product.name}
            slug={product.slug}
            price={product.price}
            image={image || null}
            disabled={!inStock || fitStatus === 'does-not-fit'}
            className="min-h-10 rounded-xl px-3"
          />
        </div>
      </div>
    </article>
  )
}

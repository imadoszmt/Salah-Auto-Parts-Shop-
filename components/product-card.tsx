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
    <div className="flex flex-col rounded-xl border bg-card p-3 shadow-sm">
      <Link href={`/products/${product.slug}`} className="relative aspect-square overflow-hidden rounded-lg bg-muted">
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={image}
            alt={product.name}
            className="h-full w-full object-cover"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-muted-foreground">
            No image
          </div>
        )}
      </Link>

      <div className="mt-3 flex flex-1 flex-col gap-2">
        <FitBadge status={fitStatus} />
        <Link
          href={`/products/${product.slug}`}
          className="line-clamp-2 font-medium hover:underline"
        >
          {product.name}
        </Link>
        {product.brand && (
          <span className="text-xs text-muted-foreground">{product.brand}</span>
        )}
        <div className="mt-auto flex items-center justify-between pt-2">
          <span className="font-semibold">{formatPrice(product.price)}</span>
          <AddToCartButton
            productId={product.id}
            name={product.name}
            slug={product.slug}
            price={product.price}
            image={image || null}
            disabled={!inStock || fitStatus === 'does-not-fit'}
          />
        </div>
      </div>
    </div>
  )
}

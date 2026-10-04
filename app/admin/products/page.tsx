import { requireAdmin } from '@/lib/require-admin'
import { createAdminClient } from '@/lib/supabase/admin'
import { ProductImageManager } from '@/app/admin/products/product-image-manager'

export default async function AdminProductsPage() {
  await requireAdmin()
  const supabase = createAdminClient()
  const { data: products, error } = await supabase
    .from('products')
    .select('id, name, sku, images')
    .order('name')

  if (error) throw error

  return (
    <main className="mx-auto max-w-6xl p-4 py-10">
      <h1 className="text-3xl font-bold">Product images</h1>
      <p className="mt-2 text-muted-foreground">
        Upload images and attach them to the matching product. The first image is used as the primary image.
      </p>
      <ProductImageManager products={products ?? []} />
    </main>
  )
}

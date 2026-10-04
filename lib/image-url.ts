import { getSupabaseUrl } from '@/lib/supabase/config'

/**
 * Resolves a product image path to a public Supabase Storage URL.
 * Image paths are stored as simple relative paths (e.g. "brake-pads/brake-pads-001.jpg")
 * inside the "product-images" bucket.
 *
 * NOTE: rendered with a plain <img> tag (not next/image) because the Supabase
 * project URL is an env var and must not block build-time remote-pattern
 * validation. Alt text is always required at call sites.
 */
export function storageImageUrl(path: string): string {
  const { url } = getSupabaseUrl()
  return `${url}/storage/v1/object/public/product-images/${path.replace(/^\/+/, '')}`
}

export function primaryImagePath(images: string[] | null | undefined): string | null {
  const path = images?.find((image) => image && !image.startsWith('/placeholder-'))
  return path ?? null
}

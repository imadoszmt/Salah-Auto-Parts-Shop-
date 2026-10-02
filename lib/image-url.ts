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
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  if (!url) return ''
  return `${url}/storage/v1/object/public/product-images/${path.replace(/^\/+/, '')}`
}

'use client'

import { useState } from 'react'
import { storageImageUrl } from '@/lib/image-url'

type Product = {
  id: string
  name: string
  sku: string
  images: string[]
}

export function ProductImageManager({ products }: { products: Product[] }) {
  const [items, setItems] = useState(products)
  const [uploading, setUploading] = useState<string | null>(null)
  const [message, setMessage] = useState('')

  async function upload(productId: string, file: File) {
    setUploading(productId)
    setMessage('')
    const formData = new FormData()
    formData.set('productId', productId)
    formData.set('file', file)

    try {
      const response = await fetch('/api/admin/product-images', {
        method: 'POST',
        body: formData,
      })
      const result = await response.json()
      if (!response.ok) {
        setMessage(result.error ?? 'Image upload failed.')
        return
      }
      setItems((current) =>
        current.map((product) =>
          product.id === productId
            ? { ...product, images: [...product.images, result.path] }
            : product
        )
      )
      setMessage(`Image uploaded for ${result.name}.`)
    } catch {
      setMessage('Image upload failed. Check your connection and try again.')
    } finally {
      setUploading(null)
    }
  }

  return (
    <div className="mt-8 space-y-4">
      {message && <p className="rounded-lg border bg-muted p-3 text-sm">{message}</p>}
      {items.map((product) => (
        <section key={product.id} className="rounded-xl border p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-semibold">{product.name}</h2>
              <p className="text-sm text-muted-foreground">{product.sku}</p>
            </div>
            <label className="cursor-pointer">
              <span className="inline-flex h-8 items-center justify-center rounded-lg bg-primary px-3 text-sm font-medium text-primary-foreground">
                {uploading === product.id ? 'Uploading…' : 'Add image'}
              </span>
              <input
                className="sr-only"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                disabled={uploading !== null}
                onChange={(event) => {
                  const file = event.target.files?.[0]
                  if (file) void upload(product.id, file)
                  event.target.value = ''
                }}
              />
            </label>
          </div>
          {product.images.length > 0 ? (
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {product.images.map((path) => (
                <div key={path} className="overflow-hidden rounded-lg border bg-muted">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={storageImageUrl(path)} alt={`${product.name} product image`} className="aspect-square w-full object-cover" />
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-4 text-sm text-muted-foreground">No images uploaded.</p>
          )}
        </section>
      ))}
    </div>
  )
}

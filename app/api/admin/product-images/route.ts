import { NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { requireAdmin } from '@/lib/require-admin'

const allowedTypes = new Set(['image/jpeg', 'image/png', 'image/webp'])
const maxFileSize = 5 * 1024 * 1024

function safeFileName(name: string) {
  const extension = name.toLowerCase().match(/\.(jpe?g|png|webp)$/)?.[1]
  return extension ? `${crypto.randomUUID()}.${extension === 'jpg' ? 'jpg' : extension}` : null
}

export async function POST(request: Request) {
  await requireAdmin()
  const formData = await request.formData()
  const productId = formData.get('productId')
  const file = formData.get('file')

  if (typeof productId !== 'string' || !(file instanceof File)) {
    return NextResponse.json({ error: 'A product and image file are required.' }, { status: 400 })
  }
  if (!allowedTypes.has(file.type) || file.size < 1 || file.size > maxFileSize) {
    return NextResponse.json({ error: 'Use a JPG, PNG, or WebP image up to 5 MB.' }, { status: 400 })
  }
  const fileName = safeFileName(file.name)
  if (!fileName) return NextResponse.json({ error: 'Unsupported image extension.' }, { status: 400 })

  const supabase = createAdminClient()
  const { data: product, error: productError } = await supabase
    .from('products')
    .select('name, images')
    .eq('id', productId)
    .single()
  if (productError || !product) return NextResponse.json({ error: 'Product not found.' }, { status: 404 })

  const path = `products/${productId}/${fileName}`
  const { error: uploadError } = await supabase.storage
    .from('product-images')
    .upload(path, file, { contentType: file.type, cacheControl: '3600', upsert: false })
  if (uploadError) {
    console.error('Product image upload failed:', uploadError.message)
    return NextResponse.json({ error: 'Could not upload the image.' }, { status: 500 })
  }

  const existingImages = (product.images ?? []).filter(
    (image: string) => !image.startsWith('/placeholder-')
  )
  const images = [path, ...existingImages]
  const { error: updateError } = await supabase
    .from('products')
    .update({ images, updated_at: new Date().toISOString() })
    .eq('id', productId)
  if (updateError) {
    await supabase.storage.from('product-images').remove([path])
    console.error('Product image record update failed:', updateError.message)
    return NextResponse.json({ error: 'Image uploaded but could not be attached to the product.' }, { status: 500 })
  }

  return NextResponse.json({ name: product.name, path })
}

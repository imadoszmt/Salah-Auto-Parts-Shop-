import Image from 'next/image'
import { SHOP_NAME } from '@/lib/constants'

export function BrandLogo({ compact = false }: { compact?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <Image
        src="/salah-auto-parts-mark.svg"
        alt=""
        width={compact ? 36 : 40}
        height={compact ? 36 : 40}
        priority
        aria-hidden
      />
      {!compact && (
        <span className="text-sm font-extrabold leading-tight tracking-tight text-slate-950">
          Salah <span className="text-slate-600">Auto Parts</span>
        </span>
      )}
      {compact && <span className="sr-only">{SHOP_NAME}</span>}
    </span>
  )
}

import Image from 'next/image'
import { SHOP_NAME } from '@/lib/constants'

export function BrandLogo({ compact = false }: { compact?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <Image
        src="/salah-auto-parts-mark.svg"
        alt=""
        width={compact ? 34 : 38}
        height={compact ? 34 : 38}
        priority
        aria-hidden
      />
      {!compact && (
        <span className="text-sm font-bold leading-tight tracking-tight text-slate-800">
          Salah <span className="font-medium text-slate-500">Auto Parts</span>
        </span>
      )}
      {compact && <span className="sr-only">{SHOP_NAME}</span>}
    </span>
  )
}

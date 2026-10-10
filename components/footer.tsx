import Link from 'next/link'
import { SHOP_NAME, SHOP_PHONE } from '@/lib/constants'
import { BrandLogo } from '@/components/brand-logo'

export function Footer() {
  return (
    <footer className="mt-16 border-t border-slate-200 bg-slate-100/70 text-slate-600">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 py-14 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <BrandLogo />
          <p className="mt-4 max-w-sm text-sm leading-6 text-slate-500">
            Quality parts, honest fitment checks. Payment is arranged directly with us. No
            surprise online fees.
          </p>
        </div>
        <div className="text-sm">
          <p className="font-semibold text-slate-800">Need help?</p>
          {SHOP_PHONE ? (
            <p className="mt-2">
              <a href={`tel:${SHOP_PHONE}`} className="hover:underline">
                {SHOP_PHONE}
              </a>
            </p>
          ) : (
            <p className="mt-2 text-muted-foreground">Phone number coming soon</p>
          )}
          <p className="mt-2 text-slate-500">Open Monday - Saturday, 9am - 7pm</p>
        </div>
        <div className="text-sm">
          <p className="font-semibold text-slate-800">Explore</p>
          <ul className="mt-3 space-y-2 text-slate-500">
            <li>
              <Link href="/products" className="transition-colors hover:text-slate-900">
                All parts
              </Link>
            </li>
            <li>
              <Link href="/about" className="transition-colors hover:text-slate-900">
                About us
              </Link>
            </li>
            <li>
              <Link href="/returns" className="transition-colors hover:text-slate-900">
                Returns &amp; warranty
              </Link>
            </li>
            <li>
              <Link href="/account" className="transition-colors hover:text-slate-900">
                My orders
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-slate-200 py-4 text-center text-xs text-slate-400">
        &copy; {new Date().getFullYear()} {SHOP_NAME}
      </div>
    </footer>
  )
}

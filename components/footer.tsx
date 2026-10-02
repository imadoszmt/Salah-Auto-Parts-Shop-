import Link from 'next/link'
import { SHOP_NAME, SHOP_PHONE } from '@/lib/constants'

export function Footer() {
  return (
    <footer className="border-t bg-muted/40">
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-8 px-4 py-10 sm:grid-cols-3">
        <div>
          <p className="font-semibold">{SHOP_NAME}</p>
          <p className="mt-2 text-sm text-muted-foreground">
            Quality parts, honest fitment checks. Payment is arranged directly with us — no
            surprise online fees.
          </p>
        </div>
        <div className="text-sm">
          <p className="font-medium">Contact</p>
          {SHOP_PHONE ? (
            <p className="mt-2">
              <a href={`tel:${SHOP_PHONE}`} className="hover:underline">
                {SHOP_PHONE}
              </a>
            </p>
          ) : (
            <p className="mt-2 text-muted-foreground">Phone number coming soon</p>
          )}
          <p className="mt-1 text-muted-foreground">Open Monday – Saturday, 9am – 7pm</p>
        </div>
        <div className="text-sm">
          <p className="font-medium">Shop</p>
          <ul className="mt-2 space-y-1">
            <li>
              <Link href="/products" className="hover:underline">
                All parts
              </Link>
            </li>
            <li>
              <Link href="/about" className="hover:underline">
                About us
              </Link>
            </li>
            <li>
              <Link href="/returns" className="hover:underline">
                Returns &amp; warranty
              </Link>
            </li>
            <li>
              <Link href="/account" className="hover:underline">
                My orders
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t py-4 text-center text-xs text-muted-foreground">
        &copy; {new Date().getFullYear()} {SHOP_NAME}
      </div>
    </footer>
  )
}

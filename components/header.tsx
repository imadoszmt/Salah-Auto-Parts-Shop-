'use client'
import Link from 'next/link'
import { buttonVariants } from '@/components/ui/button'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { ChevronDown, LogOut, Menu, ShieldCheck, UserRound } from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { SearchForm } from '@/components/search-form'
import { VehicleSelector } from '@/components/vehicle-selector'
import { CartButton } from '@/components/cart-button'
import { SHOP_NAME } from '@/lib/constants'
import { createClient } from '@/lib/supabase/client'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'

export type HeaderUser = { name: string; email: string; isAdmin: boolean } | null

export function Header({ user }: { user: HeaderUser }) {
  const router = useRouter()
  const [signingOut, setSigningOut] = useState(false)

  const signOut = async () => {
    setSigningOut(true)
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/login')
    router.refresh()
  }

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/95 shadow-sm backdrop-blur">
      <div className="hidden bg-slate-950 py-2 text-center text-xs font-medium tracking-wide text-slate-200 sm:block">
        <span className="text-amber-300">Free fitment guidance</span>
        <span className="mx-2 text-slate-600">•</span>
        Order online and we’ll call to confirm delivery and payment
      </div>
      <div className="mx-auto flex min-h-18 max-w-7xl items-center gap-3 px-4 py-3 sm:px-6 lg:gap-7 lg:px-8">
        <Link
          href="/"
          className="group flex shrink-0 items-center gap-2.5"
          aria-label={SHOP_NAME}
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-800 text-lg font-black text-amber-300 shadow-lg shadow-slate-900/20">S</span>
          <span className="hidden text-sm font-extrabold leading-tight tracking-tight text-slate-950 sm:block">
            Salah <span className="text-slate-600">Auto Parts</span>
          </span>
        </Link>

        <div className="min-w-0 max-w-xl flex-1"><SearchForm /></div>

        <nav className="hidden items-center gap-5 text-sm font-semibold text-slate-600 xl:flex">
          <Link href="/products" className="motion-link">Shop parts</Link>
          <Link href="/about" className="motion-link">About us</Link>
          <Link href="/returns" className="motion-link">Warranty</Link>
        </nav>

        <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
          <div className="hidden lg:block"><VehicleSelector /></div>
          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger className="flex max-w-40 items-center gap-1 rounded-lg px-2 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100">
                <UserRound className="h-4 w-4 text-slate-600" />
                <span className="hidden truncate sm:block">{user.name}</span>
                <ChevronDown className="h-3.5 w-3.5" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => router.push('/account')}>
                  My orders
                </DropdownMenuItem>
                {user.isAdmin && (
                  <DropdownMenuItem onClick={() => router.push('/admin')}>
                    <ShieldCheck className="mr-2 h-4 w-4" />
                    Admin
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem onClick={signOut} disabled={signingOut}>
                  <LogOut className="h-4 w-4 mr-2" aria-hidden />
                  Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
           ) : (
             <Link
               href="/login"
                className={buttonVariants({ variant: "ghost", className: "font-semibold text-slate-700" })}
             >
               Sign in
             </Link>
           )}

          <CartButton />
          <Sheet>
            <SheetTrigger
              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500 xl:hidden"
              aria-label="Open navigation menu"
            >
              <Menu className="h-5 w-5" aria-hidden />
            </SheetTrigger>
            <SheetContent side="right" className="w-[min(22rem,calc(100%-2rem))]">
              <SheetHeader>
                <SheetTitle>Browse Salah Auto Parts</SheetTitle>
                <SheetDescription>
                  Find parts, check fitment, and get help with your order.
                </SheetDescription>
              </SheetHeader>
              <nav className="flex flex-col gap-1 px-4" aria-label="Mobile navigation">
                {[
                  ['/products', 'Shop parts'],
                  ['/about', 'About us'],
                  ['/returns', 'Warranty'],
                  ['/account', 'My orders'],
                ].map(([href, label]) => (
                  <Link
                    key={href}
                    href={href}
                    className="rounded-lg px-3 py-3 font-medium transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500"
                  >
                    {label}
                  </Link>
                ))}
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  )
}

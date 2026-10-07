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
        <span className="text-blue-300">Free fitment guidance</span>
        <span className="mx-2 text-slate-600">•</span>
        Order online and we’ll call to confirm delivery and payment
      </div>
      <div className="mx-auto flex min-h-18 max-w-7xl items-center gap-3 px-4 py-3 lg:gap-7">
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

        <div className="min-w-0 flex-1 max-w-xl"><SearchForm /></div>

        <nav className="hidden items-center gap-5 text-sm font-semibold text-slate-600 xl:flex">
          <Link href="/products" className="transition-colors hover:text-blue-600">Shop parts</Link>
          <Link href="/about" className="transition-colors hover:text-blue-600">About us</Link>
          <Link href="/returns" className="transition-colors hover:text-blue-600">Warranty</Link>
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
           <Menu className="ml-1 h-5 w-5 text-slate-500 xl:hidden" />
        </div>
      </div>
    </header>
  )
}

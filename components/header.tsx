'use client'
import Link from 'next/link'
import { buttonVariants } from '@/components/ui/button'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { LogOut } from 'lucide-react'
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
    <header className="sticky top-0 z-50 border-b bg-background">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-4">
        <Link
          href="/"
          className="shrink-0 text-lg font-semibold tracking-tight"
          aria-label={SHOP_NAME}
        >
          {SHOP_NAME}
        </Link>

        <SearchForm />

        <div className="ml-auto flex items-center gap-2">
          <VehicleSelector />

          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger className="max-w-40 px-2">
                <span className="truncate">{user.name}</span>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => router.push('/account')}>
                  My orders
                </DropdownMenuItem>
                {user.isAdmin && (
                  <DropdownMenuItem onClick={() => router.push('/admin')}>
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
               className={buttonVariants({ variant: "ghost" })}
             >
               Sign in
             </Link>
           )}

          <CartButton />
        </div>
      </div>
    </header>
  )
}

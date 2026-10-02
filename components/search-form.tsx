'use client'
import { Search } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { useState } from 'react'

export function SearchForm() {
  const [q, setQ] = useState('')

  return (
    <form action="/products" className="relative flex-1 max-w-md">
      <label htmlFor="header-search" className="sr-only">
        Search parts
      </label>
      <Search
        className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground"
        aria-hidden
      />
      <Input
        id="header-search"
        type="search"
        name="q"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Search by name, SKU, or brand"
        className="pl-9"
        autoComplete="off"
      />
    </form>
  )
}

import { createClient } from '@/lib/supabase/server'
import { NextResponse, type NextRequest } from 'next/server'

export async function GET(request: NextRequest) {
  const year = Number(request.nextUrl.searchParams.get('year'))
  if (!Number.isInteger(year)) {
    return NextResponse.json({ error: 'year required' }, { status: 400 })
  }

  const supabase = await createClient()
  const { data, error } = await supabase.rpc('get_distinct_makes', { year })
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json((data as { make: string }[]).map((r) => r.make))
}

import { createClient } from '@/lib/supabase/server'
import { NextResponse, type NextRequest } from 'next/server'

export async function GET(request: NextRequest) {
  const year = Number(request.nextUrl.searchParams.get('year'))
  const make = request.nextUrl.searchParams.get('make')
  if (!Number.isInteger(year) || !make) {
    return NextResponse.json({ error: 'year and make required' }, { status: 400 })
  }

  const supabase = await createClient()
  const { data, error } = await supabase.rpc('get_distinct_models', { year, make })
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json((data as { model: string }[]).map((r) => r.model))
}

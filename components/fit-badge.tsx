import { Badge } from '@/components/ui/badge'
import type { FitStatus } from '@/lib/types'

export function FitBadge({ status }: { status: FitStatus }) {
  if (status === 'unknown') return null
  if (status === 'fits') {
    return <Badge className="bg-green-600 text-white">Fits your vehicle</Badge>
  }
  if (status === 'does-not-fit') {
    return <Badge className="bg-red-600 text-white">Does not fit</Badge>
  }
  // universal
  return <Badge variant="secondary">Universal part</Badge>
}

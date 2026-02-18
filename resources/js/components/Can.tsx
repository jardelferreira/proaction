import { ReactNode } from 'react'
import { usePermission } from '@/hooks/usePermission'
import { CanProps } from '@/types/can-permissions'

export function Can({ permission, any, all, children }: CanProps) {
  const { can, canAny, canAll } = usePermission()

  if (permission && !can(permission)) return null
  if (any && !canAny(any)) return null
  if (all && !canAll(all)) return null

  return <>{children}</>
}

import { Badge } from '@chakra-ui/react'
import { getStatusColor, getStatusLabel } from '../../utils/statusColor'
import type { OrderStatus } from '../../types'

interface StatusBadgeProps {
  status: OrderStatus
  size?: 'sm' | 'md'
}

export function StatusBadge({ status, size = 'sm' }: StatusBadgeProps) {
  return (
    <Badge
      colorScheme={getStatusColor(status)}
      borderRadius="full"
      px={size === 'md' ? 3 : 2.5}
      py={size === 'md' ? 1 : 0.5}
      fontSize={size === 'md' ? 'xs' : '2xs'}
      fontWeight={600}
      letterSpacing="0.04em"
      textTransform="capitalize"
    >
      {getStatusLabel(status)}
    </Badge>
  )
}

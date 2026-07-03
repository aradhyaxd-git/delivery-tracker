import type { OrderStatus } from '../types'

// Chakra colorScheme strings for Badge / Tag
const STATUS_COLOR: Record<OrderStatus, string> = {
  CREATED:          'purple',
  ASSIGNED:         'blue',
  PICKED_UP:        'teal',
  IN_TRANSIT:       'yellow',
  OUT_FOR_DELIVERY: 'orange',
  DELIVERED:        'green',
  FAILED:           'red',
  RESCHEDULED:      'cyan',
  CANCELLED:        'gray',
}

// Hex values that match status (for timeline nodes, etc.)
const STATUS_HEX: Record<OrderStatus, string> = {
  CREATED:          '#a78bfa',
  ASSIGNED:         '#60a5fa',
  PICKED_UP:        '#34d399',
  IN_TRANSIT:       '#fbbf24',
  OUT_FOR_DELIVERY: '#fb923c',
  DELIVERED:        '#4ade80',
  FAILED:           '#f87171',
  RESCHEDULED:      '#818cf8',
  CANCELLED:        '#6b7280',
}

const STATUS_LABEL: Record<OrderStatus, string> = {
  CREATED:          'Created',
  ASSIGNED:         'Assigned',
  PICKED_UP:        'Picked Up',
  IN_TRANSIT:       'In Transit',
  OUT_FOR_DELIVERY: 'Out for Delivery',
  DELIVERED:        'Delivered',
  FAILED:           'Failed',
  RESCHEDULED:      'Rescheduled',
  CANCELLED:        'Cancelled',
}

export const getStatusColor = (status: OrderStatus): string =>
  STATUS_COLOR[status] ?? 'gray'

export const getStatusHex = (status: OrderStatus): string =>
  STATUS_HEX[status] ?? '#6b7280'

export const getStatusLabel = (status: OrderStatus): string =>
  STATUS_LABEL[status] ?? status

export const isTerminalStatus = (status: OrderStatus): boolean =>
  status === 'DELIVERED' || status === 'CANCELLED'

export const canReschedule = (status: OrderStatus): boolean =>
  status === 'FAILED'

export const canAgentUpdateStatus = (status: OrderStatus): boolean =>
  ['ASSIGNED', 'PICKED_UP', 'IN_TRANSIT', 'OUT_FOR_DELIVERY'].includes(status)

export const getAgentNextStatus = (status: OrderStatus): OrderStatus | null => {
  const map: Partial<Record<OrderStatus, OrderStatus>> = {
    ASSIGNED:         'PICKED_UP',
    PICKED_UP:        'IN_TRANSIT',
    IN_TRANSIT:       'OUT_FOR_DELIVERY',
    OUT_FOR_DELIVERY: 'DELIVERED',
  }
  return map[status] ?? null
}

export const STATUS_ORDER: OrderStatus[] = [
  'CREATED', 'ASSIGNED', 'PICKED_UP', 'IN_TRANSIT',
  'OUT_FOR_DELIVERY', 'DELIVERED', 'FAILED', 'RESCHEDULED', 'CANCELLED',
]

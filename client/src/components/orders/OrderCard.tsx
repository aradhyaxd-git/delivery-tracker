import { Box, Flex, Text, HStack } from '@chakra-ui/react'
import { motion } from 'framer-motion'
import { LuPackage, LuMapPin, LuClock } from 'react-icons/lu'
import { StatusBadge } from './StatusBadge'
import { formatDate } from '../../utils/formatDate'
import { formatCurrency } from '../../utils/formatCurrency'
import type { Order } from '../../types'

interface OrderCardProps {
  order: Order
  onClick?: () => void
}

export function OrderCard({ order, onClick }: OrderCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24, ease: [0.23, 1, 0.32, 1] }}
      whileTap={{ scale: 0.99 }}
      onClick={onClick}
      style={{ cursor: onClick ? 'pointer' : 'default' }}
    >
      <Box
        p={4}
        bg="bg.surface"
        border="1px solid"
        borderColor="border.default"
        borderRadius="lg"
        transition="all 180ms cubic-bezier(0.23,1,0.32,1)"
        _hover={onClick ? {
          bg: 'bg.elevated',
          borderColor: 'border.emphasis',
          transform: 'translateY(-1px)',
          boxShadow: 'sm',
        } : {}}
      >
        <Flex justify="space-between" align="flex-start" mb={3}>
          <HStack gap={2}>
            <Box color="brand.default"><LuPackage size={16} /></Box>
            <Box>
              <Text fontSize="xs" color="text.muted" fontFamily="mono">
                {order.trackingNumber}
              </Text>
              <Text fontSize="sm" fontWeight={600} color="text.primary" letterSpacing="-0.01em">
                {order.orderType} · {order.paymentType}
              </Text>
            </Box>
          </HStack>
          <StatusBadge status={order.status} />
        </Flex>

        <Flex direction="column" gap={1.5}>
          <HStack gap={1.5}>
            <Box color="text.muted" flexShrink={0}><LuMapPin size={12} /></Box>
            <Text fontSize="xs" color="text.secondary" noOfLines={1}>
              {order.pickupZoneId} → {order.dropZoneId}
            </Text>
          </HStack>
          <HStack gap={1.5}>
            <Box color="text.muted" flexShrink={0}><LuClock size={12} /></Box>
            <Text fontSize="xs" color="text.muted">{formatDate(order.createdAt)}</Text>
          </HStack>
        </Flex>

        <Flex justify="flex-end" mt={3} pt={3} borderTop="1px solid" borderColor="border.muted">
          <Text fontSize="sm" fontWeight={700} color="brand.default" letterSpacing="-0.01em">
            {formatCurrency(order.pricingSnapshot.breakdown.total)}
          </Text>
        </Flex>
      </Box>
    </motion.div>
  )
}

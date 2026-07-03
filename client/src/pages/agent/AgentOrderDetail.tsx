import { useParams, useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Box, Flex, Text, Button, Input, VStack, HStack, Textarea } from '@chakra-ui/react'
import { useState } from 'react'
import { motion } from 'framer-motion'
import { LuArrowLeft, LuChevronRight } from 'react-icons/lu'
import { ordersApi } from '../../api/orders.api'
import { queryKeys } from '../../hooks/queryKeys'
import { AppShell } from '../../components/layout/AppShell'
import { StatusBadge } from '../../components/orders/StatusBadge'
import { TrackingTimeline } from '../../components/orders/TrackingTimeline'
import { LoadingSpinner } from '../../components/ui/LoadingSpinner'
import { pageVariants, pageTransition } from '../../utils/motion'
import { formatCurrency } from '../../utils/formatCurrency'
import { getAgentNextStatus, getStatusLabel, canAgentUpdateStatus } from '../../utils/statusColor'
import type { OrderStatus } from '../../types'

export default function AgentOrderDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const qc = useQueryClient()
  const [remarks, setRemarks] = useState('')
  const [error, setError] = useState('')

  const { data: order, isLoading } = useQuery({
    queryKey: queryKeys.orders.detail(id!),
    queryFn: () => ordersApi.get(id!),
    enabled: !!id,
  })

  const { data: events = [] } = useQuery({
    queryKey: queryKeys.orders.tracking(id!),
    queryFn: () => ordersApi.tracking(id!),
    enabled: !!id,
  })

  const updateMutation = useMutation({
    mutationFn: (newStatus: OrderStatus) =>
      ordersApi.updateStatus(id!, { newStatus, remarks }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.orders.detail(id!) })
      qc.invalidateQueries({ queryKey: queryKeys.orders.tracking(id!) })
      setRemarks('')
    },
    onError: (err: unknown) => {
      const e = err as { response?: { data?: { error?: { message?: string } } } }
      setError(e?.response?.data?.error?.message ?? 'Update failed')
    },
  })

  if (isLoading) return <AppShell><LoadingSpinner fullPage /></AppShell>
  if (!order) return <AppShell><Box p={6}><Text color="text.secondary">Order not found.</Text></Box></AppShell>

  const nextStatus = getAgentNextStatus(order.status)
  const canUpdate  = canAgentUpdateStatus(order.status)
  const isCOD      = order.paymentType === 'COD'
  const isDelivering = order.status === 'OUT_FOR_DELIVERY'

  return (
    <AppShell>
      <motion.div
        variants={pageVariants} initial="initial" animate="animate" exit="exit"
        transition={pageTransition}
        style={{ padding: '24px', maxWidth: '680px' }}
      >
        <Button variant="ghost" size="sm" color="text.secondary" mb={6}
          onClick={() => navigate(-1)} borderRadius="md">
          <LuArrowLeft size={14} /> Back
        </Button>

        {/* Header */}
        <Flex justify="space-between" align="flex-start" mb={6} flexWrap="wrap" gap={3}>
          <Box>
            <Text fontSize="xs" color="text.muted" fontFamily="mono" mb={1}>{order.trackingNumber}</Text>
            <Text fontSize="xl" fontWeight={700} color="text.primary" letterSpacing="-0.02em">
              {order.orderType} · {order.paymentType}
            </Text>
          </Box>
          <StatusBadge status={order.status} size="md" />
        </Flex>

        {/* Quick info */}
        <Box p={4} bg="bg.surface" border="1px solid" borderColor="border.default" borderRadius="lg" mb={4}>
          <Flex gap={3} flexWrap="wrap">
            {[
              { label: 'Route', value: `Zone ${order.pickupZoneId} → ${order.dropZoneId}` },
              { label: 'Charge', value: formatCurrency(order.pricingSnapshot.breakdown.total) },
              ...(isCOD ? [{ label: 'Collect', value: formatCurrency(order.pricingSnapshot.breakdown.total) }] : []),
            ].map(({ label, value }) => (
              <Box key={label} flex="1" minW="100px">
                <Text fontSize="2xs" color="text.muted" fontWeight={600}
                  textTransform="uppercase" letterSpacing="0.08em">{label}</Text>
                <Text fontSize="sm" fontWeight={700} color={label === 'Collect' ? 'accent.default' : 'text.primary'}
                  mt={0.5}>{value}</Text>
              </Box>
            ))}
          </Flex>

          {isCOD && (
            <Box mt={3} px={3} py={2} bg="accent.muted" borderRadius="md"
              border="1px solid" borderColor="accent.default">
              <Text fontSize="xs" color="accent.emphasis" fontWeight={600}>
                Cash on Delivery — collect {formatCurrency(order.pricingSnapshot.breakdown.total)} on delivery
              </Text>
            </Box>
          )}
        </Box>

        {/* Status update */}
        {canUpdate && nextStatus && (
          <Box p={4} bg="bg.surface" border="1px solid" borderColor="border.default" borderRadius="lg" mb={4}>
            <Text fontSize="xs" fontWeight={600} color="text.muted" textTransform="uppercase"
              letterSpacing="0.08em" mb={3}>Update status</Text>
            <VStack gap={3} align="stretch">
              <Box>
                <Text fontSize="sm" color="text.secondary" mb={2}>
                  Mark this order as: <Text as="span" fontWeight={700} color="text.primary">
                    {getStatusLabel(nextStatus)}
                  </Text>
                </Text>
                <Textarea
                  value={remarks}
                  onChange={e => setRemarks(e.target.value)}
                  placeholder="Add remarks (optional)"
                  rows={2}
                  bg="bg.elevated"
                  border="1px solid"
                  borderColor="border.default"
                  borderRadius="md"
                  fontSize="sm"
                  resize="none"
                  _focus={{ borderColor: 'brand.default', boxShadow: '0 0 0 3px rgba(122,155,40,0.15)' }}
                />
              </Box>
              {error && (
                <Box px={3} py={2} bg="danger.muted" borderRadius="md"
                  border="1px solid" borderColor="danger.default">
                  <Text fontSize="sm" color="danger.default">{error}</Text>
                </Box>
              )}
              <motion.div whileTap={{ scale: 0.97 }} transition={{ duration: 0.1 }}>
                <Button
                  w="full" bg="brand.default" color="white" borderRadius="md"
                  fontWeight={600} fontSize="sm"
                  loading={updateMutation.isPending}
                  onClick={() => updateMutation.mutate(nextStatus)}
                  _hover={{ bg: 'brand.emphasis' }}
                  transition="background 160ms cubic-bezier(0.23,1,0.32,1)"
                >
                  <LuChevronRight size={14} /> Mark as {getStatusLabel(nextStatus)}
                </Button>
              </motion.div>
            </VStack>
          </Box>
        )}

        {/* Timeline */}
        <Box p={4} bg="bg.surface" border="1px solid" borderColor="border.default" borderRadius="lg">
          <Text fontSize="xs" fontWeight={600} color="text.muted" textTransform="uppercase"
            letterSpacing="0.08em" mb={4}>Tracking history</Text>
          <TrackingTimeline events={events} />
        </Box>
      </motion.div>
    </AppShell>
  )
}

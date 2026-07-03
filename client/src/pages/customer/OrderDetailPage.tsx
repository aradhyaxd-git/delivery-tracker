import { useParams, useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Box, Flex, Text, Button, Grid, HStack } from '@chakra-ui/react'
import { motion } from 'framer-motion'
import { LuArrowLeft, LuCalendar, LuPackage, LuTruck, LuMapPin } from 'react-icons/lu'
import { ordersApi } from '../../api/orders.api'
import { billingApi } from '../../api/billing.api'
import { queryKeys } from '../../hooks/queryKeys'
import { useAuth } from '../../hooks/useAuth'
import { AppShell } from '../../components/layout/AppShell'
import { StatusBadge } from '../../components/orders/StatusBadge'
import { TrackingTimeline } from '../../components/orders/TrackingTimeline'
import { PricingBreakdownCard } from '../../components/pricing/PricingBreakdownCard'
import { LoadingSpinner } from '../../components/ui/LoadingSpinner'
import { pageVariants, pageTransition } from '../../utils/motion'
import { formatDate } from '../../utils/formatDate'
import { formatCurrency } from '../../utils/formatCurrency'
import { canReschedule } from '../../utils/statusColor'

export default function OrderDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { isAdmin, isAgent } = useAuth()
  const qc = useQueryClient()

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

  const { data: invoice } = useQuery({
    queryKey: queryKeys.orders.invoice(id!),
    queryFn: () => billingApi.orderInvoice(id!),
    enabled: !!id,
    retry: false,
  })

  if (isLoading) return <AppShell><LoadingSpinner fullPage /></AppShell>
  if (!order) return <AppShell><Box p={6}><Text color="text.secondary">Order not found.</Text></Box></AppShell>

  return (
    <AppShell>
      <motion.div
        variants={pageVariants} initial="initial" animate="animate" exit="exit"
        transition={pageTransition}
        style={{ padding: '24px', maxWidth: '900px' }}
      >
        {/* Back + header */}
        <Button variant="ghost" size="sm" color="text.secondary" mb={6}
          onClick={() => navigate(-1)} borderRadius="md"
          _hover={{ bg: 'bg.elevated', color: 'text.primary' }}>
          <LuArrowLeft size={14} /> Back
        </Button>

        <Flex justify="space-between" align="flex-start" mb={6} gap={4} flexWrap="wrap">
          <Box>
            <Text fontSize="xs" color="text.muted" fontFamily="mono" mb={1}>{order.trackingNumber}</Text>
            <Text fontSize="2xl" fontWeight={700} color="text.primary" letterSpacing="-0.03em">
              {order.orderType} Shipment
            </Text>
            <Text fontSize="sm" color="text.secondary" mt={0.5}>{formatDate(order.createdAt)}</Text>
          </Box>
          <HStack gap={2}>
            <StatusBadge status={order.status} size="md" />
            {canReschedule(order.status) && !isAdmin && !isAgent && (
              <Button size="sm" variant="outline" borderRadius="md"
                borderColor="accent.default" color="accent.default"
                onClick={() => navigate(`/orders/${order.id}/reschedule`)}
                _hover={{ bg: 'accent.muted' }}>
                <LuCalendar size={13} /> Reschedule
              </Button>
            )}
          </HStack>
        </Flex>

        <Grid templateColumns={{ base: '1fr', lg: '1fr 1fr' }} gap={4} mb={4}>
          {/* Info card */}
          <Box p={4} bg="bg.surface" border="1px solid" borderColor="border.default" borderRadius="lg">
            <Text fontSize="xs" fontWeight={600} color="text.muted" textTransform="uppercase"
              letterSpacing="0.08em" mb={3}>Order info</Text>
            {[
              { icon: <LuPackage size={13} />, label: 'Type', value: `${order.orderType} · ${order.paymentType}` },
              { icon: <LuMapPin size={13} />, label: 'Route', value: `Zone ${order.pickupZoneId} → Zone ${order.dropZoneId}` },
              { icon: <LuTruck size={13} />, label: 'Dimensions',
                value: `${order.lengthCm} × ${order.breadthCm} × ${order.heightCm} cm` },
            ].map(({ icon, label, value }) => (
              <HStack key={label} gap={2} mb={2}>
                <Box color="text.muted" flexShrink={0}>{icon}</Box>
                <Text fontSize="sm" color="text.secondary" flexShrink={0} w="80px">{label}</Text>
                <Text fontSize="sm" color="text.primary" fontWeight={500}>{value}</Text>
              </HStack>
            ))}
          </Box>

          {/* Pricing */}
          <PricingBreakdownCard snapshot={order.pricingSnapshot} compact />
        </Grid>

        {/* Tracking timeline */}
        <Box p={4} bg="bg.surface" border="1px solid" borderColor="border.default" borderRadius="lg">
          <Text fontSize="xs" fontWeight={600} color="text.muted" textTransform="uppercase"
            letterSpacing="0.08em" mb={4}>Tracking history</Text>
          {events.length === 0
            ? <Text fontSize="sm" color="text.muted">No tracking events yet.</Text>
            : <TrackingTimeline events={events} />
          }
        </Box>

        {/* Invoice (if available) */}
        {invoice && (
          <Box mt={4} p={4} bg="bg.surface" border="1px solid" borderColor="border.default" borderRadius="lg">
            <Text fontSize="xs" fontWeight={600} color="text.muted" textTransform="uppercase"
              letterSpacing="0.08em" mb={3}>Invoice</Text>
            <HStack justify="space-between">
              <Box>
                <Text fontSize="sm" fontWeight={600} color="text.primary">{invoice.invoiceNumber}</Text>
                <Text fontSize="xs" color="text.muted">{formatDate(invoice.invoiceDate)}</Text>
              </Box>
              <Text fontSize="lg" fontWeight={700} color="brand.default" letterSpacing="-0.02em">
                {formatCurrency(invoice.total)}
              </Text>
            </HStack>
          </Box>
        )}
      </motion.div>
    </AppShell>
  )
}

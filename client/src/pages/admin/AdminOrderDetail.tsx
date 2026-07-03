import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  Box, Flex, Text, Button, HStack, VStack, Grid, Textarea,
} from '@chakra-ui/react'
import { motion } from 'framer-motion'
import {
  LuArrowLeft, LuUserCheck, LuRefreshCw, LuX,
} from 'react-icons/lu'
import { ordersApi } from '../../api/orders.api'
import { assignmentApi } from '../../api/assignment.api'
import { billingApi } from '../../api/billing.api'
import { queryKeys } from '../../hooks/queryKeys'
import { AppShell } from '../../components/layout/AppShell'
import { StatusBadge } from '../../components/orders/StatusBadge'
import { TrackingTimeline } from '../../components/orders/TrackingTimeline'
import { PricingBreakdownCard } from '../../components/pricing/PricingBreakdownCard'
import { LoadingSpinner } from '../../components/ui/LoadingSpinner'
import { pageVariants, pageTransition } from '../../utils/motion'
import { formatCurrency } from '../../utils/formatCurrency'
import { formatDate as fmtDate } from '../../utils/formatDate'
import { getStatusLabel } from '../../utils/statusColor'
import type { Order, OrderStatus, Agent } from '../../types'

const ADMIN_TRANSITIONS: OrderStatus[] = [
  'CREATED', 'ASSIGNED', 'PICKED_UP', 'IN_TRANSIT',
  'OUT_FOR_DELIVERY', 'DELIVERED', 'FAILED', 'CANCELLED',
]

export default function AdminOrderDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const qc = useQueryClient()

  const [selectedStatus, setSelectedStatus] = useState<OrderStatus | ''>('')
  const [remarks, setRemarks] = useState('')
  const [override, setOverride] = useState(false)
  const [selectedAgent, setSelectedAgent] = useState('')
  const [statusError, setStatusError] = useState('')
  const [assignError, setAssignError] = useState('')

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

  const { data: agents = [] } = useQuery({
    queryKey: queryKeys.agents.list({ availability: 'AVAILABLE' }),
    queryFn: () => assignmentApi.listAgents({ availability: 'AVAILABLE' }),
  })

  const statusMutation = useMutation({
    mutationFn: () =>
      ordersApi.updateStatus(id!, {
        newStatus: selectedStatus as OrderStatus,
        remarks,
        override,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.orders.detail(id!) })
      qc.invalidateQueries({ queryKey: queryKeys.orders.tracking(id!) })
      setSelectedStatus('')
      setRemarks('')
      setOverride(false)
      setStatusError('')
    },
    onError: (err: unknown) => {
      const e = err as { response?: { data?: { error?: { message?: string } } } }
      setStatusError(e?.response?.data?.error?.message ?? 'Update failed')
    },
  })

  const assignMutation = useMutation({
    mutationFn: () =>
      selectedAgent
        ? assignmentApi.assign(id!, selectedAgent)
        : assignmentApi.autoAssign(id!),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.orders.detail(id!) })
      qc.invalidateQueries({ queryKey: queryKeys.orders.tracking(id!) })
      setAssignError('')
    },
    onError: (err: unknown) => {
      const e = err as { response?: { data?: { error?: { message?: string } } } }
      setAssignError(e?.response?.data?.error?.message ?? 'Assignment failed')
    },
  })

  const reassignMutation = useMutation({
    mutationFn: () => assignmentApi.reassign(id!, selectedAgent || undefined),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.orders.detail(id!) })
      setAssignError('')
    },
    onError: (err: unknown) => {
      const e = err as { response?: { data?: { error?: { message?: string } } } }
      setAssignError(e?.response?.data?.error?.message ?? 'Reassignment failed')
    },
  })

  if (isLoading) return <AppShell><LoadingSpinner fullPage /></AppShell>
  if (!order) {
    return (
      <AppShell>
        <Box p={6}>
          <Text color="text.secondary">Order not found.</Text>
        </Box>
      </AppShell>
    )
  }

  const canAssign = order.status === 'CREATED'
  const canReassign = ['ASSIGNED', 'PICKED_UP'].includes(order.status)

  return (
    <AppShell>
      <motion.div
        variants={pageVariants}
        initial="initial"
        animate="animate"
        exit="exit"
        transition={pageTransition}
        style={{ padding: '24px', maxWidth: '960px' }}
      >
        {/* Back */}
        <Button
          variant="ghost" size="sm" color="text.secondary" mb={6}
          onClick={() => navigate('/admin/orders')} borderRadius="md"
          _hover={{ bg: 'bg.elevated', color: 'text.primary' }}
        >
          <LuArrowLeft size={14} /> All orders
        </Button>

        {/* Header */}
        <Flex justify="space-between" align="flex-start" mb={6} gap={4} flexWrap="wrap">
          <Box>
            <Text fontSize="xs" color="text.muted" fontFamily="mono" mb={1}>
              {order.trackingNumber}
            </Text>
            <Text
              fontSize="2xl" fontWeight={700} color="text.primary"
              letterSpacing="-0.03em"
            >
              {order.orderType} · {order.paymentType}
            </Text>
            <Text fontSize="sm" color="text.secondary" mt={0.5}>
              {fmtDate(order.createdAt)}
            </Text>
          </Box>
          <StatusBadge status={order.status} size="md" />
        </Flex>

        <Grid templateColumns={{ base: '1fr', lg: '1fr 1fr' }} gap={4} mb={4}>
          {/* Order info */}
          <Box
            p={4} bg="bg.surface" border="1px solid"
            borderColor="border.default" borderRadius="lg"
          >
            <Text
              fontSize="xs" fontWeight={600} color="text.muted"
              textTransform="uppercase" letterSpacing="0.08em" mb={3}
            >
              Order info
            </Text>
            {[
              { label: 'Customer ID', value: order.customerId, mono: true },
              { label: 'Pickup Zone', value: order.pickupZoneId, mono: true },
              { label: 'Drop Zone',   value: order.dropZoneId,   mono: true },
              { label: 'Dimensions',  value: `${order.lengthCm} × ${order.breadthCm} × ${order.heightCm} cm` },
              { label: 'Weight',      value: `${order.actualWeightKg} kg` },
              ...(order.buyerGstin ? [{ label: 'GSTIN', value: order.buyerGstin, mono: true }] : []),
            ].map(({ label, value, mono }) => (
              <Flex key={label} gap={2} mb={2} align="baseline">
                <Text fontSize="xs" color="text.muted" w="100px" flexShrink={0}>
                  {label}
                </Text>
                <Text
                  fontSize="sm" color="text.primary" fontWeight={500}
                  fontFamily={mono ? 'mono' : 'body'}
                >
                  {value}
                </Text>
              </Flex>
            ))}
          </Box>

          {/* Pricing */}
          <PricingBreakdownCard snapshot={order.pricingSnapshot} compact />
        </Grid>

        {/* ── Admin controls ────────────────────────────────────── */}
        <Grid templateColumns={{ base: '1fr', lg: '1fr 1fr' }} gap={4} mb={4}>

          {/* Status override */}
          <Box
            p={4} bg="bg.surface" border="1px solid"
            borderColor="border.default" borderRadius="lg"
          >
            <Text
              fontSize="xs" fontWeight={600} color="text.muted"
              textTransform="uppercase" letterSpacing="0.08em" mb={3}
            >
              Override status
            </Text>
            <VStack gap={3} align="stretch">
              <select
                value={selectedStatus}
                onChange={e => setSelectedStatus(e.target.value as OrderStatus)}
                style={{
                  width: '100%', padding: '8px 12px', borderRadius: '8px',
                  border: '1px solid var(--colors-border-default)',
                  background: 'var(--colors-bg-elevated)',
                  color: 'var(--colors-text-primary)',
                  fontSize: '13px',
                }}
              >
                <option value="">Select new status…</option>
                {ADMIN_TRANSITIONS.map(s => (
                  <option key={s} value={s}>{getStatusLabel(s)}</option>
                ))}
              </select>

              <Textarea
                value={remarks}
                onChange={e => setRemarks(e.target.value)}
                placeholder="Remarks (required for override)"
                rows={2}
                bg="bg.elevated" border="1px solid" borderColor="border.default"
                borderRadius="md" fontSize="sm" resize="none"
                _focus={{ borderColor: 'brand.default', boxShadow: '0 0 0 3px rgba(122,155,40,0.15)' }}
              />

              <Flex align="center" gap={2}>
                <input
                  id="override-checkbox"
                  type="checkbox"
                  checked={override}
                  onChange={e => setOverride(e.target.checked)}
                  style={{ accentColor: 'var(--colors-brand-default)', width: '14px', height: '14px' }}
                />
                <Text as="label" htmlFor="override-checkbox" fontSize="xs" color="text.secondary" cursor="pointer">
                  Force override FSM rules
                </Text>
              </Flex>

              {statusError && (
                <Box px={3} py={2} bg="danger.muted" borderRadius="md"
                  border="1px solid" borderColor="danger.default">
                  <Text fontSize="xs" color="danger.default">{statusError}</Text>
                </Box>
              )}

              <motion.div whileTap={{ scale: 0.97 }} transition={{ duration: 0.1 }}>
                <Button
                  w="full" bg="brand.default" color="white" borderRadius="md"
                  fontWeight={600} fontSize="sm"
                  disabled={!selectedStatus}
                  loading={statusMutation.isPending}
                  onClick={() => statusMutation.mutate()}
                  _hover={{ bg: 'brand.emphasis' }}
                  transition="background 160ms cubic-bezier(0.23,1,0.32,1)"
                >
                  Apply status
                </Button>
              </motion.div>
            </VStack>
          </Box>

          {/* Agent assignment */}
          <Box
            p={4} bg="bg.surface" border="1px solid"
            borderColor="border.default" borderRadius="lg"
          >
            <Text
              fontSize="xs" fontWeight={600} color="text.muted"
              textTransform="uppercase" letterSpacing="0.08em" mb={3}
            >
              {canReassign ? 'Reassign agent' : 'Assign agent'}
            </Text>
            <VStack gap={3} align="stretch">
              <select
                value={selectedAgent}
                onChange={e => setSelectedAgent(e.target.value)}
                style={{
                  width: '100%', padding: '8px 12px', borderRadius: '8px',
                  border: '1px solid var(--colors-border-default)',
                  background: 'var(--colors-bg-elevated)',
                  color: 'var(--colors-text-primary)',
                  fontSize: '13px',
                }}
              >
                <option value="">Auto-assign (zone match)</option>
                {(agents as Agent[]).map(a => (
                  <option key={a.id} value={a.id}>
                    {a.user.name} — Zone {a.zone?.name ?? a.zoneId}
                  </option>
                ))}
              </select>

              {assignError && (
                <Box px={3} py={2} bg="danger.muted" borderRadius="md"
                  border="1px solid" borderColor="danger.default">
                  <Text fontSize="xs" color="danger.default">{assignError}</Text>
                </Box>
              )}

              {canAssign && (
                <Button
                  w="full" bg="brand.default" color="white" borderRadius="md"
                  fontWeight={600} fontSize="sm"
                  loading={assignMutation.isPending}
                  onClick={() => assignMutation.mutate()}
                  _hover={{ bg: 'brand.emphasis' }}
                  transition="background 160ms cubic-bezier(0.23,1,0.32,1)"
                >
                  <LuUserCheck size={14} />
                  {selectedAgent ? 'Assign agent' : 'Auto-assign'}
                </Button>
              )}

              {canReassign && (
                <Button
                  w="full" variant="outline" borderRadius="md"
                  borderColor="border.emphasis" color="text.primary"
                  fontWeight={600} fontSize="sm"
                  loading={reassignMutation.isPending}
                  onClick={() => reassignMutation.mutate()}
                  _hover={{ bg: 'bg.elevated' }}
                >
                  <LuRefreshCw size={14} />
                  {selectedAgent ? 'Reassign to agent' : 'Auto-reassign'}
                </Button>
              )}

              {!canAssign && !canReassign && (
                <Box px={3} py={2} bg="bg.elevated" borderRadius="md">
                  <Text fontSize="xs" color="text.muted">
                    Assignment is only available for CREATED, ASSIGNED, or PICKED_UP orders.
                  </Text>
                </Box>
              )}
            </VStack>
          </Box>
        </Grid>

        {/* Tracking timeline */}
        <Box
          p={4} bg="bg.surface" border="1px solid"
          borderColor="border.default" borderRadius="lg" mb={4}
        >
          <Text
            fontSize="xs" fontWeight={600} color="text.muted"
            textTransform="uppercase" letterSpacing="0.08em" mb={4}
          >
            Tracking history
          </Text>
          {events.length === 0
            ? <Text fontSize="sm" color="text.muted">No events yet.</Text>
            : <TrackingTimeline events={events} />
          }
        </Box>

        {/* Invoice */}
        {invoice && (
          <Box
            p={4} bg="bg.surface" border="1px solid"
            borderColor="border.default" borderRadius="lg"
          >
            <Text
              fontSize="xs" fontWeight={600} color="text.muted"
              textTransform="uppercase" letterSpacing="0.08em" mb={3}
            >
              Invoice
            </Text>
            <Flex justify="space-between" align="center" flexWrap="wrap" gap={3}>
              <Box>
                <Text fontSize="sm" fontWeight={700} color="text.primary" fontFamily="mono">
                  {invoice.invoiceNumber}
                </Text>
                <Text fontSize="xs" color="text.muted">{fmtDate(invoice.invoiceDate)}</Text>
                {invoice.buyerGstin && (
                  <Text fontSize="xs" color="text.muted" fontFamily="mono">
                    GSTIN: {invoice.buyerGstin}
                  </Text>
                )}
              </Box>
              <Box textAlign="right">
                <Text fontSize="xs" color="text.muted" mb={0.5}>Total</Text>
                <Text
                  fontSize="xl" fontWeight={700} color="brand.default"
                  letterSpacing="-0.02em"
                >
                  {formatCurrency(invoice.total)}
                </Text>
              </Box>
            </Flex>
          </Box>
        )}
      </motion.div>
    </AppShell>
  )
}

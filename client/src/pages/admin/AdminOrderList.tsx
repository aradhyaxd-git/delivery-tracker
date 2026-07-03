import { useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { Box, Flex, Text, Input, Select } from '@chakra-ui/react'
import { useState } from 'react'
import { motion } from 'framer-motion'
import { LuSearch } from 'react-icons/lu'
import { ordersApi } from '../../api/orders.api'
import { queryKeys } from '../../hooks/queryKeys'
import { AppShell } from '../../components/layout/AppShell'
import { PageHeading } from '../../components/ui/PageHeading'
import { OrderCard } from '../../components/orders/OrderCard'
import { LoadingSpinner } from '../../components/ui/LoadingSpinner'
import { EmptyState } from '../../components/ui/EmptyState'
import { pageVariants, pageTransition, staggerContainer, fadeInUp } from '../../utils/motion'
import type { Order, OrderStatus } from '../../types'

export default function AdminOrderList() {
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<OrderStatus | ''>('')

  const { data: orders = [], isLoading } = useQuery({
    queryKey: queryKeys.orders.list(statusFilter ? { status: statusFilter as OrderStatus } : undefined),
    queryFn: () => ordersApi.list(statusFilter ? { status: statusFilter as OrderStatus } : undefined),
  })

  const filtered = orders.filter((o: Order) =>
    !search || o.trackingNumber.toLowerCase().includes(search.toLowerCase())
  )

  const statuses: OrderStatus[] = [
    'CREATED', 'ASSIGNED', 'PICKED_UP', 'IN_TRANSIT',
    'OUT_FOR_DELIVERY', 'DELIVERED', 'FAILED', 'RESCHEDULED', 'CANCELLED',
  ]

  return (
    <AppShell>
      <motion.div variants={pageVariants} initial="initial" animate="animate" exit="exit"
        transition={pageTransition} style={{ padding: '24px', maxWidth: '1100px' }}>
        <PageHeading title="All Orders" subtitle="Search, filter, and manage all orders." badge="Admin" />

        {/* Filters */}
        <Flex gap={3} mb={6} flexWrap="wrap">
          <Flex align="center" gap={2} flex={1} minW="220px"
            bg="bg.surface" border="1px solid" borderColor="border.default"
            borderRadius="md" px={3}>
            <Box color="text.muted"><LuSearch size={14} /></Box>
            <Input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search tracking number..."
              border="none"
              _focus={{ outline: 'none', boxShadow: 'none' }}
              fontSize="sm"
              bg="transparent"
            />
          </Flex>

          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value as OrderStatus | '')}
            style={{
              padding: '8px 12px', borderRadius: '8px', fontSize: '14px',
              border: '1px solid var(--colors-border-default)',
              background: 'var(--colors-bg-surface)',
              color: 'var(--colors-text-primary)',
              minWidth: '160px',
            }}
          >
            <option value="">All statuses</option>
            {statuses.map(s => <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>)}
          </select>
        </Flex>

        <Text fontSize="xs" color="text.muted" mb={4}>{filtered.length} order{filtered.length !== 1 ? 's' : ''}</Text>

        {isLoading ? <LoadingSpinner /> : filtered.length === 0 ? (
          <EmptyState title="No orders found" description="Adjust your filters or search term." />
        ) : (
          <motion.div variants={staggerContainer} initial="initial" animate="animate"
            style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '12px' }}>
            {filtered.map((order: Order) => (
              <motion.div key={order.id} variants={fadeInUp}>
                <OrderCard order={order} onClick={() => navigate(`/admin/orders/${order.id}`)} />
              </motion.div>
            ))}
          </motion.div>
        )}
      </motion.div>
    </AppShell>
  )
}

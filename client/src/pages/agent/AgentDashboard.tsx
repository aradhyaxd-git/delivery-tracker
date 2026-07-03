import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Box, Flex, Text, Button, Badge, Switch, HStack } from '@chakra-ui/react'
import { motion } from 'framer-motion'
import { LuTruck, LuCircleCheck, LuPackage } from 'react-icons/lu'
import { assignmentApi } from '../../api/assignment.api'
import { queryKeys } from '../../hooks/queryKeys'
import { useAuth } from '../../hooks/useAuth'
import { AppShell } from '../../components/layout/AppShell'
import { PageHeading } from '../../components/ui/PageHeading'
import { OrderCard } from '../../components/orders/OrderCard'
import { LoadingSpinner } from '../../components/ui/LoadingSpinner'
import { EmptyState } from '../../components/ui/EmptyState'
import { pageVariants, pageTransition, staggerContainer, fadeInUp } from '../../utils/motion'
import type { Order } from '../../types'

export default function AgentDashboard() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const qc = useQueryClient()
  const [available, setAvailable] = useState(true)

  const { data: orders = [], isLoading } = useQuery({
    queryKey: queryKeys.agents.myOrders,
    queryFn: () => assignmentApi.myOrders(),
  })

  const toggleMutation = useMutation({
    mutationFn: (status: 'AVAILABLE' | 'OFFLINE') => assignmentApi.setAvailability(status),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.agents.myOrders }),
  })

  const handleToggle = () => {
    const next = available ? 'OFFLINE' : 'AVAILABLE'
    setAvailable(!available)
    toggleMutation.mutate(next)
  }

  const active    = orders.filter((o: Order) => !['DELIVERED', 'CANCELLED'].includes(o.status))
  const completed = orders.filter((o: Order) => o.status === 'DELIVERED')

  return (
    <AppShell>
      <motion.div
        variants={pageVariants} initial="initial" animate="animate" exit="exit"
        transition={pageTransition}
        style={{ padding: '24px', maxWidth: '900px' }}
      >
        <PageHeading
          title={`Agent: ${user?.name?.split(' ')[0] ?? 'Dashboard'}`}
          subtitle="Your active deliveries and availability status."
          badge="Agent"
          action={
            <HStack gap={2} px={3} py={2} bg="bg.surface" border="1px solid"
              borderColor={available ? 'success.default' : 'border.default'}
              borderRadius="lg" transition="all 200ms cubic-bezier(0.23,1,0.32,1)">
              <Box w={2} h={2} borderRadius="full"
                bg={available ? 'success.default' : 'text.muted'}
                transition="background 200ms" />
              <Text fontSize="xs" fontWeight={600}
                color={available ? 'success.default' : 'text.muted'}>
                {available ? 'Available' : 'Offline'}
              </Text>
              <Switch
                checked={available}
                onCheckedChange={handleToggle}
                size="sm"
                colorPalette="green"
              />
            </HStack>
          }
        />

        {/* Stat strip */}
        <Flex gap={3} mb={8} flexWrap="wrap">
          {[
            { label: 'Active',    value: active.length,    color: 'brand',   icon: <LuTruck size={14} /> },
            { label: 'Delivered', value: completed.length, color: 'success', icon: <LuCircleCheck size={14} /> },
            { label: 'Total',     value: orders.length,    color: 'text',    icon: <LuPackage size={14} /> },
          ].map(({ label, value, color, icon }) => (
            <motion.div key={label} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.24, ease: [0.23, 1, 0.32, 1] }}>
              <Flex align="center" gap={2} px={4} py={3} bg="bg.surface"
                border="1px solid" borderColor="border.default" borderRadius="lg" minW="140px">
                <Box color={`${color}.default`}>{icon}</Box>
                <Box>
                  <Text fontSize="2xs" color="text.muted" fontWeight={600}
                    textTransform="uppercase" letterSpacing="0.08em">{label}</Text>
                  <Text fontSize="xl" fontWeight={700} color="text.primary"
                    letterSpacing="-0.02em">{value}</Text>
                </Box>
              </Flex>
            </motion.div>
          ))}
        </Flex>

        <Text fontSize="sm" fontWeight={600} color="text.primary" mb={4}>Active deliveries</Text>

        {isLoading ? <LoadingSpinner /> : active.length === 0 ? (
          <EmptyState
            icon={<LuTruck size={36} />}
            title="No active deliveries"
            description="You'll see assigned orders here."
          />
        ) : (
          <motion.div variants={staggerContainer} initial="initial" animate="animate"
            style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '12px' }}>
            {active.map((order: Order) => (
              <motion.div key={order.id} variants={fadeInUp}>
                <OrderCard order={order} onClick={() => navigate(`/agent/orders/${order.id}`)} />
              </motion.div>
            ))}
          </motion.div>
        )}
      </motion.div>
    </AppShell>
  )
}

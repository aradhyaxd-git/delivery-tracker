import { useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { Box, Flex, Text, Button, Grid, GridItem, HStack } from '@chakra-ui/react'
import { motion } from 'framer-motion'
import { LuPlus, LuPackage, LuTruck, LuCircleCheck, LuCircleAlert } from 'react-icons/lu'
import { ordersApi } from '../../api/orders.api'
import { queryKeys } from '../../hooks/queryKeys'
import { useAuth } from '../../hooks/useAuth'
import { PageHeading } from '../../components/ui/PageHeading'
import { OrderCard } from '../../components/orders/OrderCard'
import { LoadingSpinner } from '../../components/ui/LoadingSpinner'
import { EmptyState } from '../../components/ui/EmptyState'
import { AppShell } from '../../components/layout/AppShell'
import { pageVariants, pageTransition, staggerContainer, fadeInUp } from '../../utils/motion'
import type { Order } from '../../types'

function StatCard({ icon, label, value, color = 'brand' }: {
  icon: React.ReactNode; label: string; value: number; color?: string
}) {
  return (
    <motion.div variants={fadeInUp}>
      <Box p={4} bg="bg.surface" border="1px solid" borderColor="border.default" borderRadius="lg"
        transition="all 180ms cubic-bezier(0.23,1,0.32,1)"
        _hover={{ bg: 'bg.elevated', borderColor: 'border.emphasis' }}>
        <Flex justify="space-between" align="flex-start">
          <Box>
            <Text fontSize="2xs" color="text.muted" fontWeight={600} textTransform="uppercase" letterSpacing="0.08em">
              {label}
            </Text>
            <Text fontSize="2xl" fontWeight={700} color="text.primary" letterSpacing="-0.03em" mt={1}>
              {value}
            </Text>
          </Box>
          <Box p={2} bg={`${color}.muted`} borderRadius="md" color={`${color}.default`}>
            {icon}
          </Box>
        </Flex>
      </Box>
    </motion.div>
  )
}

export default function CustomerDashboard() {
  const navigate = useNavigate()
  const { user } = useAuth()

  const { data: orders = [], isLoading } = useQuery({
    queryKey: queryKeys.orders.list(),
    queryFn: () => ordersApi.list(),
  })

  const stats = {
    total:     orders.length,
    active:    orders.filter(o => !['DELIVERED', 'CANCELLED'].includes(o.status)).length,
    delivered: orders.filter(o => o.status === 'DELIVERED').length,
    failed:    orders.filter(o => o.status === 'FAILED').length,
  }

  return (
    <AppShell>
      <motion.div
        variants={pageVariants} initial="initial" animate="animate" exit="exit"
        transition={pageTransition}
        style={{ padding: '24px', maxWidth: '1200px' }}
      >
        <PageHeading
          title={`Hello, ${user?.name?.split(' ')[0] ?? 'there'}`}
          subtitle="Here's your delivery activity overview."
          badge="Customer"
          action={
            <motion.div whileTap={{ scale: 0.97 }} transition={{ duration: 0.1 }}>
              <Button
                bg="brand.default" color="white" borderRadius="md" fontWeight={600} fontSize="sm"
                onClick={() => navigate('/orders/new')}
                _hover={{ bg: 'brand.emphasis' }}
                transition="background 160ms cubic-bezier(0.23,1,0.32,1)"
              >
                <LuPlus size={15} /> Place order
              </Button>
            </motion.div>
          }
        />

        {/* Stats */}
        <motion.div variants={staggerContainer} initial="initial" animate="animate">
          <Grid templateColumns={{ base: '1fr 1fr', md: 'repeat(4, 1fr)' }} gap={3} mb={8}>
            <StatCard icon={<LuPackage size={16} />} label="Total orders" value={stats.total} />
            <StatCard icon={<LuTruck size={16} />} label="Active" value={stats.active} color="accent" />
            <StatCard icon={<LuCircleCheck size={16} />} label="Delivered" value={stats.delivered} color="success" />
            <StatCard icon={<LuCircleAlert size={16} />} label="Failed" value={stats.failed} color="danger" />
          </Grid>
        </motion.div>

        {/* Orders */}
        <Text fontSize="sm" fontWeight={600} color="text.primary" mb={4} letterSpacing="-0.01em">
          Recent orders
        </Text>

        {isLoading ? (
          <LoadingSpinner />
        ) : orders.length === 0 ? (
          <EmptyState
            icon={<LuPackage size={40} />}
            title="No orders yet"
            description="Place your first order to get started."
            action={
              <Button size="sm" bg="brand.default" color="white" borderRadius="md"
                onClick={() => navigate('/orders/new')} _hover={{ bg: 'brand.emphasis' }}>
                Place order
              </Button>
            }
          />
        ) : (
          <motion.div
            variants={staggerContainer} initial="initial" animate="animate"
            style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '12px' }}
          >
            {orders.slice(0, 12).map((order: Order) => (
              <motion.div key={order.id} variants={fadeInUp}>
                <OrderCard order={order} onClick={() => navigate(`/orders/${order.id}`)} />
              </motion.div>
            ))}
          </motion.div>
        )}
      </motion.div>
    </AppShell>
  )
}

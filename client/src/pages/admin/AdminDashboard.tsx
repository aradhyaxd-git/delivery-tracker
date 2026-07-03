import { useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { Box, Flex, Text, Grid } from '@chakra-ui/react'
import { motion } from 'framer-motion'
import { LuPackage, LuTruck, LuCircleCheck, LuCircleAlert, LuUsers, LuCreditCard } from 'react-icons/lu'
import { ordersApi } from '../../api/orders.api'
import { assignmentApi } from '../../api/assignment.api'
import { billingApi } from '../../api/billing.api'
import { queryKeys } from '../../hooks/queryKeys'
import { AppShell } from '../../components/layout/AppShell'
import { PageHeading } from '../../components/ui/PageHeading'
import { OrderCard } from '../../components/orders/OrderCard'
import { LoadingSpinner } from '../../components/ui/LoadingSpinner'
import { pageVariants, pageTransition, staggerContainer, fadeInUp } from '../../utils/motion'
import { formatCurrency } from '../../utils/formatCurrency'
import type { Order } from '../../types'

function StatCard({ icon, label, value, sub, to }: {
  icon: React.ReactNode; label: string; value: string | number; sub?: string; to?: string
}) {
  const navigate = useNavigate()
  return (
    <motion.div variants={fadeInUp}
      onClick={() => to && navigate(to)}
      style={{ cursor: to ? 'pointer' : 'default' }}>
      <Box p={5} bg="bg.surface" border="1px solid" borderColor="border.default" borderRadius="lg"
        transition="all 180ms cubic-bezier(0.23,1,0.32,1)"
        _hover={{ bg: 'bg.elevated', borderColor: 'border.emphasis', transform: 'translateY(-1px)', boxShadow: 'sm' }}>
        <Flex justify="space-between" align="flex-start">
          <Box>
            <Text fontSize="2xs" color="text.muted" fontWeight={600}
              textTransform="uppercase" letterSpacing="0.08em">{label}</Text>
            <Text fontSize="2xl" fontWeight={700} color="text.primary"
              letterSpacing="-0.03em" mt={1}>{value}</Text>
            {sub && <Text fontSize="xs" color="text.muted" mt={0.5}>{sub}</Text>}
          </Box>
          <Box p={2.5} bg="brand.muted" borderRadius="md" color="brand.default">{icon}</Box>
        </Flex>
      </Box>
    </motion.div>
  )
}

export default function AdminDashboard() {
  const { data: orders = [], isLoading: ordersLoading } = useQuery({
    queryKey: queryKeys.orders.list(),
    queryFn: () => ordersApi.list(),
  })

  const { data: agents = [] } = useQuery({
    queryKey: queryKeys.agents.list(),
    queryFn: () => assignmentApi.listAgents(),
  })

  const { data: invoices = [] } = useQuery({
    queryKey: queryKeys.invoices.list(),
    queryFn: () => billingApi.invoices(),
  })

  const navigate = useNavigate()

  const revenue = invoices.reduce((sum: number, inv: { total: string }) =>
    sum + parseFloat(inv.total), 0)

  const active     = orders.filter((o: Order) => !['DELIVERED', 'CANCELLED'].includes(o.status))
  const delivered  = orders.filter((o: Order) => o.status === 'DELIVERED')
  const failed     = orders.filter((o: Order) => o.status === 'FAILED')
  const available  = agents.filter((a: { availabilityStatus: string }) => a.availabilityStatus === 'AVAILABLE')

  const recent = [...orders].sort(
    (a: Order, b: Order) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  ).slice(0, 8)

  return (
    <AppShell>
      <motion.div variants={pageVariants} initial="initial" animate="animate" exit="exit"
        transition={pageTransition} style={{ padding: '24px', maxWidth: '1100px' }}>
        <PageHeading
          title="Admin Dashboard"
          subtitle="Operations overview — orders, agents, revenue."
          badge="Admin"
        />

        {/* Stats grid */}
        <motion.div variants={staggerContainer} initial="initial" animate="animate">
          <Grid templateColumns={{ base: '1fr 1fr', md: 'repeat(3, 1fr)', lg: 'repeat(6, 1fr)' }} gap={3} mb={8}>
            <StatCard icon={<LuPackage size={16} />} label="Total orders" value={orders.length} to="/admin/orders" />
            <StatCard icon={<LuTruck size={16} />} label="Active" value={active.length} to="/admin/orders" />
            <StatCard icon={<LuCircleCheck size={16} />} label="Delivered" value={delivered.length} to="/admin/orders" />
            <StatCard icon={<LuCircleAlert size={16} />} label="Failed" value={failed.length} to="/admin/orders" />
            <StatCard icon={<LuUsers size={16} />} label="Agents online" value={`${available.length}/${agents.length}`} to="/admin/agents" />
            <StatCard icon={<LuCreditCard size={16} />} label="Revenue" value={formatCurrency(revenue)} sub="All time" to="/admin/invoices" />
          </Grid>
        </motion.div>

        {/* Recent orders */}
        <Text fontSize="sm" fontWeight={600} color="text.primary" mb={4}>Recent orders</Text>
        {ordersLoading ? <LoadingSpinner /> : (
          <motion.div variants={staggerContainer} initial="initial" animate="animate"
            style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))', gap: '12px' }}>
            {recent.map((order: Order) => (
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

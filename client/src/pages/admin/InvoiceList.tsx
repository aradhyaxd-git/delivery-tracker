import { useQuery } from '@tanstack/react-query'
import { Box, Flex, Text, Badge, HStack } from '@chakra-ui/react'
import { motion } from 'framer-motion'
import { LuFileText } from 'react-icons/lu'
import { billingApi } from '../../api/billing.api'
import { queryKeys } from '../../hooks/queryKeys'
import { AppShell } from '../../components/layout/AppShell'
import { PageHeading } from '../../components/ui/PageHeading'
import { LoadingSpinner } from '../../components/ui/LoadingSpinner'
import { EmptyState } from '../../components/ui/EmptyState'
import { pageVariants, pageTransition, staggerContainer, fadeInUp } from '../../utils/motion'
import { formatCurrency } from '../../utils/formatCurrency'
import { formatDateShort } from '../../utils/formatDate'
import type { Invoice } from '../../types'

export default function InvoiceList() {
  const { data: invoices = [], isLoading } = useQuery({
    queryKey: queryKeys.invoices.list(),
    queryFn: () => billingApi.invoices(),
  })

  return (
    <AppShell>
      <motion.div variants={pageVariants} initial="initial" animate="animate" exit="exit"
        transition={pageTransition} style={{ padding: '24px', maxWidth: '800px' }}>
        <PageHeading title="Invoices" subtitle="All generated invoices across orders." badge="Admin" />

        {isLoading ? <LoadingSpinner /> : invoices.length === 0 ? (
          <EmptyState icon={<LuFileText size={36} />} title="No invoices yet" />
        ) : (
          <motion.div variants={staggerContainer} initial="initial" animate="animate"
            style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {invoices.map((inv: Invoice) => (
              <motion.div key={inv.id} variants={fadeInUp}>
                <Box p={4} bg="bg.surface" border="1px solid" borderColor="border.default"
                  borderRadius="lg" transition="all 180ms cubic-bezier(0.23,1,0.32,1)"
                  _hover={{ bg: 'bg.elevated', borderColor: 'border.emphasis' }}>
                  <Flex justify="space-between" align="flex-start" gap={4} flexWrap="wrap">
                    <Box>
                      <HStack gap={2} mb={1}>
                        <Text fontSize="sm" fontWeight={700} color="text.primary" fontFamily="mono">
                          {inv.invoiceNumber}
                        </Text>
                        <Badge
                          colorScheme={inv.status === 'ISSUED' ? 'green' : 'red'}
                          borderRadius="full" px={2} py={0.5} fontSize="2xs" fontWeight={600}>
                          {inv.status}
                        </Badge>
                      </HStack>
                      <Text fontSize="xs" color="text.muted">{formatDateShort(inv.invoiceDate)}</Text>
                      {inv.buyerGstin && (
                        <Text fontSize="xs" color="text.muted" fontFamily="mono" mt={0.5}>
                          GSTIN: {inv.buyerGstin}
                        </Text>
                      )}
                    </Box>
                    <Box textAlign="right">
                      <Text fontSize="xs" color="text.muted" mb={0.5}>Total</Text>
                      <Text fontSize="lg" fontWeight={700} color="brand.default" letterSpacing="-0.02em">
                        {formatCurrency(inv.total)}
                      </Text>
                    </Box>
                  </Flex>
                </Box>
              </motion.div>
            ))}
          </motion.div>
        )}
      </motion.div>
    </AppShell>
  )
}

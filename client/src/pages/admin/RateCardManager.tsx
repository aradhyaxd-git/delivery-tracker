import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Box, Flex, Text, Button, Badge, Input, Grid, HStack, VStack } from '@chakra-ui/react'
import { useState } from 'react'
import { motion } from 'framer-motion'
import { LuCreditCard, LuPlus } from 'react-icons/lu'
import { configApi } from '../../api/config.api'
import { queryKeys } from '../../hooks/queryKeys'
import { AppShell } from '../../components/layout/AppShell'
import { PageHeading } from '../../components/ui/PageHeading'
import { LoadingSpinner } from '../../components/ui/LoadingSpinner'
import { EmptyState } from '../../components/ui/EmptyState'
import { pageVariants, pageTransition, staggerContainer, fadeInUp } from '../../utils/motion'
import { formatCurrency } from '../../utils/formatCurrency'
import { formatDateShort } from '../../utils/formatDate'
import type { RateCard } from '../../types'

export default function RateCardManager() {
  const qc = useQueryClient()
  const [form, setForm] = useState({ shipmentType: 'INTRA', orderType: 'B2C', baseCharge: '', perKgRate: '', effectiveFrom: '' })
  const [showForm, setShowForm] = useState(false)

  const { data: cards = [], isLoading } = useQuery({
    queryKey: queryKeys.rateCards,
    queryFn: configApi.rateCards,
  })

  const createMutation = useMutation({
    mutationFn: () => configApi.createRateCard({
      shipmentType: form.shipmentType,
      orderType: form.orderType,
      baseCharge: parseFloat(form.baseCharge),
      perKgRate: parseFloat(form.perKgRate),
      effectiveFrom: form.effectiveFrom || undefined,
    }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.rateCards })
      setShowForm(false)
      setForm({ shipmentType: 'INTRA', orderType: 'B2C', baseCharge: '', perKgRate: '', effectiveFrom: '' })
    },
  })

  const selectStyle = {
    padding: '8px 12px', borderRadius: '8px', fontSize: '13px',
    border: '1px solid var(--colors-border-default)',
    background: 'var(--colors-bg-elevated)',
    color: 'var(--colors-text-primary)',
    width: '100%',
  }

  return (
    <AppShell>
      <motion.div variants={pageVariants} initial="initial" animate="animate" exit="exit"
        transition={pageTransition} style={{ padding: '24px', maxWidth: '800px' }}>
        <PageHeading
          title="Rate Cards"
          subtitle="Configure pricing rates for each shipment type and order type."
          badge="Admin"
          action={
            <Button size="sm" bg="brand.default" color="white" borderRadius="md"
              fontWeight={600} onClick={() => setShowForm(v => !v)}
              _hover={{ bg: 'brand.emphasis' }}>
              <LuPlus size={13} /> {showForm ? 'Cancel' : 'Add rate card'}
            </Button>
          }
        />

        {showForm && (
          <motion.div
            initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}>
            <Box mb={6} p={4} bg="bg.surface" border="1px solid" borderColor="brand.default"
              borderRadius="lg">
              <Text fontSize="sm" fontWeight={600} color="text.primary" mb={4}>New rate card</Text>
              <Grid templateColumns={{ base: '1fr', sm: '1fr 1fr' }} gap={3}>
                <Box>
                  <Text fontSize="xs" color="text.secondary" mb={1}>Shipment type</Text>
                  <select value={form.shipmentType}
                    onChange={e => setForm(f => ({ ...f, shipmentType: e.target.value }))}
                    style={selectStyle}>
                    <option value="INTRA">INTRA</option>
                    <option value="INTER">INTER</option>
                  </select>
                </Box>
                <Box>
                  <Text fontSize="xs" color="text.secondary" mb={1}>Order type</Text>
                  <select value={form.orderType}
                    onChange={e => setForm(f => ({ ...f, orderType: e.target.value }))}
                    style={selectStyle}>
                    <option value="B2B">B2B</option>
                    <option value="B2C">B2C</option>
                  </select>
                </Box>
                <Box>
                  <Text fontSize="xs" color="text.secondary" mb={1}>Base charge (₹)</Text>
                  <Input value={form.baseCharge}
                    onChange={e => setForm(f => ({ ...f, baseCharge: e.target.value }))}
                    placeholder="50.00" type="number" fontFamily="mono" fontSize="sm"
                    bg="bg.elevated" border="1px solid" borderColor="border.default" borderRadius="md"
                    _focus={{ borderColor: 'brand.default' }} />
                </Box>
                <Box>
                  <Text fontSize="xs" color="text.secondary" mb={1}>Per kg rate (₹)</Text>
                  <Input value={form.perKgRate}
                    onChange={e => setForm(f => ({ ...f, perKgRate: e.target.value }))}
                    placeholder="10.00" type="number" fontFamily="mono" fontSize="sm"
                    bg="bg.elevated" border="1px solid" borderColor="border.default" borderRadius="md"
                    _focus={{ borderColor: 'brand.default' }} />
                </Box>
                <Box>
                  <Text fontSize="xs" color="text.secondary" mb={1}>Effective from (optional)</Text>
                  <Input value={form.effectiveFrom}
                    onChange={e => setForm(f => ({ ...f, effectiveFrom: e.target.value }))}
                    type="date" fontSize="sm"
                    bg="bg.elevated" border="1px solid" borderColor="border.default" borderRadius="md"
                    _focus={{ borderColor: 'brand.default' }} />
                </Box>
              </Grid>
              <Button mt={4} size="sm" bg="brand.default" color="white" borderRadius="md" fontWeight={600}
                disabled={!form.baseCharge || !form.perKgRate}
                loading={createMutation.isPending}
                onClick={() => createMutation.mutate()}
                _hover={{ bg: 'brand.emphasis' }}>
                Create rate card
              </Button>
            </Box>
          </motion.div>
        )}

        {isLoading ? <LoadingSpinner /> : cards.length === 0 ? (
          <EmptyState icon={<LuCreditCard size={36} />} title="No rate cards" />
        ) : (
          <motion.div variants={staggerContainer} initial="initial" animate="animate"
            style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {cards.map((card: RateCard) => (
              <motion.div key={card.id} variants={fadeInUp}>
                <Box p={4} bg="bg.surface" border="1px solid"
                  borderColor={card.status === 'ACTIVE' ? 'border.default' : 'border.muted'}
                  borderRadius="lg" opacity={card.status === 'INACTIVE' ? 0.6 : 1}>
                  <Flex justify="space-between" align="flex-start" flexWrap="wrap" gap={3}>
                    <Box>
                      <HStack gap={2} mb={1}>
                        <Badge colorScheme={card.shipmentType === 'INTRA' ? 'blue' : 'purple'}
                          borderRadius="full" px={2} py={0.5} fontSize="2xs" fontWeight={600}>
                          {card.shipmentType}
                        </Badge>
                        <Badge colorScheme={card.orderType === 'B2B' ? 'orange' : 'teal'}
                          borderRadius="full" px={2} py={0.5} fontSize="2xs" fontWeight={600}>
                          {card.orderType}
                        </Badge>
                        <Badge colorScheme={card.status === 'ACTIVE' ? 'green' : 'gray'}
                          borderRadius="full" px={2} py={0.5} fontSize="2xs" fontWeight={600}>
                          {card.status}
                        </Badge>
                      </HStack>
                      <Text fontSize="xs" color="text.muted">
                        v{card.version} · From {formatDateShort(card.effectiveFrom)}
                        {card.effectiveTo ? ` to ${formatDateShort(card.effectiveTo)}` : ' (current)'}
                      </Text>
                    </Box>
                    <Flex gap={4}>
                      <Box textAlign="right">
                        <Text fontSize="2xs" color="text.muted" fontWeight={600}>Base</Text>
                        <Text fontSize="sm" fontWeight={700} color="text.primary" fontFamily="mono">
                          {formatCurrency(card.baseCharge)}
                        </Text>
                      </Box>
                      <Box textAlign="right">
                        <Text fontSize="2xs" color="text.muted" fontWeight={600}>Per kg</Text>
                        <Text fontSize="sm" fontWeight={700} color="text.primary" fontFamily="mono">
                          {formatCurrency(card.perKgRate)}
                        </Text>
                      </Box>
                    </Flex>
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

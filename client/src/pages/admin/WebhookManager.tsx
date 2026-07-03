import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Box, Flex, Text, Button, Input, Badge, VStack, HStack } from '@chakra-ui/react'
import { useState } from 'react'
import { motion } from 'framer-motion'
import { LuWebhook, LuPlus, LuTrash, LuChevronRight } from 'react-icons/lu'
import { webhooksApi } from '../../api/webhooks.api'
import { queryKeys } from '../../hooks/queryKeys'
import { AppShell } from '../../components/layout/AppShell'
import { PageHeading } from '../../components/ui/PageHeading'
import { LoadingSpinner } from '../../components/ui/LoadingSpinner'
import { EmptyState } from '../../components/ui/EmptyState'
import { pageVariants, pageTransition, staggerContainer, fadeInUp } from '../../utils/motion'
import { formatRelative } from '../../utils/formatDate'
import type { WebhookSubscription } from '../../types'

const EVENT_TYPES = ['ORDER_STATUS_CHANGED', 'INVOICE_ISSUED'] as const

export default function WebhookManager() {
  const qc = useQueryClient()
  const [url, setUrl] = useState('')
  const [events, setEvents] = useState<string[]>(['ORDER_STATUS_CHANGED'])
  const [showForm, setShowForm] = useState(false)

  const { data: webhooks = [], isLoading } = useQuery({
    queryKey: queryKeys.webhooks.all,
    queryFn: webhooksApi.list,
  })

  const createMutation = useMutation({
    mutationFn: () => webhooksApi.create({ url, eventTypes: events }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.webhooks.all })
      setUrl('')
      setShowForm(false)
    },
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => webhooksApi.delete(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.webhooks.all }),
  })

  const toggleEvent = (ev: string) =>
    setEvents(prev => prev.includes(ev) ? prev.filter(e => e !== ev) : [...prev, ev])

  return (
    <AppShell>
      <motion.div variants={pageVariants} initial="initial" animate="animate" exit="exit"
        transition={pageTransition} style={{ padding: '24px', maxWidth: '720px' }}>
        <PageHeading
          title="Webhooks"
          subtitle="Subscribe endpoints to order and invoice events."
          badge="Admin"
          action={
            <Button size="sm" bg="brand.default" color="white" borderRadius="md" fontWeight={600}
              onClick={() => setShowForm(v => !v)} _hover={{ bg: 'brand.emphasis' }}>
              <LuPlus size={13} /> {showForm ? 'Cancel' : 'Add webhook'}
            </Button>
          }
        />

        {showForm && (
          <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}>
            <Box mb={6} p={4} bg="bg.surface" border="1px solid" borderColor="brand.default" borderRadius="lg">
              <Text fontSize="sm" fontWeight={600} color="text.primary" mb={4}>New webhook</Text>
              <VStack gap={3} align="stretch">
                <Box>
                  <Text fontSize="xs" color="text.secondary" mb={1.5}>Endpoint URL</Text>
                  <Input value={url} onChange={e => setUrl(e.target.value)}
                    placeholder="https://your-server.com/webhook"
                    fontSize="sm" fontFamily="mono"
                    bg="bg.elevated" border="1px solid" borderColor="border.default" borderRadius="md"
                    _focus={{ borderColor: 'brand.default' }} />
                </Box>
                <Box>
                  <Text fontSize="xs" color="text.secondary" mb={2}>Events</Text>
                  <HStack gap={2} flexWrap="wrap">
                    {EVENT_TYPES.map(ev => (
                      <Box key={ev} px={2.5} py={1} borderRadius="full"
                        cursor="pointer" fontSize="xs" fontWeight={600}
                        bg={events.includes(ev) ? 'brand.muted' : 'bg.elevated'}
                        color={events.includes(ev) ? 'brand.emphasis' : 'text.secondary'}
                        border="1px solid"
                        borderColor={events.includes(ev) ? 'brand.default' : 'border.muted'}
                        onClick={() => toggleEvent(ev)}
                        transition="all 140ms cubic-bezier(0.23,1,0.32,1)">
                        {ev}
                      </Box>
                    ))}
                  </HStack>
                </Box>
                <Button size="sm" bg="brand.default" color="white" borderRadius="md" fontWeight={600}
                  disabled={!url.startsWith('http') || events.length === 0}
                  loading={createMutation.isPending}
                  onClick={() => createMutation.mutate()}
                  _hover={{ bg: 'brand.emphasis' }}>
                  Subscribe
                </Button>
              </VStack>
            </Box>
          </motion.div>
        )}

        {isLoading ? <LoadingSpinner /> : webhooks.length === 0 ? (
          <EmptyState icon={<LuWebhook size={36} />} title="No webhooks"
            description="Add an endpoint to receive event notifications." />
        ) : (
          <motion.div variants={staggerContainer} initial="initial" animate="animate"
            style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {webhooks.map((wh: WebhookSubscription) => (
              <motion.div key={wh.id} variants={fadeInUp}>
                <Box p={4} bg="bg.surface" border="1px solid" borderColor="border.default" borderRadius="lg">
                  <Flex justify="space-between" align="flex-start" gap={3}>
                    <Box flex={1} minW={0}>
                      <Text fontSize="sm" fontWeight={600} color="text.primary" fontFamily="mono"
                        noOfLines={1}>{wh.url}</Text>
                      <HStack gap={1} mt={1.5} flexWrap="wrap">
                        {wh.eventTypes.map(ev => (
                          <Badge key={ev} colorScheme="blue" borderRadius="full"
                            px={2} py={0.5} fontSize="2xs" fontWeight={600}>{ev}</Badge>
                        ))}
                        <Badge colorScheme={wh.status === 'ACTIVE' ? 'green' : 'gray'}
                          borderRadius="full" px={2} py={0.5} fontSize="2xs" fontWeight={600}>
                          {wh.status}
                        </Badge>
                      </HStack>
                      <Text fontSize="xs" color="text.muted" mt={1}>{formatRelative(wh.createdAt)}</Text>
                    </Box>
                    <Button size="xs" variant="ghost" color="danger.default" borderRadius="md"
                      onClick={() => deleteMutation.mutate(wh.id)}
                      _hover={{ bg: 'danger.muted' }}>
                      <LuTrash size={12} />
                    </Button>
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

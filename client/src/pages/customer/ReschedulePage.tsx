import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Box, Flex, Text, Input, Button, VStack } from '@chakra-ui/react'
import { motion } from 'framer-motion'
import { LuCalendar, LuArrowLeft, LuCheck } from 'react-icons/lu'
import { ordersApi } from '../../api/orders.api'
import { queryKeys } from '../../hooks/queryKeys'
import { AppShell } from '../../components/layout/AppShell'
import { PageHeading } from '../../components/ui/PageHeading'
import { pageVariants, pageTransition } from '../../utils/motion'

export default function ReschedulePage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const qc = useQueryClient()
  const [date, setDate] = useState('')
  const [error, setError] = useState('')

  const { mutate, isPending } = useMutation({
    mutationFn: () => ordersApi.reschedule(id!, { newDate: new Date(date).toISOString() }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.orders.detail(id!) })
      navigate(`/orders/${id}`)
    },
    onError: (err: unknown) => {
      const e = err as { response?: { data?: { error?: { message?: string } } } }
      setError(e?.response?.data?.error?.message ?? 'Reschedule failed')
    },
  })

  const isValid = !!date && new Date(date) > new Date()

  return (
    <AppShell>
      <motion.div
        variants={pageVariants} initial="initial" animate="animate" exit="exit"
        transition={pageTransition}
        style={{ padding: '24px', maxWidth: '480px' }}
      >
        <Button variant="ghost" size="sm" color="text.secondary" mb={6}
          onClick={() => navigate(-1)} borderRadius="md">
          <LuArrowLeft size={14} /> Back
        </Button>

        <PageHeading
          title="Reschedule delivery"
          subtitle="Choose a new delivery date for your failed shipment."
          badge="Customer"
        />

        <Box p={5} bg="bg.surface" border="1px solid" borderColor="border.default" borderRadius="xl">
          <VStack gap={4} align="stretch">
            <Box
              p={3} bg="accent.muted" borderRadius="md"
              border="1px solid" borderColor="accent.default"
            >
              <Text fontSize="xs" color="accent.emphasis" fontWeight={500}>
                You can reschedule a failed delivery once. The agent will be re-dispatched
                on the new date.
              </Text>
            </Box>

            <Box>
              <Text fontSize="sm" fontWeight={500} color="text.primary" mb={1.5}>
                New delivery date
              </Text>
              <Input
                type="datetime-local"
                value={date}
                onChange={e => setDate(e.target.value)}
                min={new Date().toISOString().slice(0, 16)}
                bg="bg.surface"
                border="1px solid"
                borderColor="border.default"
                borderRadius="md"
                fontSize="sm"
                _focus={{ borderColor: 'brand.default', boxShadow: '0 0 0 3px rgba(122,155,40,0.15)' }}
                transition="all 160ms cubic-bezier(0.23,1,0.32,1)"
              />
            </Box>

            {error && (
              <Box px={3} py={2} bg="danger.muted" borderRadius="md"
                border="1px solid" borderColor="danger.default">
                <Text fontSize="sm" color="danger.default">{error}</Text>
              </Box>
            )}

            <motion.div whileTap={{ scale: 0.98 }} transition={{ duration: 0.1 }}>
              <Button
                w="full" bg="brand.default" color="white" borderRadius="md"
                fontWeight={600} fontSize="sm"
                disabled={!isValid}
                loading={isPending} loadingText="Rescheduling..."
                onClick={() => mutate()}
                _hover={{ bg: 'brand.emphasis' }}
                transition="background 160ms cubic-bezier(0.23,1,0.32,1)"
              >
                <LuCheck size={14} /> Confirm reschedule
              </Button>
            </motion.div>
          </VStack>
        </Box>
      </motion.div>
    </AppShell>
  )
}

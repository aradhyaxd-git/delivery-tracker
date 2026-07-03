import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Box, Flex, Text, Button, Badge, HStack } from '@chakra-ui/react'
import { motion } from 'framer-motion'
import { LuUserCheck, LuRefreshCw, LuUsers } from 'react-icons/lu'
import { assignmentApi } from '../../api/assignment.api'
import { queryKeys } from '../../hooks/queryKeys'
import { AppShell } from '../../components/layout/AppShell'
import { PageHeading } from '../../components/ui/PageHeading'
import { LoadingSpinner } from '../../components/ui/LoadingSpinner'
import { EmptyState } from '../../components/ui/EmptyState'
import { pageVariants, pageTransition, staggerContainer, fadeInUp } from '../../utils/motion'
import type { Agent } from '../../types'

export default function AdminAgentList() {
  const qc = useQueryClient()
  const { data: agents = [], isLoading } = useQuery({
    queryKey: queryKeys.agents.list(),
    queryFn: () => assignmentApi.listAgents(),
  })

  return (
    <AppShell>
      <motion.div variants={pageVariants} initial="initial" animate="animate" exit="exit"
        transition={pageTransition} style={{ padding: '24px', maxWidth: '900px' }}>
        <PageHeading title="Agents" subtitle="All registered delivery agents and availability." badge="Admin" />

        {isLoading ? <LoadingSpinner /> : agents.length === 0 ? (
          <EmptyState icon={<LuUsers size={36} />} title="No agents yet" />
        ) : (
          <motion.div variants={staggerContainer} initial="initial" animate="animate"
            style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {agents.map((agent: Agent) => (
              <motion.div key={agent.id} variants={fadeInUp}>
                <Box p={4} bg="bg.surface" border="1px solid" borderColor="border.default"
                  borderRadius="lg" transition="all 180ms cubic-bezier(0.23,1,0.32,1)"
                  _hover={{ bg: 'bg.elevated', borderColor: 'border.emphasis' }}>
                  <Flex justify="space-between" align="center" flexWrap="wrap" gap={3}>
                    <HStack gap={3}>
                      <Box w={9} h={9} borderRadius="full" bg="brand.muted"
                        display="flex" alignItems="center" justifyContent="center">
                        <LuUserCheck size={16} color="var(--colors-brand-default)" />
                      </Box>
                      <Box>
                        <Text fontSize="sm" fontWeight={600} color="text.primary">{agent.user.name}</Text>
                        <Text fontSize="xs" color="text.muted">{agent.user.email}</Text>
                      </Box>
                    </HStack>
                    <HStack gap={2}>
                      <Badge
                        colorScheme={agent.availabilityStatus === 'AVAILABLE' ? 'green' : 'gray'}
                        borderRadius="full" px={2.5} py={0.5} fontSize="2xs" fontWeight={600}>
                        {agent.availabilityStatus}
                      </Badge>
                      <Box px={2} py={0.5} bg="bg.elevated" borderRadius="md"
                        border="1px solid" borderColor="border.muted">
                        <Text fontSize="2xs" color="text.muted" fontWeight={500}>
                          Zone: {agent.zone?.name ?? agent.zoneId}
                        </Text>
                      </Box>
                    </HStack>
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

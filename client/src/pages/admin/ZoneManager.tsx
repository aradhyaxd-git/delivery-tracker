import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Box, Flex, Text, Button, Input, HStack, VStack } from '@chakra-ui/react'
import { motion } from 'framer-motion'
import { LuMap, LuPlus, LuTrash, LuChevronRight, LuX } from 'react-icons/lu'
import { configApi } from '../../api/config.api'
import { queryKeys } from '../../hooks/queryKeys'
import { AppShell } from '../../components/layout/AppShell'
import { PageHeading } from '../../components/ui/PageHeading'
import { LoadingSpinner } from '../../components/ui/LoadingSpinner'
import { EmptyState } from '../../components/ui/EmptyState'
import { pageVariants, pageTransition, staggerContainer, fadeInUp } from '../../utils/motion'
import type { Zone, ZonePincode } from '../../types'

function ZoneCard({ zone }: { zone: Zone }) {
  const qc = useQueryClient()
  const [expanded, setExpanded] = useState(false)
  const [newPin, setNewPin] = useState('')

  const { data: pincodes = [], isLoading } = useQuery({
    queryKey: queryKeys.zones.pincodes(zone.id),
    queryFn: () => configApi.zonePincodes(zone.id),
    enabled: expanded,
  })

  const addMutation = useMutation({
    mutationFn: () => configApi.addPincode(zone.id, newPin),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.zones.pincodes(zone.id) })
      setNewPin('')
    },
  })

  const deletePinMutation = useMutation({
    mutationFn: (pinId: string) => configApi.deletePincode(pinId),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.zones.pincodes(zone.id) }),
  })

  const deleteZoneMutation = useMutation({
    mutationFn: () => configApi.deleteZone(zone.id),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.zones.all }),
  })

  return (
    <Box bg="bg.surface" border="1px solid" borderColor="border.default" borderRadius="lg" overflow="hidden">
      <Flex px={4} py={3} align="center" justify="space-between">
        <HStack gap={2} cursor="pointer" onClick={() => setExpanded(v => !v)} flex={1}>
          <Box color="brand.default"><LuMap size={15} /></Box>
          <Text fontSize="sm" fontWeight={600} color="text.primary">{zone.name}</Text>
          <Box color="text.muted" transform={expanded ? 'rotate(90deg)' : 'none'}
            transition="transform 160ms cubic-bezier(0.23,1,0.32,1)">
            <LuChevronRight size={14} />
          </Box>
        </HStack>
        <Button size="xs" variant="ghost" color="danger.default" borderRadius="md"
          onClick={() => deleteZoneMutation.mutate()}
          _hover={{ bg: 'danger.muted' }}>
          <LuTrash size={12} />
        </Button>
      </Flex>

      {expanded && (
        <Box px={4} pb={4} borderTop="1px solid" borderColor="border.muted">
          {isLoading ? <LoadingSpinner /> : (
            <>
              <Flex gap={1} flexWrap="wrap" mt={3} mb={3}>
                {pincodes.map((p: ZonePincode) => (
                  <HStack key={p.id} gap={1} px={2} py={0.5} bg="bg.elevated"
                    borderRadius="full" border="1px solid" borderColor="border.muted">
                    <Text fontSize="xs" fontFamily="mono" color="text.primary">{p.pincode}</Text>
                    <Box cursor="pointer" color="text.muted"
                      onClick={() => deletePinMutation.mutate(p.id)}
                      _hover={{ color: 'danger.default' }}>
                      <LuX size={11} />
                    </Box>
                  </HStack>
                ))}
                {pincodes.length === 0 && (
                  <Text fontSize="xs" color="text.muted">No pincodes assigned yet.</Text>
                )}
              </Flex>

              <Flex gap={2}>
                <Input
                  value={newPin}
                  onChange={e => setNewPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="Add pincode"
                  maxLength={6}
                  fontFamily="mono"
                  fontSize="sm"
                  bg="bg.elevated"
                  border="1px solid"
                  borderColor="border.default"
                  borderRadius="md"
                  _focus={{ borderColor: 'brand.default' }}
                />
                <Button size="sm" bg="brand.default" color="white" borderRadius="md"
                  fontWeight={600}
                  disabled={newPin.length !== 6}
                  loading={addMutation.isPending}
                  onClick={() => addMutation.mutate()}
                  _hover={{ bg: 'brand.emphasis' }}>
                  <LuPlus size={13} /> Add
                </Button>
              </Flex>
            </>
          )}
        </Box>
      )}
    </Box>
  )
}

export default function ZoneManager() {
  const qc = useQueryClient()
  const [newName, setNewName] = useState('')

  const { data: zones = [], isLoading } = useQuery({
    queryKey: queryKeys.zones.all,
    queryFn: configApi.zones,
  })

  const createMutation = useMutation({
    mutationFn: () => configApi.createZone(newName),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.zones.all })
      setNewName('')
    },
  })

  return (
    <AppShell>
      <motion.div variants={pageVariants} initial="initial" animate="animate" exit="exit"
        transition={pageTransition} style={{ padding: '24px', maxWidth: '680px' }}>
        <PageHeading title="Zone Manager" subtitle="Create zones and assign pincodes." badge="Admin" />

        {/* Create zone */}
        <Box mb={6} p={4} bg="bg.surface" border="1px solid" borderColor="border.default" borderRadius="lg">
          <Text fontSize="sm" fontWeight={600} color="text.primary" mb={3}>Create zone</Text>
          <Flex gap={2}>
            <Input
              value={newName}
              onChange={e => setNewName(e.target.value)}
              placeholder="Zone name (e.g. South Mumbai)"
              bg="bg.elevated"
              border="1px solid"
              borderColor="border.default"
              borderRadius="md"
              fontSize="sm"
              _focus={{ borderColor: 'brand.default' }}
            />
            <Button size="sm" bg="brand.default" color="white" borderRadius="md"
              fontWeight={600} disabled={!newName.trim()}
              loading={createMutation.isPending}
              onClick={() => createMutation.mutate()}
              _hover={{ bg: 'brand.emphasis' }}>
              <LuPlus size={13} /> Create
            </Button>
          </Flex>
        </Box>

        {isLoading ? <LoadingSpinner /> : zones.length === 0 ? (
          <EmptyState icon={<LuMap size={36} />} title="No zones yet"
            description="Create your first zone above." />
        ) : (
          <motion.div variants={staggerContainer} initial="initial" animate="animate"
            style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {zones.map((zone: Zone) => (
              <motion.div key={zone.id} variants={fadeInUp}>
                <ZoneCard zone={zone} />
              </motion.div>
            ))}
          </motion.div>
        )}
      </motion.div>
    </AppShell>
  )
}

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Box, Flex, Text, Input, Button, VStack, HStack } from '@chakra-ui/react'
import { useState } from 'react'
import { motion } from 'framer-motion'
import { LuSettings, LuSave } from 'react-icons/lu'
import { configApi } from '../../api/config.api'
import { queryKeys } from '../../hooks/queryKeys'
import { AppShell } from '../../components/layout/AppShell'
import { PageHeading } from '../../components/ui/PageHeading'
import { LoadingSpinner } from '../../components/ui/LoadingSpinner'
import { pageVariants, pageTransition, staggerContainer, fadeInUp } from '../../utils/motion'
import type { ConfigEntry } from '../../types'

const CONFIG_LABELS: Record<string, { label: string; description: string }> = {
  VOLUMETRIC_DIVISOR: { label: 'Volumetric divisor', description: 'L × B × H ÷ this value = volumetric weight (kg). Standard: 5000.' },
  COD_CHARGE_PERCENTAGE: { label: 'COD surcharge %', description: 'Added to order total when payment type is COD.' },
  FUEL_SURCHARGE_PERCENTAGE: { label: 'Fuel surcharge %', description: 'Applied to weight charge.' },
  GST_PERCENTAGE: { label: 'GST %', description: 'Tax applied to taxable value for invoice generation.' },
}

function ConfigRow({ entry }: { entry: ConfigEntry }) {
  const qc = useQueryClient()
  const [editing, setEditing] = useState(false)
  const [val, setVal] = useState(entry.value)

  const meta = CONFIG_LABELS[entry.key] ?? { label: entry.key, description: '' }

  const mutation = useMutation({
    mutationFn: () => configApi.updateConfig(entry.key, val),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.config })
      setEditing(false)
    },
  })

  return (
    <Box p={4} bg="bg.surface" border="1px solid" borderColor="border.default" borderRadius="lg">
      <Flex justify="space-between" align="flex-start" gap={4} flexWrap="wrap">
        <Box flex={1} minW="200px">
          <Text fontSize="sm" fontWeight={600} color="text.primary">{meta.label}</Text>
          <Text fontSize="xs" color="text.muted" mt={0.5} maxW="40ch">{meta.description}</Text>
        </Box>
        <HStack gap={2} align="center">
          {editing ? (
            <>
              <Input
                value={val}
                onChange={e => setVal(e.target.value)}
                type="number"
                step="any"
                w="100px"
                fontFamily="mono"
                fontSize="sm"
                bg="bg.elevated"
                border="1px solid"
                borderColor="brand.default"
                borderRadius="md"
                _focus={{ boxShadow: '0 0 0 3px rgba(122,155,40,0.15)' }}
              />
              <Button size="xs" bg="brand.default" color="white" borderRadius="md"
                loading={mutation.isPending}
                onClick={() => mutation.mutate()}
                _hover={{ bg: 'brand.emphasis' }}>
                <LuSave size={11} /> Save
              </Button>
              <Button size="xs" variant="ghost" borderRadius="md" color="text.secondary"
                onClick={() => { setEditing(false); setVal(entry.value) }}>
                Cancel
              </Button>
            </>
          ) : (
            <>
              <Box px={3} py={1} bg="bg.elevated" borderRadius="md"
                border="1px solid" borderColor="border.muted">
                <Text fontSize="sm" fontFamily="mono" fontWeight={600} color="text.primary">
                  {entry.value}
                </Text>
              </Box>
              <Button size="xs" variant="outline" borderRadius="md" fontSize="xs"
                borderColor="border.emphasis" color="text.secondary"
                onClick={() => setEditing(true)}>
                Edit
              </Button>
            </>
          )}
        </HStack>
      </Flex>
    </Box>
  )
}

export default function SystemConfig() {
  const { data: entries = [], isLoading } = useQuery({
    queryKey: queryKeys.config,
    queryFn: configApi.config,
  })

  return (
    <AppShell>
      <motion.div variants={pageVariants} initial="initial" animate="animate" exit="exit"
        transition={pageTransition} style={{ padding: '24px', maxWidth: '700px' }}>
        <PageHeading
          title="System Config"
          subtitle="Manage platform-wide pricing and operational settings."
          badge="Admin"
        />
        {isLoading ? <LoadingSpinner /> : (
          <motion.div variants={staggerContainer} initial="initial" animate="animate"
            style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {entries.map((entry: ConfigEntry) => (
              <motion.div key={entry.key} variants={fadeInUp}>
                <ConfigRow entry={entry} />
              </motion.div>
            ))}
          </motion.div>
        )}
      </motion.div>
    </AppShell>
  )
}

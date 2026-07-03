import { Box, Flex, Text, Separator } from '@chakra-ui/react'
import { LuPackage, LuTruck, LuMapPin, LuScale } from 'react-icons/lu'
import { formatCurrency, formatWeight } from '../../utils/formatCurrency'
import type { PricingSnapshot } from '../../types'

interface PricingBreakdownCardProps {
  snapshot: PricingSnapshot
  compact?: boolean
}

function Row({ label, value, highlight = false }: { label: string; value: string; highlight?: boolean }) {
  return (
    <Flex justify="space-between" align="center" py={1.5}>
      <Text fontSize="sm" color={highlight ? 'text.primary' : 'text.secondary'}
        fontWeight={highlight ? 600 : 400}>{label}</Text>
      <Text fontSize="sm" color={highlight ? 'brand.default' : 'text.primary'}
        fontWeight={highlight ? 700 : 500} fontFamily={highlight ? 'body' : 'mono'}>
        {value}
      </Text>
    </Flex>
  )
}

export function PricingBreakdownCard({ snapshot, compact = false }: PricingBreakdownCardProps) {
  const { breakdown, inputs, volumetricWeight, billableWeight, configVersion,
    pickupZoneName, dropZoneName, shipmentType, appliedRateCardVersion } = snapshot

  return (
    <Box
      bg="bg.surface"
      border="1px solid"
      borderColor="border.default"
      borderRadius="lg"
      overflow="hidden"
    >
      {/* Header */}
      <Flex
        px={4} py={3}
        bg="brand.muted"
        align="center"
        gap={2}
        borderBottom="1px solid"
        borderColor="border.muted"
      >
        <Box color="brand.default"><LuPackage size={15} /></Box>
        <Text fontSize="sm" fontWeight={700} color="brand.emphasis" letterSpacing="-0.01em">
          Pricing Breakdown
        </Text>
        <Box ml="auto">
          <Text fontSize="2xs" color="brand.emphasis" fontFamily="mono" opacity={0.7}>
            Rate Card v{appliedRateCardVersion}
          </Text>
        </Box>
      </Flex>

      <Box px={4} py={3}>
        {/* Zone info */}
        {!compact && (
          <Box mb={3} pb={3} borderBottom="1px solid" borderColor="border.muted">
            <Flex gap={2} align="center" mb={1.5}>
              <Box color="text.muted"><LuMapPin size={12} /></Box>
              <Text fontSize="xs" color="text.muted" fontWeight={500}>
                {pickupZoneName} → {dropZoneName}
                <Text as="span" ml={1.5} px={1.5} py={0.5} bg="bg.elevated" borderRadius="sm"
                  fontSize="2xs" fontWeight={600} letterSpacing="0.06em">
                  {shipmentType}
                </Text>
              </Text>
            </Flex>

            {/* Weight comparison */}
            <Flex gap={3} mt={2}>
              {[
                { label: 'Actual', val: formatWeight(inputs.weightKg) },
                { label: 'Volumetric', val: formatWeight(volumetricWeight),
                  hint: `L×B×H ÷ ${configVersion.volumetricDivisor}` },
                { label: 'Billable', val: formatWeight(billableWeight), highlight: true },
              ].map(({ label, val, hint, highlight }) => (
                <Box key={label} flex={1} p={2} bg={highlight ? 'brand.muted' : 'bg.elevated'}
                  borderRadius="md" border="1px solid"
                  borderColor={highlight ? 'brand.default' : 'border.muted'}>
                  <Text fontSize="2xs" color={highlight ? 'brand.emphasis' : 'text.muted'}
                    fontWeight={600} textTransform="uppercase" letterSpacing="0.06em">{label}</Text>
                  <Text fontSize="sm" fontWeight={700} color={highlight ? 'brand.default' : 'text.primary'}
                    fontFamily="mono" mt={0.5}>{val}</Text>
                  {hint && <Text fontSize="2xs" color="text.muted" mt={0.5}>{hint}</Text>}
                </Box>
              ))}
            </Flex>
          </Box>
        )}

        {/* Charges */}
        <Box>
          <Row label="Base charge"    value={formatCurrency(breakdown.base)} />
          <Row label="Weight charge"  value={formatCurrency(breakdown.weight)} />
          {breakdown.cod > 0 && <Row label="COD surcharge" value={formatCurrency(breakdown.cod)} />}
          <Row label="Fuel surcharge" value={formatCurrency(breakdown.fuel)} />
          <Row label="Tax"            value={formatCurrency(breakdown.tax)} />
          {breakdown.discount > 0 && (
            <Row label="Discount" value={`-${formatCurrency(breakdown.discount)}`} />
          )}
        </Box>

        <Separator my={3} borderColor="border.default" />

        <Row label="Total" value={formatCurrency(breakdown.total)} highlight />
      </Box>
    </Box>
  )
}

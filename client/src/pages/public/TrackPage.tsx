import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Box, Flex, Text, Input, Button, VStack } from '@chakra-ui/react'
import { motion } from 'framer-motion'
import { LuSearch, LuPackage } from 'react-icons/lu'
import { ordersApi } from '../../api/orders.api'
import { queryKeys } from '../../hooks/queryKeys'
import { TrackingTimeline } from '../../components/orders/TrackingTimeline'
import { StatusBadge } from '../../components/orders/StatusBadge'
import { ColorModeToggle } from '../../components/ui/ColorModeToggle'
import { LoadingSpinner } from '../../components/ui/LoadingSpinner'
import { formatCurrency } from '../../utils/formatCurrency'
import { formatDate } from '../../utils/formatDate'
import { useColorMode } from '../../providers/ColorModeProvider'
import { Link } from 'react-router-dom'

export default function TrackPage() {
  const [input, setInput] = useState('')
  const [trackingId, setTrackingId] = useState('')
  const { colorMode } = useColorMode()

  const { data: order, isLoading: orderLoading } = useQuery({
    queryKey: queryKeys.orders.detail(trackingId),
    queryFn: () => ordersApi.get(trackingId),
    enabled: !!trackingId,
  })

  const { data: events = [], isLoading: eventsLoading } = useQuery({
    queryKey: queryKeys.orders.tracking(trackingId),
    queryFn: () => ordersApi.tracking(trackingId),
    enabled: !!trackingId,
  })

  const handleSearch = () => {
    const val = input.trim()
    if (val) setTrackingId(val)
  }

  return (
    <Flex minH="100dvh" bg="bg.canvas" direction="column">
      {/* Top nav */}
      <Flex
        as="nav" h="var(--nav-height)" px={6} align="center" justify="space-between"
        borderBottom="1px solid" borderColor="border.muted"
        backdropFilter="blur(16px)"
        bg={colorMode === 'dark' ? 'rgba(9,9,11,0.85)' : 'rgba(255,255,255,0.85)'}
        position="sticky" top={0} zIndex="var(--z-sticky)"
      >
        <Link to="/">
          <Flex align="center" gap={2}>
            <Box w={7} h={7} borderRadius="md" bg="brand.default"
              display="flex" alignItems="center" justifyContent="center">
              <LuPackage size={13} color="white" />
            </Box>
            <Text fontWeight={700} fontSize="sm" color="text.primary" letterSpacing="-0.02em">
              Delivery<Text as="span" color="brand.default">Tracker</Text>
            </Text>
          </Flex>
        </Link>
        <Flex gap={2} align="center">
          <ColorModeToggle />
          <Link to="/auth/login">
            <Box px={3} py={1.5} borderRadius="md" border="1px solid" borderColor="border.emphasis"
              fontSize="sm" fontWeight={500} color="text.primary" cursor="pointer"
              transition="all 160ms" _hover={{ bg: 'bg.elevated' }}>
              Sign in
            </Box>
          </Link>
        </Flex>
      </Flex>

      <Flex flex={1} direction="column" align="center" px={6} py={16}>
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: [0.23, 1, 0.32, 1] }}
          style={{ width: '100%', maxWidth: '560px' }}
        >
          <Text fontSize={{ base: '3xl', md: '4xl' }} fontWeight={700}
            color="text.primary" letterSpacing="-0.03em" textAlign="center" mb={2}>
            Track your shipment
          </Text>
          <Text fontSize="md" color="text.secondary" textAlign="center" mb={10}>
            Enter your order ID or tracking number
          </Text>

          {/* Search bar */}
          <Flex gap={2}>
            <Input
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSearch()}
              placeholder="e.g. DT-2024-001 or order UUID"
              bg="bg.surface"
              border="1px solid"
              borderColor="border.default"
              borderRadius="md"
              fontSize="sm"
              _focus={{ borderColor: 'brand.default', boxShadow: '0 0 0 3px rgba(122,155,40,0.15)' }}
              _placeholder={{ color: 'text.disabled' }}
            />
            <motion.div whileTap={{ scale: 0.97 }} transition={{ duration: 0.1 }}>
              <Button
                onClick={handleSearch}
                bg="brand.default" color="white" borderRadius="md"
                fontWeight={600} fontSize="sm" flexShrink={0}
                _hover={{ bg: 'brand.emphasis' }}
                transition="background 160ms cubic-bezier(0.23,1,0.32,1)"
              >
                <LuSearch size={15} />
                Track
              </Button>
            </motion.div>
          </Flex>

          {/* Result */}
          {(orderLoading || eventsLoading) && <LoadingSpinner label="Fetching order..." />}

          {order && !orderLoading && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28, ease: [0.23, 1, 0.32, 1] }}
            >
              <Box mt={8} p={5} bg="bg.surface" border="1px solid" borderColor="border.default" borderRadius="xl">
                {/* Order header */}
                <Flex justify="space-between" align="flex-start" mb={4}>
                  <Box>
                    <Text fontSize="xs" color="text.muted" fontFamily="mono">{order.trackingNumber}</Text>
                    <Text fontSize="lg" fontWeight={700} color="text.primary" letterSpacing="-0.02em" mt={0.5}>
                      {order.orderType} Shipment
                    </Text>
                    <Text fontSize="xs" color="text.secondary" mt={0.5}>{formatDate(order.createdAt)}</Text>
                  </Box>
                  <StatusBadge status={order.status} size="md" />
                </Flex>

                <Flex gap={3} mb={5} flexWrap="wrap">
                  {[
                    { label: 'From Zone', value: order.pickupZoneId },
                    { label: 'To Zone', value: order.dropZoneId },
                    { label: 'Payment', value: order.paymentType },
                    { label: 'Charge', value: formatCurrency(order.pricingSnapshot.breakdown.total) },
                  ].map(({ label, value }) => (
                    <Box key={label} flex="1" minW="120px" p={2.5} bg="bg.elevated"
                      borderRadius="md" border="1px solid" borderColor="border.muted">
                      <Text fontSize="2xs" color="text.muted" fontWeight={600}
                        textTransform="uppercase" letterSpacing="0.06em">{label}</Text>
                      <Text fontSize="sm" fontWeight={600} color="text.primary" mt={0.5}>{value}</Text>
                    </Box>
                  ))}
                </Flex>

                {/* Timeline */}
                <Box pt={4} borderTop="1px solid" borderColor="border.muted">
                  <Text fontSize="sm" fontWeight={600} color="text.primary" mb={4}>Tracking history</Text>
                  <TrackingTimeline events={events} />
                </Box>
              </Box>
            </motion.div>
          )}
        </motion.div>
      </Flex>
    </Flex>
  )
}

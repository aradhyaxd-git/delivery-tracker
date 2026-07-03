import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Box, Flex, Text, HStack, Input, Button } from '@chakra-ui/react'
import { motion } from 'framer-motion'
import {
  LuPackage, LuSearch, LuArrowRight,
  LuTruck, LuZap, LuShield,
} from 'react-icons/lu'
import { ColorModeToggle } from '../../components/ui/ColorModeToggle'
import { useColorMode } from '../../providers/ColorModeProvider'
import { staggerContainer, fadeInUp } from '../../utils/motion'

/* ── Navbar ─────────────────────────────────────────────────────────────── */
function LandingNav() {
  const { colorMode } = useColorMode()
  return (
    <Flex
      as="nav"
      h="var(--nav-height)"
      px={{ base: 5, md: 10 }}
      align="center"
      justify="space-between"
      position="sticky"
      top={0}
      zIndex="var(--z-sticky)"
      borderBottom="1px solid"
      borderColor="border.muted"
      backdropFilter="blur(16px)"
      bg={
        colorMode === 'dark'
          ? 'rgba(9,9,11,0.85)'
          : 'rgba(255,255,255,0.85)'
      }
      transition="background 220ms cubic-bezier(0.23,1,0.32,1)"
    >
      <HStack gap={2.5}>
        <Box
          w={8} h={8} borderRadius="md" bg="brand.default"
          display="flex" alignItems="center" justifyContent="center"
          flexShrink={0}
        >
          <LuPackage size={15} color="white" />
        </Box>
        <Text
          fontWeight={700} fontSize="md" color="text.primary"
          letterSpacing="-0.02em"
        >
          Delivery<Text as="span" color="brand.default">Tracker</Text>
        </Text>
      </HStack>

      <HStack gap={2}>
        <Link to="/track">
          <Box
            px={3} py={1.5} borderRadius="md" fontSize="sm"
            fontWeight={500} color="text.secondary" cursor="pointer"
            transition="all 160ms cubic-bezier(0.23,1,0.32,1)"
            _hover={{ bg: 'bg.elevated', color: 'text.primary' }}
          >
            Track order
          </Box>
        </Link>
        <ColorModeToggle size="sm" />
        <Link to="/auth/login">
          <motion.div whileTap={{ scale: 0.96 }} transition={{ duration: 0.1 }}>
            <Box
              px={3} py={1.5} borderRadius="md" fontSize="sm"
              fontWeight={600} color="white" bg="brand.default"
              cursor="pointer"
              transition="background 160ms cubic-bezier(0.23,1,0.32,1)"
              _hover={{ bg: 'brand.emphasis' }}
            >
              Sign in
            </Box>
          </motion.div>
        </Link>
      </HStack>
    </Flex>
  )
}

/* ── Feature card ────────────────────────────────────────────────────────── */
interface FeatureProps {
  icon: React.ReactNode
  title: string
  body: string
}

function FeatureCard({ icon, title, body }: FeatureProps) {
  return (
    <motion.div variants={fadeInUp}>
      <Box
        p={5} h="full"
        bg="bg.surface"
        border="1px solid" borderColor="border.default"
        borderRadius="xl"
        transition="all 200ms cubic-bezier(0.23,1,0.32,1)"
        _hover={{
          bg: 'bg.elevated',
          borderColor: 'border.emphasis',
          transform: 'translateY(-2px)',
          boxShadow: 'md',
        }}
      >
        <Box
          w={9} h={9} borderRadius="lg"
          bg="brand.muted" color="brand.default"
          display="flex" alignItems="center" justifyContent="center"
          mb={3}
        >
          {icon}
        </Box>
        <Text
          fontSize="sm" fontWeight={700} color="text.primary"
          letterSpacing="-0.01em" mb={1.5}
        >
          {title}
        </Text>
        <Text fontSize="sm" color="text.secondary" lineHeight={1.65}>
          {body}
        </Text>
      </Box>
    </motion.div>
  )
}

/* ── Stat block ──────────────────────────────────────────────────────────── */
function Stat({ value, label }: { value: string; label: string }) {
  return (
    <Box textAlign="center">
      <Text
        fontSize={{ base: '3xl', md: '4xl' }} fontWeight={800}
        color="brand.default" letterSpacing="-0.04em"
      >
        {value}
      </Text>
      <Text fontSize="sm" color="text.secondary" mt={0.5}>{label}</Text>
    </Box>
  )
}

/* ── Page ────────────────────────────────────────────────────────────────── */
export default function LandingPage() {
  const navigate = useNavigate()
  const [trackInput, setTrackInput] = useState('')

  const features: FeatureProps[] = [
    {
      icon: <LuZap size={17} />,
      title: 'Auto-calculated pricing',
      body: 'Zone detection, volumetric vs actual weight comparison, COD surcharge, and fuel levy — all computed instantly on order creation.',
    },
    {
      icon: <LuTruck size={17} />,
      title: 'Intelligent agent assignment',
      body: 'Agents are matched by pickup zone and availability. Manual override and auto-reassignment available for admins.',
    },
    {
      icon: <LuShield size={17} />,
      title: 'Full status FSM',
      body: 'Every order moves through a strict lifecycle: Created → Assigned → Picked Up → In Transit → Out for Delivery → Delivered.',
    },
    {
      icon: <LuPackage size={17} />,
      title: 'B2B & B2C support',
      body: 'Separate intra-zone and inter-zone rate cards for each order type. GST invoice generated automatically on delivery.',
    },
  ]

  return (
    <Flex direction="column" minH="100dvh" bg="bg.canvas">
      <LandingNav />

      {/* ── Hero ──────────────────────────────────────────────────────── */}
      <Flex
        direction="column" align="center" justify="center"
        px={6} py={{ base: 20, md: 28 }}
        textAlign="center"
        position="relative"
        overflow="hidden"
      >
        {/* Subtle grid bg */}
        <Box
          position="absolute" inset={0} opacity={0.025}
          backgroundImage="radial-gradient(circle, var(--colors-brand-default) 1px, transparent 1px)"
          backgroundSize="28px 28px"
          pointerEvents="none"
        />

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
          style={{ position: 'relative', maxWidth: '700px' }}
        >
          {/* Badge */}
          <Box
            display="inline-block"
            px={3} py={1} mb={5}
            borderRadius="full"
            bg="brand.muted"
            border="1px solid" borderColor="brand.default"
          >
            <Text
              fontSize="xs" fontWeight={700} color="brand.emphasis"
              letterSpacing="0.08em" textTransform="uppercase"
            >
              Logistics operations platform
            </Text>
          </Box>

          <Text
            as="h1"
            fontSize={{ base: '3xl', sm: '4xl', md: '5xl' }}
            fontWeight={800}
            color="text.primary"
            letterSpacing="-0.04em"
            lineHeight={1.1}
            mb={5}
          >
            Delivery management,
            <Text as="span" color="brand.default"> precisely engineered</Text>
          </Text>

          <Text
            fontSize={{ base: 'md', md: 'lg' }}
            color="text.secondary"
            maxW="52ch"
            mx="auto"
            lineHeight={1.7}
            mb={10}
          >
            Auto-calculated pricing, zone-aware agent assignment, and end-to-end
            order tracking for B2B and B2C shipments.
          </Text>

          {/* Quick track bar */}
          <Flex
            gap={2} maxW="480px" mx="auto" mb={6}
            bg="bg.surface"
            border="1px solid" borderColor="border.emphasis"
            borderRadius="xl"
            p={1.5}
            boxShadow="lg"
          >
            <Flex align="center" gap={2} flex={1} px={2}>
              <Box color="text.muted" flexShrink={0}>
                <LuSearch size={15} />
              </Box>
              <Input
                value={trackInput}
                onChange={e => setTrackInput(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter' && trackInput.trim()) {
                    navigate(`/track?id=${trackInput.trim()}`)
                  }
                }}
                placeholder="Track by order ID or tracking number"
                border="none"
                fontSize="sm"
                bg="transparent"
                _focus={{ outline: 'none', boxShadow: 'none' }}
                _placeholder={{ color: 'text.disabled' }}
              />
            </Flex>
            <motion.div whileTap={{ scale: 0.97 }} transition={{ duration: 0.1 }}>
              <Button
                bg="brand.default" color="white"
                borderRadius="lg"
                fontWeight={600} fontSize="sm"
                flexShrink={0}
                onClick={() => {
                  const val = trackInput.trim()
                  if (val) navigate(`/track?id=${val}`)
                  else navigate('/track')
                }}
                _hover={{ bg: 'brand.emphasis' }}
                transition="background 160ms cubic-bezier(0.23,1,0.32,1)"
              >
                Track
              </Button>
            </motion.div>
          </Flex>

          <HStack gap={4} justify="center">
            <Link to="/auth/register">
              <Text
                fontSize="sm" color="brand.default" fontWeight={600}
                cursor="pointer"
                _hover={{ textDecoration: 'underline' }}
              >
                Create account <LuArrowRight style={{ display: 'inline', verticalAlign: 'middle' }} size={13} />
              </Text>
            </Link>
            <Link to="/auth/login">
              <Text
                fontSize="sm" color="text.secondary"
                cursor="pointer"
                _hover={{ color: 'text.primary' }}
              >
                Sign in
              </Text>
            </Link>
          </HStack>
        </motion.div>
      </Flex>

      {/* ── Stats strip ─────────────────────────────────────────────── */}
      <Box
        borderTop="1px solid" borderBottom="1px solid"
        borderColor="border.muted"
        bg="bg.surface"
        py={10} px={6}
      >
        <motion.div
          variants={staggerContainer}
          initial="initial"
          whileInView="animate"
          viewport={{ once: true, amount: 0.4 }}
        >
          <Flex
            justify="center" gap={{ base: 8, md: 16 }}
            flexWrap="wrap"
          >
            <Stat value="99.2%" label="On-time delivery rate" />
            <Stat value="< 2s"  label="Pricing computation" />
            <Stat value="3 roles" label="Customer · Agent · Admin" />
            <Stat value="FSM"   label="Strict order lifecycle" />
          </Flex>
        </motion.div>
      </Box>

      {/* ── Features ────────────────────────────────────────────────── */}
      <Box
        px={{ base: 5, md: 10 }}
        py={16}
        maxW="1100px"
        mx="auto"
        w="full"
      >
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.3, ease: [0.23, 1, 0.32, 1] }}
        >
          <Text
            fontSize="xs" fontWeight={700} color="brand.emphasis"
            textTransform="uppercase" letterSpacing="0.1em"
            textAlign="center" mb={3}
          >
            Platform capabilities
          </Text>
          <Text
            fontSize={{ base: '2xl', md: '3xl' }} fontWeight={700}
            color="text.primary" letterSpacing="-0.03em"
            textAlign="center" mb={10}
          >
            Everything logistics needs
          </Text>
        </motion.div>

        <motion.div
          variants={staggerContainer}
          initial="initial"
          whileInView="animate"
          viewport={{ once: true, amount: 0.2 }}
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
            gap: '16px',
          }}
        >
          {features.map(f => (
            <FeatureCard key={f.title} {...f} />
          ))}
        </motion.div>
      </Box>

      {/* ── CTA ─────────────────────────────────────────────────────── */}
      <Box
        mx={{ base: 5, md: 10 }}
        mb={16}
        p={{ base: 8, md: 12 }}
        bg="brand.muted"
        border="1px solid" borderColor="brand.default"
        borderRadius="2xl"
        textAlign="center"
      >
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.3, ease: [0.23, 1, 0.32, 1] }}
        >
          <Text
            fontSize={{ base: '2xl', md: '3xl' }} fontWeight={700}
            color="brand.emphasis" letterSpacing="-0.03em" mb={3}
          >
            Ready to start shipping?
          </Text>
          <Text fontSize="md" color="brand.emphasis" opacity={0.75} mb={7} maxW="42ch" mx="auto">
            Create a customer account in seconds, place your first order, and track it in real time.
          </Text>
          <HStack gap={3} justify="center">
            <Link to="/auth/register">
              <motion.div whileTap={{ scale: 0.97 }} transition={{ duration: 0.1 }}>
                <Box
                  px={5} py={2.5} borderRadius="lg" fontWeight={700}
                  fontSize="sm" bg="brand.default" color="white"
                  cursor="pointer"
                  transition="background 160ms cubic-bezier(0.23,1,0.32,1)"
                  _hover={{ bg: 'brand.emphasis' }}
                >
                  Get started
                </Box>
              </motion.div>
            </Link>
            <Link to="/track">
              <Box
                px={5} py={2.5} borderRadius="lg" fontWeight={600}
                fontSize="sm" color="brand.emphasis"
                border="1px solid" borderColor="brand.default"
                cursor="pointer"
                transition="all 160ms cubic-bezier(0.23,1,0.32,1)"
                _hover={{ bg: 'rgba(122,155,40,0.08)' }}
              >
                Track a shipment
              </Box>
            </Link>
          </HStack>
        </motion.div>
      </Box>

      {/* Footer */}
      <Box
        borderTop="1px solid" borderColor="border.muted"
        py={6} px={8} mt="auto"
      >
        <Flex justify="space-between" align="center" flexWrap="wrap" gap={3}>
          <HStack gap={2}>
            <Box
              w={6} h={6} borderRadius="md" bg="brand.default"
              display="flex" alignItems="center" justifyContent="center"
            >
              <LuPackage size={12} color="white" />
            </Box>
            <Text fontSize="sm" fontWeight={600} color="text.secondary">
              DeliveryTracker
            </Text>
          </HStack>
          <Text fontSize="xs" color="text.muted">
            Precision logistics platform
          </Text>
        </Flex>
      </Box>
    </Flex>
  )
}

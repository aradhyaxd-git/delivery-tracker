import { Box, Flex, Text, HStack, IconButton, Badge, Tooltip } from '@chakra-ui/react'
import { NavLink, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  LuPackage, LuLayoutDashboard, LuShield, LuTruck,
  LuLogOut, LuUser, LuMap, LuCreditCard, LuSettings,
  LuWebhook, LuFileText, LuUsers,
} from 'react-icons/lu'
import { ColorModeToggle } from '../ui/ColorModeToggle'
import { useAuth } from '../../hooks/useAuth'
import { useColorMode } from '../../providers/ColorModeProvider'

interface NavItem {
  to: string
  label: string
  icon: React.ReactNode
  badge?: string
}

const customerLinks: NavItem[] = [
  { to: '/dashboard',    label: 'Dashboard',   icon: <LuLayoutDashboard size={16} /> },
  { to: '/orders/new',   label: 'New Order',   icon: <LuPackage size={16} /> },
]

const agentLinks: NavItem[] = [
  { to: '/agent/dashboard', label: 'Dashboard', icon: <LuLayoutDashboard size={16} /> },
  { to: '/agent/orders',   label: 'My Orders',  icon: <LuTruck size={16} /> },
]

const adminLinks: NavItem[] = [
  { to: '/admin/dashboard',  label: 'Dashboard',   icon: <LuLayoutDashboard size={16} /> },
  { to: '/admin/orders',     label: 'Orders',       icon: <LuPackage size={16} /> },
  { to: '/admin/agents',     label: 'Agents',       icon: <LuUsers size={16} /> },
  { to: '/admin/zones',      label: 'Zones',        icon: <LuMap size={16} /> },
  { to: '/admin/rate-cards', label: 'Rate Cards',   icon: <LuCreditCard size={16} /> },
  { to: '/admin/invoices',   label: 'Invoices',     icon: <LuFileText size={16} /> },
  { to: '/admin/config',     label: 'System',       icon: <LuSettings size={16} /> },
  { to: '/admin/webhooks',   label: 'Webhooks',     icon: <LuWebhook size={16} /> },
]

function NavItem({ item }: { item: NavItem }) {
  return (
    <NavLink to={item.to} end={item.to.split('/').length <= 2}>
      {({ isActive }) => (
        <motion.div whileTap={{ scale: 0.97 }} transition={{ duration: 0.1 }}>
          <HStack
            gap={2.5}
            px={3}
            py={2}
            borderRadius="md"
            fontSize="sm"
            fontWeight={isActive ? 600 : 400}
            color={isActive ? 'sidebar.item.activeFg' : 'text.secondary'}
            bg={isActive ? 'sidebar.item.active' : 'transparent'}
            cursor="pointer"
            userSelect="none"
            transition="all 160ms cubic-bezier(0.23,1,0.32,1)"
            _hover={{
              bg: isActive ? 'sidebar.item.active' : 'sidebar.item.hover',
              color: isActive ? 'sidebar.item.activeFg' : 'text.primary',
            }}
          >
            <Box opacity={isActive ? 1 : 0.7} flexShrink={0}>{item.icon}</Box>
            <Text as="span">{item.label}</Text>
            {item.badge && (
              <Badge ml="auto" colorScheme="orange" size="sm" borderRadius="full" px={2}>
                {item.badge}
              </Badge>
            )}
          </HStack>
        </motion.div>
      )}
    </NavLink>
  )
}

interface SidebarProps {
  onClose?: () => void
}

export function Sidebar({ onClose }: SidebarProps) {
  const { user, logout, isAdmin, isAgent, isCustomer } = useAuth()
  const { colorMode } = useColorMode()
  const navigate = useNavigate()

  const links = isAdmin ? adminLinks : isAgent ? agentLinks : customerLinks

  const handleLogout = async () => {
    await logout()
    navigate('/auth/login')
  }

  return (
    <Flex
      direction="column"
      h="100%"
      bg="sidebar.bg"
      borderRight="1px solid"
      borderColor="sidebar.border"
      py={4}
      gap={1}
    >
      {/* Logo */}
      <HStack px={4} mb={4} gap={2.5}>
        <Box
          w={8} h={8} borderRadius="md" bg="brand.default"
          display="flex" alignItems="center" justifyContent="center" flexShrink={0}
        >
          <LuPackage size={14} color="white" />
        </Box>
        <Text fontWeight={700} fontSize="md" color="text.primary" letterSpacing="-0.02em">
          Delivery<Text as="span" color="brand.default">Tracker</Text>
        </Text>
      </HStack>

      {/* Role badge */}
      {user && (
        <Box px={4} mb={2}>
          <Badge
            colorScheme={isAdmin ? 'red' : isAgent ? 'blue' : 'green'}
            borderRadius="full" px={2} py={0.5} fontSize="2xs" fontWeight={600}
            textTransform="uppercase" letterSpacing="0.08em"
          >
            {user.role}
          </Badge>
        </Box>
      )}

      {/* Nav links */}
      <Box px={2} flex={1} overflowY="auto">
        <Flex direction="column" gap={0.5}>
          {links.map((item) => (
            <Box key={item.to} onClick={onClose}>
              <NavItem item={item} />
            </Box>
          ))}
        </Flex>
      </Box>

      {/* Bottom: user + theme + logout */}
      <Box px={2} pt={2} borderTop="1px solid" borderColor="border.muted" mt={2}>
        <HStack px={2} py={2} gap={2} justify="space-between">
          <HStack gap={2} minW={0}>
            <Box
              w={7} h={7} borderRadius="full" bg="brand.muted"
              display="flex" alignItems="center" justifyContent="center" flexShrink={0}
            >
              <LuUser size={13} color={colorMode === 'dark' ? '#9ab83e' : '#5e7a1b'} />
            </Box>
            <Box minW={0}>
              <Text fontSize="xs" fontWeight={600} color="text.primary" noOfLines={1}>{user?.name}</Text>
              <Text fontSize="2xs" color="text.muted" noOfLines={1}>{user?.email}</Text>
            </Box>
          </HStack>
          <HStack gap={1}>
            <ColorModeToggle size="sm" />
            <Tooltip label="Sign out" placement="top">
              <IconButton
                aria-label="Sign out"
                variant="ghost"
                size="sm"
                borderRadius="md"
                color="text.muted"
                onClick={handleLogout}
                _hover={{ color: 'danger.default', bg: 'danger.muted' }}
                css={{ transition: 'all 160ms cubic-bezier(0.23,1,0.32,1)' }}
              >
                <LuLogOut size={14} />
              </IconButton>
            </Tooltip>
          </HStack>
        </HStack>
      </Box>
    </Flex>
  )
}

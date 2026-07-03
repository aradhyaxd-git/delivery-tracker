import { Box, Flex } from '@chakra-ui/react'
import { Sidebar } from './Sidebar'
import { MobileNavbar } from './MobileDrawer'

interface AppShellProps {
  children: React.ReactNode
}

export function AppShell({ children }: AppShellProps) {
  return (
    <Flex minH="100dvh" bg="bg.canvas">
      {/* Desktop sidebar */}
      <Box
        display={{ base: 'none', lg: 'flex' }}
        flexDirection="column"
        w="var(--sidebar-width)"
        flexShrink={0}
        position="sticky"
        top={0}
        h="100dvh"
        overflowY="auto"
      >
        <Sidebar />
      </Box>

      {/* Main content area */}
      <Flex direction="column" flex={1} minW={0} overflowX="hidden">
        {/* Mobile nav */}
        <MobileNavbar />

        {/* Page content */}
        <Box flex={1}>
          {children}
        </Box>
      </Flex>
    </Flex>
  )
}

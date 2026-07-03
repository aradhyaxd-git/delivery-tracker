import { Box, Flex, HStack, Text, IconButton } from '@chakra-ui/react'
import { LuMenu, LuPackage, LuX } from 'react-icons/lu'
import { motion, AnimatePresence } from 'framer-motion'
import { useState } from 'react'
import { useColorMode } from '../../providers/ColorModeProvider'
import { ColorModeToggle } from '../ui/ColorModeToggle'
import { Sidebar } from './Sidebar'

export function MobileNavbar() {
  const [open, setOpen] = useState(false)
  const { colorMode } = useColorMode()

  return (
    <>
      {/* Mobile top bar */}
      <Flex
        as="nav"
        display={{ base: 'flex', lg: 'none' }}
        h="var(--nav-height)"
        px={4}
        align="center"
        justify="space-between"
        position="sticky"
        top={0}
        zIndex="var(--z-sticky)"
        borderBottom="1px solid"
        borderColor="border.muted"
        backdropFilter="blur(16px)"
        bg={colorMode === 'dark' ? 'rgba(9,9,11,0.85)' : 'rgba(255,255,255,0.85)'}
        transition="background 220ms cubic-bezier(0.23,1,0.32,1)"
      >
        <HStack gap={2}>
          <Box
            w={7} h={7} borderRadius="md" bg="brand.default"
            display="flex" alignItems="center" justifyContent="center"
          >
            <LuPackage size={13} color="white" />
          </Box>
          <Text fontWeight={700} fontSize="sm" color="text.primary" letterSpacing="-0.02em">
            Delivery<Text as="span" color="brand.default">Tracker</Text>
          </Text>
        </HStack>
        <HStack gap={1}>
          <ColorModeToggle size="sm" />
          <motion.div whileTap={{ scale: 0.93 }} transition={{ duration: 0.1 }}>
            <IconButton
              aria-label={open ? 'Close menu' : 'Open menu'}
              variant="ghost"
              size="sm"
              borderRadius="md"
              color="text.secondary"
              onClick={() => setOpen((v) => !v)}
              _hover={{ bg: 'bg.elevated', color: 'text.primary' }}
            >
              {open ? <LuX size={18} /> : <LuMenu size={18} />}
            </IconButton>
          </motion.div>
        </HStack>
      </Flex>

      {/* Slide-in drawer */}
      <AnimatePresence>
        {open && (
          <>
            {/* Backdrop */}
            <motion.div
              key="backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setOpen(false)}
              style={{
                position: 'fixed', inset: 0,
                background: 'rgba(0,0,0,0.5)',
                zIndex: 'calc(var(--z-modal-backdrop))',
                backdropFilter: 'blur(4px)',
              }}
            />
            {/* Drawer panel */}
            <motion.div
              key="drawer"
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.28, ease: [0.32, 0.72, 0, 1] }}
              style={{
                position: 'fixed',
                top: 0, left: 0, bottom: 0,
                width: 'var(--sidebar-width-mobile)',
                zIndex: 'calc(var(--z-modal))',
              }}
            >
              <Sidebar onClose={() => setOpen(false)} />
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  )
}

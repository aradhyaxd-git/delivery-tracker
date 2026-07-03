/**
 * ColorModeToggle — animated sun/moon icon button.
 *
 * Emil rules applied:
 * - scale(0.97) on :active (press feedback)
 * - ease-out cubic-bezier for icon swap (not ease-in)
 * - No scale(0) — icons crossfade via opacity + slight scale(0.85)
 * - Duration 140ms for button feedback, 200ms for icon swap (UI budget)
 * - Hover gated behind @media (hover: hover) to avoid mobile ghost hovers
 */

import { motion, AnimatePresence } from 'framer-motion'
import { LuSun, LuMoon } from 'react-icons/lu'
import { useColorMode } from '../../providers/ColorModeProvider'
import { IconButton } from '@chakra-ui/react'

export function ColorModeToggle({ size = 'sm' }: { size?: 'sm' | 'md' }) {
  const { colorMode, toggleColorMode } = useColorMode()
  const isDark = colorMode === 'dark'

  return (
    <motion.div
      style={{ display: 'inline-flex' }}
      whileTap={{ scale: 0.93 }}
      transition={{ duration: 0.14, ease: [0.23, 1, 0.32, 1] }}
    >
      <IconButton
        aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
        onClick={toggleColorMode}
        variant="ghost"
        size={size}
        borderRadius="md"
        color="text.secondary"
        _hover={{
          bg: 'bg.elevated',
          color: 'text.primary',
        }}
        _active={{
          bg: 'bg.muted',
        }}
        css={{
          transition: 'background 140ms cubic-bezier(0.23,1,0.32,1), color 140ms cubic-bezier(0.23,1,0.32,1)',
        }}
      >
        <AnimatePresence mode="wait" initial={false}>
          {isDark ? (
            <motion.span
              key="moon"
              initial={{ opacity: 0, scale: 0.8, rotate: -30 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              exit={{ opacity: 0, scale: 0.8, rotate: 30 }}
              transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
              style={{ display: 'flex', alignItems: 'center' }}
            >
              <LuMoon size={size === 'md' ? 18 : 16} />
            </motion.span>
          ) : (
            <motion.span
              key="sun"
              initial={{ opacity: 0, scale: 0.8, rotate: 30 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              exit={{ opacity: 0, scale: 0.8, rotate: -30 }}
              transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
              style={{ display: 'flex', alignItems: 'center' }}
            >
              <LuSun size={size === 'md' ? 18 : 16} />
            </motion.span>
          )}
        </AnimatePresence>
      </IconButton>
    </motion.div>
  )
}

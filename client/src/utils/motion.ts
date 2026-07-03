/**
 * Framer Motion presets — Emil Kowalski rules applied:
 * - No scale(0) — always start from 0.95+
 * - ease-out cubic-bezier for entrances (starts fast, feels responsive)
 * - Sub-300ms durations for UI elements
 * - Spring physics for drag/alive elements
 * - Stagger 55ms between list children (not 30ms — these are cards, not pills)
 */

// Strong ease-out (Emil's preferred UI easing)
export const EASE_UI    = [0.23, 1, 0.32, 1] as const
export const EASE_MOVE  = [0.77, 0, 0.175, 1] as const
export const EASE_DRAWER = [0.32, 0.72, 0, 1] as const

// Page-level transition (routes)
export const pageVariants = {
  initial:  { opacity: 0, y: 14 },
  animate:  { opacity: 1, y: 0 },
  exit:     { opacity: 0, y: -8 },
}
export const pageTransition = {
  duration: 0.22,
  ease: EASE_UI,
}

// Card / list item entrance
export const fadeInUp = {
  initial:  { opacity: 0, y: 16 },
  animate:  { opacity: 1, y: 0 },
  exit:     { opacity: 0, y: -8 },
}
export const fadeInUpTransition = (delay = 0) => ({
  duration: 0.28,
  delay,
  ease: EASE_UI,
})

// Stagger container
export const staggerContainer = {
  animate: { transition: { staggerChildren: 0.055 } },
}

// Scale-in for modals/popovers (never from scale 0)
export const scaleIn = {
  initial:  { opacity: 0, scale: 0.95 },
  animate:  { opacity: 1, scale: 1 },
  exit:     { opacity: 0, scale: 0.95 },
}
export const scaleInTransition = {
  duration: 0.18,
  ease: EASE_UI,
}

// Slide in from right (sidebar drawer)
export const slideInRight = {
  initial:  { x: '100%', opacity: 0 },
  animate:  { x: 0, opacity: 1 },
  exit:     { x: '100%', opacity: 0 },
}
export const slideInRightTransition = {
  duration: 0.28,
  ease: EASE_DRAWER,
}

// Slide in from left
export const slideInLeft = {
  initial:  { x: '-100%' },
  animate:  { x: 0 },
  exit:     { x: '-100%' },
}

// Press feedback (apply via whileTap)
export const pressEffect = {
  whileTap: { scale: 0.97 },
  transition: { duration: 0.1, ease: EASE_UI },
}

// Spring — for alive/drag elements
export const springTransition = {
  type: 'spring' as const,
  duration: 0.5,
  bounce: 0.15,
}

// Hover lift (cards) — gated behind media query in component CSS
export const hoverLift = {
  whileHover: { y: -2 },
  transition: { duration: 0.18, ease: EASE_UI },
}

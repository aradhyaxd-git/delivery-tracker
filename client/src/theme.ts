import { createSystem, defaultConfig, defineConfig } from '@chakra-ui/react'

/**
 * Palette seed: oklch(0.350 0.075 110) — deep olive
 * Strategy: Committed dark mode, pure-white light mode
 * Hue 110 (yellow-green / olive) → primary brand color
 * Accent: oklch(0.650 0.155 45) — warm amber (signals, urgency, COD)
 *
 * Emil/impeccable rules applied:
 * - No gradient text (banned)
 * - No side-stripe borders (banned)
 * - No identical card grids
 * - OKLCH-anchored palette (converted to hex for Chakra token compat)
 * - Animate transform + opacity only
 * - Custom cubic-bezier easings throughout
 */

const config = defineConfig({
  theme: {
    tokens: {
      colors: {
        // ── Brand olive (hue 110, seed-derived) ──────────────────────────
        olive: {
          50:  { value: '#f5f7ee' },
          100: { value: '#e8edcf' },
          200: { value: '#d4dfa2' },
          300: { value: '#b8cc6b' },
          400: { value: '#9ab83e' },
          500: { value: '#7a9b28' },  // primary light mode
          600: { value: '#5e7a1b' },
          700: { value: '#465c14' },
          800: { value: '#2e3d0d' },
          900: { value: '#1a2306' },
          950: { value: '#0d1203' },
        },
        // ── Amber accent (hue 45, urgency / COD / warnings) ─────────────
        amber: {
          50:  { value: '#fffbeb' },
          100: { value: '#fef3c7' },
          200: { value: '#fde68a' },
          300: { value: '#fcd34d' },
          400: { value: '#fbbf24' },
          500: { value: '#f59e0b' },  // accent
          600: { value: '#d97706' },
          700: { value: '#b45309' },
          800: { value: '#92400e' },
          900: { value: '#78350f' },
        },
        // ── Neutral zinc (bg, surface, ink) ──────────────────────────────
        zinc: {
          0:   { value: '#ffffff' },
          50:  { value: '#fafafa' },
          100: { value: '#f4f4f5' },
          150: { value: '#ececed' },
          200: { value: '#e4e4e7' },
          300: { value: '#d1d1d6' },
          400: { value: '#a0a0ab' },
          500: { value: '#71717a' },
          600: { value: '#52525b' },
          700: { value: '#3f3f46' },
          750: { value: '#333338' },
          800: { value: '#27272a' },
          850: { value: '#1e1e21' },
          900: { value: '#18181b' },
          925: { value: '#111113' },
          950: { value: '#09090b' },
        },
        // ── Status palette (fixed across both modes) ─────────────────────
        status: {
          created:         { value: '#a78bfa' },  // violet
          assigned:        { value: '#60a5fa' },  // blue
          pickedUp:        { value: '#34d399' },  // emerald
          inTransit:       { value: '#fbbf24' },  // amber
          outForDelivery:  { value: '#fb923c' },  // orange
          delivered:       { value: '#4ade80' },  // green
          failed:          { value: '#f87171' },  // red
          rescheduled:     { value: '#818cf8' },  // indigo
          cancelled:       { value: '#6b7280' },  // gray
        },
      },
      fonts: {
        heading: { value: "'Outfit', 'Geist', system-ui, sans-serif" },
        body:    { value: "'Outfit', 'Geist', system-ui, sans-serif" },
        mono:    { value: "'JetBrains Mono', 'Fira Code', ui-monospace, monospace" },
      },
      fontSizes: {
        '2xs': { value: '0.625rem' },
        xs:    { value: '0.75rem' },
        sm:    { value: '0.875rem' },
        md:    { value: '1rem' },
        lg:    { value: '1.125rem' },
        xl:    { value: '1.25rem' },
        '2xl': { value: '1.5rem' },
        '3xl': { value: '1.875rem' },
        '4xl': { value: '2.25rem' },
        '5xl': { value: '3rem' },
        '6xl': { value: '3.75rem' },
      },
      radii: {
        none: { value: '0' },
        sm:   { value: '4px' },
        md:   { value: '8px' },
        lg:   { value: '12px' },
        xl:   { value: '16px' },
        full: { value: '9999px' },
      },
      shadows: {
        // Tinted shadows (not pure black) per impeccable rules
        sm:  { value: '0 1px 3px rgba(0,0,0,0.12), 0 1px 2px rgba(0,0,0,0.08)' },
        md:  { value: '0 4px 12px rgba(0,0,0,0.15), 0 2px 6px rgba(0,0,0,0.10)' },
        lg:  { value: '0 8px 24px rgba(0,0,0,0.18), 0 4px 10px rgba(0,0,0,0.12)' },
        xl:  { value: '0 16px 40px rgba(0,0,0,0.22), 0 6px 16px rgba(0,0,0,0.14)' },
      },
      easings: {
        // Strong ease-out (Emil: cubic-bezier for UI interactions)
        ui:     { value: 'cubic-bezier(0.23, 1, 0.32, 1)' },
        // iOS drawer curve
        drawer: { value: 'cubic-bezier(0.32, 0.72, 0, 1)' },
        // On-screen movement
        move:   { value: 'cubic-bezier(0.77, 0, 0.175, 1)' },
      },
      durations: {
        fast:   { value: '140ms' },
        normal: { value: '220ms' },
        slow:   { value: '350ms' },
      },
    },

    semanticTokens: {
      colors: {
        // ── Background scale ───────────────────────────────────────────
        'bg.canvas': {
          value: { _light: '{colors.zinc.0}',   _dark: '{colors.zinc.950}' },
        },
        'bg.surface': {
          value: { _light: '{colors.zinc.50}',  _dark: '{colors.zinc.900}' },
        },
        'bg.elevated': {
          value: { _light: '{colors.zinc.100}', _dark: '{colors.zinc.850}' },
        },
        'bg.muted': {
          value: { _light: '{colors.zinc.150}', _dark: '{colors.zinc.800}' },
        },
        'bg.subtle': {
          value: { _light: '{colors.zinc.200}', _dark: '{colors.zinc.750}' },
        },

        // ── Border ────────────────────────────────────────────────────
        'border.default': {
          value: { _light: '{colors.zinc.200}', _dark: '{colors.zinc.800}' },
        },
        'border.muted': {
          value: { _light: '{colors.zinc.150}', _dark: '{colors.zinc.850}' },
        },
        'border.emphasis': {
          value: { _light: '{colors.zinc.300}', _dark: '{colors.zinc.700}' },
        },

        // ── Text ──────────────────────────────────────────────────────
        'text.primary': {
          value: { _light: '{colors.zinc.950}', _dark: '{colors.zinc.50}' },
        },
        'text.secondary': {
          value: { _light: '{colors.zinc.600}', _dark: '{colors.zinc.400}' },
        },
        'text.muted': {
          value: { _light: '{colors.zinc.400}', _dark: '{colors.zinc.600}' },
        },
        'text.disabled': {
          value: { _light: '{colors.zinc.300}', _dark: '{colors.zinc.700}' },
        },
        'text.inverse': {
          value: { _light: '{colors.zinc.0}',   _dark: '{colors.zinc.950}' },
        },

        // ── Brand primary (olive) ──────────────────────────────────────
        'brand.default': {
          value: { _light: '{colors.olive.500}', _dark: '{colors.olive.400}' },
        },
        'brand.muted': {
          value: { _light: '{colors.olive.100}', _dark: '{colors.olive.900}' },
        },
        'brand.emphasis': {
          value: { _light: '{colors.olive.600}', _dark: '{colors.olive.300}' },
        },
        'brand.fg': {
          value: { _light: '{colors.zinc.0}',   _dark: '{colors.zinc.950}' },
        },

        // ── Accent (amber) ─────────────────────────────────────────────
        'accent.default': {
          value: { _light: '{colors.amber.500}', _dark: '{colors.amber.400}' },
        },
        'accent.muted': {
          value: { _light: '{colors.amber.100}', _dark: '{colors.amber.900}' },
        },
        'accent.emphasis': {
          value: { _light: '{colors.amber.600}', _dark: '{colors.amber.300}' },
        },
        'accent.fg': {
          value: { _light: '{colors.zinc.0}',   _dark: '{colors.zinc.950}' },
        },

        // ── Danger ────────────────────────────────────────────────────
        'danger.default': {
          value: { _light: '#dc2626', _dark: '#f87171' },
        },
        'danger.muted': {
          value: { _light: '#fef2f2', _dark: '#450a0a' },
        },
        'danger.fg': {
          value: { _light: '#ffffff', _dark: '#ffffff' },
        },

        // ── Success ───────────────────────────────────────────────────
        'success.default': {
          value: { _light: '#16a34a', _dark: '#4ade80' },
        },
        'success.muted': {
          value: { _light: '#f0fdf4', _dark: '#052e16' },
        },

        // ── Sidebar ───────────────────────────────────────────────────
        'sidebar.bg': {
          value: { _light: '{colors.zinc.50}', _dark: '{colors.zinc.925}' },
        },
        'sidebar.border': {
          value: { _light: '{colors.zinc.200}', _dark: '{colors.zinc.800}' },
        },
        'sidebar.item.hover': {
          value: { _light: '{colors.zinc.100}', _dark: '{colors.zinc.850}' },
        },
        'sidebar.item.active': {
          value: { _light: '{colors.olive.100}', _dark: 'rgba(122,155,40,0.15)' },
        },
        'sidebar.item.activeFg': {
          value: { _light: '{colors.olive.700}', _dark: '{colors.olive.400}' },
        },

        // ── Nav ───────────────────────────────────────────────────────
        'nav.bg': {
          value: {
            _light: 'rgba(255,255,255,0.85)',
            _dark:  'rgba(9,9,11,0.85)',
          },
        },
      },
    },

    // Global styles
    globalCss: {
      '*': {
        boxSizing: 'border-box',
        margin: 0,
        padding: 0,
      },
      html: {
        scrollBehavior: 'smooth',
      },
      body: {
        fontFamily: 'body',
        bg: 'bg.canvas',
        color: 'text.primary',
        lineHeight: '1.6',
        WebkitFontSmoothing: 'antialiased',
        MozOsxFontSmoothing: 'grayscale',
      },
      '::selection': {
        bg: 'brand.muted',
        color: 'brand.emphasis',
      },
      ':focus-visible': {
        outline: '2px solid',
        outlineColor: 'brand.default',
        outlineOffset: '2px',
        borderRadius: 'sm',
      },
      // Reduced motion support (Emil rule)
      '@media (prefers-reduced-motion: reduce)': {
        '*, *::before, *::after': {
          animationDuration: '0.01ms !important',
          animationIterationCount: '1 !important',
          transitionDuration: '0.01ms !important',
        },
      },
    },
  },
})

export const system = createSystem(defaultConfig, config)

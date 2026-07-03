import { Box, Spinner, Text, Flex } from '@chakra-ui/react'

interface LoadingSpinnerProps {
  label?: string
  size?: 'sm' | 'md' | 'lg'
  fullPage?: boolean
}

export function LoadingSpinner({ label, size = 'md', fullPage = false }: LoadingSpinnerProps) {
  const content = (
    <Flex direction="column" align="center" gap={3}>
      <Spinner
        size={size}
        color="brand.default"
        borderWidth="2.5px"
        animationDuration="0.65s"
      />
      {label && <Text fontSize="sm" color="text.muted">{label}</Text>}
    </Flex>
  )

  if (fullPage) {
    return (
      <Box
        position="fixed" inset={0}
        display="flex" alignItems="center" justifyContent="center"
        bg="bg.canvas" zIndex="var(--z-modal-backdrop)"
      >
        {content}
      </Box>
    )
  }

  return (
    <Box py={12} display="flex" justifyContent="center">
      {content}
    </Box>
  )
}

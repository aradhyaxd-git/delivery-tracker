import { Box, Flex, Text } from '@chakra-ui/react'
import { motion } from 'framer-motion'

interface EmptyStateProps {
  icon?: React.ReactNode
  title: string
  description?: string
  action?: React.ReactNode
}

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: [0.23, 1, 0.32, 1] }}
    >
      <Flex
        direction="column"
        align="center"
        justify="center"
        gap={3}
        py={16}
        px={6}
        textAlign="center"
      >
        {icon && (
          <Box color="text.muted" mb={1} opacity={0.6}>
            {icon}
          </Box>
        )}
        <Text fontSize="md" fontWeight={600} color="text.primary">{title}</Text>
        {description && (
          <Text fontSize="sm" color="text.muted" maxW="42ch" lineHeight={1.65}>
            {description}
          </Text>
        )}
        {action && <Box mt={2}>{action}</Box>}
      </Flex>
    </motion.div>
  )
}

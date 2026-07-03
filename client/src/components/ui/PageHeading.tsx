import { Box, Text, Flex } from '@chakra-ui/react'
import { motion } from 'framer-motion'

interface PageHeadingProps {
  title: string
  subtitle?: string
  action?: React.ReactNode
  badge?: string
  badgeColor?: string
}

export function PageHeading({ title, subtitle, action, badge, badgeColor = 'brand' }: PageHeadingProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
    >
      <Flex align={{ base: 'flex-start', sm: 'center' }} justify="space-between"
        direction={{ base: 'column', sm: 'row' }} gap={3} mb={6}>
        <Box>
          {badge && (
            <Box
              display="inline-block"
              px={2.5} py={0.5}
              borderRadius="full"
              bg={`${badgeColor}.muted`}
              color={`${badgeColor}.emphasis`}
              fontSize="2xs"
              fontWeight={600}
              letterSpacing="0.08em"
              textTransform="uppercase"
              mb={2}
            >
              {badge}
            </Box>
          )}
          <Text
            as="h1"
            fontSize={{ base: '2xl', md: '3xl' }}
            fontWeight={700}
            color="text.primary"
            letterSpacing="-0.03em"
            lineHeight={1.2}
          >
            {title}
          </Text>
          {subtitle && (
            <Text mt={1} fontSize="sm" color="text.secondary" maxW="55ch" lineHeight={1.6}>
              {subtitle}
            </Text>
          )}
        </Box>
        {action && <Box flexShrink={0}>{action}</Box>}
      </Flex>
    </motion.div>
  )
}

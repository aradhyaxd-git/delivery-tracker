import { Box, Flex, Text } from '@chakra-ui/react'
import { motion } from 'framer-motion'
import { LuCircleDot, LuCircleCheck, LuCircleX } from 'react-icons/lu'
import { getStatusHex, getStatusLabel } from '../../utils/statusColor'
import { formatDateTime } from '../../utils/formatDate'
import type { TrackingEvent } from '../../types'
import type { OrderStatus } from '../../types'

interface TrackingTimelineProps {
  events: TrackingEvent[]
}

function EventIcon({ status }: { status: string }) {
  if (status === 'DELIVERED') return <LuCircleCheck size={16} />
  if (status === 'CANCELLED' || status === 'FAILED') return <LuCircleX size={16} />
  return <LuCircleDot size={16} />
}

export function TrackingTimeline({ events }: TrackingTimelineProps) {
  const sorted = [...events].sort(
    (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime(),
  )

  return (
    <Flex direction="column" gap={0} position="relative">
      {sorted.map((event, i) => {
        const isLast = i === sorted.length - 1
        const hex = getStatusHex(event.status as OrderStatus)

        return (
          <motion.div
            key={event.id}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.24, delay: i * 0.05, ease: [0.23, 1, 0.32, 1] }}
          >
            <Flex gap={3} position="relative">
              {/* Line connector */}
              {!isLast && (
                <Box
                  position="absolute"
                  left="7px"
                  top="20px"
                  bottom={0}
                  width="2px"
                  bg="border.default"
                  zIndex={0}
                />
              )}

              {/* Status dot */}
              <Box
                flexShrink={0}
                w={4}
                h={4}
                mt={0.5}
                borderRadius="full"
                bg={hex}
                display="flex"
                alignItems="center"
                justifyContent="center"
                color="white"
                zIndex={1}
                boxShadow={`0 0 0 3px ${hex}25`}
              >
                <Box fontSize="8px"><EventIcon status={event.status} /></Box>
              </Box>

              {/* Content */}
              <Box pb={isLast ? 0 : 5} flex={1}>
                <Text fontSize="sm" fontWeight={600} color="text.primary" lineHeight={1.4}>
                  {getStatusLabel(event.status as OrderStatus)}
                </Text>
                <Text fontSize="xs" color="text.muted" mt={0.5}>
                  {formatDateTime(event.timestamp)}
                </Text>
                {event.remarks && (
                  <Box
                    mt={1.5}
                    px={2.5}
                    py={1.5}
                    bg="bg.elevated"
                    borderRadius="md"
                    border="1px solid"
                    borderColor="border.muted"
                  >
                    <Text fontSize="xs" color="text.secondary" fontStyle="italic">
                      "{event.remarks}"
                    </Text>
                  </Box>
                )}
              </Box>
            </Flex>
          </motion.div>
        )
      })}
    </Flex>
  )
}

import React from 'react'
import { Box, Button, Text, Flex } from '@chakra-ui/react'
import { LuAlertTriangle } from 'react-icons/lu'

interface State { hasError: boolean; message?: string }

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode; fallback?: React.ReactNode },
  State
> {
  state: State = { hasError: false }

  static getDerivedStateFromError(err: Error): State {
    return { hasError: true, message: err.message }
  }

  render() {
    if (!this.state.hasError) return this.props.children
    if (this.props.fallback) return this.props.fallback

    return (
      <Flex direction="column" align="center" gap={3} py={16} px={6} textAlign="center">
        <Box color="danger.default"><LuAlertTriangle size={32} /></Box>
        <Text fontSize="md" fontWeight={600} color="text.primary">Something went wrong</Text>
        <Text fontSize="sm" color="text.muted" maxW="40ch">{this.state.message}</Text>
        <Button
          size="sm"
          variant="outline"
          borderRadius="md"
          onClick={() => this.setState({ hasError: false })}
        >
          Try again
        </Button>
      </Flex>
    )
  }
}

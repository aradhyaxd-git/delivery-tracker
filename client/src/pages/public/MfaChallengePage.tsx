import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { Box, Flex, Text, Input, Button, VStack, HStack, PinInput } from '@chakra-ui/react'
import { motion } from 'framer-motion'
import { LuShield } from 'react-icons/lu'
import { authApi } from '../../api/auth.api'
import { useAuthStore } from '../../store/auth.store'

export default function MfaChallengePage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { setTokens, setUser } = useAuthStore()
  const challengeToken = (location.state as { challengeToken?: string })?.challengeToken ?? ''

  const [code, setCode] = useState('')
  const [backupCode, setBackupCode] = useState('')
  const [mode, setMode] = useState<'code' | 'backup'>('code')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const submit = async () => {
    if (!challengeToken) { setError('Challenge token missing. Please sign in again.'); return }
    setLoading(true); setError('')
    try {
      let result
      if (mode === 'code') {
        result = await authApi.mfaChallenge({ challengeToken, code })
      } else {
        result = await authApi.mfaBackupCode({ challengeToken, backupCode })
      }
      if (result.accessToken && result.refreshToken && result.user) {
        setTokens(result.accessToken, result.refreshToken)
        setUser(result.user)
        const role = result.user.role
        navigate(role === 'ADMIN' ? '/admin/dashboard' : role === 'AGENT' ? '/agent/dashboard' : '/dashboard')
      }
    } catch {
      setError('Invalid code. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Flex minH="100dvh" bg="bg.canvas" align="center" justify="center" px={6}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: [0.23, 1, 0.32, 1] }}
        style={{ width: '100%', maxWidth: '380px', textAlign: 'center' }}
      >
        <Box w={14} h={14} borderRadius="xl" bg="brand.muted"
          display="flex" alignItems="center" justifyContent="center" mx="auto" mb={6}>
          <LuShield size={28} color="var(--colors-brand-default)" />
        </Box>

        <Text fontSize="2xl" fontWeight={700} color="text.primary" letterSpacing="-0.03em" mb={2}>
          Two-factor auth
        </Text>
        <Text fontSize="sm" color="text.secondary" mb={8}>
          {mode === 'code'
            ? 'Enter the 6-digit code from your authenticator app.'
            : 'Enter one of your backup codes.'}
        </Text>

        <VStack gap={4} align="stretch">
          {mode === 'code' ? (
            <Box>
              <Text fontSize="sm" fontWeight={500} color="text.primary" mb={2} textAlign="left">Code</Text>
              <Input
                value={code}
                onChange={e => setCode(e.target.value)}
                placeholder="000000"
                maxLength={6}
                textAlign="center"
                letterSpacing="0.4em"
                fontSize="xl"
                fontFamily="mono"
                fontWeight={600}
                bg="bg.surface"
                border="1px solid"
                borderColor="border.default"
                borderRadius="md"
                _focus={{ borderColor: 'brand.default', boxShadow: '0 0 0 3px rgba(122,155,40,0.15)' }}
              />
            </Box>
          ) : (
            <Box>
              <Text fontSize="sm" fontWeight={500} color="text.primary" mb={2} textAlign="left">Backup code</Text>
              <Input
                value={backupCode}
                onChange={e => setBackupCode(e.target.value)}
                placeholder="xxxxxxxx-xxxx"
                fontFamily="mono"
                bg="bg.surface"
                border="1px solid"
                borderColor="border.default"
                borderRadius="md"
                _focus={{ borderColor: 'brand.default', boxShadow: '0 0 0 3px rgba(122,155,40,0.15)' }}
              />
            </Box>
          )}

          {error && (
            <Box px={3} py={2} bg="danger.muted" borderRadius="md" border="1px solid" borderColor="danger.default">
              <Text fontSize="sm" color="danger.default">{error}</Text>
            </Box>
          )}

          <Button
            w="full" bg="brand.default" color="white" borderRadius="md"
            fontWeight={600} fontSize="sm" loading={loading}
            onClick={submit}
            _hover={{ bg: 'brand.emphasis' }}
            transition="background 160ms cubic-bezier(0.23,1,0.32,1)"
          >
            Verify
          </Button>

          <Button variant="ghost" size="sm" color="text.secondary"
            onClick={() => setMode(m => m === 'code' ? 'backup' : 'code')}>
            {mode === 'code' ? 'Use backup code instead' : 'Use authenticator code'}
          </Button>
        </VStack>
      </motion.div>
    </Flex>
  )
}

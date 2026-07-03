import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import {
  Box, Flex, Text, Input, Button, HStack, VStack,
} from '@chakra-ui/react'
import { motion } from 'framer-motion'
import { LuPackage, LuEye, LuEyeOff, LuLogIn } from 'react-icons/lu'
import { useAuth } from '../../hooks/useAuth'
import { ColorModeToggle } from '../../components/ui/ColorModeToggle'
import { useColorMode } from '../../providers/ColorModeProvider'

const schema = z.object({
  email:    z.string().email('Invalid email'),
  password: z.string().min(1, 'Password required'),
})
type FormData = z.infer<typeof schema>

export default function LoginPage() {
  const { login } = useAuth()
  const { colorMode } = useColorMode()
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as { from?: { pathname: string } })?.from?.pathname ?? '/dashboard'

  const [showPass, setShowPass] = useState(false)
  const [serverError, setServerError] = useState('')
  const [loading, setLoading] = useState(false)

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  })

  const onSubmit = async (data: FormData) => {
    setLoading(true)
    setServerError('')
    try {
      const result = await login(data.email, data.password)
      if (result.requiresMfa && result.challengeToken) {
        navigate('/auth/mfa', { state: { challengeToken: result.challengeToken } })
        return
      }
      const role = result.user?.role
      if (role === 'ADMIN') navigate('/admin/dashboard')
      else if (role === 'AGENT') navigate('/agent/dashboard')
      else navigate(from)
    } catch (err: unknown) {
      const e = err as { response?: { data?: { error?: { message?: string } } } }
      setServerError(e?.response?.data?.error?.message ?? 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Flex minH="100dvh" bg="bg.canvas">
      {/* Left pane — brand */}
      <Box
        display={{ base: 'none', lg: 'flex' }}
        flex="0 0 420px"
        direction="column"
        bg="bg.surface"
        borderRight="1px solid"
        borderColor="border.default"
        flexDirection="column"
        alignItems="center"
        justifyContent="center"
        px={12}
        gap={6}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
        >
          <Box
            w={16} h={16} borderRadius="xl" bg="brand.default"
            display="flex" alignItems="center" justifyContent="center"
            mb={6} mx="auto"
          >
            <LuPackage size={32} color="white" />
          </Box>
          <Text fontSize="2xl" fontWeight={700} color="text.primary" letterSpacing="-0.03em" textAlign="center">
            DeliveryTracker
          </Text>
          <Text mt={2} fontSize="sm" color="text.secondary" textAlign="center" maxW="28ch" mx="auto" lineHeight={1.7}>
            Precision logistics management for customers, agents, and operations teams.
          </Text>
        </motion.div>

        <Box mt={8} w="full">
          {['B2B & B2C orders', 'Auto-zone pricing', 'Agent assignment', 'Real-time tracking'].map((f, i) => (
            <motion.div
              key={f}
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 + i * 0.08, duration: 0.24, ease: [0.23, 1, 0.32, 1] }}
            >
              <HStack gap={2} mb={2}>
                <Box w={1.5} h={1.5} borderRadius="full" bg="brand.default" flexShrink={0} />
                <Text fontSize="sm" color="text.secondary">{f}</Text>
              </HStack>
            </motion.div>
          ))}
        </Box>
      </Box>

      {/* Right pane — form */}
      <Flex flex={1} direction="column" align="center" justify="center" px={6} py={12} position="relative">
        <Box position="absolute" top={4} right={4}>
          <ColorModeToggle />
        </Box>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: [0.23, 1, 0.32, 1] }}
          style={{ width: '100%', maxWidth: '400px' }}
        >
          <Text fontSize="2xl" fontWeight={700} color="text.primary" letterSpacing="-0.03em" mb={1}>
            Sign in
          </Text>
          <Text fontSize="sm" color="text.secondary" mb={8}>
            No account?{' '}
            <Link to="/auth/register">
              <Text as="span" color="brand.default" fontWeight={500} _hover={{ textDecoration: 'underline' }}>
                Create one
              </Text>
            </Link>
          </Text>

          <form onSubmit={handleSubmit(onSubmit)} noValidate>
            <VStack gap={4} align="stretch">
              <Box>
                <Text fontSize="sm" fontWeight={500} color="text.primary" mb={1.5}>Email</Text>
                <Input
                  {...register('email')}
                  type="email"
                  placeholder="you@example.com"
                  bg="bg.surface"
                  border="1px solid"
                  borderColor={errors.email ? 'danger.default' : 'border.default'}
                  borderRadius="md"
                  fontSize="sm"
                  _focus={{ borderColor: 'brand.default', boxShadow: '0 0 0 3px rgba(122,155,40,0.15)' }}
                  _placeholder={{ color: 'text.disabled' }}
                  transition="all 160ms cubic-bezier(0.23,1,0.32,1)"
                />
                {errors.email && <Text fontSize="xs" color="danger.default" mt={1}>{errors.email.message}</Text>}
              </Box>

              <Box>
                <Text fontSize="sm" fontWeight={500} color="text.primary" mb={1.5}>Password</Text>
                <Box position="relative">
                  <Input
                    {...register('password')}
                    type={showPass ? 'text' : 'password'}
                    placeholder="••••••••"
                    pr={10}
                    bg="bg.surface"
                    border="1px solid"
                    borderColor={errors.password ? 'danger.default' : 'border.default'}
                    borderRadius="md"
                    fontSize="sm"
                    _focus={{ borderColor: 'brand.default', boxShadow: '0 0 0 3px rgba(122,155,40,0.15)' }}
                    _placeholder={{ color: 'text.disabled' }}
                    transition="all 160ms cubic-bezier(0.23,1,0.32,1)"
                  />
                  <Box
                    position="absolute" right={3} top="50%" transform="translateY(-50%)"
                    cursor="pointer" color="text.muted"
                    onClick={() => setShowPass(v => !v)}
                  >
                    {showPass ? <LuEyeOff size={15} /> : <LuEye size={15} />}
                  </Box>
                </Box>
                {errors.password && <Text fontSize="xs" color="danger.default" mt={1}>{errors.password.message}</Text>}
              </Box>

              {serverError && (
                <Box px={3} py={2} bg="danger.muted" borderRadius="md" border="1px solid" borderColor="danger.default">
                  <Text fontSize="sm" color="danger.default">{serverError}</Text>
                </Box>
              )}

              <motion.div whileTap={{ scale: 0.98 }} transition={{ duration: 0.1 }}>
                <Button
                  type="submit"
                  w="full"
                  bg="brand.default"
                  color="white"
                  borderRadius="md"
                  fontWeight={600}
                  fontSize="sm"
                  loading={loading}
                  loadingText="Signing in..."
                  _hover={{ bg: 'brand.emphasis' }}
                  _active={{ bg: 'brand.emphasis' }}
                  transition="background 160ms cubic-bezier(0.23,1,0.32,1)"
                  leftIcon={<LuLogIn size={15} />}
                >
                  Sign in
                </Button>
              </motion.div>
            </VStack>
          </form>
        </motion.div>
      </Flex>
    </Flex>
  )
}

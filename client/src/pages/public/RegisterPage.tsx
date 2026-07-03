import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Box, Flex, Text, Input, Button, VStack, Select } from '@chakra-ui/react'
import { motion } from 'framer-motion'
import { LuPackage, LuEye, LuEyeOff, LuUserPlus } from 'react-icons/lu'
import { authApi } from '../../api/auth.api'
import { useAuthStore } from '../../store/auth.store'
import { ColorModeToggle } from '../../components/ui/ColorModeToggle'

const schema = z.object({
  name:     z.string().min(2, 'Name must be at least 2 characters'),
  email:    z.string().email('Invalid email'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  role:     z.enum(['CUSTOMER', 'AGENT']),
})
type FormData = z.infer<typeof schema>

export default function RegisterPage() {
  const navigate = useNavigate()
  const { setUser } = useAuthStore()
  const [showPass, setShowPass] = useState(false)
  const [serverError, setServerError] = useState('')
  const [loading, setLoading] = useState(false)

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { role: 'CUSTOMER' },
  })

  const onSubmit = async (data: FormData) => {
    setLoading(true)
    setServerError('')
    try {
      const { user } = await authApi.register(data)
      setUser(user)
      navigate('/auth/login', { state: { registered: true } })
    } catch (err: unknown) {
      const e = err as { response?: { data?: { error?: { message?: string } } } }
      setServerError(e?.response?.data?.error?.message ?? 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  const inputStyle = {
    bg: 'bg.surface', border: '1px solid', borderRadius: 'md', fontSize: 'sm',
    _focus: { borderColor: 'brand.default', boxShadow: '0 0 0 3px rgba(122,155,40,0.15)' },
    _placeholder: { color: 'text.disabled' },
    transition: 'all 160ms cubic-bezier(0.23,1,0.32,1)',
  }

  return (
    <Flex minH="100dvh" bg="bg.canvas" align="center" justify="center" px={6} py={12}>
      <Box position="fixed" top={4} right={4}><ColorModeToggle /></Box>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: [0.23, 1, 0.32, 1] }}
        style={{ width: '100%', maxWidth: '420px' }}
      >
        {/* Logo */}
        <Flex align="center" gap={2} mb={8}>
          <Box w={9} h={9} borderRadius="lg" bg="brand.default"
            display="flex" alignItems="center" justifyContent="center">
            <LuPackage size={18} color="white" />
          </Box>
          <Text fontSize="xl" fontWeight={700} color="text.primary" letterSpacing="-0.02em">
            DeliveryTracker
          </Text>
        </Flex>

        <Text fontSize="2xl" fontWeight={700} color="text.primary" letterSpacing="-0.03em" mb={1}>
          Create an account
        </Text>
        <Text fontSize="sm" color="text.secondary" mb={7}>
          Already have one?{' '}
          <Link to="/auth/login">
            <Text as="span" color="brand.default" fontWeight={500} _hover={{ textDecoration: 'underline' }}>
              Sign in
            </Text>
          </Link>
        </Text>

        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <VStack gap={4} align="stretch">
            {/* Name */}
            <Box>
              <Text fontSize="sm" fontWeight={500} color="text.primary" mb={1.5}>Full name</Text>
              <Input {...register('name')} placeholder="Ravi Kumar"
                borderColor={errors.name ? 'danger.default' : 'border.default'} {...inputStyle} />
              {errors.name && <Text fontSize="xs" color="danger.default" mt={1}>{errors.name.message}</Text>}
            </Box>

            {/* Email */}
            <Box>
              <Text fontSize="sm" fontWeight={500} color="text.primary" mb={1.5}>Email</Text>
              <Input {...register('email')} type="email" placeholder="you@example.com"
                borderColor={errors.email ? 'danger.default' : 'border.default'} {...inputStyle} />
              {errors.email && <Text fontSize="xs" color="danger.default" mt={1}>{errors.email.message}</Text>}
            </Box>

            {/* Password */}
            <Box>
              <Text fontSize="sm" fontWeight={500} color="text.primary" mb={1.5}>Password</Text>
              <Box position="relative">
                <Input {...register('password')} type={showPass ? 'text' : 'password'}
                  placeholder="Min 8 characters" pr={10}
                  borderColor={errors.password ? 'danger.default' : 'border.default'} {...inputStyle} />
                <Box position="absolute" right={3} top="50%" transform="translateY(-50%)"
                  cursor="pointer" color="text.muted" onClick={() => setShowPass(v => !v)}>
                  {showPass ? <LuEyeOff size={15} /> : <LuEye size={15} />}
                </Box>
              </Box>
              {errors.password && <Text fontSize="xs" color="danger.default" mt={1}>{errors.password.message}</Text>}
            </Box>

            {/* Role */}
            <Box>
              <Text fontSize="sm" fontWeight={500} color="text.primary" mb={1.5}>I am a</Text>
              <Select.Root {...register('role')} defaultValue={['CUSTOMER']}>
                <Select.Trigger
                  bg="bg.surface" border="1px solid" borderColor="border.default"
                  borderRadius="md" fontSize="sm"
                  _focus={{ borderColor: 'brand.default' }}
                >
                  <Select.ValueText placeholder="Select role" />
                </Select.Trigger>
                <Select.Content bg="bg.surface" border="1px solid" borderColor="border.default" borderRadius="md">
                  <Select.Item item={{ value: 'CUSTOMER', label: 'Customer' }} value="CUSTOMER">Customer</Select.Item>
                  <Select.Item item={{ value: 'AGENT', label: 'Delivery Agent' }} value="AGENT">Delivery Agent</Select.Item>
                </Select.Content>
              </Select.Root>
            </Box>

            {serverError && (
              <Box px={3} py={2} bg="danger.muted" borderRadius="md" border="1px solid" borderColor="danger.default">
                <Text fontSize="sm" color="danger.default">{serverError}</Text>
              </Box>
            )}

            <motion.div whileTap={{ scale: 0.98 }} transition={{ duration: 0.1 }}>
              <Button
                type="submit" w="full" bg="brand.default" color="white"
                borderRadius="md" fontWeight={600} fontSize="sm"
                loading={loading} loadingText="Creating account..."
                _hover={{ bg: 'brand.emphasis' }}
                transition="background 160ms cubic-bezier(0.23,1,0.32,1)"
              >
                <LuUserPlus size={15} />
                Create account
              </Button>
            </motion.div>
          </VStack>
        </form>
      </motion.div>
    </Flex>
  )
}

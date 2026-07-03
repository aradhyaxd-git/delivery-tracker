import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useMutation, useQuery } from '@tanstack/react-query'
import {
  Box, Flex, Text, Input, Button, VStack, Grid, Select,
} from '@chakra-ui/react'
import { motion, AnimatePresence } from 'framer-motion'
import { LuArrowRight, LuArrowLeft, LuPackage, LuMapPin, LuCalculator, LuCheck } from 'react-icons/lu'
import { pricingApi } from '../../api/pricing.api'
import { ordersApi } from '../../api/orders.api'
import { AppShell } from '../../components/layout/AppShell'
import { PageHeading } from '../../components/ui/PageHeading'
import { PricingBreakdownCard } from '../../components/pricing/PricingBreakdownCard'
import { pageVariants, pageTransition, scaleIn, scaleInTransition } from '../../utils/motion'
import type { PricingSnapshot, OrderType, PaymentMethod } from '../../types'

const schema = z.object({
  pickupPincode:  z.string().length(6, '6 digits required'),
  dropPincode:    z.string().length(6, '6 digits required'),
  pickupLine1:    z.string().min(4, 'Address required'),
  dropLine1:      z.string().min(4, 'Address required'),
  lengthCm:       z.number({ coerce: true }).positive('Must be > 0'),
  breadthCm:      z.number({ coerce: true }).positive('Must be > 0'),
  heightCm:       z.number({ coerce: true }).positive('Must be > 0'),
  weightKg:       z.number({ coerce: true }).positive('Must be > 0'),
  orderType:      z.enum(['B2B', 'B2C']),
  paymentType:    z.enum(['PREPAID', 'COD']),
  buyerGstin:     z.string().optional(),
})
type FormData = z.infer<typeof schema>

const STEPS = ['Addresses', 'Package', 'Quote & Confirm']

function StepIndicator({ current, total }: { current: number; total: number }) {
  return (
    <Flex align="center" gap={2} mb={8}>
      {Array.from({ length: total }, (_, i) => (
        <Box key={i} display="flex" alignItems="center" gap={2}>
          <Box
            w={7} h={7} borderRadius="full"
            bg={i <= current ? 'brand.default' : 'bg.elevated'}
            border="2px solid"
            borderColor={i <= current ? 'brand.default' : 'border.default'}
            display="flex" alignItems="center" justifyContent="center"
            transition="all 220ms cubic-bezier(0.23,1,0.32,1)"
          >
            {i < current
              ? <LuCheck size={12} color="white" />
              : <Text fontSize="2xs" fontWeight={700} color={i === current ? 'white' : 'text.muted'}>{i + 1}</Text>
            }
          </Box>
          <Text fontSize="xs" fontWeight={i === current ? 600 : 400}
            color={i === current ? 'text.primary' : 'text.muted'}>
            {STEPS[i]}
          </Text>
          {i < total - 1 && <Box flex={1} h="1px" w={8} bg="border.default" mx={1} />}
        </Box>
      ))}
    </Flex>
  )
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <Box>
      <Text fontSize="sm" fontWeight={500} color="text.primary" mb={1.5}>{label}</Text>
      {children}
      {error && <Text fontSize="xs" color="danger.default" mt={1}>{error}</Text>}
    </Box>
  )
}

const inputStyle = {
  bg: 'bg.surface', border: '1px solid', borderColor: 'border.default', borderRadius: 'md', fontSize: 'sm',
  _focus: { borderColor: 'brand.default', boxShadow: '0 0 0 3px rgba(122,155,40,0.15)' },
  _placeholder: { color: 'text.disabled' },
  transition: 'all 160ms cubic-bezier(0.23,1,0.32,1)',
}

export default function NewOrderPage() {
  const navigate = useNavigate()
  const [step, setStep] = useState(0)
  const [quote, setQuote] = useState<PricingSnapshot | null>(null)
  const [serverError, setServerError] = useState('')

  const { register, handleSubmit, getValues, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { orderType: 'B2C', paymentType: 'PREPAID' },
  })

  const quoteMutation = useMutation({
    mutationFn: pricingApi.quote,
    onSuccess: (data) => { setQuote(data); setStep(2) },
    onError: (err: unknown) => {
      const e = err as { response?: { data?: { error?: { message?: string } } } }
      setServerError(e?.response?.data?.error?.message ?? 'Failed to get quote')
    },
  })

  const createMutation = useMutation({
    mutationFn: ordersApi.create,
    onSuccess: (order) => navigate(`/orders/${order.id}`),
    onError: (err: unknown) => {
      const e = err as { response?: { data?: { error?: { message?: string } } } }
      setServerError(e?.response?.data?.error?.message ?? 'Failed to create order')
    },
  })

  const goToQuote = () => {
    const v = getValues()
    quoteMutation.mutate({
      pickupPincode: v.pickupPincode,
      dropPincode: v.dropPincode,
      lengthCm: Number(v.lengthCm),
      breadthCm: Number(v.breadthCm),
      heightCm: Number(v.heightCm),
      weightKg: Number(v.weightKg),
      orderType: v.orderType as OrderType,
      paymentType: v.paymentType as PaymentMethod,
    })
  }

  const confirmOrder = () => {
    const v = getValues()
    createMutation.mutate({
      pickupPincode: v.pickupPincode,
      dropPincode: v.dropPincode,
      lengthCm: Number(v.lengthCm),
      breadthCm: Number(v.breadthCm),
      heightCm: Number(v.heightCm),
      weightKg: Number(v.weightKg),
      orderType: v.orderType as OrderType,
      paymentType: v.paymentType as PaymentMethod,
      buyerGstin: v.buyerGstin,
      pickupAddress: { line1: v.pickupLine1 },
      dropAddress: { line1: v.dropLine1 },
    })
  }

  return (
    <AppShell>
      <motion.div
        variants={pageVariants} initial="initial" animate="animate" exit="exit"
        transition={pageTransition}
        style={{ padding: '24px', maxWidth: '640px' }}
      >
        <PageHeading title="New Order" subtitle="Auto-calculated pricing based on zones and weight." badge="Customer" />

        <StepIndicator current={step} total={3} />

        <Box bg="bg.surface" border="1px solid" borderColor="border.default" borderRadius="xl" p={6}>
          <AnimatePresence mode="wait">
            {/* Step 0: Addresses */}
            {step === 0 && (
              <motion.div key="step0" variants={scaleIn} initial="initial" animate="animate" exit="exit"
                transition={scaleInTransition}>
                <VStack gap={4} align="stretch">
                  <Text fontSize="sm" fontWeight={600} color="text.primary" mb={1}>Pickup details</Text>
                  <Grid templateColumns="1fr 1fr" gap={3}>
                    <Field label="Pincode" error={errors.pickupPincode?.message}>
                      <Input {...register('pickupPincode')} placeholder="400001"
                        maxLength={6} fontFamily="mono" {...inputStyle} />
                    </Field>
                    <Field label="Order type" error={errors.orderType?.message}>
                      <select
                        {...register('orderType')}
                        style={{
                          width: '100%', padding: '8px 12px', borderRadius: '8px',
                          border: '1px solid var(--colors-border-default)',
                          background: 'var(--colors-bg-surface)',
                          color: 'var(--colors-text-primary)',
                          fontSize: '14px',
                        }}
                      >
                        <option value="B2C">B2C</option>
                        <option value="B2B">B2B</option>
                      </select>
                    </Field>
                  </Grid>
                  <Field label="Pickup address" error={errors.pickupLine1?.message}>
                    <Input {...register('pickupLine1')} placeholder="Building, Street, Area" {...inputStyle} />
                  </Field>

                  <Box pt={2} borderTop="1px solid" borderColor="border.muted" />

                  <Text fontSize="sm" fontWeight={600} color="text.primary" mb={1}>Drop details</Text>
                  <Grid templateColumns="1fr 1fr" gap={3}>
                    <Field label="Pincode" error={errors.dropPincode?.message}>
                      <Input {...register('dropPincode')} placeholder="560001"
                        maxLength={6} fontFamily="mono" {...inputStyle} />
                    </Field>
                    <Field label="Payment" error={errors.paymentType?.message}>
                      <select
                        {...register('paymentType')}
                        style={{
                          width: '100%', padding: '8px 12px', borderRadius: '8px',
                          border: '1px solid var(--colors-border-default)',
                          background: 'var(--colors-bg-surface)',
                          color: 'var(--colors-text-primary)',
                          fontSize: '14px',
                        }}
                      >
                        <option value="PREPAID">Prepaid</option>
                        <option value="COD">Cash on Delivery</option>
                      </select>
                    </Field>
                  </Grid>
                  <Field label="Drop address" error={errors.dropLine1?.message}>
                    <Input {...register('dropLine1')} placeholder="Building, Street, Area" {...inputStyle} />
                  </Field>
                  <Field label="Buyer GSTIN (optional)">
                    <Input {...register('buyerGstin')} placeholder="22AAAAA0000A1Z5"
                      fontFamily="mono" {...inputStyle} />
                  </Field>

                  <Button
                    mt={2} w="full" bg="brand.default" color="white" borderRadius="md"
                    fontWeight={600} fontSize="sm" onClick={() => setStep(1)}
                    _hover={{ bg: 'brand.emphasis' }}
                    transition="background 160ms cubic-bezier(0.23,1,0.32,1)"
                  >
                    Next: Package details <LuArrowRight size={14} />
                  </Button>
                </VStack>
              </motion.div>
            )}

            {/* Step 1: Package */}
            {step === 1 && (
              <motion.div key="step1" variants={scaleIn} initial="initial" animate="animate" exit="exit"
                transition={scaleInTransition}>
                <VStack gap={4} align="stretch">
                  <Text fontSize="sm" fontWeight={600} color="text.primary" mb={1}>
                    Dimensions (cm) & weight
                  </Text>
                  <Grid templateColumns="repeat(3, 1fr)" gap={3}>
                    {(['lengthCm', 'breadthCm', 'heightCm'] as const).map((field, i) => (
                      <Field key={field} label={['Length', 'Breadth', 'Height'][i]}
                        error={errors[field]?.message}>
                        <Input {...register(field)} type="number" step="0.1"
                          placeholder={['30', '20', '15'][i]} fontFamily="mono" {...inputStyle} />
                      </Field>
                    ))}
                  </Grid>
                  <Field label="Actual weight (kg)" error={errors.weightKg?.message}>
                    <Input {...register('weightKg')} type="number" step="0.1"
                      placeholder="2.5" fontFamily="mono" {...inputStyle} />
                  </Field>

                  <Box px={3} py={3} bg="brand.muted" borderRadius="md">
                    <Text fontSize="xs" color="brand.emphasis" fontWeight={500}>
                      Volumetric weight is calculated as L × B × H ÷ 5000.
                      You are billed on the higher of actual vs volumetric weight.
                    </Text>
                  </Box>

                  {serverError && (
                    <Box px={3} py={2} bg="danger.muted" borderRadius="md"
                      border="1px solid" borderColor="danger.default">
                      <Text fontSize="sm" color="danger.default">{serverError}</Text>
                    </Box>
                  )}

                  <Flex gap={2} mt={2}>
                    <Button flex={1} variant="outline" borderRadius="md" fontSize="sm"
                      onClick={() => setStep(0)} fontWeight={500}
                      borderColor="border.default" color="text.secondary">
                      <LuArrowLeft size={14} /> Back
                    </Button>
                    <Button flex={2} bg="brand.default" color="white" borderRadius="md"
                      fontWeight={600} fontSize="sm"
                      loading={quoteMutation.isPending} loadingText="Calculating..."
                      onClick={goToQuote}
                      _hover={{ bg: 'brand.emphasis' }}
                      transition="background 160ms cubic-bezier(0.23,1,0.32,1)"
                    >
                      <LuCalculator size={14} /> Get quote
                    </Button>
                  </Flex>
                </VStack>
              </motion.div>
            )}

            {/* Step 2: Quote */}
            {step === 2 && quote && (
              <motion.div key="step2" variants={scaleIn} initial="initial" animate="animate" exit="exit"
                transition={scaleInTransition}>
                <VStack gap={4} align="stretch">
                  <PricingBreakdownCard snapshot={quote} />

                  {serverError && (
                    <Box px={3} py={2} bg="danger.muted" borderRadius="md"
                      border="1px solid" borderColor="danger.default">
                      <Text fontSize="sm" color="danger.default">{serverError}</Text>
                    </Box>
                  )}

                  <Flex gap={2} mt={2}>
                    <Button flex={1} variant="outline" borderRadius="md" fontSize="sm"
                      onClick={() => setStep(1)} fontWeight={500}
                      borderColor="border.default" color="text.secondary">
                      <LuArrowLeft size={14} /> Back
                    </Button>
                    <Button flex={2} bg="brand.default" color="white" borderRadius="md"
                      fontWeight={600} fontSize="sm"
                      loading={createMutation.isPending} loadingText="Placing order..."
                      onClick={confirmOrder}
                      _hover={{ bg: 'brand.emphasis' }}
                      transition="background 160ms cubic-bezier(0.23,1,0.32,1)"
                    >
                      <LuCheck size={14} /> Confirm order
                    </Button>
                  </Flex>
                </VStack>
              </motion.div>
            )}
          </AnimatePresence>
        </Box>
      </motion.div>
    </AppShell>
  )
}

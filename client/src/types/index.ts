// ─── Enums ────────────────────────────────────────────────────────────────────

export type Role               = 'ADMIN' | 'CUSTOMER' | 'AGENT'
export type AuthProvider       = 'LOCAL' | 'GOOGLE'
export type UserStatus         = 'ACTIVE' | 'INACTIVE'
export type AvailabilityStatus = 'AVAILABLE' | 'OFFLINE'
export type ShipmentType       = 'INTRA' | 'INTER'
export type OrderType          = 'B2B' | 'B2C'
export type PaymentMethod      = 'PREPAID' | 'COD'
export type RateCardStatus     = 'ACTIVE' | 'INACTIVE'
export type InvoiceStatus      = 'ISSUED' | 'CANCELLED'
export type PaymentStatus      = 'PENDING' | 'COMPLETED' | 'REFUNDED'
export type NotificationChannel  = 'EMAIL' | 'SMS'
export type NotificationStatus   = 'PENDING' | 'SENT' | 'FAILED'
export type WebhookEventType              = 'ORDER_STATUS_CHANGED' | 'INVOICE_ISSUED'
export type WebhookSubscriptionStatus     = 'ACTIVE' | 'DISABLED'
export type WebhookDeliveryStatus         = 'PENDING' | 'SENT' | 'FAILED'

export type OrderStatus =
  | 'CREATED'
  | 'ASSIGNED'
  | 'PICKED_UP'
  | 'IN_TRANSIT'
  | 'OUT_FOR_DELIVERY'
  | 'DELIVERED'
  | 'FAILED'
  | 'RESCHEDULED'
  | 'CANCELLED'

// ─── Auth ─────────────────────────────────────────────────────────────────────

export interface UserProfile {
  id: string
  name: string
  email: string
  role: Role
  status: UserStatus
  authProvider: AuthProvider
  mfaEnabled: boolean
  createdAt: string
  updatedAt: string
}

export interface TokenPair {
  accessToken: string
  refreshToken: string
}

export interface LoginResult extends Partial<TokenPair> {
  user?: UserProfile
  requiresMfa?: boolean
  challengeToken?: string
}

// ─── Zones & Config ───────────────────────────────────────────────────────────

export interface Zone {
  id: string
  name: string
}

export interface ZonePincode {
  id: string
  zoneId: string
  pincode: string
}

export interface RateCard {
  id: string
  shipmentType: ShipmentType
  orderType: OrderType
  baseCharge: string
  perKgRate: string
  version: number
  effectiveFrom: string
  effectiveTo: string | null
  status: RateCardStatus
}

export interface ConfigEntry {
  key: string
  value: string
}

// ─── Pricing ──────────────────────────────────────────────────────────────────

export interface PricingBreakdown {
  base: number
  weight: number
  cod: number
  fuel: number
  tax: number
  discount: number
  total: number
}

export interface PricingSnapshot {
  inputs: QuoteBody
  pickupZoneId: string
  pickupZoneName: string
  dropZoneId: string
  dropZoneName: string
  shipmentType: ShipmentType
  volumetricWeight: number
  billableWeight: number
  appliedRateCardId: string
  appliedRateCardVersion: number
  breakdown: PricingBreakdown
  configVersion: {
    volumetricDivisor: number
    codCharge: number
    fuelPercentage: number
  }
}

// ─── Orders ───────────────────────────────────────────────────────────────────

export interface Order {
  id: string
  trackingNumber: string
  customerId: string
  pickupAddressId: string
  dropAddressId: string
  pickupZoneId: string
  dropZoneId: string
  orderType: OrderType
  paymentType: PaymentMethod
  buyerGstin: string | null
  lengthCm: string
  breadthCm: string
  heightCm: string
  actualWeightKg: string
  pricingSnapshot: PricingSnapshot
  status: OrderStatus
  createdBy: string
  createdAt: string
  updatedAt: string
}

export interface TrackingEvent {
  id: string
  orderId: string
  status: string
  actorId: string
  remarks: string | null
  metadata: Record<string, unknown> | null
  timestamp: string
}

// ─── Assignment ───────────────────────────────────────────────────────────────

export interface Agent {
  id: string
  userId: string
  zoneId: string
  availabilityStatus: AvailabilityStatus
  createdAt: string
  updatedAt: string
  user: Pick<UserProfile, 'id' | 'name' | 'email'>
  zone: Zone
}

export interface Assignment {
  id: string
  orderId: string
  agentId: string
  assignedAt: string
  assignedBy: string | null
  reason: string
  isActive: boolean
}

// ─── Billing ──────────────────────────────────────────────────────────────────

export interface Invoice {
  id: string
  orderId: string
  invoiceNumber: string
  invoiceDate: string
  sellerGstin: string
  buyerGstin: string | null
  pickupState: string
  dropState: string
  taxableValue: string
  cgst: string
  sgst: string
  igst: string
  total: string
  status: InvoiceStatus
  createdAt: string
}

export interface Payment {
  id: string
  orderId: string
  invoiceId: string | null
  amount: string
  method: PaymentMethod
  status: PaymentStatus
  collectedBy: string | null
  collectedAt: string | null
  createdAt: string
}

// ─── Notifications ────────────────────────────────────────────────────────────

export interface Notification {
  id: string
  orderId: string
  channel: NotificationChannel
  payload: Record<string, unknown>
  status: NotificationStatus
  sentAt: string | null
}

// ─── Webhooks ─────────────────────────────────────────────────────────────────

export interface WebhookSubscription {
  id: string
  ownerId: string
  url: string
  eventTypes: WebhookEventType[]
  status: WebhookSubscriptionStatus
  createdAt: string
}

export interface WebhookDelivery {
  id: string
  subscriptionId: string
  orderId: string | null
  eventType: WebhookEventType
  payload: Record<string, unknown>
  attempt: number
  status: WebhookDeliveryStatus
  deliveredAt: string | null
  createdAt: string
}

// ─── Form body types ──────────────────────────────────────────────────────────

export interface QuoteBody {
  pickupPincode: string
  dropPincode: string
  lengthCm: number
  breadthCm: number
  heightCm: number
  weightKg: number
  orderType: OrderType
  paymentType: PaymentMethod
}

export interface CreateOrderBody extends QuoteBody {
  buyerGstin?: string
  pickupAddress: { line1: string; line2?: string }
  dropAddress:   { line1: string; line2?: string }
  customerId?: string
}

export interface UpdateStatusBody {
  newStatus: OrderStatus
  remarks?: string
  metadata?: Record<string, unknown>
  collectionAmount?: number
  override?: boolean
}

export interface RescheduleBody {
  newDate: string
}

export interface ListOrdersQuery {
  status?: OrderStatus
  zone?: string
  agentId?: string
}

export interface ListAgentsQuery {
  zone?: string
  availability?: AvailabilityStatus
}

export interface ListInvoicesQuery {
  zone?: string
  agentId?: string
  dateFrom?: string
  dateTo?: string
}

// ─── API error shape ──────────────────────────────────────────────────────────

export interface ApiError {
  error: {
    message: string
    details?: unknown
  }
}

import type { ListOrdersQuery, ListAgentsQuery, ListInvoicesQuery, QuoteBody } from '../types'

export const queryKeys = {
  orders: {
    all:           ['orders'] as const,
    list:          (f?: ListOrdersQuery)   => ['orders', 'list', f]           as const,
    detail:        (id: string)            => ['orders', id]                  as const,
    tracking:      (id: string)            => ['orders', id, 'tracking']      as const,
    invoice:       (id: string)            => ['orders', id, 'invoice']       as const,
    payments:      (id: string)            => ['orders', id, 'payments']      as const,
    notifications: (id: string)            => ['orders', id, 'notifications'] as const,
  },
  pricing: {
    quote: (body: QuoteBody) => ['pricing', 'quote', body] as const,
  },
  agents: {
    list:     (f?: ListAgentsQuery) => ['agents', 'list', f] as const,
    myOrders:                           ['agents', 'me', 'orders'] as const,
  },
  zones: {
    all:       ['zones'] as const,
    pincodes:  (zoneId: string) => ['zones', zoneId, 'pincodes'] as const,
  },
  rateCards: ['rate-cards'] as const,
  config:    ['config'] as const,
  invoices: {
    list: (f?: ListInvoicesQuery) => ['invoices', f] as const,
  },
  webhooks: {
    all:        ['webhooks'] as const,
    deliveries: (id: string) => ['webhooks', id, 'deliveries'] as const,
  },
  auth: {
    me: ['auth', 'me'] as const,
  },
}

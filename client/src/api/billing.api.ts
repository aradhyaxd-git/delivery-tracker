import { v4 as uuid } from 'uuid'
import { api } from './client'
import type { Invoice, Payment, ListInvoicesQuery } from '../types'

export const billingApi = {
  invoices: (params?: ListInvoicesQuery) =>
    api.get<Invoice[]>('/invoices', { params }).then(r => r.data),

  orderInvoice: (orderId: string) =>
    api.get<Invoice>(`/orders/${orderId}/invoice`).then(r => r.data),

  collectPayment: (orderId: string, amount: number) =>
    api.post<Payment>(
      `/orders/${orderId}/payments/collect`,
      { amount },
      { headers: { 'Idempotency-Key': uuid() } },
    ).then(r => r.data),

  orderPayments: (orderId: string) =>
    api.get<Payment[]>(`/orders/${orderId}/payments`).then(r => r.data),
}

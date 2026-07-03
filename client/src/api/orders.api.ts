import { v4 as uuid } from 'uuid'
import { api } from './client'
import type {
  Order, TrackingEvent, CreateOrderBody, UpdateStatusBody,
  RescheduleBody, ListOrdersQuery,
} from '../types'

export const ordersApi = {
  create: (body: CreateOrderBody) =>
    api.post<Order>('/orders', body, { headers: { 'Idempotency-Key': uuid() } }).then(r => r.data),

  list: (params?: ListOrdersQuery) =>
    api.get<Order[]>('/orders', { params }).then(r => r.data),

  get: (id: string) =>
    api.get<Order>(`/orders/${id}`).then(r => r.data),

  tracking: (id: string) =>
    api.get<TrackingEvent[]>(`/orders/${id}/tracking`).then(r => r.data),

  updateStatus: (id: string, body: UpdateStatusBody) =>
    api.patch<Order>(`/orders/${id}/status`, body).then(r => r.data),

  reschedule: (id: string, body: RescheduleBody) =>
    api.post<Order>(`/orders/${id}/reschedule`, body).then(r => r.data),
}

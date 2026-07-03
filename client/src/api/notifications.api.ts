import { api } from './client'
import type { Notification } from '../types'

export const notificationsApi = {
  forOrder: (orderId: string) =>
    api.get<Notification[]>(`/orders/${orderId}/notifications`).then(r => r.data),
}

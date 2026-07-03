import { api } from './client'
import type { WebhookSubscription, WebhookDelivery } from '../types'

export const webhooksApi = {
  list: () => api.get<WebhookSubscription[]>('/webhooks').then(r => r.data),

  create: (body: { url: string; eventTypes: string[] }) =>
    api.post<WebhookSubscription>('/webhooks', body).then(r => r.data),

  delete: (id: string) => api.delete(`/webhooks/${id}`).then(r => r.data),

  deliveries: (id: string) =>
    api.get<WebhookDelivery[]>(`/webhooks/${id}/deliveries`).then(r => r.data),
}

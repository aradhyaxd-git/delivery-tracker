import { api } from './client'
import type { Agent, ListAgentsQuery } from '../types'

export const assignmentApi = {
  listAgents: (params?: ListAgentsQuery) =>
    api.get<Agent[]>('/agents', { params }).then(r => r.data),

  setAvailability: (status: 'AVAILABLE' | 'OFFLINE') =>
    api.patch('/agents/me/availability', { status }).then(r => r.data),

  myOrders: () =>
    api.get('/agents/me/orders').then(r => r.data),

  assign: (orderId: string, agentId: string) =>
    api.post(`/orders/${orderId}/assign`, { agentId }).then(r => r.data),

  autoAssign: (orderId: string) =>
    api.post(`/orders/${orderId}/auto-assign`).then(r => r.data),

  reassign: (orderId: string, agentId?: string) =>
    api.post(`/orders/${orderId}/reassign`, { agentId }).then(r => r.data),
}

import { api } from './client'
import type { Zone, ZonePincode, RateCard, ConfigEntry } from '../types'

export const configApi = {
  // Zones
  zones: () => api.get<Zone[]>('/zones').then(r => r.data),
  createZone: (name: string) => api.post<Zone>('/zones', { name }).then(r => r.data),
  updateZone: (id: string, name: string) => api.put<Zone>(`/zones/${id}`, { name }).then(r => r.data),
  deleteZone: (id: string) => api.delete(`/zones/${id}`).then(r => r.data),

  // Pincodes
  zonePincodes: (zoneId: string) =>
    api.get<ZonePincode[]>(`/zones/${zoneId}/pincodes`).then(r => r.data),
  addPincode: (zoneId: string, pincode: string) =>
    api.post<ZonePincode>(`/zones/${zoneId}/pincodes`, { pincode }).then(r => r.data),
  deletePincode: (id: string) => api.delete(`/pincodes/${id}`).then(r => r.data),

  // Rate cards
  rateCards: () => api.get<RateCard[]>('/rate-cards').then(r => r.data),
  createRateCard: (body: {
    shipmentType: string; orderType: string;
    baseCharge: number; perKgRate: number; effectiveFrom?: string
  }) => api.post<RateCard>('/rate-cards', body).then(r => r.data),
  updateRateCard: (id: string, body: {
    baseCharge: number; perKgRate: number; effectiveFrom?: string
  }) => api.put<RateCard>(`/rate-cards/${id}`, body).then(r => r.data),

  // System config
  config: () => api.get<ConfigEntry[]>('/config').then(r => r.data),
  updateConfig: (key: string, value: string) =>
    api.put<ConfigEntry>(`/config/${key}`, { value }).then(r => r.data),
}

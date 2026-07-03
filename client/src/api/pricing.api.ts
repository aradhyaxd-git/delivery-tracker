import { api } from './client'
import type { PricingSnapshot, QuoteBody } from '../types'

export const pricingApi = {
  quote: (body: QuoteBody) =>
    api.post<PricingSnapshot>('/pricing/quote', body).then(r => r.data),
}
